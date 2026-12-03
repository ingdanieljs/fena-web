#!/usr/bin/env python3
"""Agrega récords nuevos a app/data/natacion-records.json desde un Excel de novedades.

Uso (solo biblioteca estándar de Python 3):

  python3 scripts/records-merge.py "RECORDS 26 11 26.xlsx" \\
    --json app/data/natacion-records.json

  Con --dry-run solo muestra el informe, sin escribir el JSON.

Formato del Excel (una fila por récord, una hoja por género y piscina):
  EDAD | DEPORTISTA | CATEGORIA | PRUEBA | DISTANCIA | TIEMPO | FECHA | CLUB | LUGAR | PISCINA
  - Hojas "MUJERES …", "HOMBRES …" y "RELEVOS MIXTOS".
  - CATEGORIA: ABSOLUTO, 13 - 14, 15 - 17 (AÑOS) o MASTER(S) con el grupo de edad en EDAD.
  - PRUEBA: LIBRE, ESPALDA, PECHO, MARIPOSA, COMBINADO INDIVIDUAL, RELEVO LIBRE,
    RELEVO COMBINADO, RELEVO MIXTO (= 4×50 libre mixto); con DISTANCIA 4X50 es relevo.
  - PISCINA: 25 (SCM) o 50 (LCM).

Por cada récord nuevo se busca el vigente de la misma combinación (género,
prueba, categoría, grupo de edad, piscina):
  - más rápido o sin récord previo: reemplaza / se agrega;
  - mismo tiempo: se agrega como récord igualado;
  - más lento: no se toca y se avisa (posible error del Excel).
La limpieza de nombres, clubes, fechas y tiempos es la de records-xlsx-to-json.py.
"""
import argparse
import datetime
import importlib.util
import json
import pathlib
import re
import sys

# Reutiliza la lectura y la normalización del conversor completo.
_spec = importlib.util.spec_from_file_location(
    "records_xlsx", pathlib.Path(__file__).with_name("records-xlsx-to-json.py"))
rx = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(rx)

STROKES = {"LIBRE": "Libre", "ESPALDA": "Espalda", "PECHO": "Pecho", "MARIPOSA": "Mariposa",
           "COMBINADO": "Combinado", "COMBINADO INDIVIDUAL": "Combinado", "MIXTO": "Libre"}
COUNTRIES = {"ECUADOR": "Ecuador", "USA": "USA", "EEUU": "USA", "PERU": "Peru", "CHILE": "Chile",
             "COLOMBIA": "Colombia", "ARGENTINA": "Argentina", "BRASIL": "Brasil"}
HEADER = ["EDAD", "DEPORTISTA", "CATEGORIA", "PRUEBA", "DISTANCIA", "TIEMPO", "FECHA", "CLUB", "LUGAR", "PISCINA"]


def norm(value):
    return rx.clean(value).upper() if rx.clean(value) else None


def parse_time(value, where):
    """Como rx.parse_time, más el caso en que Excel guardó '1:48:36' como hora."""
    if isinstance(value, float) and 0 < value < 1:
        total = round(value * 86400)  # fracción de día → h:m:s tecleado como m:s:cc
        hours, rest = divmod(total, 3600)
        minutes, seconds = divmod(rest, 60)
        text = f"{hours}:{minutes:02d}:{seconds:02d}"
        rx.review(where, f"tiempo guardado como hora por Excel; se lee {text} como {hours}:{minutes:02d}.{seconds:02d}")
        return rx.parse_time(text, where)
    return rx.parse_time(value, where)


def parse_place(value):
    text = norm(value)
    if text is None:
        return None
    words = text.split(" ")
    country = COUNTRIES.get(words[-1])
    city = " ".join(words[:-1]) if country else text
    # Sin país: las sedes de los Excel de novedades son del Ecuador.
    return f"{rx.title_case(city)}, {country or 'Ecuador'}"


def parse_category(category, age, where):
    text = norm(category) or ""
    if text.startswith("ABSOLUTO"):
        return "absoluto", None
    if text.startswith("MASTER"):
        group = re.match(r"(\d+)\s*-\s*(\d+)", rx.clean(age) or "")
        if not group:
            rx.review(where, f"master sin grupo de edad ('{age}'); omitido")
            return None
        return "master", f"{group[1]}-{group[2]}"
    if m := re.match(r"(\d+)\s*-\s*(\d+)", text):
        if (m[1], m[2]) in (("13", "14"), ("15", "17")):
            return f"{m[1]}-{m[2]}", None
    rx.review(where, f"categoría no reconocida ('{category}'); omitido")
    return None


def parse_event(prueba, distancia, where):
    text = norm(prueba) or ""
    dist = norm(distancia) or ""
    relay = text.startswith("RELEVO") or dist.startswith("4X")
    stroke = STROKES.get(text.removeprefix("RELEVO ").strip())
    distance = re.search(r"(\d+)$", dist)
    if not stroke or not distance:
        rx.review(where, f"prueba no reconocida ('{prueba}' {distancia}); omitido")
        return None
    if text == "RELEVO MIXTO":
        rx.review(where, "'RELEVO MIXTO' sin estilo: se toma como 4×50 libre (tiempos de libre, no de combinado)")
    slug = stroke.lower()
    return f"4x{distance[1]}-{slug}" if relay else f"{distance[1]}-{slug}", relay


def split_swimmers(value, where):
    parts = [rx.title_case(p.strip()) for p in (rx.clean(value) or "").split(",") if p.strip()]
    if len(parts) != 4:
        rx.review(where, f"relevo con {len(parts)} integrantes: '{value}'")
    return parts


