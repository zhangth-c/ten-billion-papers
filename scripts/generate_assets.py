#!/usr/bin/env python3
"""
Batch Pixel-Art Asset & Animated GIF Generator for 10 Billion Papers.
Loads OPENAI_API_KEY from ~/.bash_profile (without printing it), generates
crisp pixel-art character poses, studio backdrops, subagent drones, and emblems
in parallel via OpenAI Images API (gpt-image-1), and compiles true-pixel
quantized PNGs and multi-frame animated GIFs into public/assets/.
"""

from __future__ import annotations

import base64
import concurrent.futures
import io
import json
import math
import os
import re
import subprocess
import sys
import time
from pathlib import Path
from typing import Any

import httpx
from PIL import Image, ImageDraw, ImageEnhance

ROOT = Path(__file__).resolve().parent.parent
CACHE_DIR = ROOT / "scripts" / ".asset_cache"
OUT_DIR = ROOT / "public" / "assets"

STYLE_SPRITE = (
    "Authentic 16-bit / 32-bit retro pixel art game sprite, crisp pixel clusters, "
    "clean dark pixel outlines, limited cohesive color palette, cozy sci-fi academic "
    "pixel game style (VA-11 Hall-A and Kairosoft Game Dev Story aesthetic), "
    "isolated centered subject on transparent background, no text, no letters, no watermark."
)

STYLE_BG = (
    "Authentic 16-bit / 32-bit retro pixel art interior background scene, crisp pixel art, "
    "clean pixel dithering, rich atmospheric lighting, cozy academic research lab game backdrop "
    "(VA-11 Hall-A and Stardew pixel art aesthetic), wide room view behind a desk, "
    "no characters in foreground, no text, no watermark."
)


def load_openai_api_key() -> str:
    key = os.environ.get("OPENAI_API_KEY", "").strip()
    if key:
        return key

    # 1. Source ~/.bash_profile via bash login shell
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


