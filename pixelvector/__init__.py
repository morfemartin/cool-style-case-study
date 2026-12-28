"""Compile integer-grid pixel art into seam-free SVG paths and crisp PNGs."""

from .grid import dilate, parse_grid
from .raster import render_png
from .vector import cells_to_path, layers_to_svg, trace_loops

__all__ = ["cells_to_path", "dilate", "layers_to_svg", "parse_grid", "render_png", "trace_loops"]
