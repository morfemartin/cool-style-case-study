# Cool Style: una identidad de marca hecha con código

[English](README.md)

![Escena animada de Caracas al atardecer en pixel art con el logo de Cool Style](docs/img/caracas.gif)

Cool Style es una marca de ropa venezolana con identidad en pixel art. Llevé la dirección creativa y construí el logo, los stickers, los gráficos para prendas y la animación como programas en Python. Este repositorio es el caso de estudio, junto con el pequeño motor vectorial que hay detrás de las piezas.

## El problema

La marca necesitaba dibujos que sirvieran igual en una franela serigrafiada, en un sticker y en un teléfono.

El pixel art suele exportarse a SVG como un cuadrado por píxel. En pantalla se ve bien, pero los programas de diseño e impresión pueden mostrar grietas finas entre los cuadrados, y nadie edita con comodidad cientos de piezas sueltas.

## La solución

El motor recorre el contorno de cada color y lo escribe como una sola forma cerrada. En el símbolo de la marca, dibujado en una cuadrícula de 40 × 40:

| | Un cuadrado por píxel | Este motor |
| --- | ---: | ---: |
| Formas | 441 | **1** |
| Vértices | 1.764 | **180** |
| Datos de forma en el SVG | 20.257 bytes | **705 bytes** |

Cómo funciona ([`vector.py`](pixelvector/vector.py)):

1. Cada píxel aporta cuatro aristas en sentido horario.
2. Donde dos píxeles se tocan, sus aristas compartidas van en sentidos opuestos y se cancelan.
3. Las aristas que quedan son el contorno exacto. Se unen en recorridos cerrados: las formas exteriores van en sentido horario y los huecos en sentido antihorario.
4. Se eliminan los puntos que están sobre una misma recta, así que solo quedan las esquinas reales.

Cuando dos píxeles se tocan solo por una esquina, el recorrido siempre gira a la derecha. Así las dos formas quedan separadas y los contornos no se cruzan.

## Resultados

**Logo.** Una sola construcción, con colores para cada fondo.

![Logo de Cool Style en cuatro versiones de color](docs/img/logo.png)

**Sombreado del símbolo.** Rampas de color ordenadas por luminosidad percibida, con tramado escalonado en lugar de degradados suaves.

![Cinco versiones sombreadas de la estrella](docs/img/shading.png)

**Stickers.** Once íconos venezolanos y de los años 2000 con el mismo borde troquelado.

![Once stickers en pixel art](docs/img/stickers.png)

## Cómo ejecutarlo

Requiere Python 3.10 o posterior.

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python -m examples.sticker   # crea out/sparkle.svg y out/sparkle.png
python -m unittest           # ejecuta las pruebas
```

Las pruebas recorren 200 máscaras al azar, vuelven a rellenar los contornos con otro algoritmo y comprueban que regresan todos los píxeles.

## Qué hay en este repositorio

| Ruta | Contenido |
| --- | --- |
| [`pixelvector/`](pixelvector) | Lectura de cuadrículas, recorrido de contornos y salida SVG y PNG |
| [`examples/`](examples) | Un sticker completo, de la cuadrícula de texto al archivo de impresión |
| [`tests/`](tests) | Pruebas automáticas |

Los programas que dibujan las piezas finales, los archivos de impresión y el material de la clienta son privados.

## Créditos

Dirección creativa y diseño: [Martin Alejandro Morfe Carballo](https://github.com/morfemartin), [Morfe Studio](https://morfe.studio). La estrella original y las ideas para las prendas son de la fundadora de la marca. El código se escribió con asistentes de programación con IA bajo mi dirección; las piezas gráficas no contienen imágenes generadas con IA.

© 2026 Martin Alejandro Morfe Carballo. Todos los derechos reservados. El nombre, el logo y las piezas de Cool Style pertenecen a sus dueños y se muestran con permiso. Ver [LICENSE](LICENSE).
