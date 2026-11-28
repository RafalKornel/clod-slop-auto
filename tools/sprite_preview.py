#!/usr/bin/env python3
"""Render the pixel sprites in a TypeScript sprite file to PNG, so art can be checked by eye.

    python3 tools/sprite_preview.py <file.ts> [more.ts ...] --out <dir> [--scale 8]

Dev tool only (Python stdlib + ImageMagick `magick`), not shipped. It reads our sprite files as text, so
they must follow the plain format described in docs/art/STYLE_GUIDE.md:

    const ROOM_PALETTE = { O: '#1a1023', W: '#94593a' }            // palette: single-quoted colours
    const OTHER = { ...ROOM_PALETTE, X: '#ffffff' }                  // spreads of known palettes are fine
    export const SOFA: PixelSprite = { palette: ROOM_PALETTE, rows: ['..OO..', ...] }
    export const JAYSON_IDLE: readonly PixelSprite[] = [ { palette: P, rows: [...] }, { ... } ]

Palettes are collected from every given file and every `*palette*.ts` file next to them. Each
`export const` becomes `<out>/<name>.png`; one with several frames also becomes a strip and a `.gif`.
`<out>/sheet.png` shows them all on the game's wall colour. Errors (ragged rows, unknown keys) exit 1.
"""
import argparse
import glob
import os
import re
import subprocess
import sys

PALETTE_DECL = re.compile(r"const\s+(\w+)(?:\s*:\s*[^=]+)?\s*=\s*\{([^{}]*)\}", re.S)
COLOR_ENTRY = re.compile(r"""['"]?([^\s'":,]+)['"]?\s*:\s*['"]([^'"]+)['"]""")
SPREAD = re.compile(r"\.\.\.(\w+)")
EXPORT = re.compile(r"export\s+const\s+(\w+)")
SPRITE = re.compile(r"palette\s*:\s*(\w+|\{[^{}]*\})\s*,\s*rows\s*:\s*\[([^\]]*)\]", re.S)
ROW = re.compile(r"'([^']*)'")


def parse_palettes(text, known):
    for name, body in PALETTE_DECL.findall(text):
        palette = {}
        for spread in SPREAD.findall(body):
            palette.update(known.get(spread, {}))
        palette.update(dict(COLOR_ENTRY.findall(body)))
        if palette:
            known[name] = palette


def resolve_palette(ref, known):
    if ref.startswith("{"):
        palette = {}
        for spread in SPREAD.findall(ref):
            palette.update(known.get(spread, {}))
        palette.update(dict(COLOR_ENTRY.findall(ref)))
        return palette
    if ref not in known:
        raise SystemExit(f"unknown palette '{ref}'")
    return known[ref]


def parse_sprites(text, known):
    """[(export name, [(palette, rows), ...])] in file order."""
    exports = [(m.start(), m.group(1)) for m in EXPORT.finditer(text)]
    result = {}
    order = []
    for match in SPRITE.finditer(text):
        owner = [name for start, name in exports if start < match.start()]
        if not owner:
            continue
        name = owner[-1]
        if name not in result:
            result[name] = []
            order.append(name)
        result[name].append((resolve_palette(match.group(1), known), ROW.findall(match.group(2))))
    return [(name, result[name]) for name in order]


def parse_color(color):
    color = color.strip()
    m = re.fullmatch(r"#([0-9a-fA-F]{3})", color)
    if m:
        return tuple(int(c * 2, 16) for c in m.group(1)) + (255,)
    m = re.fullmatch(r"#([0-9a-fA-F]{6})([0-9a-fA-F]{2})?", color)
    if m:
        h = m.group(1)
        alpha = int(m.group(2), 16) if m.group(2) else 255
        return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), alpha)
    m = re.fullmatch(r"rgba?\(([^)]*)\)", color)
    if m:
        parts = [float(p) for p in m.group(1).split(",")]
        alpha = round(parts[3] * 255) if len(parts) > 3 else 255
        return (int(parts[0]), int(parts[1]), int(parts[2]), alpha)
    raise SystemExit(f"unsupported colour '{color}'")


def write_pam(path, palette, rows, label):
    width = len(rows[0]) if rows else 0
    pixels = bytearray(width * len(rows) * 4)
    for y, row in enumerate(rows):
        if len(row) != width:
            raise SystemExit(f"{label}: row {y} has width {len(row)}, expected {width}")
        for x, char in enumerate(row):
            if char == ".":
                continue
            if char not in palette:
                raise SystemExit(f"{label}: row {y} uses unknown palette key '{char}'")
            pixels[(y * width + x) * 4:(y * width + x) * 4 + 4] = bytes(parse_color(palette[char]))
    header = f"P7\nWIDTH {width}\nHEIGHT {len(rows)}\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n"
    with open(path, "wb") as handle:
        handle.write(header.encode("ascii") + bytes(pixels))
    return width, len(rows)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("files", nargs="+")
    parser.add_argument("--out", required=True)
    parser.add_argument("--scale", type=int, default=8)
    args = parser.parse_args()

    known = {}
    palette_files = {os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "assets", "art", "art-palette.ts")}
    for path in args.files:
        palette_files.update(glob.glob(os.path.join(os.path.dirname(path) or ".", "*palette*.ts")))
    for path in sorted(palette_files) + args.files:
        with open(path) as handle:
            parse_palettes(handle.read(), known)

    raw = os.path.join(args.out, ".raw")
    os.makedirs(raw, exist_ok=True)
    pngs = []
    for path in args.files:
        with open(path) as handle:
            sprites = parse_sprites(handle.read(), known)
        for name, frames in sprites:
            frame_paths = []
            sizes = set()
            for index, (palette, rows) in enumerate(frames):
                frame_path = os.path.join(raw, f"{name}-{index}.pam")
                sizes.add(write_pam(frame_path, palette, rows, f"{path}:{name}[{index}]"))
                frame_paths.append(frame_path)
            if len(sizes) > 1:
                raise SystemExit(f"{path}:{name}: frames differ in size {sorted(sizes)}")
            png = os.path.join(args.out, f"{name}.png")
            scale = f"{args.scale * 100}%"
            subprocess.run(["magick", *frame_paths, "+append", "-scale", scale, png], check=True)
            if len(frame_paths) > 1:
                gif = os.path.join(args.out, f"{name}.gif")
                subprocess.run(["magick", "-delay", "25", "-dispose", "Background", *frame_paths,
                                "-scale", scale, "-loop", "0", gif], check=True)
            (width, height), = sizes
            print(f"{name}: {len(frames)} frame(s), {width}x{height} -> {png}")
            pngs.append(png)
    if not pngs:
        raise SystemExit("no sprites found")
    sheet = os.path.join(args.out, "sheet.png")
    subprocess.run(["magick", "montage", "-background", "#2b2b36", "-fill", "#ffffff", "-pointsize", "11",
                    "-label", "%t", *pngs, "-geometry", "+8+8", "-tile", "5x", sheet], check=True)
    print(f"sheet -> {sheet}")


if __name__ == "__main__":
    sys.exit(main())
