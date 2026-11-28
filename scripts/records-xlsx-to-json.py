#!/usr/bin/env python3
"""Convierte los Excel de récords de FENA en app/data/natacion-records.json.

Uso (solo biblioteca estándar de Python 3):

  python3 scripts/records-xlsx-to-json.py \\
    --mujeres "0. MODULO RECORDS FENA MUJERES.xlsx" \\
    --varones "RECORDS FENA VARONES (1).xlsx" \\
    --combinado-varones "5. MODULO RECORDS FENA COMBINADO VARONES (1).xlsx" \\
    --relevos "5. MODULO RECORDS FENA RELEVOS.xlsx" \\
    --out app/data/natacion-records.json

Cada hoja es una prueba; las filas son categorías (Absoluto, 13-14, 15-17 y
Master por grupo de edad) y hay dos bloques de columnas: piscina de 50 m (LCM)
y de 25 m (SCM). Los Excel mezclan muchos formatos de fecha y tiempo; aquí se
normalizan y todo lo dudoso se lista al final como "REVISAR" (no se corrige
ningún tiempo: solo formato, erratas evidentes de fecha y columnas cruzadas).
"""
import argparse
import datetime
import json
import re
import sys
import xml.etree.ElementTree as ET
import zipfile

NS = {
    "m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main",
    "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
}
M = "{%s}" % NS["m"]


# ---------------------------------------------------------------- lectura xlsx
def read_xlsx(path):
    """{hoja: [(n_fila, [celdas])]}; los números llegan como float."""
    z = zipfile.ZipFile(path)
    shared = []
    if "xl/sharedStrings.xml" in z.namelist():
        for si in ET.fromstring(z.read("xl/sharedStrings.xml")).findall("m:si", NS):
            shared.append("".join(t.text or "" for t in si.iter(M + "t")))
    wb = ET.fromstring(z.read("xl/workbook.xml"))
    rels = {r.get("Id"): r.get("Target") for r in ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))}
    sheets = {}
    for s in wb.find("m:sheets", NS):
        target = rels[s.get("{%s}id" % NS["r"])]
        target = target.lstrip("/") if target.startswith("/") else "xl/" + target
        rows = []
        for row in ET.fromstring(z.read(target)).iter(M + "row"):
            cells = {}
            for c in row.findall("m:c", NS):
                kind, v = c.get("t"), c.find("m:v", NS)
                if kind == "inlineStr":
                    val = "".join(x.text or "" for x in c.iter(M + "t"))
                elif v is None:
                    continue
                elif kind == "s":
                    val = shared[int(v.text)]
                elif kind in ("str", "b", "e"):
                    val = v.text
                else:
                    val = float(v.text)
                col = 0
                for ch in re.match(r"[A-Z]+", c.get("r")).group(0):
                    col = col * 26 + ord(ch) - 64
                cells[col - 1] = val
            if cells:
                line = [None] * 15
                for i, val in cells.items():
                    if i < 15:
                        line[i] = val
                rows.append((int(row.get("r")), line))
        sheets[s.get("name")] = rows
    return sheets


# ------------------------------------------------------------------ normalizar
TODAY = datetime.date.today()
REVIEW = []


def review(where, message):
    REVIEW.append(f"{where}: {message}")


def clean(value):
    if value is None:
        return None
    if isinstance(value, float):
        value = f"{value:g}"
    value = re.sub(r"\s+", " ", str(value)).strip()
    return value or None


MONTHS = {
    "ene": 1, "feb": 2, "mar": 3, "abr": 4, "may": 5, "jun": 6, "jul": 7, "ago": 8,
    "sep": 9, "set": 9, "spt": 9, "oct": 10, "nov": 11, "dic": 12,
}


def full_year(text, where):
    year = int(text)
    if len(text) <= 2:
        return 2000 + year if year <= TODAY.year % 100 else 1900 + year
    if 1950 <= year <= TODAY.year:
        return year
    # Erratas de tipeo: "1025" por 2025; "205" (falta un dígito) por 2025.
    fixed = 2020 + int(text[-1]) if len(text) == 3 else int("20" + text[-2:])
    review(where, f"año '{text}' corregido a {fixed}")
    return fixed


