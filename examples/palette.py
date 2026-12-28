"""The Cool Style color rules, written so a program can enforce them.

Run from the repository root:  python -m examples.palette
"""

import colorsys

PALETTE = {
    "yellow": "#FCF521",
    "pink": "#F137FC",
    "violet": "#6B1BE3",
    "black": "#000000",
    "white": "#FFFFFF",
}

# Readable or not, these pairs are out. This is taste, so it is a list and not a formula.
BANNED_BY_TASTE = {("black", "yellow"), ("black", "pink")}

READABLE = 4.5  # WCAG minimum for body text
LARGE_ONLY = 3.0  # WCAG minimum for large text


def _rgb(color: str) -> tuple[float, float, float]:
    return tuple(int(color[i : i + 2], 16) / 255 for i in (1, 3, 5))


def hue(color: str) -> float:
    """Position on the color wheel in degrees. Pure yellow is 60, pure green is 120."""
    return colorsys.rgb_to_hsv(*_rgb(color))[0] * 360


def leans_green(color: str) -> bool:
    """True for anything past pure yellow on the way to green and cyan."""
    return 60 < hue(color) < 180


def contrast(a: str, b: str) -> float:
    """WCAG contrast ratio, from 1 (identical) to 21 (black on white)."""

    def luminance(color: str) -> float:
        r, g, b = (
            c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in _rgb(color)
        )
        return 0.2126 * r + 0.7152 * g + 0.0722 * b

    dark, light = sorted((luminance(a), luminance(b)))
    return (light + 0.05) / (dark + 0.05)


def verdict(text: str, background: str) -> str:
    """Decide what a text color may do on a background. Taste goes first, then math."""
    if (text, background) in BANNED_BY_TASTE:
        return "banned by taste"
    ratio = contrast(PALETTE[text], PALETTE[background])
    if ratio >= READABLE:
        return "any text"
    return "large text only" if ratio >= LARGE_ONLY else "not for reading"


def main() -> None:
    for background in ("violet", "pink", "yellow"):
        for text in PALETTE:
            if text != background:
                ratio = contrast(PALETTE[text], PALETTE[background])
                print(f"{text:>6} on {background:<6} {ratio:5.1f}  {verdict(text, background)}")


if __name__ == "__main__":
    main()
