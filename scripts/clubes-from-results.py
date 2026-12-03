#!/usr/bin/env python3
"""Genera app/data/clubes.json (datos de ejemplo del directorio de clubes).

Mientras fena-api no exponga el directorio (docs/specs/directorio-clubes-atletas.md),
los clubes y sus nadadores salen de un JSON de resultados ya publicado en la web
(app/data/resultados/<slug>.json): cada nadador de una prueba individual queda en
el club con el que compitió, con su género y su categoría de edad. No se guarda la
edad ni ningún otro dato personal.

Uso:
  python3 scripts/clubes-from-results.py [app/data/resultados/<slug>.json]
"""
import collections
import json
import pathlib
import re
import sys
import unicodedata

ROOT = pathlib.Path(__file__).resolve().parent.parent
SOURCE = ROOT / "app/data/resultados/v-copa-delfines-swim-club-2026.json"
OUTPUT = ROOT / "app/data/clubes.json"

# Nombre corto del acta → nombre del club (según el medallero de la misma competencia).
FULL_NAMES = {
    "Delfines": "Delfines Swim Club",
    "Swim y More": "Club Educoach Swim & More",
    "Regatas": "Club Regatas",
    "Pichincha": "Escuela de Natación de Pichincha",
    "Nautico": "Club Náutico",
    "Oyg Quito": "Club OyG Quito",
    "Quito Tennis": "Quito Tennis y Golf Club",
    "Carril 4": "Club Carril 4",
    "Jorge Delgado": "Club Alto Rendimiento Jorge Delgado",
    "Poseidon": "Club Poseidón",
    "Titanes": "Titanes Swim Club",
    "Isalen": "Club Isalen",
    "Hes SW Team": "Hes Swimming Team",
    "Cesar Jimenez": "Club César Jiménez",
    "Atlantis": "Club Atlantis",
    "RH Natacion": "RH Natación",
    "Enderica Salgado": "Club Hermanos Enderica Salgado",
}

# Sin club o nadadores invitados a título individual: no son clubes.
SKIP = re.compile(r"^(Sin club|Inv )", re.IGNORECASE)

CATEGORY_ORDER = ["13-14", "15-17", "18 y más"]


def slugify(text):
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def display_name(raw):
    """'Arias, Scarlet Dominic' → 'Scarlet Dominic Arias'."""
    last, _, first = raw.partition(",")
    name = f"{first.strip()} {last.strip()}".strip()
    return name.title() if name.isupper() else name


def main():
    source = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else SOURCE
    meet = json.loads(source.read_text())

    clubs = collections.defaultdict(dict)
    for event in meet["events"]:
        if event["relay"]:
            continue
        for result in event["results"]:
            team = result.get("team", "").strip()
            if not team or SKIP.match(team) or not result.get("name"):
                continue
            # Primera aparición: un nadador compite en una sola categoría.
            clubs[team].setdefault(result["name"], (event["gender"], event["ageGroup"]))

    output = []
    for team, swimmers in clubs.items():
        name = FULL_NAMES.get(team, team)
        # Orden del acta: apellidos y luego nombres.
        athletes = [
            {"id": slugify(raw), "name": display_name(raw), "gender": gender, "category": category}
            for raw, (gender, category) in sorted(swimmers.items(), key=lambda item: slugify(item[0]))
        ]
        output.append({
            "slug": slugify(name),
            "name": name,
            "short": team,
            "categories": [c for c in CATEGORY_ORDER if any(a["category"] == c for a in athletes)],
            "athletes": athletes,
        })
    output.sort(key=lambda club: slugify(club["name"].removeprefix("Club ")))

    OUTPUT.write_text(json.dumps(output, ensure_ascii=False, indent=1) + "\n")
    print(f"{len(output)} clubes, {sum(len(c['athletes']) for c in output)} nadadores → {OUTPUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
