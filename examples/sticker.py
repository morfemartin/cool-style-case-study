"""Compile a 16x16 sparkle into a die-cut sticker: SVG for print, PNG for screen.

Run from the repository root:  python -m examples.sticker
"""

from pathlib import Path

from pixelvector import dilate, layers_to_svg, parse_grid, render_png

SPARKLE = [
    ".......K........",
    ".......K........",
    "......KWK.......",
    "......KYK.......",
    ".....KYYYK......",
    "....KYYYYPK.....",
    "..KKYYWYYPPKK...",
    "KKWWYYYYYPPPPKK.",
    "..KKYYYYYPPKK...",
    "....KYYPPPK.....",
    ".....KPPPK......",
    "......KPK.......",
    "......KPK.......",
    ".......K........",
    ".......K........",
    "................",
]
COLORS = {"K": "#000000", "Y": "#FCF521", "P": "#6B1BE3", "W": "#FFFFFF"}
MARGIN = 2


def build():
    tokens = parse_grid(SPARKLE)
    art = {t: {(x + MARGIN, y + MARGIN) for x, y in c} for t, c in tokens.items()}
    die_cut = dilate(set().union(*art.values()), radius=1, diagonals=True)
    layers = [("die-cut", "#FFFFFF", die_cut)]
    layers += [(f"ink-{t}", color, art[t]) for t, color in COLORS.items()]
    side = len(SPARKLE) + 2 * MARGIN
    return layers, (side, side)


def main() -> None:
    out = Path("out")
    out.mkdir(exist_ok=True)
    layers, size = build()
    (out / "sparkle.svg").write_text(layers_to_svg(layers, size, "Sparkle sticker"), encoding="utf-8")
    render_png(layers, size, scale=32).save(out / "sparkle.png")

    cells = sum(len(c) for _, _, c in layers)
    print(f"{cells} pixels -> {len(layers)} paths. Files in {out.resolve()}")


if __name__ == "__main__":
    main()
