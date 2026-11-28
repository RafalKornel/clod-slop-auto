#!/usr/bin/env python3
"""Render a still picture of Jayson's whole apartment, as the game draws it, to check the layout by eye.

    python3 tools/apartment_preview.py [--out docs/art/previews/apartment.png] [--scale 2] [--level 6]

Dev tool only (Python stdlib + ImageMagick `magick`), not shipped. It reads the same data the game uses,
as text, so the placement files must keep their plain one-line entries:

    src/rendering/apartment/rooms.ts      ROOMS, HOUSE, WALLED, WATER, OUTER_WALL, INTERIOR_WALL
    src/core/house/apartment-house.ts     APARTMENT_WALLS, APARTMENT_RAILINGS, APARTMENT_OPENINGS
                                          (the layout the game also collides with)
    src/rendering/apartment/furniture.ts  FURNITURE, AFLOAT, CEILING_FAN_SPOT
    src/rendering/apartment/windows.ts    WINDOWS (sunlight-commands.ts: SUN_SWEEP, STRIP)
    src/scenes/office-layout.ts           first desk, TV, Jayson, drum kit
    src/scenes/office-levels.ts           desks 2-6 (`desk(centerX, top)`) and each level's locked rooms
    src/scenes/office-rooms.ts            UNLOCKABLE_ROOMS

Sprites come from `src/assets/art/*.ts` (parsed by tools/sprite_preview.py). A sprite id is the kebab-case
export name (`sofa-tropical` is SOFA_TROPICAL); `-N` picks frame N of an animation. The drawing rules
(wall trims, posts, railing strips, stairs, locked overlay) mirror `src/rendering/apartment/*`;
keep the constants below in step with them. Animations show frame 0; the TV is a plain dark screen.
`--level N` adds the locked overlay over the rooms level N has not opened (default 6: nothing locked).
"""
import argparse
import math
import os
import re
import subprocess
import sys

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sprite_preview  # noqa: E402  (same folder)

ART_FILES = ["floors.ts", "furniture-living.ts", "furniture-kitchen-bath.ts",
             "furniture-outdoor-bedroom.ts", "props-office.ts", "jayson.ts", "clutter.ts",
             "water.ts", "waterfront.ts", "aquarium.ts", "sofa-back.ts"]

# Mirrors of the constants in src/rendering (keep in step).
WALL_MARGIN = 32           # palette.ts LOOK.wallMargin: sand shown around the house
TRIM = 2                   # wall-commands.ts
RAIL_TILE, RAIL_EMPTY_EDGE = 32, 1  # railing-commands.ts
STEP_COUNT, STEP_DEPTH, STEP_PITCH = 3, 8, 9  # stair-commands.ts
FAN_ALPHA = 0.5            # apartment-commands.ts
TV_STAND_RISE = 4          # tv-stand.ts
JAYSON_SHADOW = 8          # jayson-figure.ts
LOCKED = (26, 16, 35, 178)  # apartment-colors.ts, 70 %
SHADOW = (0, 0, 0, 64)      # palette.ts COLORS.shadow
DROP_SHADOW = (26, 16, 35, 77)  # drop-shadow.ts, ink at 30 %
DROP_SHADOW_OFFSET = (2, 3)      # drop-shadow.ts
TV_FRAME, TV_SCREEN = "#14161c", "#0e2a33"
GLASS_ALONG, GLASS_ACROSS, MULLION = 3, 3, 2  # window-commands.ts

NUM = r"(-?\d+(?:\.\d+)?)"


def read(path):
    with open(os.path.join(ROOT, path)) as handle:
        return handle.read()


def num(text):
    value = float(text)
    return int(value) if value.is_integer() else value


def rect_pattern(prefix):
    return re.compile(prefix + r"\{ x: " + NUM + r", y: " + NUM + r", width: " + NUM + r", height: " + NUM + r" \}")


