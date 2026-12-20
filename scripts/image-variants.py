#!/usr/bin/env python3
"""Genera versiones más chicas de las fotos para `srcset` y su lista en
app/data/image-variants.json.

Las fotos de img_bank miden hasta 1024 px y se usan igual en banners que en
tarjetas de ~380 px. Por cada foto se crea una copia al 75 % (ej. img_1.webp
1024 px → img_1-768w.webp 768 px) y el navegador elige la que le alcanza
según el tamaño en pantalla (utils/responsiveImage.js). No se tocan los
originales.

Solo se pone srcset a las fotos que figuran en el JSON: una foto nueva sin
versión chica se ve igual, solo que sin el ahorro. Hay que volver a correr el
script al agregar o reemplazar fotos (las versiones que ya están al día se
saltan).

Necesita ImageMagick 7 (`magick`) con soporte WebP.

Uso:
  python3 scripts/image-variants.py
"""
import json
import pathlib
import subprocess

ROOT = pathlib.Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
FOLDERS = ["assets/images/img_bank"]
OUTPUT = ROOT / "app/data/image-variants.json"

SCALE = 0.75
MIN_WIDTH = 600  # Fotos más angostas no ganan nada con una copia más chica.
QUALITY = 80
SUFFIX = "w"  # img_1-768w.webp


def size(path):
    out = subprocess.run(["magick", "identify", "-format", "%w %h", str(path)], check=True, capture_output=True, text=True)
    width, height = out.stdout.split()
    return int(width), int(height)


def main():
    variants = {}
    created = 0
    for folder in FOLDERS:
        for source in sorted((PUBLIC / folder).glob("*.webp")):
            if source.stem.endswith(SUFFIX) and source.stem.rsplit("-", 1)[-1][:-1].isdigit():
                continue  # Es una versión generada.
            width, _ = size(source)
            if width < MIN_WIDTH:
                continue
            target_width = round(width * SCALE)
            target = source.with_name(f"{source.stem}-{target_width}{SUFFIX}.webp")
            if not target.exists() or target.stat().st_mtime < source.stat().st_mtime:
                subprocess.run([
                    "magick", str(source), "-resize", f"{target_width}x", "-strip",
                    "-quality", str(QUALITY), "-define", "webp:method=6", str(target),
                ], check=True)
                created += 1
            url = "/" + source.relative_to(PUBLIC).as_posix()
            variants[url] = [
                ["/" + target.relative_to(PUBLIC).as_posix(), target_width],
                [url, width],
            ]
    lines = [f"  {json.dumps(url)}: {json.dumps(files)}" for url, files in variants.items()]
    OUTPUT.write_text("{\n" + ",\n".join(lines) + "\n}\n", encoding="utf-8")
    print(f"{len(variants)} fotos con srcset, {created} versiones nuevas → {OUTPUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
