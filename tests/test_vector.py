import random
import re
import unittest

from examples.sticker import build
from pixelvector import cells_to_path, dilate, layers_to_svg, parse_grid, render_png, trace_loops


def signed_area(loop):
    return sum(x1 * y2 - x2 * y1 for (x1, y1), (x2, y2) in zip(loop, loop[1:] + loop[:1])) / 2


def fill_even_odd(loops, width, height):
    """Rasterize loops independently of the tracer: cast a ray left from each cell center."""
    walls = set()
    for loop in loops:
        for (x1, y1), (x2, y2) in zip(loop, loop[1:] + loop[:1]):
            if x1 == x2:
                walls ^= {(x1, y) for y in range(min(y1, y2), max(y1, y2))}
    return {
        (x, y)
        for y in range(height)
        for x in range(width)
        if sum((wx, y) in walls for wx in range(x + 1)) % 2
    }


class TraceTest(unittest.TestCase):
    def test_solid_block_is_one_rectangle(self):
        block = {(x, y) for x in range(5) for y in range(3)}
        self.assertEqual(cells_to_path(block, scale=1), "M0 0H5V3H0Z")

    def test_hole_runs_in_the_opposite_direction(self):
        ring = {(x, y) for x in range(3) for y in range(3)} - {(1, 1)}
        self.assertEqual(sorted(map(signed_area, trace_loops(ring))), [-1, 9])

    def test_cells_touching_at_a_corner_stay_separate(self):
        loops = trace_loops({(0, 0), (1, 1)})
        self.assertEqual([len(loop) for loop in loops], [4, 4])

    def test_empty_mask(self):
        self.assertEqual(cells_to_path(set()), "")

    def test_random_masks_survive_the_round_trip(self):
        rng = random.Random(40)
        for density in (0.1, 0.35, 0.5, 0.65, 0.9):
            for _ in range(40):
                mask = {(x, y) for x in range(16) for y in range(16) if rng.random() < density}
                loops = trace_loops(mask)
                self.assertEqual(fill_even_odd(loops, 16, 16), mask)
                self.assertEqual(sum(map(signed_area, loops)), len(mask))


class GridTest(unittest.TestCase):
    def test_uneven_rows_are_rejected(self):
        with self.assertRaises(ValueError):
            parse_grid(["XX", "X"])

    def test_dilate(self):
        self.assertEqual(len(dilate({(0, 0)})), 5)
        self.assertEqual(len(dilate({(0, 0)}, diagonals=True)), 9)


class OutputTest(unittest.TestCase):
    def test_sticker_has_one_path_per_layer(self):
        layers, size = build()
        svg = layers_to_svg(layers, size, "Sparkle & co")
        self.assertEqual(len(re.findall("<path ", svg)), len(layers))
        self.assertIn("Sparkle &amp; co", svg)

    def test_png_has_no_blended_colors(self):
        layers, size = build()
        image = render_png(layers, size, scale=8)
        self.assertEqual(image.size, (size[0] * 8, size[1] * 8))
        self.assertLessEqual(len(image.getcolors()), len({c for _, c, _ in layers}) + 1)


if __name__ == "__main__":
    unittest.main()
