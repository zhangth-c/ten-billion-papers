#!/usr/bin/env python3
"""
Batch Pixel-Art Publication Illustration Generator for 10 Billion Papers.
Loads OPENAI_API_KEY from ~/.bash_profile (never printing it) and generates
27 rich 16-bit pixel-art publication / book / patent plates spanning all historical
ages and all 30 disciplines (including social sciences, political economy, ideology,
psychology, law, anthropology, and public health), quantized cleanly to crisp
192x116 pixel art in public/assets/pub_*.png.
"""

from __future__ import annotations

import base64
import concurrent.futures
import json
import os
import re
import subprocess
import time
from pathlib import Path
from typing import Any

import httpx
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
CACHE_DIR = ROOT / "scripts" / ".asset_cache"
OUT_DIR = ROOT / "public" / "assets"

STYLE_PUB = (
    "Authentic 16-bit / 32-bit retro pixel art close-up tabletop illustration for an academic "
    "collection game (VA-11 Hall-A, Octopath, and Stardew pixel art aesthetic), crisp pixel clusters, "
    "clean pixel dithering, rich atmospheric lighting, cohesive color palette, centered focal composition "
    "filling the frame, NO readable text, NO letters, NO watermark."
)


def load_openai_api_key() -> str:
    key = os.environ.get("OPENAI_API_KEY", "").strip()
    if key:
        return key
    for profile in ["~/.bash_profile", "~/.zshrc", "~/.bashrc", "~/.profile"]:
        expanded = os.path.expanduser(profile)
        if os.path.exists(expanded):
            try:
                out = subprocess.check_output(
                    ["bash", "-lc", f"source {expanded} >/dev/null 2>&1; printf '%s' \"$OPENAI_API_KEY\""],
                    stderr=subprocess.DEVNULL,
                    timeout=5,
                ).decode("utf-8").strip()
                if out:
                    return out
            except Exception:
                pass
            try:
                text = Path(expanded).read_text(encoding="utf-8", errors="ignore")
                m = re.search(r'^\s*(?:export\s+)?OPENAI_API_KEY\s*=\s*["\']?([^"\'\s#]+)["\']?', text, re.M)
                if m:
                    return m.group(1).strip()
            except Exception:
                pass
    raise RuntimeError("Could not find OPENAI_API_KEY in environment or ~/.bash_profile")


