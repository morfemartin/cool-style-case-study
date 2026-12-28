"""Boundary tracing: a set of cells becomes a few closed orthogonal loops.

Each cell emits four clockwise edges. An edge shared by two cells appears once in
each direction, so the pair cancels out. What is left is the exact outline: outer
boundaries run clockwise and holes run counter-clockwise.
"""

from __future__ import annotations

from collections import defaultdict
from collections.abc import Iterable
from xml.sax.saxutils import escape, quoteattr

from .grid import Cell

Loop = list[Cell]


def _boundary_edges(cells: set[Cell]) -> set[tuple[Cell, Cell]]:
    edges: set[tuple[Cell, Cell]] = set()
    for x, y in cells:
        corners = ((x, y), (x + 1, y), (x + 1, y + 1), (x, y + 1))
        for i, start in enumerate(corners):
            end = corners[(i + 1) % 4]
            if (end, start) in edges:
                edges.remove((end, start))
            else:
                edges.add((start, end))
    return edges


def _drop_collinear(loop: Loop) -> Loop:
    corners = []
    for i, (x, y) in enumerate(loop):
        px, py = loop[i - 1]
        nx, ny = loop[(i + 1) % len(loop)]
        if (x - px) * (ny - y) != (y - py) * (nx - x):
            corners.append((x, y))
    return corners


def trace_loops(cells: set[Cell]) -> list[Loop]:
    """Return the closed outline loops of a mask, keeping only true corners."""
    edges = _boundary_edges(cells)
    outgoing: dict[Cell, list[Cell]] = defaultdict(list)
    for start, end in edges:
        outgoing[start].append(end)

    loops = []
    for first in sorted(edges):
        origin, current = first
        if current not in outgoing[origin]:
            continue  # already used by an earlier loop
        outgoing[origin].remove(current)
        loop, previous = [origin], origin
        while current != origin:
            loop.append(current)
            dx, dy = current[0] - previous[0], current[1] - previous[1]
            # Two cells that touch only at a corner leave two ways out of that vertex.
            # Turning right keeps each cell in its own loop, so outlines never cross.
            right = (current[0] - dy, current[1] + dx)
            options = outgoing[current]
            following = right if right in options else options[0]
            options.remove(following)
            previous, current = current, following
        loops.append(_drop_collinear(loop))
    return loops


def cells_to_path(cells: set[Cell], scale: int = 10, offset: Cell = (0, 0)) -> str:
    """Encode a mask as SVG path data using only M, H, V and Z."""
    ox, oy = offset
    parts = []
    for loop in trace_loops(cells):
        points = [((x + ox) * scale, (y + oy) * scale) for x, y in loop]
        commands = [f"M{points[0][0]} {points[0][1]}"]
        for (px, _), (x, y) in zip(points, points[1:]):
            commands.append(f"V{y}" if x == px else f"H{x}")
        parts.append("".join(commands) + "Z")
    return " ".join(parts)


def layers_to_svg(
    layers: Iterable[tuple[str, str, set[Cell]]],
    size: Cell,
    title: str,
    scale: int = 10,
) -> str:
    """Build an SVG with one named group per (name, color, cells) layer, bottom first."""
    width, height = size[0] * scale, size[1] * scale
    groups = "\n".join(
        f'  <g id={quoteattr(name)}><path fill={quoteattr(color)} '
        f'fill-rule="evenodd" d="{cells_to_path(cells, scale)}"/></g>'
        for name, color, cells in layers
    )
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" '
        f'width="{width}" height="{height}" shape-rendering="crispEdges">\n'
        f"  <title>{escape(title)}</title>\n{groups}\n</svg>\n"
    )
