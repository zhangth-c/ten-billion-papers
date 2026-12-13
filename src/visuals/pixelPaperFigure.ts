import { RARITY_META } from '../data/eras.ts';
import type {
  FigureArchetype,
  Lang,
  MediumStyle,
  PaperCard,
  RarityTier,
} from '../data/types.ts';
import { randomFor } from '../engine/bigintRNG.ts';
import { encodeDoiSeal, sealToBits } from '../engine/doiSealCodec.ts';
import type { ShelfTier } from '../engine/packs.ts';
import { formatCitationsCompact } from '../state/citations.ts';

export const PX_W = 112;
export const PX_H = 68;

type RGB = [number, number, number];

const MEDIUM_PALETTES: Record<
  MediumStyle,
  { bg: RGB; sheet: RGB; sheetShade: RGB; border: RGB; ink: RGB; accent: RGB; secondary: RGB }
> = {
  clayTablet: {
    bg: [18, 16, 20],
    sheet: [176, 114, 72],
    sheetShade: [138, 84, 48],
    border: [96, 54, 30],
    ink: [54, 26, 12],
    accent: [242, 194, 112],
    secondary: [108, 62, 34],
  },
  papyrus: {
    bg: [16, 20, 26],
    sheet: [224, 198, 146],
    sheetShade: [194, 164, 110],
    border: [134, 104, 62],
    ink: [44, 32, 20],
    accent: [178, 56, 42],
    secondary: [46, 108, 122],
  },
  vellumCodex: {
    bg: [18, 16, 28],
    sheet: [236, 222, 190],
    sheetShade: [208, 190, 152],
    border: [148, 112, 54],
    ink: [36, 28, 42],
    accent: [196, 52, 68],
    secondary: [44, 92, 168],
  },
  royalFolio: {
    bg: [15, 19, 28],
    sheet: [242, 236, 220],
    sheetShade: [218, 208, 186],
    border: [122, 98, 64],
    ink: [26, 28, 36],
    accent: [182, 126, 38],
    secondary: [58, 92, 138],
  },
  classicJournal: {
    bg: [13, 18, 27],
    sheet: [244, 244, 238],
    sheetShade: [222, 224, 216],
    border: [112, 124, 142],
    ink: [22, 28, 38],
    accent: [37, 99, 235],
    secondary: [16, 152, 104],
  },
  bellMemo: {
    bg: [12, 18, 24],
    sheet: [232, 240, 234],
    sheetShade: [204, 218, 210],
    border: [82, 118, 112],
    ink: [20, 34, 38],
    accent: [14, 148, 136],
    secondary: [217, 119, 6],
  },
  arxivPreprint: {
    bg: [13, 17, 26],
    sheet: [248, 249, 252],
    sheetShade: [228, 232, 240],
    border: [138, 148, 168],
    ink: [20, 25, 36],
    accent: [185, 28, 28], // Iconic arXiv crimson stamp!
    secondary: [59, 130, 246],
  },
  conferenceOral: {
    bg: [14, 16, 30],
    sheet: [248, 247, 255],
    sheetShade: [226, 224, 244],
    border: [124, 92, 224],
    ink: [22, 20, 42],
    accent: [124, 58, 237],
    secondary: [236, 72, 153],
  },
  nobelMonograph: {
    bg: [18, 14, 24],
    sheet: [252, 246, 228],
    sheetShade: [234, 220, 184],
    border: [217, 158, 38],
    ink: [28, 22, 18],
    accent: [217, 119, 6],
    secondary: [190, 24, 93],
  },
};

class PixelBuf {
  data: Uint8ClampedArray;
  w: number;
  h: number;

  constructor(w = PX_W, h = PX_H) {
    this.w = w;
    this.h = h;
    this.data = new Uint8ClampedArray(w * h * 4);
  }

  set(x: number, y: number, rgb: RGB): void {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || ix >= this.w || iy < 0 || iy >= this.h) return;
    const o = (iy * this.w + ix) * 4;
    this.data[o] = rgb[0];
    this.data[o + 1] = rgb[1];
    this.data[o + 2] = rgb[2];
    this.data[o + 3] = 255;
  }

  rect(x0: number, y0: number, w: number, h: number, fill?: RGB | null, stroke?: RGB | null): void {
    const ix0 = Math.round(x0);
    const iy0 = Math.round(y0);
    const ix1 = ix0 + Math.round(w) - 1;
    const iy1 = iy0 + Math.round(h) - 1;
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const isEdge = x === ix0 || x === ix1 || y === iy0 || y === iy1;
        if (isEdge && stroke) this.set(x, y, stroke);
        else if (fill) this.set(x, y, fill);
      }
    }
  }

  line(x0: number, y0: number, x1: number, y1: number, rgb: RGB): void {
    let ix0 = Math.round(x0);
    let iy0 = Math.round(y0);
    const ix1 = Math.round(x1);
    const iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0);
    const sx = ix0 < ix1 ? 1 : -1;
    const dy = -Math.abs(iy1 - iy0);
    const sy = iy0 < iy1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      this.set(ix0, iy0, rgb);
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        ix0 += sx;
      }
      if (e2 <= dx) {
        err += dx;
        iy0 += sy;
      }
    }
  }

  circle(cx: number, cy: number, r: number, fill?: RGB | null, stroke?: RGB | null): void {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d <= r + 0.35) {
          if (stroke && d >= r - 0.85) this.set(cx + dx, cy + dy, stroke);
          else if (fill) this.set(cx + dx, cy + dy, fill);
        }
      }
    }
  }
}