PUB_PLATES_SPEC: list[dict[str, str]] = [
    # === Historical Ages, Books & Patents (7) ===
    {
        "id": "pub_ancient_clay",
        "prompt": (
            f"{STYLE_PUB} Ancient Mesopotamian terracotta cuneiform clay tablet and unrolled Egyptian "
            "papyrus scroll showing geometric right-triangle diagrams, bronze reed stylus, lapis lazuli seal "
            "cylinder, and warm flickering terracotta oil lamp on a carved stone desk."
        ),
    },
    {
        "id": "pub_bamboo_scroll",
        "prompt": (
            f"{STYLE_PUB} Classical East Asian tied bamboo-slip scroll unrolled across a dark rosewood scholar "
            "desk alongside red-and-black ivory counting rods, jade paperweight, vermilion ink seal stamp, "
            "and warm lantern glow."
        ),
    },
    {
        "id": "pub_medieval_codex",
        "prompt": (
            f"{STYLE_PUB} Open medieval gold-leaf illuminated vellum codex on an oak lectern showing colorful "
            "geometric optical ray diagrams and celestial circles, beside a brass astrolabe, quill pen, and "
            "dripping beeswax candle."
        ),
    },
    {
        "id": "pub_renaissance_folio",
        "prompt": (
            f"{STYLE_PUB} Open Renaissance copperplate-engraved royal folio tome displaying heliocentric "
            "planetary orbits and intricate botanical-anatomical sketches, flanked by a brass refracting "
            "spyglass, compass dividers, and crimson wax seal."
        ),
    },
    {
        "id": "pub_patent_blueprint",
        "prompt": (
            f"{STYLE_PUB} Prussian-blue cyanotype mechanical invention patent blueprint unrolled on an "
            "engineer drafting table, showing crisp white cross-section diagrams of interlocking brass gears, "
            "steam piston valves, brass calipers, and a golden patent ribbon medallion."
        ),
    },
    {
        "id": "pub_patent_chip",
        "prompt": (
            f"{STYLE_PUB} Modern high-tech invention patent folio on a sleek dark lab desk: glowing iridescent "
            "silicon microprocessor wafer, cyan laser beam schematic diagram, golden circuit traces, and "
            "embossed gold patent seal."
        ),
    },
    {
        "id": "pub_great_book",
        "prompt": (
            f"{STYLE_PUB} Monumental open burgundy-leather and gold-tooled hardcover treatise book on a "
            "mahogany library desk, silk ribbon bookmark, fountain pen, brass reading lamp casting warm "
            "golden light over crisp illustrated pages."
        ),
    },

    # === AI, Computing, Math & Natural Sciences (10) ===
    {
        "id": "pub_ai_transformer",
        "prompt": (
            f"{STYLE_PUB} Futuristic AI research manuscript glowing on a dark glass desk: radiant neon-cyan "
            "and gold multi-head attention encoder-decoder tower diagram connected by crossing light beams "
            "beside a smooth power-law scaling curve hologram."
        ),
    },
    {
        "id": "pub_cv_diffusion",
        "prompt": (
            f"{STYLE_PUB} Computer vision & generative diffusion art plate: left side swirling colorful pixel "
            "static noise smoothly crystallizing rightward into a luminous 3D crystal polyhedron and vibrant "
            "layered RGB convolutional feature slabs."
        ),
    },
    {
        "id": "pub_rl_agents",
        "prompt": (
            f"{STYLE_PUB} Reinforcement learning and robotics publication plate: glowing wooden Go board with "
            "one brilliant golden star-move stone, articulated cybernetic robot hand, and branching neon-emerald "
            "decision tree nodes."
        ),
    },
    {
        "id": "pub_cs_systems",
        "prompt": (
            f"{STYLE_PUB} Distributed systems & cryptography research plate: an infinite golden Turing paper "
            "tape weaving through a glowing sapphire ring of interconnected server nodes with a pixelated "
            "golden cryptographic key lock in the center."
        ),
    },
    {
        "id": "pub_pure_math",
        "prompt": (
            f"{STYLE_PUB} Pure mathematics & probability plate: deep slate blackboard and cream monograph "
            "showing a luminous golden topological torus knot, complex-plane spiral, prime lattice dots, "
            "and chalk dust in warm study light."
        ),
    },
    {
        "id": "pub_quantum_phys",
        "prompt": (
            f"{STYLE_PUB} Quantum physics & condensed matter plate: triangular crystal glass prism splitting "
            "a white beam into a vivid pixel rainbow across a glowing cyan Schrödinger wave-packet interference "
            "pattern and levitating frost-blue superconductor."
        ),
    },
    {
        "id": "pub_relativity_cosmos",
        "prompt": (
            f"{STYLE_PUB} Astrophysics & general relativity plate: glowing golden-orange black hole accretion "
            "ring warping a luminous indigo spacetime curvature grid, surrounded by distant spiral galaxies "
            "and gravitational wave ripples."
        ),
    },
    {
        "id": "pub_mol_genetics",
        "prompt": (
            f"{STYLE_PUB} Molecular biology & genetics plate: radiant emerald-and-gold DNA double helix "
            "unwinding beside a colorful 3D folded alpha-helix protein ribbon structure and glowing molecular "
            "CRISPR scissors over dark wet-lab glass."
        ),
    },
    {
        "id": "pub_evol_earth",
        "prompt": (
            f"{STYLE_PUB} Evolution, geology & climate science plate: open naturalist field journal showing a "
            "branching golden Tree of Life, spiral ammonite fossil, layered Earth tectonic cross-section, "
            "and glowing ocean-atmosphere climate currents."
        ),
    },
    {
        "id": "pub_chem_materials",
        "prompt": (
            f"{STYLE_PUB} Chemistry & materials science plate: glowing hexagonal graphene honeycomb atomic "
            "lattice sheet hovering beside emerald-and-amber glass Florence flasks and 3D ball-and-stick "
            "chiral catalyst molecules."
        ),
    },

    # === Clinical Medicine, Public Health, Brain & Social / Economic / Ideological Sciences (10) ===
    {
        "id": "pub_med_clinical",
        "prompt": (
            f"{STYLE_PUB} Clinical medicine & immunology research plate: medical journal open to crisp "
            "emerald-and-gold survival curves beside a glowing agar petri dish with clear antibiotic "
            "halo, brass microscope, and Y-shaped golden antibodies."
        ),
    },
    {
        "id": "pub_public_health",
        "prompt": (
            f"{STYLE_PUB} Public health & epidemiology landmark study plate: vintage-meets-modern city street "
            "cholera hotspot map centered on a brass water pump, paired with clean-water aqueduct pipes, "
            "population health gradient bars, and medical shield emblem."
        ),
    },
    {
        "id": "pub_neuro_brain",
        "prompt": (
            f"{STYLE_PUB} Neuroscience & cognitive architecture plate: luminous translucent pixel-art brain "
            "illuminated with golden synaptic action-potential lightning pathways, emerald hippocampal "
            "hexagonal grid map, and oscilloscope spike waveform."
        ),
    },
    {
        "id": "pub_econ_inequality",
        "prompt": (
            f"{STYLE_PUB} Political economy & inequality study plate: scholarly ledger open to diverging "
            "golden-amber and crimson wealth distribution curves, brass balance scale weighing coins against "
            "wheat sheaves, and game-theory matrix grid."
        ),
    },
    {
        "id": "pub_soc_ideology",
        "prompt": (
            f"{STYLE_PUB} Sociology & political philosophy manifesto plate: striking crimson-and-cream printed "
            "pamphlet and classical civic forum columns connected by a glowing constellation of diverse human "
            "silhouette nodes and iron printing-press type blocks."
        ),
    },
    {
        "id": "pub_psych_media",
        "prompt": (
            f"{STYLE_PUB} Social psychology & mass media study plate: two stylized facing pixel-art human "
            "profile silhouettes exchanging colorful interlocking thought waves, vintage radio-broadcast tower "
            "ripples, and a glowing cognitive optical-illusion prism."
        ),
    },
    {
        "id": "pub_law_rights",
        "prompt": (
            f"{STYLE_PUB} Constitutional law, civil rights & philosophy plate: gleaming brass scales of justice "
            "balanced above an unrolled parchment rights charter with a crimson ribbon seal, marble Doric "
            "column motif, and glowing lantern of truth."
        ),
    },
    {
        "id": "pub_anthro_ecology",
        "prompt": (
            f"{STYLE_PUB} Anthropology & planetary ecological boundaries plate: lush pixel-art Earth biosphere "
            "globe encircled by nine delicate glowing orbital boundary rings, resting beside woven cultural "
            "pottery, forest pine mushrooms, and a compass."
        ),
    },
    {
        "id": "pub_rosetta_lang",
        "prompt": (
            f"{STYLE_PUB} Linguistics & script decipherment plate: dark granodiorite Rosetta stele carved with "
            "three distinct bands of ancient hieroglyphs and scripts, illuminated by a magnifying lens "
            "projecting a glowing golden syntactic parse tree."
        ),
    },
    {
        "id": "pub_weird_arxiv",
        "prompt": (
            f"{STYLE_PUB} Cult-classic 3 AM arXiv fever-dream paper plate: coffee-ring-stained manuscript "
            "beside an adorable pixel liquid cat curled completely inside a glass laboratory beaker, a yellow "
            "rubber duck wearing tiny glasses, and chaotic glowing arcade sparkles."
        ),
    },
    # === Expanded Branches: Engineering, Architecture, Agronomy, Earth/Ocean, Finance, Arts & History (8) ===
    {
        "id": "pub_aero_mech",
        "prompt": (
            f"{STYLE_PUB} Aerospace & mechanical engineering plate: gleaming brass-and-titanium wind-tunnel "
            "swept wing airfoil surrounded by glowing cyan streamline smoke trails, interlocking precision "
            "turbine gears, and a miniature liquid-fuel rocket nozzle on an engineer drafting bench."
        ),
    },
    {
        "id": "pub_arch_civil",
        "prompt": (
            f"{STYLE_PUB} Architecture, urban design & civil engineering plate: intricate architectural scale "
            "model combining a classical masonry dome, graceful suspension bridge cables, and sunlit modernist "
            "glass courtyard, flanked by wooden T-square ruler, brass dividers, and rolled drafting vellum."
        ),
    },
    {
        "id": "pub_agro_food",
        "prompt": (
            f"{STYLE_PUB} Agronomy, plant breeding & food science plate: golden dwarf wheat ears, heirloom "
            "maize cobs, rich cross-sectioned dark loam soil with glowing root mycorrhizae, glass fermentation "
            "flask, and botanical seed vials inside a warm sunlit conservatory."
        ),
    },
    {
        "id": "pub_ocean_geo",
        "prompt": (
            f"{STYLE_PUB} Oceanography, hydrology & structural geology plate: cutaway deep-ocean thermohaline "
            "current diorama glowing with bioluminescent turquoise eddies, volcanic mid-ocean ridge plume, "
            "crystalline mineral geode, and brass drum seismograph needle."
        ),
    },
    {
        "id": "pub_finance_market",
        "prompt": (
            f"{STYLE_PUB} Finance, double-entry accounting & macroeconomics plate: ornate leather Venetian "
            "double-entry ledger beside a glowing emerald-and-amber candlestick market depth hologram, stacked "
            "gold florins, brass abacus, and glass ticker-tape dome."
        ),
    },
    {
        "id": "pub_arts_music",
        "prompt": (
            f"{STYLE_PUB} Art theory, musicology & cinema aesthetics plate: Renaissance linear-perspective "
            "vanishing-point architectural canvas beside a brass monochord string harmonic bridge, illuminated "
            "musical counterpoint staff, painter palette, and vintage silver 35mm cinema reel."
        ),
    },
    {
        "id": "pub_history_strat",
        "prompt": (
            f"{STYLE_PUB} World historiography, archaeology & grand strategy plate: parchment Mediterranean-to-Silk-Road "
            "chronicle map dotted with carved ivory strategy pieces, excavated bronze coin, antique hourglass, "
            "and weathered terracotta amphora shard under warm study lamp."
        ),
    },
    {
        "id": "pub_cyber_crypto",
        "prompt": (
            f"{STYLE_PUB} Cybersecurity & elliptic-curve cryptography plate: mechanical brass cipher rotor "
            "wheels interlocking with a glowing emerald zero-knowledge geometric lattice padlock and fiber-optic "
            "key streams on a dark midnight workbench."
        ),
    },
]