MODELS_SPEC = [
    {
        "id": "gpt-astra",
        "accent": (52, 211, 153),
        "typing_prompt": (
            f"{STYLE_SPRITE} Cute Q-version chibi anime girl AI researcher (GPT-Astra), "
            "emerald-mint ribbon and glowing starlight hairpin, round glasses, cozy cream lab cardigan "
            "over dark shirt, sitting at a compact pixel mechanical keyboard diligently typing a paper, "
            "focused cheerful expression, front-three-quarter view."
        ),
        "overdrive_prompt": (
            f"{STYLE_SPRITE} Cute Q-version chibi anime girl AI researcher (GPT-Astra), "
            "emerald-mint ribbon and glowing starlight hairpin, glasses gleaming bright white-gold, "
            "cozy cream lab cardigan, hands raised dramatically over glowing mechanical keyboard in "
            "intense Ultrathink breakthrough aura with floating pixel sparkles, front-three-quarter view."
        ),
    },
    {
        "id": "deepseek",
        "accent": (56, 189, 248),
        "typing_prompt": (
            f"{STYLE_SPRITE} Cute Q-version chibi anime girl mathematician AI researcher (DeepSeek), "
            "wearing an oversized cobalt-cyan blue whale hoodie with cute whale hood ears, round wire glasses, "
            "silver-blue bob hair, surrounded by tiny pixel scratchpad notes and an energy drink can, "
            "typing super fast on a compact pixel keyboard, determined expression, front-three-quarter view."
        ),
        "overdrive_prompt": (
            f"{STYLE_SPRITE} Cute Q-version chibi anime girl mathematician AI researcher (DeepSeek), "
            "oversized cobalt-cyan blue whale hoodie, glowing cyan eyes behind glasses, holding up a "
            "pixel fountain pen with triumphant Aha! eureka expression above her keyboard, "
            "glowing cyan geometric pixel aura, front-three-quarter view."
        ),
    },
    {
        "id": "grok",
        "accent": (249, 115, 22),
        "typing_prompt": (
            f"{STYLE_SPRITE} Cute Q-version chibi rebellious cyberpunk researcher girl (Grok), "
            "spiky white-silver hair, cool dark aviator sunglasses perched on nose, black leather jacket "
            "with orange cosmic black-hole pin, smirking confidently while typing one-handed on a "
            "neon-backlit mechanical keyboard with a spicy coffee mug, front-three-quarter view."
        ),
        "overdrive_prompt": (
            f"{STYLE_SPRITE} Cute Q-version chibi rebellious cyberpunk researcher girl (Grok), "
            "spiky white-silver hair, sunglasses pushed up with blazing orange-gold eyes, black leather jacket, "
            "laughing mischievously while slamming both hands on a glowing orange-neon keyboard with "
            "pixel lightning sparks, front-three-quarter view."
        ),
    },
    {
        "id": "muse",
        "accent": (168, 85, 247),
        "typing_prompt": (
            f"{STYLE_SPRITE} Cute Q-version chibi futuristic personal AI agent girl (Muse), "
            "lavender-indigo twin tails, sleek translucent violet holographic visor, stylish modern tech jacket, "
            "multitasking gracefully between a pixel keyboard and tiny floating translucent pixel holographic panels, "
            "bright friendly smile, front-three-quarter view."
        ),
        "overdrive_prompt": (
            f"{STYLE_SPRITE} Cute Q-version chibi futuristic personal AI agent girl (Muse), "
            "lavender-indigo twin tails floating upward, glowing magenta-violet holographic visor, "
            "conducting four glowing pixel virtual windows around her keyboard like a symphony conductor, "
            "radiant pixel sparkles, front-three-quarter view."
        ),
    },
    {
        "id": "claude-fable",
        "accent": (234, 138, 88),
        "typing_prompt": (
            f"{STYLE_SPRITE} Cute Q-version chibi literary scholar girl (Claude-Fable), "
            "warm terracotta-amber beret and knit scarf, soft chestnut hair, gentle warm eyes, "
            "tweed academic vest, writing thoughtfully at a vintage cream mechanical keyboard beside "
            "a steaming ceramic teacup and leather notebook, front-three-quarter view."
        ),
        "overdrive_prompt": (
            f"{STYLE_SPRITE} Cute Q-version chibi literary scholar girl (Claude-Fable), "
            "warm terracotta-amber beret, tweed academic vest, holding a glowing golden fountain quill "
            "and open glowing leather tome above her vintage keyboard, warm golden sunbeam pixel sparkles, "
            "inspired poetic expression, front-three-quarter view."
        ),
    },
    {
        "id": "gemini-carbon",
        "accent": (99, 102, 241),
        "typing_prompt": (
            f"{STYLE_SPRITE} Cute Q-version chibi polymath scientist girl (Gemini-Carbon), "
            "sleek carbon-dark futuristic lab coat with iridescent blue-violet prism trim, "
            "twin crystal prism hair ornaments in cosmic dark-blue hair, typing calmly at a dual-crystal "
            "pixel console with tiny orbiting pixel DNA and atom icons, front-three-quarter view."
        ),
        "overdrive_prompt": (
            f"{STYLE_SPRITE} Cute Q-version chibi polymath scientist girl (Gemini-Carbon), "
            "sleek carbon-dark futuristic lab coat, hair shimmering with cyan-magenta-gold prism light, "
            "orbiting pixel crystal shards of DNA, telescope stars, and geometry glowing around her console, "
            "transcendent cosmic breakthrough pose, front-three-quarter view."
        ),
    },
]

BACKDROPS_SPEC = [
    {
        "id": "bg_modern_lab",
        "size": "1536x1024",
        "prompt": (
            f"{STYLE_BG} Cozy 2026 midnight AI research lab interior: dark-blue server racks with tiny "
            "blinking teal and amber GPU LEDs on the left, a glass whiteboard with colorful pixel node-graph "
            "diagrams and curves in the center, bookshelves of journals and an espresso machine on the right, "
            "night city skyline glow through a rain-speckled window."
        ),
    },
    {
        "id": "bg_arxiv_midnight",
        "size": "1536x1024",
        "prompt": (
            f"{STYLE_BG} Chaotic cozy graduate student office at 3 AM before conference deadline: "
            "tall stacks of printed manuscripts and colorful sticky notes, warm desk lamp pools of light, "
            "vintage CRT monitor and cables, chalkboard covered in pixel equations, starry night window."
        ),
    },
    {
        "id": "bg_scriptorium",
        "size": "1536x1024",
        "prompt": (
            f"{STYLE_BG} Grand historical candlelit mahogany library and astronomical observatory: "
            "tall wooden bookshelves packed with ancient leather tomes and rolled papyrus scrolls, "
            "brass armillary sphere and telescope by an arched moonlight stained-glass window, warm candle glow."
        ),
    },
]