function drawFigureArchetype(
  B: PixelBuf,
  arch: FigureArchetype,
  x0: number,
  y0: number,
  w: number,
  h: number,
  ink: RGB,
  acc: RGB,
  sec: RGB,
  seed: number
): void {
  const rng = randomFor(seed, 0x7712);
  const cx = x0 + Math.floor(w / 2);
  const cy = y0 + Math.floor(h / 2);

  switch (arch) {
    case 'transformerTowers': {
      // Iconic Vaswani 2017 Dual Encoder-Decoder Tower + Multi-Head Attention rays!
      const lx = x0 + 9;
      const rx = x0 + w - 21;
      for (let k = 0; k < 3; k++) {
        const by = y0 + h - 10 - k * 10;
        B.rect(lx, by, 12, 7, k === 1 ? acc : null, ink);
        B.rect(rx, by, 12, 7, k === 1 ? sec : null, ink);
      }
      // Cross-attention lines between Encoder top and Decoder middle
      B.line(lx + 12, y0 + 13, rx, y0 + 21, acc);
      B.line(lx + 12, y0 + 16, rx, y0 + 13, sec);
      B.line(lx + 6, y0 + h - 3, lx + 6, y0 + 6, ink);
      B.line(rx + 6, y0 + h - 3, rx + 6, y0 + 4, ink);
      break;
    }
    case 'scalingCurve': {
      // Log-log axes + power-law IsoFLOP descent lines
      B.line(x0 + 6, y0 + 5, x0 + 6, y0 + h - 5, ink);
      B.line(x0 + 6, y0 + h - 5, x0 + w - 5, y0 + h - 5, ink);
      for (let i = 0; i < w - 14; i++) {
        const px = x0 + 8 + i;
        const t = i / Math.max(1, w - 15);
        const py1 = y0 + 7 + Math.round(Math.pow(t, 0.58) * (h - 15));
        const py2 = y0 + 11 + Math.round(Math.pow(t, 0.72) * (h - 19));
        B.set(px, py1, acc);
        if (i % 2 === 0) B.set(px, py2, sec);
      }
      break;
    }
    case 'neuralMesh': {
      const cols = [x0 + 9, cx, x0 + w - 10];
      const rows = [y0 + 8, cy - 5, cy + 5, y0 + h - 8];
      for (const r1 of rows) {
        for (const r2 of [cy - 7, cy, cy + 7]) {
          B.line(cols[0], r1, cols[1], r2, sec);
          for (const r3 of [cy - 5, cy + 5]) {
            B.line(cols[1], r2, cols[2], r3, acc);
          }
        }
      }
      for (const r1 of rows) B.circle(cols[0], r1, 2, acc, ink);
      for (const r2 of [cy - 7, cy, cy + 7]) B.circle(cols[1], r2, 2, sec, ink);
      for (const r3 of [cy - 5, cy + 5]) B.circle(cols[2], r3, 2.2, acc, ink);
      break;
    }
    case 'cnnFeatureMaps': {
      // Pyramid feature slabs + ResNet identity skip arc!
      const boxes = [
        [x0 + 6, y0 + 8, 9, 22],
        [x0 + 19, y0 + 11, 8, 16],
        [x0 + 31, y0 + 13, 8, 12],
        [x0 + 43, y0 + 15, 7, 8],
      ];
      boxes.forEach(([bx, by, bw, bh], idx) => {
        B.rect(bx, by, bw, bh, idx % 2 === 0 ? acc : sec, ink);
      });
      // Residual +x arc over top
      B.line(x0 + 10, y0 + 7, x0 + 25, y0 + 3, acc);
      B.line(x0 + 25, y0 + 3, x0 + 45, y0 + 13, acc);
      break;
    }
    case 'diffusionNoise': {
      // Left noisy pixels -> middle structured -> right crisp star!
      for (let y = y0 + 6; y < y0 + h - 6; y += 2) {
        for (let x = x0 + 5; x < x0 + 18; x += 2) {
          if (rng() < 0.55) B.set(x, y, rng() < 0.5 ? acc : ink);
        }
      }
      B.line(x0 + 21, cy, x0 + 28, cy, ink);
      B.circle(x0 + w - 14, cy, 8, sec, ink);
      B.circle(x0 + w - 14, cy, 3, acc, null);
      break;
    }
    case 'rlMazePolicy': {
      // Grid board + policy path / Move 37 highlight stone
      for (let gx = x0 + 8; gx <= x0 + w - 8; gx += 7) B.line(gx, y0 + 5, gx, y0 + h - 5, sec);
      for (let gy = y0 + 5; gy <= y0 + h - 5; gy += 7) B.line(x0 + 8, gy, x0 + w - 8, gy, sec);
      B.circle(cx - 5, cy - 3, 2.5, ink, null);
      B.circle(cx + 4, cy + 3, 2.5, acc, ink);
      B.circle(cx + 2, cy - 5, 2.5, ink, null);
      break;
    }
    case 'turingTape': {
      // Segmented infinite tape + read/write triangular head
      const ty = cy - 4;
      B.rect(x0 + 4, ty, w - 8, 9, null, ink);
      for (let tx = x0 + 11; tx < x0 + w - 6; tx += 7) {
        B.line(tx, ty, tx, ty + 8, ink);
        if (((tx + seed) & 1) === 0) B.rect(tx - 4, ty + 3, 2, 3, acc, null);
      }
      // Head pointer above center cell
      B.line(cx - 4, ty - 6, cx + 4, ty - 6, sec);
      B.line(cx - 4, ty - 6, cx, ty - 1, sec);
      B.line(cx + 4, ty - 6, cx, ty - 1, sec);
      break;
    }
    case 'doubleHelix': {
      for (let i = 0; i < w - 12; i++) {
        const px = x0 + 6 + i;
        const ph = i * 0.28;
        const y1 = Math.round(cy + Math.sin(ph) * (h * 0.32));
        const y2 = Math.round(cy - Math.sin(ph) * (h * 0.32));
        if (i % 4 === 0) B.line(px, y1, px, y2, ink);
        B.set(px, y1, acc);
        B.set(px, y1 + 1, acc);
        B.set(px, y2, sec);
        B.set(px, y2 + 1, sec);
      }
      break;
    }
    case 'proteinFold': {
      let px = x0 + 8;
      let py = cy;
      for (let k = 0; k < 7; k++) {
        const nx = x0 + 8 + Math.round(((k + 1) / 7) * (w - 16));
        const ny = y0 + 7 + Math.round(rng() * (h - 14));
        B.line(px, py, nx, ny, k % 2 === 0 ? acc : sec);
        B.circle(nx, ny, 2.2, k % 2 === 0 ? sec : acc, ink);
        px = nx;
        py = ny;
      }
      break;
    }
    case 'crisprScissors': {
      for (let i = 0; i < w - 12; i++) {
        const px = x0 + 6 + i;
        if (i >= 20 && i <= 25) continue; // Cleaved locus gap!
        const ph = i * 0.25;
        B.set(px, Math.round(cy + Math.sin(ph) * 7), ink);
        B.set(px, Math.round(cy - Math.sin(ph) * 7), sec);
      }
      // Cas9 guide cleave cross at gap
      B.line(x0 + 24, y0 + 6, x0 + 33, y0 + h - 6, acc);
      B.line(x0 + 33, y0 + 6, x0 + 24, y0 + h - 6, acc);
      break;
    }
    case 'blackHoleRing': {
      B.circle(cx, cy, 12, acc, ink);
      B.circle(cx, cy + 2, 10, [253, 224, 71], null);
      B.circle(cx, cy, 6.2, [14, 16, 24], null);
      B.line(x0 + 5, cy + 1, x0 + w - 5, cy - 1, acc);
      break;
    }
    case 'spacetimeCone': {
      B.line(cx - 14, y0 + 5, cx + 14, y0 + h - 5, acc);
      B.line(cx + 14, y0 + 5, cx - 14, y0 + h - 5, acc);
      B.circle(cx, y0 + 6, 4, null, sec);
      B.circle(cx, y0 + h - 6, 4, null, sec);
      B.circle(cx, cy, 2, ink, null);
      break;
    }
    case 'feynmanDiagram': {
      B.line(x0 + 6, y0 + 7, x0 + 18, cy, ink);
      B.line(x0 + 6, y0 + h - 7, x0 + 18, cy, ink);
      // Wavy photon propagator
      for (let x = x0 + 18; x <= x0 + w - 18; x++) {
        const wy = Math.round(cy + Math.sin((x - x0) * 0.85) * 3);
        B.set(x, wy, acc);
      }
      B.line(x0 + w - 18, cy, x0 + w - 6, y0 + 7, sec);
      B.line(x0 + w - 18, cy, x0 + w - 6, y0 + h - 7, sec);
      break;
    }
    case 'quantumWave': {
      B.line(x0 + 5, cy, x0 + w - 5, cy, ink);
      for (let i = 0; i < w - 12; i++) {
        const t = (i / (w - 12)) * 2 - 1;
        const env = Math.exp(-t * t * 3.2);
        const wy = Math.round(cy - Math.sin(i * 0.65) * env * (h * 0.38));
        B.set(x0 + 6 + i, wy, acc);
        B.set(x0 + 6 + i, Math.round(cy - env * (h * 0.36)), sec);
      }
      break;
    }
    case 'euclideanProof': {
      B.circle(cx, cy, 12, null, sec);
      B.line(cx - 10, cy + 7, cx + 10, cy + 7, ink);
      B.line(cx - 10, cy + 7, cx - 3, cy - 9, ink);
      B.line(cx - 3, cy - 9, cx + 10, cy + 7, acc);
      break;
    }
    case 'celestialOrbits': {
      B.circle(cx - 3, cy, 3.2, acc, ink);
      for (let a = 0; a < 64; a++) {
        const rad = (a / 64) * Math.PI * 2;
        B.set(cx + Math.cos(rad) * 19, cy + Math.sin(rad) * 10, sec);
        if (a % 2 === 0) B.set(cx + Math.cos(rad) * 11, cy + Math.sin(rad) * 6, ink);
      }
      B.circle(cx + 16, cy + 2, 2, sec, ink);
      break;
    }
    case 'opticalPrism': {
      B.line(cx, y0 + 7, cx - 10, y0 + h - 7, ink);
      B.line(cx, y0 + 7, cx + 10, y0 + h - 7, ink);
      B.line(cx - 10, y0 + h - 7, cx + 10, y0 + h - 7, ink);
      B.line(x0 + 4, cy + 3, cx - 4, cy, ink);
      const rainbow: RGB[] = [
        [239, 68, 68],
        [245, 158, 11],
        [34, 197, 94],
        [59, 130, 246],
        [168, 85, 247],
      ];
      rainbow.forEach((col, i) => {
        B.line(cx + 4, cy - 1 + i * 0.6, x0 + w - 4, y0 + 8 + i * 4, col);
      });
      break;
    }
    case 'evolutionTree': {
      // Darwin's branching coral tree
      B.line(cx, y0 + h - 4, cx, cy + 4, ink);
      B.line(cx, cy + 4, cx - 12, cy - 5, ink);
      B.line(cx, cy + 4, cx + 12, cy - 5, ink);
      B.line(cx - 12, cy - 5, cx - 18, y0 + 6, acc);
      B.line(cx - 12, cy - 5, cx - 6, y0 + 6, sec);
      B.line(cx + 12, cy - 5, cx + 5, y0 + 6, acc);
      B.line(cx + 12, cy - 5, cx + 19, y0 + 6, sec);
      break;
    }
    case 'cuneiformGrid': {
      for (let col = x0 + 8; col < x0 + w - 8; col += 11) {
        B.line(col, y0 + 5, col, y0 + h - 5, sec);
        for (let row = y0 + 8; row < y0 + h - 7; row += 6) {
          B.rect(col + 2, row, 3, 2, ink, null);
          B.line(col + 4, row + 1, col + 8, row + 1, acc);
        }
      }
      break;
    }
    case 'singularityCore': {
      B.circle(cx, cy, 11, null, sec);
      B.circle(cx, cy, 5, acc, ink);
      for (let k = 0; k < 6; k++) {
        const ang = (k / 6) * Math.PI * 2;
        const nx = cx + Math.cos(ang) * 16;
        const ny = cy + Math.sin(ang) * 11;
        B.line(cx, cy, nx, ny, sec);
        B.circle(nx, ny, 2, k % 2 === 0 ? acc : sec, ink);
      }
      break;
    }
    default: {
      // Geometric / network / lattice / clinical / spectrum clean diagrams for remaining archetypes
      B.line(x0 + 6, y0 + h - 6, x0 + w - 6, y0 + h - 6, ink);
      B.line(x0 + 6, y0 + 6, x0 + 6, y0 + h - 6, ink);
      const pts: [number, number][] = [];
      for (let k = 0; k < 6; k++) {
        const px = x0 + 10 + Math.round((k / 5) * (w - 20));
        const py = y0 + 8 + Math.round(rng() * (h - 16));
        pts.push([px, py]);
      }
      for (let k = 0; k < pts.length - 1; k++) {
        B.line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], k % 2 === 0 ? acc : sec);
        B.circle(pts[k][0], pts[k][1], 2, acc, ink);
      }
      B.circle(pts[pts.length - 1][0], pts[pts.length - 1][1], 2.2, sec, ink);
      break;
    }
  }
}