def parse_date(value, where):
    """Devuelve 'AAAA-MM-DD', 'AAAA-MM' o 'AAAA' según lo que traiga el Excel."""
    if value is None:
        return None
    if isinstance(value, float):  # número de serie de Excel
        return (datetime.date(1899, 12, 30) + datetime.timedelta(days=int(value))).isoformat()
    text = clean(value).lower()
    if " " in text and re.fullmatch(r"[\d/]+ [\d/]+", text):
        review(where, f"dos fechas en la celda ('{value}'); se usa la primera")
        text = text.split(" ")[0]

    def month_of(token):
        key = token.strip(". ")[:3]
        if key == "sep" or token.startswith("sept"):
            return 9
        return MONTHS.get(key)

    day = month = year = None
    if m := re.fullmatch(r"(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})", text):
        day, month, year = int(m[1]), int(m[2]), full_year(m[3], where)
        if month > 12 >= day:
            review(where, f"fecha '{value}' leída como mes/día")
            day, month = month, day
    elif m := re.fullmatch(r"(\d{1,2})[/-]([a-zñ]+)[/-](\d{2,4})", text):
        day, month, year = int(m[1]), month_of(m[2]), full_year(m[3], where)
    elif m := re.fullmatch(r"(\d{1,2})/(\d{4})", text):
        month, year = int(m[1]), full_year(m[2], where)
    elif m := re.fullmatch(r"(\d{1,2})/(\d{2})", text):  # "09/11" = septiembre de 2011
        month, year = int(m[1]), full_year(m[2], where)
    elif m := re.fullmatch(r"([a-zñ]+)\.? ?(\d{2,4})", text):
        month, year = month_of(m[1]), full_year(m[2], where)
    elif m := re.fullmatch(r"(\d{4}) ([a-zñ]+)", text):
        month, year = month_of(m[2]), full_year(m[1], where)
    elif re.fullmatch(r"\d{4}", text):
        year = full_year(text, where)

    if year is None or (month is not None and not 1 <= month <= 12):
        review(where, f"fecha no reconocida: '{value}'")
        return None
    if day is not None:
        try:
            date = datetime.date(year, month, day)
        except ValueError:
            review(where, f"fecha inválida: '{value}'")
            return None
        if date > TODAY:
            review(where, f"fecha futura: '{value}'")
        return date.isoformat()
    return f"{year}-{month:02d}" if month else f"{year}"


def parse_time(value, where):
    """Centésimas de segundo. Acepta 25.36, 2.04.14, 02:04:23, 0:22:34, 2:07.28…"""
    if value is None:
        return None
    text = f"{value:.2f}" if isinstance(value, float) else clean(value)
    parts = re.split(r"[.:;,]", text)
    if not all(p.isdigit() for p in parts) or len(parts) not in (2, 3):
        return None
    minutes = int(parts[0]) if len(parts) == 3 else 0
    seconds, cents = parts[-2], parts[-1]
    if len(cents) != 2 or len(seconds) > 2 or int(seconds) > 59:
        review(where, f"tiempo con formato raro: '{text}'")
        cents = cents.ljust(2, "0")[:2]
    return (minutes * 60 + int(seconds)) * 100 + int(cents)


def format_time(cs):
    minutes, rest = divmod(cs, 6000)
    seconds, cents = divmod(rest, 100)
    return f"{minutes}:{seconds:02d}.{cents:02d}" if minutes else f"{seconds}.{cents:02d}"


LOWER_WORDS = {"de", "del", "la", "las", "los"}
UPPER_WORDS = {"usa", "eeuu", "ee", "uu", "ecu", "gtc", "lde", "sc", "sw", "cddq", "qtgc", "hes", "jdp", "enp"}
# Abreviaturas de torneos que el Excel pone como sede (Panamericano, Sudamericano, Mundial…).
PLACE_CODES = {"pan", "sud", "mun", "car", "arg", "ven"}


def title_case(text, upper_words=UPPER_WORDS):
    """Pasa a 'Nombre Apellido' los textos en mayúsculas; el resto no se toca."""
    if text is None or text != text.upper():
        return text
    first = True

    def word(match):
        nonlocal first
        token = match.group(0).lower()
        if token in upper_words:
            out = token.upper()
        elif token in LOWER_WORDS and not first:
            out = token
        else:
            out = token.capitalize()
        first = False
        return out

    return re.sub(r"(?<=\w) Y (?=\w)", " y ", re.sub(r"[A-Za-zÀ-ÿ]+", word, text))


