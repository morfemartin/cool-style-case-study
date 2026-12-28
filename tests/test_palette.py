import unittest

from examples.palette import PALETTE, contrast, leans_green, verdict


class PaletteTest(unittest.TestCase):
    def test_no_brand_color_leans_green(self):
        self.assertFalse(any(leans_green(PALETTE[name]) for name in ("yellow", "pink", "violet")))

    def test_the_first_yellow_is_still_rejected(self):
        self.assertTrue(leans_green("#F2FC21"))

    def test_contrast_matches_the_wcag_extremes(self):
        self.assertAlmostEqual(contrast("#000000", "#FFFFFF"), 21)
        self.assertAlmostEqual(contrast("#6B1BE3", "#6B1BE3"), 1)

    def test_taste_overrules_math(self):
        self.assertGreater(contrast(PALETTE["black"], PALETTE["yellow"]), 15)
        self.assertEqual(verdict("black", "yellow"), "banned by taste")

    def test_text_verdicts(self):
        self.assertEqual(verdict("white", "violet"), "any text")
        self.assertEqual(verdict("yellow", "violet"), "any text")
        self.assertEqual(verdict("white", "pink"), "large text only")
        self.assertEqual(verdict("white", "yellow"), "not for reading")


if __name__ == "__main__":
    unittest.main()