export function renderPixelPaperBuffer(card: PaperCard, animTick = 0): ImageData {
  const B = new PixelBuf(PX_W, PX_H);
  const pal = MEDIUM_PALETTES[card.mediumStyle] ?? MEDIUM_PALETTES.arxivPreprint;

  // 1. Dark scholarly desk mat background with subtle pixel vignette
  for (let y = 0; y < PX_H; y++) {
    for (let x = 0; x < PX_W; x++) {
      const edge = x < 3 || x >= PX_W - 3 || y < 3 || y >= PX_H - 3;
      B.set(x, y, edge ? [8, 11, 18] : pal.bg);
    }
  }

  // 2. Drop shadow + Manuscript / Front-Page Sheet (`x: 10..101, y: 4..63`)
  B.rect(12, 6, 90, 59, [6, 8, 14], null);
  B.rect(10, 4, 90, 59, pal.sheet, pal.border);
  // Subtle right/bottom page stack thickness
  B.line(100, 6, 100, 63, pal.sheetShade);
  B.line(11, 63, 100, 63, pal.sheetShade);

  // Iconic red arXiv vertical side stamp on left margin for arXiv preprints!
  if (card.mediumStyle === 'arxivPreprint') {
    for (let sy = 14; sy <= 52; sy += 2) {
      B.set(13, sy, pal.accent);
    }
  }

  // Nobel / Gold tier shimmering corner border
  if (card.tier >= 3 || card.mediumStyle === 'nobelMonograph') {
    const glint: RGB =
      card.tier === 4 && animTick % 2 === 1 ? [244, 114, 182] : [250, 204, 21];
    B.rect(11, 5, 88, 57, null, glint);
  }

  // 3. Pixel Title Header Bars (`y: 8..15`)
  B.rect(18, 8, 58, 2, pal.ink, null);
  B.rect(18, 12, 42, 2, pal.accent, null);
  // Top-right miniature Venue/Tier seal stamp
  B.rect(82, 8, 13, 6, pal.accent, pal.border);

  // 4. Two-column academic layout: Left column miniature text lines (`x: 17..38`), Right Figure 1 (`x: 42..95, y: 18..57`)
  for (let ly = 19; ly <= 55; ly += 4) {
    const lw = 14 + ((ly * 7 + card.paperId) % 8);
    B.rect(17, ly, Math.min(21, lw), 1, ly % 8 === 3 ? pal.secondary : pal.ink, null);
    B.rect(17, ly + 2, Math.min(19, lw - 2), 1, pal.sheetShade, null);
  }

  // Figure 1 crisp framed viewport
  B.rect(42, 18, 53, 39, pal.sheetShade, pal.border);
  B.rect(43, 19, 51, 37, pal.sheet, null);

  drawFigureArchetype(
    B,
    card.figure,
    43,
    19,
    51,
    37,
    pal.ink,
    pal.accent,
    pal.secondary,
    card.paperId
  );

  return new ImageData(B.data, PX_W, PX_H);
}