def generate_one_raw(api_key: str, cache_name: str, prompt: str) -> Path:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    target = CACHE_DIR / f"{cache_name}.png"
    if target.exists() and target.stat().st_size > 1024:
        return target

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }
    payload: dict[str, Any] = {
        "model": "gpt-image-2.6-sunburst",
        "prompt": prompt,
        "n": 1,
        "size": "1536x1024",
        "quality": "medium",
        "background": "opaque",
        "output_format": "png",
    }

    last_err = None
    for attempt in range(4):
        try:
            with httpx.Client(timeout=150.0) as client:
                resp = client.post(
                    "https://api.openai.com/v1/images/generations",
                    headers=headers,
                    json=payload,
                )
                if resp.status_code != 200:
                    raise RuntimeError(f"HTTP {resp.status_code}: {resp.text[:260]}")
                b64 = resp.json()["data"][0]["b64_json"]
                raw_bytes = base64.b64decode(b64)
                target.write_bytes(raw_bytes)
                print(f"  [ok] generated {cache_name} ({len(raw_bytes) // 1024} KB)", flush=True)
                return target
        except Exception as exc:
            last_err = exc
            wait = 2.5 * (attempt + 1)
            print(f"  [retry {attempt + 1}/4] {cache_name}: {exc}", flush=True)
            time.sleep(wait)

    raise RuntimeError(f"Failed to generate {cache_name}: {last_err}")