def clean_place(value):
    text = clean(value)
    if text is None:
        return None
    if text.upper() != "PANAMERICANO-SUDAMERICANO":
        text = re.sub(r"\s*-\s*", ", ", text)
    text = re.sub(r"\s*,\s*", ", ", text)
    return title_case(text, UPPER_WORDS | PLACE_CODES)


def clean_club(value):
    text = clean(value)
    if text is None or text.upper() == "N/A":
        return None
    # Los códigos de una palabra (ECU, GTC, H.ENDE) se dejan como vienen.
    return title_case(text) if " " in text else text


def split_swimmers(value):
    """Integrantes del relevo; si la celda no se puede partir con certeza, va entera."""
    text = clean(value)
    if re.match(r"1\)", text):  # "1) Apellido, Nombre W31 2) …"
        parts = [re.sub(r"\s+[WM]\d+$", "", p.strip()) for p in re.split(r"\d\)", text) if p.strip()]
        return parts
    if text == text.upper():
        for separator in (";", ","):
            parts = [p.strip() for p in text.split(separator) if p.strip()]
            if len(parts) == 4:
                return [title_case(p) for p in parts]
    return [title_case(text)]


# -------------------------------------------------------------------- pruebas
STROKES = {"LIBRE": "Libre", "LIBRES": "Libre", "ESPALDA": "Espalda", "PECHO": "Pecho",
           "MARIPOSA": "Mariposa", "MARIP": "Mariposa", "COMBINADO": "Combinado"}
STROKE_ORDER = ["Libre", "Espalda", "Pecho", "Mariposa", "Combinado"]
CATEGORY_ORDER = ["absoluto", "13-14", "15-17", "master"]
GENDER_ORDER = ["hombres", "mujeres", "mixto"]
EVENTS = {}


def event_for(distance, stroke, relay=False, national=False):
    slug = stroke.lower()
    event_id = f"4x{distance}-{slug}" if relay else f"{distance}-{slug}"
    name = f"4×{distance} m {stroke}" if relay else f"{distance} m {stroke}"
    if national:
        event_id += "-seleccion"
    if event_id not in EVENTS:
        event = {"id": event_id, "name": name, "distance": distance, "stroke": stroke, "relay": relay}
        if relay:
            event["scope"] = "Selección nacional" if national else "Clubes"
        EVENTS[event_id] = event
    return EVENTS[event_id]


def parse_category(label):
    """(categoría, grupo de edad, es de selección) o None si la fila no es de categoría."""
    text = clean(label)
    if text is None:
        return None
    national = "PAIS" in text.upper()
    if text.upper().startswith("ABSOLUTO"):
        return "absoluto", None, national
    m = re.match(r"(\d+)\s*-\s*(\d+)", text)
    if not m:
        return None
    low, high = int(m[1]), int(m[2])
    if (low, high) in ((13, 14), (15, 17)):
        return f"{low}-{high}", None, national
    return "master", f"{low}-{high}", national


def convert_sheet(rows, where, gender, records, relay=False, event_key=None):
    for number, row in rows:
        label = clean(row[1])
        if label and (title := re.search(r"4 X (\d+) M (LIBRE|COMBINADO)", label.upper())):
            event_key = (int(title[1]), STROKES[title[2]])
            continue
        category = parse_category(label)
        if category is None or event_key is None:
            continue
        name_category, age_group, national = category
        if age_group == "320-389":
            review(f"{where} fila {number}", "grupo '320-389' tomado como 320-359")
            age_group = "320-359"
        event = event_for(*event_key, relay=relay, national=national)
        for start, pool in ((3, "LCM"), (9, "SCM")):
            date, name, time, club, place = row[start:start + 5]
            spot = f"{where} fila {number} ({pool})"
            if clean(name) is None:
                continue
            cs = parse_time(time, spot)
            if cs is None and parse_time(club, spot) is not None:
                review(spot, f"tiempo y club cruzados ('{time}' / '{club}'); se intercambian")
                time, club = club, time
                cs = parse_time(time, spot)
            if cs is None:
                review(spot, f"sin tiempo válido ('{time}'); registro omitido")
                continue
            if isinstance(club, str) and parse_time(club, spot) is not None:
                review(spot, f"la columna club trae un tiempo ('{club}'); queda sin club")
                club = None
            record = {"gender": gender, "event": event["id"], "category": name_category}
            if age_group:
                record["ageGroup"] = age_group
            record.update({
                "pool": pool,
                "time": format_time(cs),
                "date": parse_date(date, spot),
                "name": None if relay else title_case(clean(name)),
                "club": clean_club(club),
                "place": clean_place(place),
                "swimmers": split_swimmers(name) if relay else None,
            })
            # Lo que el Excel no trae (fecha, club, sede) no se incluye.
            record = {key: value for key, value in record.items() if value is not None}
            record["_cs"] = cs
            record["_spot"] = spot
            records.append(record)