export const PUB_PLATE_IDS = [
  'pub_ancient_clay',
  'pub_bamboo_scroll',
  'pub_medieval_codex',
  'pub_renaissance_folio',
  'pub_patent_blueprint',
  'pub_patent_chip',
  'pub_great_book',
  'pub_ai_transformer',
  'pub_cv_diffusion',
  'pub_rl_agents',
  'pub_cs_systems',
  'pub_pure_math',
  'pub_quantum_phys',
  'pub_relativity_cosmos',
  'pub_mol_genetics',
  'pub_evol_earth',
  'pub_chem_materials',
  'pub_med_clinical',
  'pub_public_health',
  'pub_neuro_brain',
  'pub_econ_inequality',
  'pub_soc_ideology',
  'pub_psych_media',
  'pub_law_rights',
  'pub_anthro_ecology',
  'pub_rosetta_lang',
  'pub_weird_arxiv',
  'pub_aero_mech',
  'pub_arch_civil',
  'pub_agro_food',
  'pub_ocean_geo',
  'pub_finance_market',
  'pub_arts_music',
  'pub_history_strat',
  'pub_cyber_crypto',
] as const;

export type PubPlateId = (typeof PUB_PLATE_IDS)[number];

const DISCIPLINE_TO_PLATE: Record<string, PubPlateId> = {
  // 1. AI & Computing (12)
  cs_nlp: 'pub_ai_transformer',
  cs_cv: 'pub_cv_diffusion',
  cs_hci: 'pub_cv_diffusion',
  cs_rl: 'pub_rl_agents',
  cs_robo: 'pub_aero_mech',
  cs_sys: 'pub_cs_systems',
  cs_ir: 'pub_cs_systems',
  cs_se: 'pub_cs_systems',
  cs_theory: 'pub_cyber_crypto',
  cs_sec: 'pub_cyber_crypto',
  cs_bio: 'pub_mol_genetics',
  arxiv_weird: 'pub_weird_arxiv',

  // 2. Math & Physics (12)
  math_pure: 'pub_pure_math',
  math_prob: 'pub_pure_math',
  math_opt: 'pub_pure_math',
  math_comb: 'pub_pure_math',
  math_dyn: 'pub_ocean_geo',
  phys_quant: 'pub_quantum_phys',
  phys_cond: 'pub_quantum_phys',
  phys_opt: 'pub_quantum_phys',
  phys_soft: 'pub_chem_materials',
  phys_rel: 'pub_relativity_cosmos',
  phys_astro: 'pub_relativity_cosmos',
  phys_nuc: 'pub_relativity_cosmos',

  // 3. Engineering, Architecture & Design (12)
  eng_mech: 'pub_aero_mech',
  eng_aero: 'pub_aero_mech',
  eng_auto: 'pub_aero_mech',
  eng_nav: 'pub_ocean_geo',
  eng_elec: 'pub_patent_chip',
  eng_tele: 'pub_cs_systems',
  eng_enrg: 'pub_chem_materials',
  eng_chem: 'pub_chem_materials',
  eng_civil: 'pub_arch_civil',
  arch_urb: 'pub_arch_civil',
  ind_des: 'pub_arts_music',
  eng_bme: 'pub_neuro_brain',

  // 4. Life & Medicine (13)
  bio_mol: 'pub_mol_genetics',
  bio_cell: 'pub_mol_genetics',
  bio_micr: 'pub_med_clinical',
  bio_imm: 'pub_med_clinical',
  med_clin: 'pub_med_clinical',
  med_surg: 'pub_med_clinical',
  med_phar: 'pub_chem_materials',
  med_ped: 'pub_med_clinical',
  med_psyc: 'pub_neuro_brain',
  bio_neuro: 'pub_neuro_brain',
  pub_health: 'pub_public_health',
  bio_evol: 'pub_evol_earth',
  agr_food: 'pub_agro_food',

  // 5. Earth & Chemistry (10)
  chem_org: 'pub_chem_materials',
  chem_phys: 'pub_chem_materials',
  chem_inor: 'pub_chem_materials',
  mat_sci: 'pub_chem_materials',
  earth_clim: 'pub_evol_earth',
  earth_oce: 'pub_ocean_geo',
  earth_geo: 'pub_ocean_geo',
  earth_hyd: 'pub_ocean_geo',
  earth_pla: 'pub_relativity_cosmos',
  for_ecol: 'pub_anthro_ecology',

  // 6. Economics, Finance & Management (10)
  econ_pol: 'pub_econ_inequality',
  econ_game: 'pub_econ_inequality',
  econ_dev: 'pub_econ_inequality',
  econ_beh: 'pub_econ_inequality',
  econ_urb: 'pub_arch_civil',
  fin_mkt: 'pub_finance_market',
  econ_mac: 'pub_finance_market',
  econ_int: 'pub_finance_market',
  acct_aud: 'pub_finance_market',
  mgmt_org: 'pub_finance_market',

  // 7. Society, Law & Governance (11)
  soc_ideo: 'pub_soc_ideology',
  soc_net: 'pub_soc_ideology',
  pol_gov: 'pub_law_rights',
  int_rel: 'pub_history_strat',
  edu_ped: 'pub_soc_ideology',
  dem_geo: 'pub_public_health',
  psych_behav: 'pub_psych_media',
  comm_jour: 'pub_psych_media',
  law_rights: 'pub_law_rights',
  crim_pen: 'pub_law_rights',
  anthro_ecol: 'pub_anthro_ecology',

  // 8. Humanities, History & Arts (10)
  phil_logic: 'pub_great_book',
  eth_bio: 'pub_law_rights',
  ling_hist: 'pub_rosetta_lang',
  arch_ant: 'pub_history_strat',
  hist_wor: 'pub_history_strat',
  hist_sci: 'pub_renaissance_folio',
  lit_poet: 'pub_great_book',
  art_aes: 'pub_arts_music',
  mus_acou: 'pub_arts_music',
  film_med: 'pub_arts_music',
};

