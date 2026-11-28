#!/usr/bin/env python3
"""Compose "screenshots" of the game's look without running it: the apartment plus the characters.

    python3 tools/scene_mockup.py [--scale 2]

Dev tool only (Python stdlib + ImageMagick `magick`), not shipped. It renders the apartment with
tools/apartment_preview.py, then draws the characters at their in-game places and sizes (a body is
`radius * 2 * 1.6` wide, a Clod is 32, see src/rendering/palette.ts and the figure files). Animations
show frame 0. Writes docs/art/previews/mockup-full.png (everyone, all 6 desks) and mockup-level1.png
(level 1 view only: bounds 640x360 plus the wall margin, the rest under the locked overlay).
"""
import argparse
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import apartment_preview as ap  # noqa: E402
import sprite_preview as sp  # noqa: E402

ROOT = ap.ROOT
TMP = os.path.join(ROOT, "tmp")
OUT = os.path.join(ROOT, "docs", "art", "previews")
ART = ["clod.ts", "maestro.ts", "enemies.ts"]

BODY_FACTOR = 1.6      # palette.ts LOOK.bodySpriteFactor
CLOD_SIZE = 32         # palette.ts LOOK.clodSize
PLAYER_RADIUS = 10     # office-layout.ts
PLAYER_Y = 250
TROLL_RADIUS, HUGE_TROLL_RADIUS, DMCA_RADIUS = 10, 26, 11   # game/tuning.ts, level 1 / level 4 / level 1
CLOD_BELOW_DESK = 8    # Clod centre below the desk bottom edge: the sprite sits just below the desk
DMCA_BELOW_TV = 20     # gap under the TV bottom edge to the agent's body edge


def load_characters():
    known = {}
    sp.parse_palettes(ap.read("src/assets/art/art-palette.ts"), known)
    frames = {}
    for name in ART:
        text = ap.read(os.path.join("src", "assets", "art", name))
        sp.parse_palettes(text, known)
        for export, sprite_frames in sp.parse_sprites(text, known):
            frames[export] = [[[None if c == "." else sp.parse_color(palette[c]) for c in row]
                               for row in rows] for palette, rows in sprite_frames]
    return frames


def render_base(level, name):
    path = os.path.join(TMP, name)
    subprocess.run([sys.executable, os.path.join(HERE, "apartment_preview.py"), "--out", path, "--scale", "1",
                    "--level", str(level)], check=True, stdout=subprocess.DEVNULL)
    raw = path + ".pam"
    subprocess.run(["magick", path, "-depth", "8", "PAM:" + raw], check=True)
    with open(raw, "rb") as handle:
        data = handle.read()
    os.remove(raw)
    os.remove(path)
    header, _, body = data.partition(b"ENDHDR\n")
    width = int(re.search(rb"WIDTH (\d+)", header).group(1))
    height = int(re.search(rb"HEIGHT (\d+)", header).group(1))
    depth = int(re.search(rb"DEPTH (\d+)", header).group(1))
    canvas = ap.Canvas(0, 0, width, height)
    if depth == 4:
        canvas.pixels[:] = body
    else:
        for i in range(width * height):
            canvas.pixels[i * 4:i * 4 + 4] = body[i * 3:i * 3 + 3] + b"\xff"
    return canvas


def draw_character(canvas, frames, name, center, size, flip=False, shadow_radius=0):
    cx, cy = center
    if shadow_radius:
        canvas.circle(cx, cy + shadow_radius * 0.6, shadow_radius * 0.9, ap.SHADOW)
    image = frames[name][0]
    if flip:
        image = [list(reversed(row)) for row in image]
    canvas.sprite(image, round(cx - size / 2), round(cy - size / 2), size=(size, size))


def body(radius):
    return radius * 2 * BODY_FACTOR


def place(canvas, frames, items):
    # Depth order: the lower the feet, the later it is drawn (Figure.sortY).
    for feet, args in sorted(items, key=lambda item: item[0]):
        draw_character(canvas, frames, *args)