def sanity_checks(records):
    """Avisos sobre tiempos que no cuadran; no se corrige nada."""
    absolute = {}
    for r in records:
        event = EVENTS[r["event"]]
        laps = event["distance"] / 50 * (4 if event["relay"] else 1)
        if r["_cs"] / laps < 2000:
            review(r["_spot"], f"tiempo imposible para {event['name']}: {r['time']}")
        if r["category"] == "absoluto":
            absolute[(r["gender"], r["event"], r["pool"])] = r
    for r in records:
        best = absolute.get((r["gender"], r["event"], r["pool"]))
        if best and r["category"] != "absoluto" and r["_cs"] < best["_cs"]:
            review(r["_spot"], f"{EVENTS[r['event']]['name']} {r.get('ageGroup', r['category'])}: "
                               f"{r['time']} es más rápido que el absoluto ({best['time']})")
    seen = {}
    for r in records:
        if EVENTS[r["event"]]["relay"]:
            continue
        key = (r["gender"], r["pool"], r["name"], r["_cs"])
        other = seen.setdefault(key, r)
        if other is not r and other["event"] != r["event"]:
            review(r["_spot"], f"mismo tiempo ({r['time']}) de {r['name']} que en {EVENTS[other['event']]['name']}"
                               f" ({other['_spot']})")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    for flag in ("mujeres", "varones", "combinado-varones", "relevos", "out"):
        parser.add_argument(f"--{flag}", required=True)
    args = parser.parse_args()

    records = []
    for path, gender in ((args.varones, "hombres"), (args.combinado_varones, "hombres"), (args.mujeres, "mujeres")):
        for sheet, rows in read_xlsx(path).items():
            m = re.match(r"(\d+)\s+([A-Z]+)", sheet.strip().upper())
            if not m or m[2] not in STROKES:
                review(sheet, "hoja no reconocida; omitida")
                continue
            convert_sheet(rows, f"[{gender}] {sheet.strip()}", gender, records, event_key=(int(m[1]), STROKES[m[2]]))
    for sheet, rows in read_xlsx(args.relevos).items():
        upper = sheet.upper()
        gender = "mixto" if "MIXTO" in upper else "mujeres" if "DAMAS" in upper else "hombres"
        convert_sheet(rows, f"[relevos] {sheet.strip()}", gender, records, relay=True)

    sanity_checks(records)

    events = sorted(EVENTS.values(), key=lambda e: (e["relay"], STROKE_ORDER.index(e["stroke"]), e["distance"],
                                                    e["id"].endswith("-seleccion")))
    position = {e["id"]: i for i, e in enumerate(events)}
    records.sort(key=lambda r: (GENDER_ORDER.index(r["gender"]), position[r["event"]],
                                CATEGORY_ORDER.index(r["category"]), int(r.get("ageGroup", "0-0").split("-")[0]),
                                r["pool"]))
    for r in records:
        del r["_cs"], r["_spot"]

    with open(args.out, "w", encoding="utf-8") as out:
        out.write('{\n  "events": [\n')
        out.write(",\n".join("    " + json.dumps(e, ensure_ascii=False) for e in events))
        out.write('\n  ],\n  "records": [\n')
        out.write(",\n".join("    " + json.dumps(r, ensure_ascii=False) for r in records))
        out.write("\n  ]\n}\n")

    print(f"{len(events)} pruebas, {len(records)} récords -> {args.out}")
    if REVIEW:
        print(f"\nREVISAR ({len(REVIEW)}):", file=sys.stderr)
        for line in REVIEW:
            print("  - " + line, file=sys.stderr)


if __name__ == "__main__":
    main()
