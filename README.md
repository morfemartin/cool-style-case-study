# Cool Style: brand identity built in code

[Español](README.es.md)

![Animated pixel-art scene of Caracas at dusk with the Cool Style logo](docs/img/caracas.gif)

Cool Style is a Venezuelan clothing brand with a pixel-art identity. I led the creative direction and built the logo, stickers, garment graphics and animation as Python programs. This repository is the case study, plus the small vector engine behind the artwork.

## The problem

The brand needed one set of drawings that worked on a screen-printed T-shirt, on a sticker and on a phone.

Pixel art is usually exported to SVG as one square per pixel. That looks right on screen, but design and print software can show hairline gaps between the squares, and nobody can comfortably edit hundreds of loose pieces.

## The solution

The engine traces the outline of each color and writes it as a single closed shape. For the brand symbol, drawn on a 40 × 40 grid:

| | One square per pixel | This engine |
| --- | ---: | ---: |
| Shapes | 441 | **1** |
| Corner points | 1,764 | **180** |
| SVG shape data | 20,257 bytes | **705 bytes** |

How it works ([`vector.py`](pixelvector/vector.py)):

1. Every pixel contributes four clockwise edges.
2. Where two pixels touch, their shared edges run in opposite directions and cancel out.
3. The remaining edges are the exact outline. They are joined into closed loops: outer shapes run clockwise, holes run counter-clockwise.
4. Points along a straight line are dropped, so only true corners remain.

When two pixels touch only at a corner, the tracer always turns right. That keeps the two shapes separate and stops outlines from crossing.

## Results

**Logo.** One construction, recolored for each background.

![Cool Style logo in four color versions](docs/img/logo.png)

**Symbol shading.** Color ramps ordered by perceived lightness, with stepped dithering instead of smooth gradients.

![Five shaded versions of the star symbol](docs/img/shading.png)

**Stickers.** Eleven Venezuelan and early-2000s icons that share the same die-cut border.

![Eleven pixel-art stickers](docs/img/stickers.png)

## Run it

Requires Python 3.10 or later.

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python -m examples.sticker   # writes out/sparkle.svg and out/sparkle.png
python -m unittest           # runs the tests
```

The tests trace 200 random masks, fill the outlines again with a separate algorithm and check that every pixel comes back.

## What is in this repository

| Path | Contents |
| --- | --- |
| [`pixelvector/`](pixelvector) | Grid parsing, outline tracing, SVG and PNG output |
| [`examples/`](examples) | A complete sticker, from text grid to print file |
| [`tests/`](tests) | Automated tests |

The scripts that draw the final brand artwork, the print files and the client material are private.

## Credits

Creative direction and design: [Martin Alejandro Morfe Carballo](https://github.com/morfemartin), [Morfe Studio](https://morfe.studio). The original star and garment ideas come from the brand's founder. The code was written with AI coding assistants under my direction; the artwork contains no AI-generated images.

© 2026 Martin Alejandro Morfe Carballo. All rights reserved. The Cool Style name, logo and artwork belong to their owners and are shown here with permission. See [LICENSE](LICENSE).