const EAST_ASIAN_RE =
  /九章算术|齐民要术|伤寒|营造法式|梦溪笔谈|数书九章|论语|史记|孙子兵法|本草纲目|天工开物|资治通鉴|文心雕龙|律学新说|考古图|蔡伦|张仲景|秦九韶|沈括|贾思勰|孔子|司马迁|朱载堉|李时珍/;

export function resolvePublicationPlateId(card: PaperCard): PubPlateId {
  // 1. Patents: Industrial cyanotype mechanical blueprint vs. modern wafer/laser specification
  if (card.workKind === 'patent') {
    if (card.year < 1948) return 'pub_patent_blueprint';
    const isChipOrOptoPatent = [
      'cs_nlp',
      'cs_cv',
      'cs_rl',
      'cs_sys',
      'cs_theory',
      'cs_sec',
      'cs_hci',
      'cs_ir',
      'mat_sci',
      'eng_elec',
      'eng_tele',
      'eng_auto',
      'phys_quant',
      'phys_opt',
      'phys_astro',
    ].includes(card.disciplineId);
    return isChipOrOptoPatent ? 'pub_patent_chip' : 'pub_patent_blueprint';
  }

  // 2. Ancient & Medieval Ages (< 1450 CE)
  if (card.year < 1450) {
    if (EAST_ASIAN_RE.test(`${card.titleZh} ${card.annotationZh}`)) {
      return 'pub_bamboo_scroll';
    }
    if (!card.isFamous && card.year < 1300 && card.paperId % 5 === 1) {
      return 'pub_bamboo_scroll';
    }
    if (card.year < 500) {
      if (card.disciplineId === 'ling_hist') return 'pub_rosetta_lang';
      return 'pub_ancient_clay';
    }
    return 'pub_medieval_codex';
  }

  // 3. Renaissance & Scientific Revolution (1450 – 1750)
  if (card.year < 1750) {
    if (EAST_ASIAN_RE.test(`${card.titleZh} ${card.annotationZh}`)) {
      return 'pub_bamboo_scroll';
    }
    if (['soc_ideo', 'law_rights'].includes(card.disciplineId)) {
      return card.disciplineId === 'law_rights' ? 'pub_law_rights' : 'pub_soc_ideology';
    }
    if (card.workKind === 'book' && card.paperId % 3 === 0) {
      return 'pub_great_book';
    }
    return 'pub_renaissance_folio';
  }

  // 4. Classic & Modern Books / Monographs & Pre-Double-Helix / Pre-Broadcast Safeguards
  if (card.disciplineId === 'bio_mol' && card.year < 1944) {
    return 'pub_evol_earth';
  }
  if (card.disciplineId === 'psych_behav' && card.year < 1928) {
    return 'pub_neuro_brain';
  }
  if (card.workKind === 'book') {
    if (card.disciplineId === 'phil_logic' || (!card.isFamous && card.paperId % 3 === 0)) {
      return 'pub_great_book';
    }
  }

  // 5. Discipline-specific 16-bit illustration plate across all 30 fields
  return DISCIPLINE_TO_PLATE[card.disciplineId] ?? 'pub_ai_transformer';
}