def scene(desks, tv, extras):
    items = []
    for (cx, top) in desks:
        seat = (cx, top + 32 + CLOD_BELOW_DESK)
        items.append((seat[1] + CLOD_SIZE / 2, ("CLOD_WORKING", seat, CLOD_SIZE)))
    for name, center, radius, flip in extras:
        shadow = radius if name != "CLOD_FLEEING" else 0
        size = CLOD_SIZE if name == "CLOD_FLEEING" else body(radius)
        items.append((center[1] + size / 2, (name, center, size, flip, shadow)))
    return items


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--scale", type=int, default=2)
    args = parser.parse_args()
    os.makedirs(TMP, exist_ok=True)
    os.makedirs(OUT, exist_ok=True)

    frames = load_characters()
    rooms_ts, layout_ts, levels_ts = (ap.read(p) for p in (
        "src/rendering/apartment/rooms.ts", "src/scenes/office-layout.ts", "src/scenes/office-levels.ts"))
    house = tuple(ap.num(v) for v in ap.rect_pattern(r"HOUSE: Rect = ").search(rooms_ts).groups())
    first = re.search(r"FIRST_DESK: DeskPlace = \{ centerX: " + ap.NUM + r", top: " + ap.NUM, layout_ts)
    desks = [(ap.num(first.group(1)), ap.num(first.group(2)))] + [
        (ap.num(a), ap.num(b)) for a, b in re.findall(r"desk\(" + ap.NUM + r", " + ap.NUM + r"\)", levels_ts)]
    tv = tuple(ap.num(v) for v in ap.rect_pattern(r"tv: \{ bounds: ").search(layout_ts).groups())
    level_w, level_h = (ap.num(v) for v in re.search(
        r"bounds: \{ x: 0, y: 0, width: " + ap.NUM + r", height: " + ap.NUM, levels_ts).groups())
    origin = (house[0] - ap.WALL_MARGIN, house[1] - ap.WALL_MARGIN)

    maestro = (level_w / 2, PLAYER_Y)
    dmca = (tv[0] + tv[2] / 2, tv[1] + tv[3] + DMCA_BELOW_TV + body(DMCA_RADIUS) / 2)
    kitchen_desk = desks[1]
    kitchen_troll = (kitchen_desk[0] - 48, kitchen_desk[1] + 60)
    level1_troll = (desks[0][0] + 70, desks[0][1] + 70)

    def build(level, desk_count, trolls, deck):
        canvas = render_base(level, f"base{level}.png")
        extras = [("MAESTRO_DOWN_IDLE", maestro, PLAYER_RADIUS, False),
                  ("DMCA_AGENT_STAND", dmca, DMCA_RADIUS, False)]
        extras += [("TROLL_SPAM", t, TROLL_RADIUS, False) for t in trolls]
        if deck:
            extras += [("CLOD_FLEEING", (480, 470), 0, False), ("TROLL_HUGE_WALK", (400, 440), HUGE_TROLL_RADIUS, False)]
        shifted = ap.Canvas(origin[0], origin[1], canvas.width, canvas.height)
        shifted.pixels = canvas.pixels
        place(shifted, frames, scene(desks[:desk_count], tv, extras))
        return shifted

    full = build(6, 6, [level1_troll, kitchen_troll], True)
    full.save(os.path.join(OUT, "mockup-full.png"), args.scale)

    one = build(1, 1, [level1_troll], False)
    path = os.path.join(OUT, "mockup-level1.png")
    one.save(path, args.scale)
    s = args.scale
    crop = (int((-32 - origin[0]) * s), int((-32 - origin[1]) * s), int((level_w + 64) * s), int((level_h + 64) * s))
    subprocess.run(["magick", path, "-crop", f"{crop[2]}x{crop[3]}+{crop[0]}+{crop[1]}", "+repage", path], check=True)
    print("wrote mockup-full.png and mockup-level1.png in", OUT)


if __name__ == "__main__":
    sys.exit(main())