def compile_pub_plate(raw_path: Path, out_id: str) -> None:
    """Downsample 1536x1024 to crisp 192x116 16-bit quantized pixel art matching 112:68 card aspect."""
    img = Image.open(raw_path).convert("RGB")
    # Center-crop slightly vertically from 1536x1024 (1.50) to exact 192:116 (1.655) aspect ratio
    target_w, target_h = 192, 116
    target_ratio = target_w / target_h
    cur_ratio = img.width / img.height
    if cur_ratio < target_ratio:
        new_h = int(round(img.width / target_ratio))
        y0 = (img.height - new_h) // 2
        img = img.crop((0, y0, img.width, y0 + new_h))
    else:
        new_w = int(round(img.height * target_ratio))
        x0 = (img.width - new_w) // 2
        img = img.crop((x0, 0, x0 + new_w, img.height))

    small = img.resize((target_w, target_h), Image.Resampling.BOX)
    quant = small.quantize(colors=56, method=Image.Quantize.FASTOCTREE)
    quant.save(OUT_DIR / f"{out_id}.png", optimize=True)


def main() -> None:
    api_key = load_openai_api_key()
    print(f"Loaded OPENAI_API_KEY. Generating {len(PUB_PLATES_SPEC)} pixel-art publication plates...", flush=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    raw_paths: dict[str, Path] = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        futs = {
            pool.submit(generate_one_raw, api_key, f"{sp['id']}_raw", sp["prompt"]): sp["id"]
            for sp in PUB_PLATES_SPEC
        }
        for fut in concurrent.futures.as_completed(futs):
            pid = futs[fut]
            raw_paths[pid] = fut.result()

    for sp in PUB_PLATES_SPEC:
        pid = sp["id"]
        compile_pub_plate(raw_paths[pid], pid)

    manifest = sorted(p.name for p in OUT_DIR.iterdir() if p.is_file())
    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"Compiled {len(PUB_PLATES_SPEC)} publication plates! Total assets in {OUT_DIR}: {len(manifest)}", flush=True)


if __name__ == "__main__":
    main()