class Canvas:
    """RGBA pixels over the world area `origin`..`origin + size`, one pixel per world unit."""

    def __init__(self, left, top, width, height):
        self.left, self.top, self.width, self.height = left, top, width, height
        self.pixels = bytearray(width * height * 4)

    def blend(self, x, y, rgba):
        px, py = int(x - self.left), int(y - self.top)
        if not (0 <= px < self.width and 0 <= py < self.height):
            return
        i = (py * self.width + px) * 4
        r, g, b, a = rgba
        if a >= 255:
            self.pixels[i:i + 4] = bytes((r, g, b, 255))
            return
        if a <= 0:
            return
        k = a / 255
        old = self.pixels[i:i + 4]
        self.pixels[i:i + 4] = bytes((round(r * k + old[0] * (1 - k)), round(g * k + old[1] * (1 - k)),
                                      round(b * k + old[2] * (1 - k)), 255))

    def fill(self, x, y, w, h, rgba):
        for yy in range(int(round(y)), int(round(y + h))):
            for xx in range(int(round(x)), int(round(x + w))):
                self.blend(xx, yy, rgba)

    def circle(self, cx, cy, radius, rgba):
        for yy in range(int(cy - radius) - 1, int(cy + radius) + 2):
            for xx in range(int(cx - radius) - 1, int(cx + radius) + 2):
                if (xx + 0.5 - cx) ** 2 + (yy + 0.5 - cy) ** 2 <= radius ** 2:
                    self.blend(xx, yy, rgba)

    def sprite(self, image, x, y, source=None, size=None, alpha=1.0):
        """Draws `image` (rows of rgba or None) at x, y; `source` cuts a part, `size` stretches (nearest)."""
        rows = image
        sx, sy, sw, sh = source if source else (0, 0, len(rows[0]), len(rows))
        dw, dh = size if size else (sw, sh)
        for dy in range(int(dh)):
            for dx in range(int(dw)):
                pixel = rows[sy + dy * sh // int(dh)][sx + dx * sw // int(dw)]
                if pixel is None:
                    continue
                r, g, b, a = pixel
                self.blend(x + dx, y + dy, (r, g, b, round(a * alpha)))

    def shadow(self, image, x, y, size=None):
        """The image's silhouette as a drop shadow (src/rendering/drop-shadow.ts), offset down-right."""
        rows = image
        sw, sh = len(rows[0]), len(rows)
        dw, dh = size if size else (sw, sh)
        for dy in range(int(dh)):
            for dx in range(int(dw)):
                if rows[dy * sh // int(dh)][dx * sw // int(dw)] is not None:
                    self.blend(x + dx + DROP_SHADOW_OFFSET[0], y + dy + DROP_SHADOW_OFFSET[1], DROP_SHADOW)

    def standing(self, image, x, y, size=None):
        """A piece standing on the floor: its drop shadow, then the piece."""
        self.shadow(image, x, y, size)
        self.sprite(image, x, y, size=size)

    def save(self, path, scale):
        raw = path + ".pam"
        header = (f"P7\nWIDTH {self.width}\nHEIGHT {self.height}\nDEPTH 4\nMAXVAL 255\n"
                  "TUPLTYPE RGB_ALPHA\nENDHDR\n")
        with open(raw, "wb") as handle:
            handle.write(header.encode("ascii") + bytes(self.pixels))
        subprocess.run(["magick", raw, "-scale", f"{scale * 100}%", path], check=True)
        os.remove(raw)


def load_sprites():
    known = {}
    art = os.path.join(ROOT, "src", "assets", "art")
    sprite_preview.parse_palettes(read("src/assets/art/art-palette.ts"), known)
    frames = {}
    for name in ART_FILES:
        text = read(os.path.join("src", "assets", "art", name))
        sprite_preview.parse_palettes(text, known)
        for export, sprite_frames in sprite_preview.parse_sprites(text, known):
            frames[export] = [[[None if c == "." else sprite_preview.parse_color(palette[c]) for c in row]
                               for row in rows] for palette, rows in sprite_frames]
    assert os.path.isdir(art)
    return frames, known["ART_PALETTE"]


def sprite_image(frames, sprite_id):
    name = sprite_id.upper().replace("-", "_")
    if name in frames:
        return frames[name][0]
    match = re.fullmatch(r"(.*)-(\d+)", sprite_id)
    if match:
        base = match.group(1).upper().replace("-", "_")
        if base in frames:
            return frames[base][int(match.group(2))]
    raise SystemExit(f"no sprite for id '{sprite_id}'")


def tiles(canvas, image, area, origin):
    """Mirror of tiles.ts: grid anchored at origin, tiles cut to the area."""
    ax, ay, aw, ah = area
    tw, th = len(image[0]), len(image)
    ox, oy = origin
    ty = oy + ((ay - oy) // th) * th
    while ty < ay + ah:
        tx = ox + ((ax - ox) // tw) * tw
        while tx < ax + aw:
            left, top = max(tx, ax), max(ty, ay)
            w, h = min(tx + tw, ax + aw) - left, min(ty + th, ay + ah) - top
            if w > 0 and h > 0:
                canvas.sprite(image, left, top, source=(left - tx, top - ty, w, h))
            tx += tw
        ty += th


def rect_difference(outer, inner):
    """Mirror of rect-difference.ts."""
    ox, oy, ow, oh = outer
    left, top = max(ox, inner[0]), max(oy, inner[1])
    right, bottom = min(ox + ow, inner[0] + inner[2]), min(oy + oh, inner[1] + inner[3])
    if right <= left or bottom <= top:
        return [outer]
    pieces = [(ox, oy, ow, top - oy), (ox, bottom, ow, oy + oh - bottom),
              (ox, top, left - ox, bottom - top), (right, top, ox + ow - right, bottom - top)]
    return [p for p in pieces if p[2] > 0 and p[3] > 0]


def axis_rect(axis, along, length, across, depth):
    return (along, across, length, depth) if axis == "horizontal" else (across, along, depth, length)


def wall_segments(wall, doors):
    axis, at, start, end, thickness = wall
    gaps = sorted((d for d in doors if d["axis"] == axis and d["at"] == at and d["to"] > start and d["from"] < end),
                  key=lambda d: d["from"])
    segments = []
    for gap in gaps:
        if gap["from"] > start:
            segments.append((axis, at, start, gap["from"], thickness))
        start = max(start, gap["to"])
    if end > start:
        segments.append((axis, at, start, end, thickness))
    return segments


def section(text, name):
    """The text of the list `name` (from its `name` to the closing `]`), so lists of one file stay apart."""
    start = text.index("= [", text.index(name))
    return text[start:text.index("\n]", start)]


def railing_strip(piece):
    """Mirror of railing-commands.ts railingStrip: (sprite id, x, y, w, h) with the rail on the band."""
    axis, at, start, end, thickness = piece
    across = num(at - thickness / 2 - RAIL_EMPTY_EDGE)
    if axis == "horizontal":
        return ("railing-h", start, across, end - start, RAIL_TILE)
    return ("railing-v", across, start, RAIL_TILE, end - start)


def polygon_strips(corners, step):
    """Mirror of light-patch.ts polygonStrips: a convex polygon as stacked horizontal strips."""
    ys = [y for _, y in corners]
    top, bottom = min(ys), max(ys)
    strips = []
    y = top
    while y < bottom:
        height = min(step, bottom - y)
        mid = y + height / 2
        xs = []
        for index, (sx, sy) in enumerate(corners):
            ex, ey = corners[(index + 1) % len(corners)]
            if sy != ey and min(sy, ey) <= mid <= max(sy, ey):
                xs.append(sx + (mid - sy) * (ex - sx) / (ey - sy))
        if xs:
            left, right = js_round(min(xs)), js_round(max(xs))
            if right > left:
                strips.append((left, y, right - left, height))
        y += step
    return strips


def js_round(value):
    """JavaScript's Math.round: halves round up."""
    return math.floor(value + 0.5)


def rect_intersection(a, b):
    left, top = max(a[0], b[0]), max(a[1], b[1])
    right, bottom = min(a[0] + a[2], b[0] + b[2]), min(a[1] + a[3], b[1] + b[3])
    return [(left, top, right - left, bottom - top)] if right > left and bottom > top else []


def room_floor(room, house, interior_wall):
    """Mirror of sunlight-commands.ts roomFloor."""
    x, y, w, h = room
    inset = interior_wall / 2
    left = x + inset if x > house[0] else x
    top = y + inset if y > house[1] else y
    right = x + w - inset if x + w < house[0] + house[2] else x + w
    bottom = y + h - inset if y + h < house[1] + house[3] else y + h
    return (left, top, right - left, bottom - top)


def sunlight_strips(window, rooms, house, outer_wall, interior_wall, sweep, step):
    """Mirror of sunlight-commands.ts sunlightStrips."""
    axis, at, start, end, inside = window
    face = at + inside * outer_wall / 2
    a = axis_rect(axis, start, 0, face, 0)[:2]
    b = axis_rect(axis, end, 0, face, 0)[:2]
    corners = [a, b, (b[0] + sweep[0], b[1] + sweep[1]), (a[0] + sweep[0], a[1] + sweep[1])]
    probe = axis_rect(axis, (start + end) / 2, 0, at + inside * (outer_wall / 2 + 1), 0)
    for _, bounds in rooms:
        x, y, w, h = bounds
        if x <= probe[0] < x + w and y <= probe[1] < y + h:
            floor = room_floor(bounds, house, interior_wall)
            return [piece for strip in polygon_strips(corners, step) for piece in rect_intersection(strip, floor)]
    return []


def window_rects(window, thickness):
    """Mirror of window-commands.ts: (rect, palette key) from back to front."""
    axis, at, start, end, inside = window
    length = end - start
    face = at - thickness / 2
    glass_face = face + GLASS_ACROSS
    glass_depth = thickness - 2 * GLASS_ACROSS
    shine = glass_face if inside > 0 else glass_face + glass_depth / 2
    middle = start + length / 2
    return [
        (axis_rect(axis, start, length, face, thickness), "O"),
        (axis_rect(axis, start + 1, length - 2, face + 1, thickness - 2), "F"),
        (axis_rect(axis, start + GLASS_ALONG, length - 2 * GLASS_ALONG, glass_face, glass_depth), "a"),
        (axis_rect(axis, start + GLASS_ALONG, length - 2 * GLASS_ALONG, shine, glass_depth / 2), "A"),
        (axis_rect(axis, middle - MULLION / 2, MULLION, glass_face, glass_depth), "F"),
    ]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", default=os.path.join(ROOT, "docs", "art", "previews", "apartment.png"))
    parser.add_argument("--scale", type=int, default=2)
    parser.add_argument("--level", type=int, default=6)
    args = parser.parse_args()

    frames, palette = load_sprites()
    color = {key: sprite_preview.parse_color(value) for key, value in palette.items()}

    rooms_ts = read("src/rendering/apartment/rooms.ts")
    house_ts = read("src/core/house/apartment-house.ts")
    furniture_ts = read("src/rendering/apartment/furniture.ts")
    layout_ts = read("src/scenes/office-layout.ts")
    levels_ts = read("src/scenes/office-levels.ts")
    windows_ts = read("src/rendering/apartment/windows.ts")
    sunlight_ts = read("src/rendering/apartment/sunlight-commands.ts")
    colors_ts = read("src/rendering/apartment/apartment-colors.ts")

    house = tuple(num(v) for v in rect_pattern(r"HOUSE: Rect = ").search(rooms_ts).groups())
    outer_wall = num(re.search(r"OUTER_WALL = " + NUM, rooms_ts).group(1))
    interior_wall = num(re.search(r"INTERIOR_WALL = " + NUM, rooms_ts).group(1))
    rooms = [(m.group(1), tuple(num(v) for v in m.groups()[1:])) for m in re.finditer(
        r"floor: '([\w-]+)', bounds: \{ x: " + NUM + r", y: " + NUM + r", width: " + NUM + r", height: " + NUM + r" \}",
        rooms_ts)]
    line = r"\{ axis: '(\w+)', at: " + NUM + r", from: " + NUM + r", to: " + NUM + r", thickness: " + NUM + r" \}"
    walls = [(m.group(1), *(num(v) for v in m.groups()[1:]))
             for m in re.finditer(line, section(house_ts, "APARTMENT_WALLS"))]
    rails = [(m.group(1), *(num(v) for v in m.groups()[1:]))
             for m in re.finditer(line, section(house_ts, "APARTMENT_RAILINGS"))]
    openings = [{"axis": m.group(1), "at": num(m.group(2)), "from": num(m.group(3)), "to": num(m.group(4)),
                 "kind": m.group(5), "down": num(m.group(6)) if m.group(6) else 0}
                for m in re.finditer(r"\{ axis: '(\w+)', at: " + NUM + r", from: " + NUM + r", to: " + NUM +
                                     r", look: \{ kind: '(\w+)'(?:, down: " + NUM + r")? \} \}",
                                     section(house_ts, "APARTMENT_OPENINGS"))]
    railings = [railing_strip(piece) for rail in rails for piece in wall_segments(rail, openings)]
    furniture = [(m.group(1), m.group(2), m.group(3), num(m.group(4)), num(m.group(5))) for m in re.finditer(
        r"\{ layer: '(\w+)', look: \{ kind: '(\w+)', (?:sprite|animation): '([\w-]+)' \}, x: " + NUM + r", y: " + NUM
        + r" \}", furniture_ts)]
    fan = tuple(num(v) for v in re.search(r"CEILING_FAN_SPOT: Vec2 = \{ x: " + NUM + r", y: " + NUM, furniture_ts).groups())
    first = re.search(r"FIRST_DESK: DeskPlace = \{ centerX: " + NUM + r", top: " + NUM, layout_ts)
    desks = [(num(first.group(1)), num(first.group(2)))] + [
        (num(a), num(b)) for a, b in re.findall(r"desk\(" + NUM + r", " + NUM + r"\)", levels_ts)]
    tv, jayson, drum = (tuple(num(v) for v in rect_pattern(name + r": \{ bounds: ").search(layout_ts).groups())
                        for name in ("tv", "jayson", "drumKit"))
    rooms_by_name = {m.group(1): tuple(num(v) for v in m.groups()[1:]) for m in re.finditer(
        r"(\w+): \{ x: " + NUM + r", y: " + NUM + r", width: " + NUM + r", height: " + NUM + r" \}",
        read("src/scenes/office-rooms.ts"))}
    levels = [[rooms_by_name[name] for name in re.findall(r"\w+", names)]
              for names in re.findall(r"lockedRooms: \[([^\]]*)\]", levels_ts)]
    water = tuple(num(v) for v in rect_pattern(r"WATER: Rect = ").search(rooms_ts).groups())
    walled_top, walled_bottom = (num(v) for v in re.search(
        r"top: " + NUM + r", bottom: " + NUM, rooms_ts).groups())
    windows = [(m.group(1), *(num(v) for v in m.groups()[1:])) for m in re.finditer(
        r"\{ axis: '(\w+)', at: " + NUM + r", from: " + NUM + r", to: " + NUM + r", inside: " + NUM + r" \}",
        windows_ts)]
    sweep = tuple(num(v) for v in re.search(r"SUN_SWEEP: Vec2 = \{ x: " + NUM + r", y: " + NUM, sunlight_ts).groups())
    strip = num(re.search(r"const STRIP = " + NUM, sunlight_ts).group(1))
    sun_rgba = re.search(r"sunlight: 'rgba\((\d+), (\d+), (\d+), " + NUM + r"\)'", colors_ts).groups()
    sunlight = (int(sun_rgba[0]), int(sun_rgba[1]), int(sun_rgba[2]), round(float(sun_rgba[3]) * 255))
    if not (rooms and walls and openings and railings and furniture and windows and len(desks) == 6
            and len(levels) == 6):
        raise SystemExit("could not read the placement data (did an entry stop being one line?)")

    top = water[1]
    view = (house[0] - WALL_MARGIN, top, house[2] + 2 * WALL_MARGIN, house[1] + house[3] + WALL_MARGIN - top)
    canvas = Canvas(*view)
    img = lambda sprite_id: sprite_image(frames, sprite_id)  # noqa: E731

    # Floors: sand around the house, the water above it, then each room.
    tiles(canvas, img("floor-sand"), (view[0], house[1], view[2], house[3] + WALL_MARGIN), (0, 0))
    tiles(canvas, img("floor-water-0"), (view[0], water[1], view[2], water[3]), (0, 0))
    for floor, bounds in rooms:
        tiles(canvas, img(floor), bounds, (0, 0))
    # Rugs, then the rest of the furniture (animations at frame 0).
    for layer in ("rug", "furniture"):
        for piece_layer, kind, sprite_id, x, y in furniture:
            if piece_layer == layer:
                image = img(sprite_id + "-0" if kind == "animated" else sprite_id)
                if layer == "rug":
                    canvas.sprite(image, x, y)
                else:
                    canvas.standing(image, x, y)
        if layer == "rug":
            for window in windows:
                for piece in sunlight_strips(window, rooms, house, outer_wall, interior_wall, sweep, strip):
                    canvas.fill(*piece, sunlight)
    # Railings, walls (trims, cores, posts), windows and stairs.
    for sprite_id, x, y, w, h in railings:
        tiles(canvas, img(sprite_id), (x, y, w, h), (x, y))
    segments = [s for wall in walls for s in wall_segments(wall, openings)]
    for inset, key in ((0, "E"), (TRIM, "o")):
        for axis, at, start, end, thickness in segments:
            canvas.fill(*axis_rect(axis, start, end - start, at - thickness / 2 + inset, thickness - 2 * inset), color[key])
    for axis, at, start, end, thickness in segments:
        side = thickness + 2
        for point in (start, end):
            x, y, w, h = axis_rect(axis, point - side / 2, side, at - side / 2, side)
            canvas.fill(x, y, w, h, color["O"])
            canvas.fill(x + 1, y + 1, w - 2, h - 2, color["C"])
            canvas.fill(x + 1, y + 1, w - 3, h - 3, color["F"])
            canvas.fill(x + 2, y + 2, w - 4, h - 4, color["E"])
    for window in windows:
        for box, key in window_rects(window, outer_wall):
            canvas.fill(*box, color[key])

    def step_box(box):
        x, y, w, h = box
        canvas.fill(x, y, w, h, color["O"])
        canvas.fill(x + 1, y + 1, w - 2, h - 2, color["h"])
        canvas.fill(x + 1, y + 1, w - 2, 2, color["k"])

    for opening in openings:
        if opening["kind"] == "stairs":
            for index in range(STEP_COUNT):
                across = opening["at"] - STEP_DEPTH / 2 + opening["down"] * index * STEP_PITCH
                step_box(axis_rect(opening["axis"], opening["from"], opening["to"] - opening["from"],
                                   across, STEP_DEPTH))
    # Locked overlay over the rooms the chosen level has not opened (mirror of locked-overlay.ts).
    locked = levels[args.level - 1]
    areas = []
    for x, y, w, h in locked:
        walled = walled_top <= y < walled_bottom
        left = outer_wall if walled and x <= house[0] else 0
        right = outer_wall if walled and x + w >= house[0] + house[2] else 0
        areas.append((x - left, y, w + left + right, h))
    grow = outer_wall / 2
    for _, bounds in rooms:
        if bounds not in locked:
            grown = (bounds[0] - grow, bounds[1] - grow, bounds[2] + 2 * grow, bounds[3] + 2 * grow)
            areas = [piece for area in areas for piece in rect_difference(area, grown)]
    for area in areas:
        canvas.fill(*area, LOCKED)
    # Fixed game objects: TV on its stand, drum kit, the Clod desks of every level.
    stand = img("tv-stand")
    canvas.standing(stand, tv[0] + tv[2] / 2 - len(stand[0]) / 2, tv[1] - TV_STAND_RISE)
    canvas.fill(*tv, sprite_preview.parse_color(TV_FRAME))
    canvas.fill(tv[0] + 3, tv[1] + 3, tv[2] - 6, tv[3] - 6, sprite_preview.parse_color(TV_SCREEN))
    canvas.standing(img("drum-kit"), drum[0], drum[1], size=(drum[2], drum[3]))
    for number, (center_x, desk_top) in enumerate(desks[:args.level], start=1):
        canvas.standing(img("work-desk-0"), center_x - 24, desk_top, size=(48, 32))
    # Jayson (frame 0, with his shadow), then the ceiling fan above the figures.
    canvas.circle(jayson[0] + 16, jayson[1] + 31, JAYSON_SHADOW * 0.9, SHADOW)
    canvas.sprite(img("jayson-idle-0"), jayson[0], jayson[1])
    canvas.sprite(img("ceiling-fan-0"), *fan, alpha=FAN_ALPHA)

    os.makedirs(os.path.dirname(args.out), exist_ok=True)
    canvas.save(args.out, args.scale)
    print(f"{len(rooms)} rooms, {len(segments)} wall pieces, {len(openings)} openings,{len(furniture)} pieces, "
          f"{len(desks[:args.level])} desks -> {args.out}")


if __name__ == "__main__":
    sys.exit(main())