def read_new_records(path):
    records = []
    for sheet, rows in rx.read_xlsx(path).items():
        upper = sheet.upper()
        gender = "mixto" if "MIXTO" in upper else "mujeres" if "MUJERES" in upper else "hombres"
        columns = None
        for number, row in rows:
            cells = [norm(c) for c in row]
            if "DEPORTISTA" in cells:  # fila de encabezados
                columns = {name: cells.index(name) for name in HEADER if name in cells}
                continue
            if columns is None:
                continue
            get = lambda name: row[columns[name]] if name in columns else None  # noqa: E731
            if rx.clean(get("DEPORTISTA")) is None:
                continue
            where = f"[{sheet.strip()}] fila {number}"
            category = parse_category(get("CATEGORIA"), get("EDAD"), where)
            event = parse_event(get("PRUEBA"), get("DISTANCIA"), where)
            cs = parse_time(get("TIEMPO"), where)
            if category is None or event is None:
                continue
            if cs is None:
                rx.review(where, f"sin tiempo válido ('{get('TIEMPO')}'); omitido")
                continue
            event_id, relay = event
            pool = {"25": "SCM", "50": "LCM"}.get(norm(get("PISCINA")))
            if pool is None:
                rx.review(where, f"piscina no reconocida ('{get('PISCINA')}'); omitido")
                continue
            record = {"gender": gender, "event": event_id, "category": category[0]}
            if category[1]:
                record["ageGroup"] = category[1]
            record.update({
                "pool": pool,
                "time": rx.format_time(cs),
                "date": rx.parse_date(get("FECHA"), where),
                "name": None if relay else rx.title_case(rx.clean(get("DEPORTISTA"))),
                "club": rx.clean_club(get("CLUB")),
                "place": parse_place(get("LUGAR")),
                "swimmers": split_swimmers(get("DEPORTISTA"), where) if relay else None,
            })
            record = {key: value for key, value in record.items() if value is not None}
            records.append((record, cs, where))
    return records


def key_of(record):
    return (record["gender"], record["event"], record["category"], record.get("ageGroup"), record["pool"])


def label_of(record):
    group = record.get("ageGroup") or record["category"]
    return f"{record['gender']} {record['event']} {group} {record['pool']}"


def holder(record):
    return record.get("name") or " / ".join(record.get("swimmers", []))


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("xlsx")
    parser.add_argument("--json", default="app/data/natacion-records.json")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    data = json.load(open(args.json, encoding="utf-8"))
    events = {e["id"]: e for e in data["events"]}
    current = data["records"]
    added, replaced, tied, skipped = [], [], [], []

    for record, cs, where in read_new_records(args.xlsx):
        if record["event"] not in events:
            rx.review(where, f"la prueba {record['event']} no existe en el JSON; omitido")
            continue
        same = [r for r in current if key_of(r) == key_of(record)]
        best = min((rx.parse_time(r["time"], where) for r in same), default=None)
        if best is None:
            current.append(record)
            added.append(record)
        elif cs < best:
            for old in same:
                current.remove(old)
            current.append(record)
            replaced.append((record, same))
        elif cs == best:
            if any(holder(r) == holder(record) for r in same):
                skipped.append((record, same, "ya estaba cargado"))
            else:
                current.append(record)
                tied.append((record, same))
        else:
            skipped.append((record, same, "más lento que el vigente"))

    today = datetime.date.today().isoformat()
    for record in added + [r for r, _ in replaced + tied]:
        if record.get("date", "") > today:
            rx.review(label_of(record), f"fecha futura ({record['date']})")

    # Mismo orden que records-xlsx-to-json.py.
    position = {e["id"]: i for i, e in enumerate(data["events"])}
    current.sort(key=lambda r: (rx.GENDER_ORDER.index(r["gender"]), position[r["event"]],
                                rx.CATEGORY_ORDER.index(r["category"]),
                                int(r.get("ageGroup", "0-0").split("-")[0]), r["pool"]))

    print(f"Nuevos (sin récord previo): {len(added)}")
    for r in added:
        print(f"  + {label_of(r)}: {r['time']} {holder(r)}")
    print(f"Mejorados: {len(replaced)}")
    for r, old in replaced:
        print(f"  ↑ {label_of(r)}: {r['time']} {holder(r)}  (antes {old[0]['time']} {holder(old[0])})")
    print(f"Igualados: {len(tied)}")
    for r, old in tied:
        print(f"  = {label_of(r)}: {r['time']} {holder(r)}  (igual a {holder(old[0])})")
    print(f"Sin cambios: {len(skipped)}")
    for r, old, why in skipped:
        print(f"  · {label_of(r)}: {r['time']} {holder(r)}  ({why}; vigente {old[0]['time']} {holder(old[0])})")

    if not args.dry_run:
        with open(args.json, "w", encoding="utf-8") as out:
            out.write('{\n  "events": [\n')
            out.write(",\n".join("    " + json.dumps(e, ensure_ascii=False) for e in data["events"]))
            out.write('\n  ],\n  "records": [\n')
            out.write(",\n".join("    " + json.dumps(r, ensure_ascii=False) for r in current))
            out.write("\n  ]\n}\n")
        print(f"\n{len(current)} récords -> {args.json}")

    if rx.REVIEW:
        print(f"\nREVISAR ({len(rx.REVIEW)}):", file=sys.stderr)
        for line in rx.REVIEW:
            print("  - " + line, file=sys.stderr)


if __name__ == "__main__":
    main()
