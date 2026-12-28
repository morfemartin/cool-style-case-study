"""Grid parsing and mask operations. A cell is an integer (x, y) pair, y pointing down."""

from __future__ import annotations

from collections import defaultdict

Cell = tuple[int, int]

ORTHOGONAL = ((-1, 0), (1, 0), (0, -1), (0, 1))
DIAGONAL = ((-1, -1), (-1, 1), (1, -1), (1, 1))


def parse_grid(rows: list[str], empty: str = ". ") -> dict[str, set[Cell]]:
    """Turn ASCII rows into one set of cells per token. Every row must have the same width."""
    if not rows:
        raise ValueError("The grid is empty.")
    width = len(rows[0])
    layers: dict[str, set[Cell]] = defaultdict(set)
    for y, row in enumerate(rows):
        if len(row) != width:
            raise ValueError(f"Row {y} has {len(row)} cells, expected {width}.")
        for x, token in enumerate(row):
            if token not in empty:
                layers[token].add((x, y))
    return dict(layers)


def dilate(cells: set[Cell], radius: int = 1, diagonals: bool = False) -> set[Cell]:
    """Grow a mask by `radius` cells. Used for die-cut sticker borders."""
    steps = ORTHOGONAL + DIAGONAL if diagonals else ORTHOGONAL
    grown = set(cells)
    for _ in range(radius):
        grown |= {(x + dx, y + dy) for x, y in grown for dx, dy in steps}
    return grown