const plateImageCache = new Map<PubPlateId, HTMLImageElement>();
const plateWaiters = new Map<PubPlateId, Set<() => void>>();

function getOrLoadPlateImage(plateId: PubPlateId, onReady?: () => void): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  let img = plateImageCache.get(plateId);
  if (!img) {
    img = new Image();
    img.decoding = 'async';
    plateImageCache.set(plateId, img);
    plateWaiters.set(plateId, new Set());
    img.onload = () => {
      const listeners = plateWaiters.get(plateId);
      if (listeners) {
        listeners.forEach(fn => fn());
        listeners.clear();
      }
    };
    img.src = `./assets/${plateId}.png`;
  }
  if (img.complete && img.naturalWidth > 0) {
    return img;
  }
  if (onReady) {
    let set = plateWaiters.get(plateId);
    if (!set) {
      set = new Set();
      plateWaiters.set(plateId, set);
    }
    set.add(onReady);
  }
  return null;
}

export function preloadPublicationPlates(): void {
  if (typeof Image === 'undefined') return;
  for (const pid of PUB_PLATE_IDS) {
    getOrLoadPlateImage(pid);
  }
}
preloadPublicationPlates();

function drawPlateRarityOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  card: PaperCard,
  animTick: number
): void {
  const tierHex = RARITY_META[card.tier].colorHex;
  ctx.save();
  // Crisp 1px pixel frame accented by rarity tier
  ctx.strokeStyle = card.tier >= 1 ? tierHex : 'rgba(148, 163, 184, 0.38)';
  ctx.lineWidth = card.tier >= 3 ? 2 : 1;
  ctx.strokeRect(1, 1, w - 2, h - 2);

  // SSR & UR animated pixel corner glints & sparkles
  if (card.tier >= 3) {
    const sparkleColors =
      card.tier === 4
        ? ['#fde047', '#f472b6', '#38bdf8', '#34d399']
        : ['#fde047', '#fbbf24', '#fffbeb'];
    const pts: [number, number][] = [
      [10, 10],
      [w - 11, 12],
      [14, h - 11],
      [w - 13, h - 12],
      [Math.round(w * 0.28), 11],
      [Math.round(w * 0.74), h - 10],
    ];
    pts.forEach(([sx, sy], idx) => {
      if ((idx + animTick) % 2 !== 0 && card.tier < 4) return;
      ctx.fillStyle = sparkleColors[(idx + animTick) % sparkleColors.length];
      const r = (idx + animTick) % 3 === 0 ? 2 : 1;
      ctx.fillRect(sx - r, sy, r * 2 + 1, 1);
      ctx.fillRect(sx, sy - r, 1, r * 2 + 1);
    });
  }
  ctx.restore();
}

export function paintPixelPaper(canvas: HTMLCanvasElement, card: PaperCard, animTick = 0): void {
  const plateId = resolvePublicationPlateId(card);
  canvas.dataset.paperKey = card.key;

  const img = getOrLoadPlateImage(plateId, () => {
    if (canvas.dataset.paperKey === card.key) {
      paintPixelPaper(canvas, card, animTick);
    }
  });

  if (img) {
    const W = 192;
    const H = 116;
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0, W, H);
    drawPlateRarityOverlay(ctx, W, H, card, animTick);
    return;
  }

  // Immediate synchronous fallback while asset finishes loading (or in headless tests)
  canvas.width = PX_W;
  canvas.height = PX_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.putImageData(renderPixelPaperBuffer(card, animTick), 0, 0);
}