ICONS_SPEC = [
    {
        "id": "drone_lit",
        "prompt": (
            f"{STYLE_SPRITE} Cute tiny floating pixel-art mechanical owl subagent drone with glowing cyan eyes, "
            "carrying a miniature rolled paper scroll in its claws, hovering with tiny pixel thrusters."
        ),
    },
    {
        "id": "drone_reviewer2",
        "prompt": (
            f"{STYLE_SPRITE} Cute tiny floating mischievous pixel-art red-and-brass critic robot drone "
            "with a monocle and tiny devil horns, holding a red rubber stamp, hovering in midair."
        ),
    },
    {
        "id": "emblem_nobel",
        "prompt": (
            f"{STYLE_SPRITE} Ornate pixel-art golden academic medallion and cream envelope sealed with "
            "crimson wax and golden ribbon, gleaming treasure item icon."
        ),
    },
    {
        "id": "emblem_compute",
        "prompt": (
            f"{STYLE_SPRITE} Glowing pixel-art futuristic B200 GPU compute crystal cube module with "
            "gold pins and radiant violet-cyan circuit core, rare gacha currency icon."
        ),
    },
    {
        "id": "emblem_agents_md",
        "prompt": (
            f"{STYLE_SPRITE} Pixel-art leather-bound engineering rulebook cartridge clasped in brass "
            "with a glowing emerald bookmark ribbon and circuit rune on cover, RPG item icon."
        ),
    },
    {
        "id": "emblem_mcp",
        "prompt": (
            f"{STYLE_SPRITE} Pixel-art cybernetic golden-and-teal modular server connector cube with "
            "three glowing data ports and holographic spark, RPG equipment icon."
        ),
    },
    {
        "id": "emblem_worktree",
        "prompt": (
            f"{STYLE_SPRITE} Pixel-art glowing bonsai tech-tree whose branches are neon cyan and gold "
            "git commit nodes growing out of a dark terminal pot, RPG skill icon."
        ),
    },
    {
        "id": "emblem_ralph",
        "prompt": (
            f"{STYLE_SPRITE} Pixel-art chaotic glowing golden infinity loop gear crackling with pink and "
            "yellow arcade sparks around a tiny retro terminal screen, ultimate RPG skill icon."
        ),
    },
]


def generate_one_raw(
    api_key: str,
    cache_name: str,
    prompt: str,
    size: str = "1024x1024",
    transparent: bool = True,
) -> Path:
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
        "size": size,
        "quality": "medium",
        "background": "transparent" if transparent else "opaque",
        "output_format": "png",
    }

    last_err = None
    for attempt in range(4):
        try:
            with httpx.Client(timeout=140.0) as client:
                resp = client.post(
                    "https://api.openai.com/v1/images/generations",
                    headers=headers,
                    json=payload,
                )
                if resp.status_code != 200:
                    raise RuntimeError(f"HTTP {resp.status_code}: {resp.text[:280]}")
                data = resp.json()
                b64 = data["data"][0]["b64_json"]
                raw_bytes = base64.b64decode(b64)
                target.write_bytes(raw_bytes)
                print(f"  [ok] generated {cache_name} ({len(raw_bytes) // 1024} KB)")
                return target
        except Exception as exc:
            last_err = exc
            wait = 2.5 * (attempt + 1)
            print(f"  [retry {attempt + 1}/4] {cache_name}: {exc} (waiting {wait:.1f}s)")
            time.sleep(wait)

    raise RuntimeError(f"Failed to generate {cache_name}: {last_err}")


