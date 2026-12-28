<div align="center">

![A pixel-art character runs through Caracas at dusk, jumps and hits a falling star, which bursts into the Cool Style logo](docs/img/caracas.gif)

# Cool Style

**A clothing brand from Venezuela, drawn one pixel at a time and compiled like software.**

[The story](#it-started-with-a-star) · [For designers](#for-designers) · [For engineers](#for-engineers) · [Run it](#run-it)

[![tests](https://github.com/morfemartin/cool-style-case-study/actions/workflows/tests.yml/badge.svg)](https://github.com/morfemartin/cool-style-case-study/actions/workflows/tests.yml)

</div>

## It started with a star

It was lopsided. Eight uneven rays in chunky pixels, one of them far too long, shooting off toward the bottom right corner. The founder of Cool Style was already building T-shirt designs around it.

The usual professional move is to fix a star like that: even out the rays, center it, smooth the edges. You would get a cleaner star, and it could belong to anyone.

The brief asked for the opposite: polish it, don't redesign it. That long ray is what makes the star look like it is moving. So the real job was to **get it ready for the real world without sanding off its personality**.

The real world, for a clothing brand, means a screen-printing press, a die-cut sticker, a neck label and a phone screen. That is where the trouble began.

## The crack in the pixels

Pixel art is made of squares, so the obvious way to turn it into vector art is one square per pixel. On screen, that looks perfect.

Then you open the file in design software, zoom in, and hairline cracks can appear between the squares, with the background showing through. And if you want to change one color, you have hundreds of loose tiles to pick up.

I could have redrawn everything by hand. But there was a whole brand coming: logos, stickers, characters, an animated city. So I wrote a small program that looks at the pixels the way a designer does. **It sees one shape, not 441 squares.**

![The star as 441 separate squares, next to the same star as one traced outline](docs/img/outline.png)

The star, the logo and the stickers all live as grids of cells in Python. Same grid in, same drawing out, every time.

---

## For designers

### Respect the odd part

The final star sits on a 40 × 40 grid. I tidied the steps along each ray and kept the imbalance. That long tail also decided how it moves: like a shooting star.

![Five shaded versions of the star](docs/img/shading.png)

There are no smooth gradients here. Each star uses a short ramp of flat colors, ordered from light to dark by how bright they *look*, and blended with a checkered pixel pattern.

### Loud, but readable

The palette is violet, pink and yellow, and none of them is shy. Contrast decides who gets to carry text:

| Pairing | Contrast | Verdict |
| --- | ---: | --- |
| White on violet | 7.3 : 1 | Body text |
| Yellow on violet | 6.3 : 1 | Headlines, the signature look |
| White on pink | 3.1 : 1 | Large text only |
| White on yellow | 1.2 : 1 | Never |

![The Cool Style logo on violet, pink, yellow and black](docs/img/logo.png)

The logo keeps one silhouette and changes its colors to suit the background, from violet to black.

### Venezuela without the postcard

The stickers skip the souvenir shop and go for lunch: a stuffed arepa, a tequeño, fried fish with tostones. Around them live two macaws, a capybara wearing headphones and a flip phone from the 2000s.

![Eleven stickers: koala, arepa, tequeño, fried fish, red macaw, flip phone, heart, capybara, blue macaw, Venezuelan flag and an arch of eight stars](docs/img/stickers.png)

They share the same white cut line and the same chunky pixels, so any two look right side by side.

### Ink does not have an undo button

A screen printer needs one black film per ink. Here the emblem is split in two, with registration marks in the corners to line up the screens.

![Two black printing films, one for white ink and one for pink ink, beside the finished emblem](docs/img/screens.png)

The white ink runs underneath the letters. If the second screen lands slightly off, the shirt does not show through the gap.

---

## For engineers

### The whole trick is making edges cancel

![Three steps: draw four edges per pixel, cancel the shared ones, trace what is left](docs/img/algorithm.png)

Give each pixel four edges, all running clockwise. When two pixels are neighbors, the edge between them gets drawn twice, once in each direction. Delete those pairs and the inside of the shape disappears. What remains is the outline:

```python
if (end, start) in edges:
    edges.remove((end, start))   # a neighbor already drew this edge
else:
    edges.add((start, end))
```

Then walk the remaining edges until you are back where you started, and drop every point that sits on a straight line. Holes need no special case: they come out running counter-clockwise.

For the star, compared with one `<rect>` per pixel:

| | Squares | Traced | |
| --- | ---: | ---: | ---: |
| Shapes | 441 | **1** | |
| Corner points | 1,764 | **180** | 90% fewer |
| Shape data | 20,257 bytes | **705 bytes** | 97% smaller |

### The corner case is an actual corner

Two pixels that touch only diagonally share a single point. Arrive there and you have two ways out. Pick the wrong one and the two shapes merge into a figure eight that crosses itself.

The rule is one line of geometry: **always turn right**. Each pixel stays in its own loop and no outline ever crosses.

### How I know it works

The tests do not compare against saved files. They generate 200 random grids, trace each one, then fill the outlines back in with a different algorithm. Every pixel has to come home. The signed area of the loops must also equal the number of pixels, which catches a hole running the wrong way.

The engine is about 100 lines of logic with no dependencies. Pillow is there only to write PNGs.

| Read this | To see |
| --- | --- |
| [`pixelvector/vector.py`](pixelvector/vector.py) | Edge cancelling, tracing and SVG output |
| [`pixelvector/grid.py`](pixelvector/grid.py) | Text grids and the die-cut border |
| [`pixelvector/raster.py`](pixelvector/raster.py) | PNGs with hard edges |
| [`examples/sticker.py`](examples/sticker.py) | A sticker, from text to print file |
| [`tests/test_vector.py`](tests/test_vector.py) | The round-trip tests |

---

## Run it

You need Python 3.10 or later.

```bash
git clone https://github.com/morfemartin/cool-style-case-study.git
cd cool-style-case-study
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt

python -m examples.sticker   # creates out/sparkle.svg and out/sparkle.png
python -m unittest           # runs the tests
```

Now open [`examples/sticker.py`](examples/sticker.py). The drawing is right there in the text:

```text
....KYYYYPK.....
..KKYYWYYPPKK...
KKWWYYYYYPPPPKK.
..KKYYYYYPPKK...
....KYYPPPK.....
```

Change a letter, run it again, and you have a new sticker.

## Where the star ended up

Go back to the animation at the top. The star falls over Caracas, the character runs in, jumps and punches it, and it bursts into the logo. It is still lopsided. The tail is still too long.

That was the point all along. Good tools do not have to make things more uniform. Sometimes they are what lets the odd part stay.

---

## Credits

**Creative direction, design and engineering:** [Martin Alejandro Morfe Carballo](https://github.com/morfemartin), [Morfe Studio](https://morfe.studio).
**The original star and garment ideas:** the founder of Cool Style.

The code was written with AI coding assistants under my direction. None of the artwork here is an AI-generated image.

This repository holds the engine and the story. The scripts for the final artwork, the production files and the client material stay private.

© 2026 Martin Alejandro Morfe Carballo. All rights reserved. The Cool Style name, logo and artwork belong to their owners and are shown with permission. See [LICENSE](LICENSE).