// Crisp 44x52 Pixel Pack Envelope / Scroll / Folio Renderer for Grant Board & Tray
export function paintPixelPackIcon(
  canvas: HTMLCanvasElement,
  medium: MediumStyle,
  shelf: ShelfTier
): void {
  const W = 44;
  const H = 52;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;

  const B = new PixelBuf(W, H);
  const pal = MEDIUM_PALETTES[medium] ?? MEDIUM_PALETTES.arxivPreprint;
  const shelfRim: Record<ShelfTier, RGB> = {
    normal: [127, 142, 163],
    blue: [59, 130, 246],
    purple: [168, 85, 247],
    gold: [245, 158, 11],
  };

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) B.set(x, y, [12, 16, 24]);
  }
  B.rect(6, 4, 32, 44, pal.sheet, shelfRim[shelf]);
  B.rect(7, 5, 30, 42, null, pal.border);
  // Ribbon band across packet
  B.rect(6, 18, 32, 7, shelfRim[shelf], pal.border);
  // Wax / GPU seal emblem in center
  B.circle(22, 21, 5, pal.accent, [254, 240, 138]);
  // Title lines
  B.rect(11, 10, 22, 2, pal.ink, null);
  B.rect(13, 13, 18, 1, pal.secondary, null);
  B.rect(11, 31, 22, 2, pal.sheetShade, null);
  B.rect(11, 35, 18, 2, pal.sheetShade, null);
  B.rect(11, 39, 20, 2, pal.sheetShade, null);

  ctx.putImageData(new ImageData(B.data, W, H), 0, 0);
}

const CJK_SANS_STACK =
  '"Inter", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
const CJK_TITLE_STACK =
  '"Space Grotesk", "Inter", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
const CJK_MONO_STACK =
  '"JetBrains Mono", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", monospace';

export function fitCanvasSingleLine(
  ctx: Pick<CanvasRenderingContext2D, 'measureText'>,
  text: string,
  maxWidth: number
): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean || ctx.measureText(clean).width <= maxWidth) return clean;
  const chars = Array.from(clean);
  let lo = 0;
  let hi = chars.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    const candidate = `${chars.slice(0, mid).join('').trimEnd()}…`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }
  return lo > 0 ? `${chars.slice(0, lo).join('').trimEnd()}…` : '…';
}

