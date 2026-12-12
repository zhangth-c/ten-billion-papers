import { TOTAL_BIG, TOTAL_PAPERS } from '../data/eras.ts';
import type { RarityTier } from '../data/types.ts';

// Deterministic seeded PRNG (0..1) keyed by (paperId, salt) supporting up to 10,000,000,000
export function randomFor(id: number, salt = 0): () => number {
  const mix = (seed: number): number => {
    let x = Math.imul(seed ^ (seed >>> 16), 0x21f0aaad);
    x = Math.imul(x ^ (x >>> 15), 0x735a2d97);
    return x ^ (x >>> 15);
  };
  const lo = id | 0;
  const hi = Math.floor(id / 4294967296) | 0;
  let a = mix(lo ^ salt);
  let b = mix(hi ^ salt ^ 0x85ebca6b);
  let c = mix(lo ^ 0x9e3779b9);
  let d = mix(hi ^ 0x6d2b79f5);

  return () => {
    a |= 0;
    b |= 0;
    c |= 0;
    d |= 0;
    const t = (a + b) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    d = (d + 1) | 0;
    const res = (t + d) | 0;
    c = (c + res) | 0;
    return (res >>> 0) / 4294967296;
  };
}

export function cryptoUniform(): number {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const buf = new Uint32Array(2);
    crypto.getRandomValues(buf);
    // 53-bit precision float in [0, 1)
    const hi = buf[0] >>> 5;
    const lo = buf[1] >>> 6;
    return (hi * 67108864 + lo) / 9007199254740992;
  }
  return Math.random();
}

export function gauss(rng: () => number, mu = 0, sd = 1): number {
  const u = Math.max(1e-7, rng());
  const v = rng();
  return mu + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export function pick<T>(items: readonly T[], rng: () => number): T {
  return items[Math.floor(rng() * items.length)];
}

export function weightedPick<T>(items: readonly [number, T][], rng: () => number): T {
  const total = items.reduce((s, [w]) => s + w, 0);
  let r = rng() * total;
  for (const [w, item] of items) {
    r -= w;
    if (r <= 0) return item;
  }
  return items[items.length - 1][1];
}

export const clamp = (val: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, val));

// Extended Euclidean Algorithm for modular inverse mod TOTAL_BIG (10,000,000,000n)
// Prime factors of 10^10 are 2 and 5 -> valid multipliers are odd and not divisible by 5.
export function inverseModTotal(multiplier: bigint): bigint {
  let coeff = 0n;
  let nextCoeff = 1n;
  let div = TOTAL_BIG;
  let nextDiv = ((multiplier % TOTAL_BIG) + TOTAL_BIG) % TOTAL_BIG;
  while (nextDiv !== 0n) {
    const q = div / nextDiv;
    [div, nextDiv] = [nextDiv, div - q * nextDiv];
    [coeff, nextCoeff] = [nextCoeff, coeff - q * nextCoeff];
  }
  return ((coeff % TOTAL_BIG) + TOTAL_BIG) % TOTAL_BIG;
}

export function makeCoprimeMultiplier(seed: number): { mult: bigint; offset: bigint; inv: bigint } {
  const rng = randomFor(seed, 0x6b55193d);
  let m = 2 * Math.floor(rng() * 2_000_000_000) + 1;
  if (m % 5 === 0) m += 2;
  const mult = BigInt(m);
  const offset = BigInt(Math.floor(rng() * TOTAL_PAPERS));
  return { mult, offset, inv: inverseModTotal(mult) };
}

// 1-indexed bijective rank in 1..10,000,000,000
export function rankAtPerm(perm: { mult: bigint; offset: bigint }, paperId: number): number {
  const idx = BigInt(paperId - 1);
  return Number((perm.mult * idx + perm.offset) % TOTAL_BIG) + 1;
}

// O(1) inverse from rank (1..10^10) back to paperId
export function paperIdForRank(perm: { offset: bigint; inv: bigint }, rank: number): number {
  const r0 = BigInt(Math.max(0, Math.min(TOTAL_PAPERS - 1, rank - 1)));
  const diff = (((r0 - perm.offset) % TOTAL_BIG) + TOTAL_BIG) % TOTAL_BIG;
  const idx = (diff * perm.inv) % TOTAL_BIG;
  return Number(idx) + 1;
}

// Bijective Gifted Breakthrough Blocks over 10,000,000,000 papers
// Guarantees O(1) targeted rarity sampling across the entire 10B historical pool!
export const GIFT_MULT = 6_364_136_223n; // odd, ends in 3 => gcd(GIFT_MULT, 10^10) === 1
export const GIFT_OFFSET = 42_017n;
export const GIFT_INV = inverseModTotal(GIFT_MULT);

// [tier, startSlot, slotCount]
export const GIFT_BLOCKS: readonly [RarityTier, number, number][] = [
  [4, 0, 5_000], // 5,000 UR paradigm singularities
  [3, 5_000, 95_000], // 95,000 SSR best-paper classics
  [2, 100_000, 3_900_000], // 3.9M SR field landmarks
  [1, 4_000_000, 96_000_000], // 96M R peer-reviewed notables
];

export function giftSlotOf(paperId: number): number {
  const idx = BigInt(paperId - 1);
  return Number((GIFT_MULT * idx + GIFT_OFFSET) % TOTAL_BIG);
}

export function giftTierOf(paperId: number): RarityTier {
  const slot = giftSlotOf(paperId);
  for (const [tier, start, count] of GIFT_BLOCKS) {
    if (slot >= start && slot < start + count) return tier;
  }
  return 0;
}

export function paperIdInGiftBlock(tier: RarityTier, u: number): number {
  const clampedU = Math.max(0, Math.min(0.999999999, u));
  if (tier === 0) {
    const start = 100_000_000;
    const count = TOTAL_PAPERS - start;
    const slot = BigInt(start + Math.floor(clampedU * count));
    const diff = (((slot - GIFT_OFFSET) % TOTAL_BIG) + TOTAL_BIG) % TOTAL_BIG;
    return Number((diff * GIFT_INV) % TOTAL_BIG) + 1;
  }
  const block = GIFT_BLOCKS.find(b => b[0] === tier)!;
  const slot = BigInt(block[1] + Math.floor(clampedU * block[2]));
  const diff = (((slot - GIFT_OFFSET) % TOTAL_BIG) + TOTAL_BIG) % TOTAL_BIG;
  return Number((diff * GIFT_INV) % TOTAL_BIG) + 1;
}