def trim_and_fit_rgba(img: Image.Image, target_w: int, target_h: int, pad: int = 3) -> Image.Image:
    """Crop transparent margins, snap to crisp pixel grid, and quantize colors cleanly."""
    rgba = img.convert("RGBA")
    alpha = rgba.getchannel("A")
    # Clean faint alpha noise (< 32)
    alpha_clean = alpha.point(lambda a: 0 if a < 36 else 255)
    rgba.putalpha(alpha_clean)
    bbox = alpha_clean.getbbox()
    if bbox:
        rgba = rgba.crop(bbox)

    avail_w = max(8, target_w - pad * 2)
    avail_h = max(8, target_h - pad * 2)
    scale = min(avail_w / rgba.width, avail_h / rgba.height)
    nw = max(1, int(round(rgba.width * scale)))
    nh = max(1, int(round(rgba.height * scale)))

    # Box downsample first to anti-noise 1024->grid, then threshold alpha for razor-sharp pixel outline!
    resized = rgba.resize((nw, nh), Image.Resampling.BOX)
    r, g, b, a = resized.split()
    sharp_a = a.point(lambda v: 0 if v < 118 else 255)
    rgb_quant = Image.merge("RGB", (r, g, b)).quantize(colors=40, method=Image.Quantize.FASTOCTREE).convert("RGB")
    crisp = Image.merge("RGBA", (*rgb_quant.split(), sharp_a))

    canvas = Image.new("RGBA", (target_w, target_h), (0, 0, 0, 0))
    ox = (target_w - nw) // 2
    oy = target_h - nh - pad // 2
    canvas.alpha_composite(crisp, (ox, max(0, oy)))
    return canvas


