"""Raster output with hard pixel edges."""

from __future__ import annotations

from collections.abc import Iterable

from PIL import Image, ImageColor

from .grid import Cell


def render_png(
    layers: Iterable[tuple[str, str, set[Cell]]], size: Cell, scale: int = 1
) -> Image.Image:
    """Paint (name, color, cells) layers on a transparent canvas and upscale without blur."""
    image = Image.new("RGBA", size, (0, 0, 0, 0))
    for _, color, cells in layers:
        rgba = ImageColor.getcolor(color, "RGBA")
        for cell in cells:
            image.putpixel(cell, rgba)
    return image.resize((size[0] * scale, size[1] * scale), Image.Resampling.NEAREST)