export function wrapCanvasLines(
  ctx: Pick<CanvasRenderingContext2D, 'measureText'>,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized || maxLines <= 0) return [];

  // Hybrid CJK + Latin tokenizer: keeps ASCII words intact while allowing per-character wrapping
  // on CJK text (even when mixed with spaces/numbers/English) and binding CJK opening/closing punctuation.
  const tokens =
    normalized.match(
      /\s+|[（《「『【“‘〈]*(?:[A-Za-z0-9_@#%$€£¥+='’-]+(?:[./:-][A-Za-z0-9_]+)*|[^\s])[，。、；：？！）》」』】”’〉%‰]*/gu
    ) ?? Array.from(normalized);

  const lines: string[] = [];
  let cur = '';
  let truncated = false;

  const pushLine = (line: string): boolean => {
    lines.push(line.trimEnd());
    return lines.length >= maxLines;
  };

  for (const tok of tokens) {
    if (tok.trim() === '') {
      if (cur && !cur.endsWith(' ')) {
        cur += ' ';
      }
      continue;
    }

    // Split any single oversized token by code point so no line can ever exceed maxWidth
    if (ctx.measureText(tok).width > maxWidth) {
      for (const ch of Array.from(tok)) {
        const cand = cur + ch;
        if (!cur || ctx.measureText(cand).width <= maxWidth) {
          cur = cand;
        } else {
          if (pushLine(cur)) {
            truncated = true;
            cur = '';
            break;
          }
          cur = ch;
        }
      }
      if (truncated) break;
      continue;
    }

    const candidate = cur + tok;
    if (!cur) {
      cur = tok;
    } else if (ctx.measureText(candidate).width <= maxWidth) {
      cur = candidate;
    } else {
      if (pushLine(cur)) {
        truncated = true;
        cur = '';
        break;
      }
      cur = tok;
    }
  }

  if (!truncated && cur.trim()) {
    lines.push(cur.trimEnd());
  }

  if (truncated && lines.length > 0) {
    const lastIdx = lines.length - 1;
    let last = lines[lastIdx].replace(/[，、；：,.!?;:\s]+$/u, '');
    while (last.length > 0 && ctx.measureText(`${last}…`).width > maxWidth) {
      const cps = Array.from(last);
      cps.pop();
      last = cps.join('').trimEnd();
    }
    lines[lastIdx] = last ? `${last}…` : '…';
  }

  return lines;
}

// Renders a 600x840 Shareable Paper Front-Page PNG embedded with a scannable 12x12 binary pixel DOI Seal!
export function renderSharePaperPng(
  card: PaperCard,
  liveCitations: number,
  lang: Lang
): { dataUrl: string; sealCode: string } {
  const zh = lang === 'zh';
  const sealCode = encodeDoiSeal(card.paperId, card.grade);
  const bits = sealToBits(sealCode);

  const W = 600;
  const H = 840;
  const padX = 38;
  const fullTextW = W - padX * 2; // 524px

  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;

  const tierHex = RARITY_META[card.tier].colorHex;

  // Outer frame
  ctx.fillStyle = '#0b0e16';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = tierHex;
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, W - 24, H - 24);

  ctx.fillStyle = '#131926';
  ctx.fillRect(20, 20, W - 40, H - 40);

  // Top Header Strip
  ctx.fillStyle = tierHex;
  ctx.font = `bold 20px ${CJK_MONO_STACK}`;
  ctx.fillText(
    fitCanvasSingleLine(
      ctx,
      `${card.tierKey} · SCORE ${card.score} · ${zh ? card.disciplineNameZh : card.disciplineNameEn}`,
      fullTextW
    ),
    padX,
    58
  );

  ctx.fillStyle = '#8a96ad';
  ctx.font = `600 14px ${CJK_MONO_STACK}`;
  ctx.fillText(
    fitCanvasSingleLine(ctx, `10 BILLION PAPERS · ID #${card.paperId.toLocaleString()}`, fullTextW),
    padX,
    82
  );

  // Crisp Pixel Publication Illustration (448 x 272)
  const plateId = resolvePublicationPlateId(card);
  const plateImg = getOrLoadPlateImage(plateId);
  ctx.imageSmoothingEnabled = false;
  if (plateImg) {
    ctx.drawImage(plateImg, 76, 98, PX_W * 4, PX_H * 4);
  } else {
    const figCanvas = document.createElement('canvas');
    paintPixelPaper(figCanvas, card, 0);
    ctx.drawImage(figCanvas, 76, 98, PX_W * 4, PX_H * 4);
  }
  ctx.strokeStyle = tierHex;
  ctx.lineWidth = 2;
  ctx.strokeRect(76, 98, PX_W * 4, PX_H * 4);

  // Paper Title
  ctx.fillStyle = '#f3efe6';
  ctx.font = `bold 21px ${CJK_TITLE_STACK}`;
  const titleLines = wrapCanvasLines(ctx, zh ? card.titleZh : card.titleEn, fullTextW, 3);
  let yCursor = 402;
  for (const line of titleLines) {
    ctx.fillText(line, padX, yCursor);
    yCursor += 27;
  }

  // Authors & Hypothetical Venue (pixel-measured single-line clamp so CJK never overflows right border)
  ctx.fillStyle = '#e0a646';
  ctx.font = `600 15px ${CJK_SANS_STACK}`;
  ctx.fillText(
    fitCanvasSingleLine(ctx, `${zh ? '作者' : 'Author'}: ${card.authors}`, fullTextW),
    padX,
    yCursor + 4
  );
  ctx.fillStyle = '#94a3b8';
  ctx.font = `500 13.5px ${CJK_MONO_STACK}`;
  ctx.fillText(
    fitCanvasSingleLine(ctx, `${card.venue} · ${zh ? card.gradeLabelZh : card.gradeLabelEn}`, fullTextW),
    padX,
    yCursor + 25
  );

  // Citation Impact Box
  const boxY = 532;
  const boxInnerW = fullTextW - 32;
  ctx.fillStyle = '#1b2334';
  ctx.fillRect(padX, boxY, fullTextW, 62);
  ctx.strokeStyle = '#334155';
  ctx.strokeRect(padX, boxY, fullTextW, 62);

  ctx.fillStyle = '#34d399';
  ctx.font = `bold 18px ${CJK_MONO_STACK}`;
  const citHeadline = zh
    ? `引用数: ${formatCitationsCompact(liveCitations, 'zh')} (+${card.impactRate}/刻)`
    : `Cited by ${formatCitationsCompact(liveCitations, 'en')} (+${card.impactRate}/tick)`;
  ctx.fillText(fitCanvasSingleLine(ctx, citHeadline, boxInnerW), padX + 16, boxY + 25);

  ctx.fillStyle = '#cbd5e1';
  const axesSummary = card.axes
    .map(a => `${zh ? a.shortZh : a.shortEn}:${a.score}`)
    .join(zh ? ' ' : '  ');
  for (const sz of [13, 12, 11, 10.5]) {
    ctx.font = `600 ${sz}px ${CJK_MONO_STACK}`;
    if (ctx.measureText(axesSummary).width <= boxInnerW) break;
  }
  ctx.fillText(fitCanvasSingleLine(ctx, axesSummary, boxInnerW), padX + 16, boxY + 47);

  // DOI Seal geometry computed upfront so left text column strictly respects a 26px gutter before the white quiet zone
  const cell = 9;
  const sealSize = 14 * cell; // 126x126
  const sx0 = W - padX - sealSize; // 436
  const sy0 = 620;
  const quietPad = 6; // quiet zone starts at x = 430
  const textColMaxW = sx0 - quietPad - 26 - padX; // 366px (x: 38..404, leaving 26px clear margin before QR quiet zone)

  // Abstract + Annotation excerpt (hard-clipped to left column so glyphs can never intrude into QR quiet zone)
  ctx.save();
  ctx.beginPath();
  ctx.rect(padX - 2, 606, sx0 - quietPad - 16 - (padX - 2), 156);
  ctx.clip();

  ctx.fillStyle = '#c6cfdf';
  ctx.font = `400 13.5px ${CJK_SANS_STACK}`;
  const absLines = wrapCanvasLines(ctx, zh ? card.abstractZh : card.abstractEn, textColMaxW, 3);
  absLines.forEach((ln, idx) => {
    ctx.fillText(ln, padX, 628 + idx * 20);
  });

  ctx.fillStyle = '#94a3b8';
  ctx.font = `${zh ? '400' : 'italic'} 12.5px ${CJK_SANS_STACK}`;
  const annLines = wrapCanvasLines(ctx, zh ? card.annotationZh : card.annotationEn, textColMaxW, 3);
  annLines.forEach((ln, idx) => {
    ctx.fillText(ln, padX, 696 + idx * 18);
  });

  ctx.restore();

  // 12x12 Binary Pixel Matrix DOI Seal (14x14 with 1-cell solid black finder border for readDoiSealFromImage!)
  // White quiet zone around black finder border
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(sx0 - quietPad, sy0 - quietPad, sealSize + quietPad * 2, sealSize + quietPad * 2);
  // Solid black border (lum < 75 so flood-fill scanner locks onto exact bounding box!)
  ctx.fillStyle = '#080a0f';
  ctx.fillRect(sx0, sy0, sealSize, sealSize);

  for (let r = 0; r < 12; r++) {
    for (let col = 0; col < 12; col++) {
      const bitIdx = r * 12 + col;
      const bit = bitIdx < 125 ? bits[bitIdx] : (r + col) % 2;
      ctx.fillStyle = bit ? '#080a0f' : '#f8fafc';
      ctx.fillRect(sx0 + (col + 1) * cell, sy0 + (r + 1) * cell, cell, cell);
    }
  }

  // Bottom Seal Code Footer
  ctx.fillStyle = '#e0a646';
  ctx.font = `bold 14px ${CJK_MONO_STACK}`;
  ctx.fillText(fitCanvasSingleLine(ctx, `DOI SEAL: ${sealCode}`, fullTextW), padX, 792);

  return { dataUrl: c.toDataURL('image/png'), sealCode };
}