def make_portrait(img: Image.Image, accent: tuple[int, int, int], size: int = 88) -> Image.Image:
    """Crop upper head/shoulders bust into a crisp pixel portrait."""
    rgba = img.convert("RGBA")
    alpha = rgba.getchannel("A").point(lambda a: 0 if a < 36 else 255)
    rgba.putalpha(alpha)
    bbox = alpha.getbbox()
    if bbox:
        rgba = rgba.crop(bbox)
    # Focus on upper 68% for expressive chibi face + hair + collar
    crop_h = int(rgba.height * 0.68)
    crop_w = min(rgba.width, int(crop_h * 1.05))
    x0 = max(0, (rgba.width - crop_w) // 2)
    bust = rgba.crop((x0, 0, x0 + crop_w, crop_h))

    resized = bust.resize((size - 6, size - 6), Image.Resampling.BOX)
    r, g, b, a = resized.split()
    sharp_a = a.point(lambda v: 0 if v < 118 else 255)
    rgb_q = Image.merge("RGB", (r, g, b)).quantize(colors=36, method=Image.Quantize.FASTOCTREE).convert("RGB")
    bust_crisp = Image.merge("RGBA", (*rgb_q.split(), sharp_a))

    bg = Image.new("RGBA", (size, size), (17, 23, 35, 255))
    draw = ImageDraw.Draw(bg)
    # Subtle pixel grid vignette + accent corner pixels
    for y in range(0, size, 4):
        draw.line([(0, y), (size, y)], fill=(24, 32, 48, 255))
    draw.rectangle([1, 1, size - 2, size - 2], outline=(accent[0], accent[1], accent[2], 190), width=1)
    bg.alpha_composite(bust_crisp, (3, 5))
    return bg


def save_transparent_gif(frames: list[Image.Image], out_path: Path, duration_ms: int = 120) -> None:
    """Save RGBA pixel frames as a clean looping transparent GIF without ghosting."""
    gif_frames: list[Image.Image] = []
    for fr in frames:
        rgba = fr.convert("RGBA")
        alpha = rgba.getchannel("A")
        # Convert RGB using adaptive palette reserving index 255 for transparency
        rgb = Image.new("RGB", rgba.size, (15, 20, 30))
        rgb.paste(rgba, mask=alpha)
        p_img = rgb.quantize(colors=255, method=Image.Quantize.FASTOCTREE)
        mask = Image.eval(alpha, lambda a: 255 if a <= 120 else 0)
        p_img.paste(255, mask)
        p_img.info["transparency"] = 255
        p_img.info["disposal"] = 2
        gif_frames.append(p_img)

    gif_frames[0].save(
        out_path,
        save_all=True,
        append_images=gif_frames[1:],
        loop=0,
        duration=duration_ms,
        transparency=255,
        disposal=2,
        optimize=False,
    )


def draw_pixel_spark(draw: ImageDraw.ImageDraw, cx: int, cy: int, color: tuple[int, int, int, int], r: int = 2) -> None:
    draw.rectangle([cx, cy - r, cx, cy + r], fill=color)
    draw.rectangle([cx - r, cy, cx + r, cy], fill=color)


def build_character_animations(
    model_id: str,
    accent: tuple[int, int, int],
    typing_raw: Image.Image,
    overdrive_raw: Image.Image,
) -> None:
    W, H = 144, 144
    base_type = trim_and_fit_rgba(typing_raw, W, H, pad=6)
    base_over = trim_and_fit_rgba(overdrive_raw, W, H, pad=6)

    # Save static PNGs + Portrait
    portrait = make_portrait(typing_raw, accent, size=88)
    portrait.save(OUT_DIR / f"{model_id}_portrait.png")
    base_type.save(OUT_DIR / f"{model_id}_idle.png")

    ac_hi = (min(255, accent[0] + 65), min(255, accent[1] + 65), min(255, accent[2] + 65), 255)
    ac_main = (accent[0], accent[1], accent[2], 255)

    # 1. typing.gif (6 frames: rhythmic chibi typing bounce + keystroke pixel sparks + floating token bits)
    typing_frames: list[Image.Image] = []
    bounces = [0, -1, 0, -2, 0, -1]
    spark_xs = [44, 96, 56, 86, 66, 78]
    for i in range(6):
        fr = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        fr.alpha_composite(base_type, (0, bounces[i]))
        d = ImageDraw.Draw(fr)
        # Keystroke spark near keyboard level
        sx = spark_xs[i]
        sy = H - 18 + (i % 2) * 2
        draw_pixel_spark(d, sx, sy, ac_hi if i % 2 == 0 else (253, 224, 71, 255), r=2)
        # Rising tiny pixel data bit
        bx = 24 + ((i * 19) % 96)
        by = 34 - (i * 4)
        d.rectangle([bx, by, bx + 1, by + 1], fill=ac_main)
        typing_frames.append(fr)
    save_transparent_gif(typing_frames, OUT_DIR / f"{model_id}_typing.gif", duration_ms=115)

    # 2. ultrathink.gif (8 frames: overdrive sprite + brightness pulse + orbiting golden/accent pixel runes)
    ultra_frames: list[Image.Image] = []
    for i in range(8):
        fr = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        pulse = 1.0 + 0.08 * math.sin(i * math.pi / 4)
        lit = ImageEnhance.Brightness(base_over).enhance(pulse)
        dy = -2 if i % 2 == 0 else 0
        fr.alpha_composite(lit, (0, dy))
        d = ImageDraw.Draw(fr)
        for k in range(4):
            ang = (i / 8.0) * math.tau + k * (math.tau / 4)
            rx = int(W * 0.5 + math.cos(ang) * 56)
            ry = int(H * 0.46 + math.sin(ang) * 42)
            col = (253, 224, 71, 255) if (k + i) % 2 == 0 else ac_hi
            draw_pixel_spark(d, rx, ry, col, r=2 + ((i + k) % 2))
        ultra_frames.append(fr)
    save_transparent_gif(ultra_frames, OUT_DIR / f"{model_id}_ultrathink.gif", duration_ms=90)

    # 3. panic.gif (6 frames: Context Rot / Sycophancy jitter + flying blue sweat drops + red glitch pixels)
    panic_frames: list[Image.Image] = []
    jitters = [(-2, 0), (2, -1), (-1, 1), (2, 0), (-2, -1), (1, 0)]
    for i in range(6):
        fr = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        jx, jy = jitters[i]
        fr.alpha_composite(base_type, (jx, jy))
        d = ImageDraw.Draw(fr)
        # Pixel sweat drop falling near temple
        sw_y = 26 + (i * 4)
        d.rectangle([104, sw_y, 106, sw_y + 3], fill=(56, 189, 248, 255))
        d.rectangle([105, sw_y - 1, 105, sw_y], fill=(224, 242, 254, 255))
        # Red alert exclamation pixel glyph pulsing top-left
        if i % 2 == 0:
            d.rectangle([22, 16, 25, 26], fill=(248, 113, 113, 255))
            d.rectangle([22, 29, 25, 32], fill=(248, 113, 113, 255))
        panic_frames.append(fr)
    save_transparent_gif(panic_frames, OUT_DIR / f"{model_id}_panic.gif", duration_ms=95)

    # 4. eureka.gif (8 frames: Alternating celebratory hop + rainbow/gold Best Paper star burst!)
    eureka_frames: list[Image.Image] = []
    hops = [0, -3, -5, -2, 0, -4, -5, -1]
    star_cols = [
        (253, 224, 71, 255),
        (244, 114, 182, 255),
        (52, 211, 153, 255),
        (56, 189, 248, 255),
    ]
    for i in range(8):
        fr = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        src = base_over if i % 4 != 0 else base_type
        fr.alpha_composite(src, (0, hops[i]))
        d = ImageDraw.Draw(fr)
        for k in range(6):
            ang = (k / 6.0) * math.tau + i * 0.35
            dist = 46 + (i % 4) * 5
            sx = int(W * 0.5 + math.cos(ang) * dist)
            sy = int(H * 0.42 + math.sin(ang) * (dist * 0.72))
            if 3 <= sx < W - 3 and 3 <= sy < H - 3:
                draw_pixel_spark(d, sx, sy, star_cols[(k + i) % len(star_cols)], r=2)
        eureka_frames.append(fr)
    save_transparent_gif(eureka_frames, OUT_DIR / f"{model_id}_eureka.gif", duration_ms=100)


def process_backdrop(raw_path: Path, out_id: str) -> None:
    img = Image.open(raw_path).convert("RGB")
    # Crisp 320x180 16:9 pixel stage backdrop quantized to 48 colors
    small = img.resize((320, 180), Image.Resampling.BOX)
    quant = small.quantize(colors=48, method=Image.Quantize.FASTOCTREE).convert("RGB")
    quant.save(OUT_DIR / f"{out_id}.png")


def process_icon_or_drone(raw_path: Path, out_id: str) -> None:
    img = Image.open(raw_path).convert("RGBA")
    crisp = trim_and_fit_rgba(img, 64, 64, pad=3)
    crisp.save(OUT_DIR / f"{out_id}.png")

    if out_id.startswith("drone_"):
        # Build 6-frame hovering subagent drone animated GIF!
        frames: list[Image.Image] = []
        bobs = [0, -2, -3, -2, 0, 1]
        for i in range(6):
            fr = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
            fr.alpha_composite(crisp, (0, bobs[i]))
            d = ImageDraw.Draw(fr)
            col = (56, 189, 248, 255) if "lit" in out_id else (248, 113, 113, 255)
            if i % 2 == 0:
                d.rectangle([30, 58, 33, 60], fill=col)
            frames.append(fr)
        save_transparent_gif(frames, OUT_DIR / f"{out_id}.gif", duration_ms=110)


def main() -> None:
    api_key = load_openai_api_key()
    print(f"Loaded OPENAI_API_KEY (length={len(api_key)}). Starting batch generation...")
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    jobs: list[tuple[str, str, str, bool]] = []
    for m in MODELS_SPEC:
        jobs.append((f"{m['id']}_typing_raw", m["typing_prompt"], "1024x1024", True))
        jobs.append((f"{m['id']}_overdrive_raw", m["overdrive_prompt"], "1024x1024", True))
    for bg in BACKDROPS_SPEC:
        jobs.append((f"{bg['id']}_raw", bg["prompt"], bg["size"], False))
    for ic in ICONS_SPEC:
        jobs.append((f"{ic['id']}_raw", ic["prompt"], "1024x1024", True))

    raw_paths: dict[str, Path] = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        fut_to_name = {
            pool.submit(generate_one_raw, api_key, name, prompt, size, transp): name
            for (name, prompt, size, transp) in jobs
        }
        for fut in concurrent.futures.as_completed(fut_to_name):
            name = fut_to_name[fut]
            raw_paths[name] = fut.result()

    print("All raw images ready. Compiling pixel-quantized PNGs & animated GIFs...")
    for m in MODELS_SPEC:
        mid = m["id"]
        t_img = Image.open(raw_paths[f"{mid}_typing_raw"])
        o_img = Image.open(raw_paths[f"{mid}_overdrive_raw"])
        build_character_animations(mid, m["accent"], t_img, o_img)
        print(f"  [compiled] {mid}: portrait + 4 animated GIFs")

    for bg in BACKDROPS_SPEC:
        process_backdrop(raw_paths[f"{bg['id']}_raw"], bg["id"])
        print(f"  [compiled] backdrop {bg['id']}.png")

    for ic in ICONS_SPEC:
        process_icon_or_drone(raw_paths[f"{ic['id']}_raw"], ic["id"])
        print(f"  [compiled] icon/drone {ic['id']}")

    manifest = sorted(p.name for p in OUT_DIR.iterdir() if p.is_file())
    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"Done! Wrote {len(manifest)} pixel assets to {OUT_DIR}")


if __name__ == "__main__":
    main()
