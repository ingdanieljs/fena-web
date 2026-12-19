#!/usr/bin/env python3
"""Convierte los PDF de resultados de HY-TEK Meet Manager a un JSON legible.

Meet Manager exporta los resultados a dos columnas, con los nombres largos y
los relevos partidos en varias líneas. Aquí se lee la posición de cada palabra
(pdftotext -bbox, de poppler-utils) para reconstruir las filas sin depender del
texto "aplanado", y se deja una estructura por prueba y categoría.

Uso:
  python3 scripts/meet-results-pdf-to-json.py \
      --slug v-copa-delfines-swim-club-2026 \
      --name "V Copa Delfines Swim Club" \
      --session jornada1.pdf --session jornada2.pdf ... \
      [--medals medallero.pdf] [--points marca-tecnica.pdf] \
      [--aliases scripts/resultados-alias/<slug>.json] \
      --out app/data/resultados/v-copa-delfines-swim-club-2026.json

--aliases: correcciones de la competencia en un JSON {"teams": {...},
"names": {...}} (texto leído -> texto final). Sirve para unificar el nombre
de un club cuando las actas de distintas jornadas lo escriben distinto (las
de solo podio traen el nombre completo) y para arreglar un nombre que el PDF
trae mal. Cada corrección que no se usa sale en el informe.

Al terminar imprime un informe: líneas que no se pudieron interpretar, saltos en
los puestos y la comparación del medallero calculado con el del PDF.
"""
import argparse
import html
import json
import re
import subprocess
import sys
from collections import defaultdict

TIME = r"\d{1,2}:\d{2}[.,]\d{2}|\d{1,2}[.,]\d{2}"
TIME_RE = re.compile(rf"^[Xx]?(?:{TIME})$")
STATUSES = {"DQ", "NS", "DNF", "SCR", "DFS", "DNS"}
NO_SEED = {"NT", "NP"}


def drop_seed(tokens):
    """Quita el tiempo de inscripción (columna "Seed Time"), si la acta lo trae."""
    if tokens and (TIME_RE.match(tokens[-1]) or tokens[-1] in NO_SEED):
        return tokens[:-1]
    return tokens
PLACE_RE = re.compile(r"^(\*?\d+|-{2,3})$")
EVENT_RE = re.compile(
    r"^\(?Event\s+(\d+)\s+(Girls|Boys|Mixed|Women|Men)\s+(.+?)\s+(\d+)\s+(SC|LC)\s+Meter\s+(.+?)\)?$")

STROKES = {
    "Freestyle": "Libre", "Backstroke": "Espalda", "Breaststroke": "Pecho",
    "Butterfly": "Mariposa", "IM": "Combinado Individual",
    "Freestyle Relay": "Relevo Libre", "Medley Relay": "Relevo Combinado",
}
GENDERS = {"Girls": "F", "Women": "F", "Boys": "M", "Men": "M", "Mixed": "X"}
MONTHS = {"ENERO": 1, "FEBRERO": 2, "MARZO": 3, "ABRIL": 4, "MAYO": 5, "JUNIO": 6, "JULIO": 7,
          "AGOSTO": 8, "SEPTIEMBRE": 9, "OCTUBRE": 10, "NOVIEMBRE": 11, "DICIEMBRE": 12}


def pdf_words(path):
    """Páginas del PDF como (ancho, alto, [(x0, y0, x1, y1, texto)])."""
    out = subprocess.run(["pdftotext", "-bbox", path, "-"], capture_output=True, text=True, check=True).stdout
    pages = []
    for page in re.finditer(r'<page width="([\d.]+)" height="([\d.]+)">(.*?)</page>', out, re.S):
        words = [(float(a), float(b), float(c), float(d), html.unescape(t)) for a, b, c, d, t in re.findall(
            r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>', page.group(3))]
        pages.append((float(page.group(1)), float(page.group(2)), words))
    return pages


def group_lines(words, tolerance=0.3):
    """Agrupa palabras en líneas por su coordenada Y exacta.

    La tolerancia es pequeña a propósito: en los PDF pasados por Word el resto de
    un nombre partido queda a menos de 1 pt de la fila siguiente, y en las
    actas de solo podio la edad partida de un relevista queda a 0,4 pt.
    """
    lines = []
    for word in sorted(words, key=lambda w: (w[1], w[0])):
        if lines and abs(word[1] - lines[-1][0]) <= tolerance:
            lines[-1][1].append(word)
        else:
            lines.append([word[1], [word]])
    return [sorted(line, key=lambda w: w[0]) for _, line in lines]


def clean(text):
    """Arregla la ñ que Crystal Reports exporta como "nñ " y los espacios."""
    text = re.sub(r"nñ\s?", "ñ", text)
    text = re.sub(r"NÑ\s?", "Ñ", text)
    return re.sub(r"\s+", " ", text).strip()


def norm_time(token):
    exhibition = token[:1] in "Xx"
    return token.lstrip("Xx").replace(",", "."), exhibition


def seconds(time):
    if not time:
        return None
    minutes, _, rest = time.rpartition(":")
    return (int(minutes) if minutes else 0) * 60 + float(rest)


def fix_case(name):
    """Meet Manager pone en mayúsculas "DE", "LA", "EL"... dentro de nombres y clubes."""
    out = []
    for i, word in enumerate(name.split()):
        if word in {"DE", "DEL", "Y"} and i:
            word = word.lower()
        elif word in {"DE", "DEL", "LA", "LAS", "LOS", "EL"}:
            word = word.capitalize()
        out.append(word)
    return " ".join(out)


def team_name(text):
    """Club como lo abrevia Meet Manager; "Unattached" es un nadador sin club."""
    name = fix_case(clean(text))
    return "Sin club" if name == "Unattached" else name


def relay_starts(chunks):
    """Posición de "1)".."4)" si los cuatro relevistas van en una misma fila."""
    return next((sorted(w[0] for w in words if w[4] in {"1)", "2)", "3)", "4)"})
                 for _key, words in chunks
                 if {w[4] for w in words} >= {"1)", "2)", "3)", "4)"}), None)


def parse_session(path, session_id, report):
    """Devuelve (info de la reunión, lista de pruebas) de un PDF de resultados."""
    pages = pdf_words(path)
    stream = []  # (clave de columna, línea)
    header = None
    meet_lines = []
    for number, (width, _height, words) in enumerate(pages, 1):
        lines = group_lines(words)
        # Cabecera de página: todo lo que queda hasta la línea "Results - ...".
        cut = None
        for line in lines:
            text = " ".join(w[4] for w in line)
            if "Results" in text and cut is None:
                cut = line[0][1]
                if header is None:
                    header = text
            if cut is None and number == 1:
                meet_lines.append(text)
        if cut is None:
            report.append(f"{path} p{number}: sin cabecera 'Results', página omitida")
            continue
        body = [w for w in words if w[1] > cut + 1]
        mid = width / 2
        # Meet Manager exporta a dos columnas, pero las actas con la columna
        # "Seed Time" (las de solo podio) van a una: ahí solo hay segunda
        # columna si algún título de prueba o encabezado empieza a la derecha.
        two_columns = not any(w[4] == "Seed" for w in body) or any(
            w[4] in {"Event", "(Event", "Name"} and w[0] >= mid - 10 for w in body)
        columns = ([w for w in body if w[0] < mid], [w for w in body if w[0] >= mid]) if two_columns else (body,)
        for col, column in enumerate(columns):
            for line in group_lines(column):
                stream.append(((number, col), line))

    info = {"id": session_id}
    match = re.search(r"Results\s*-\s*(.+?)\s*-\s*(\w+)\s+(\d{1,2})\s+(?:DE\s+)?(\w+)\s+(\d{4})", header or "", re.I)
    if match:
        label, weekday, day, month, year = match.groups()
        info["label"] = label.capitalize()
        info["weekday"] = weekday.capitalize()
        info["date"] = f"{year}-{MONTHS.get(month.upper(), 0):02d}-{int(day):02d}"
    else:
        report.append(f"{path}: no se pudo leer la fecha de la reunión en '{header}'")

    # Posición de la segunda columna de nadadores de relevo, por columna de página.
    cell2 = {}
    for key, line in stream:
        for word in line:
            if word[4] in {"2)", "4)"}:
                cell2[key] = min(cell2.get(key, 1e9), word[0])

    events = []
    current = None       # prueba abierta
    entry = None         # último resultado individual (para nombres partidos)
    relay = None         # equipo de relevo abierto: (resultado, [palabras de nadadores])

    def close_relay():
        nonlocal relay
        if not relay:
            return
        result, chunks = relay
        if result["relayTeam"] is None:
            report.append(f"{path}: relevo sin letra de equipo: {result['_row']!r}")
        # Cuatro celdas en fila (actas de solo podio): cada palabra va a la
        # celda cuyo "N)" tiene a su izquierda; lo que queda antes de la
        # primera es el resto del nombre del club.
        starts = relay_starts(chunks)
        if starts:
            cells = [[] for _ in starts]
            for _key, words in chunks:
                for word in words:
                    if word[0] < starts[0] - 3:
                        result["team"] = team_name(result["team"] + " " + word[4])
                        continue
                    index = max(i for i, start in enumerate(starts) if word[0] >= start - 3 or i == 0)
                    cells[index].append(word[4])
            left, right = [w for cell in cells for w in cell], []
        else:
            # Dos celdas: nadadores 1 y 3 a la izquierda, 2 y 4 a la derecha.
            # La línea se parte en su propio "2)"/"4)"; si es el resto de un
            # nombre partido, por la posición de la celda derecha en esa
            # columna de la página.
            left, right = [], []
            for key, words in chunks:
                marks = [w[0] for w in words if w[4] in {"2)", "4)"}]
                edge = marks[0] if marks else cell2.get(key, 1e9) - 1
                left.extend(w[4] for w in words if w[0] < edge)
                right.extend(w[4] for w in words if w[0] >= edge)
        text = clean(" ".join(left + right))
        swimmers = {}
        for num, body in re.findall(r"(\d)\)\s*(.*?)(?=\s*\d\)|$)", text):
            match = re.match(r"^(.*?)\s*\b([WM])?(\d{1,2})?$", body.strip())
            name, gender, age = match.groups() if match else (body, None, None)
            swimmer = {"name": fix_case(clean(name))}
            if gender:
                swimmer["gender"] = "F" if gender == "W" else "M"
            if age:
                swimmer["age"] = int(age)
            swimmers[int(num)] = swimmer
        result["swimmers"] = [swimmers[n] for n in sorted(swimmers)]
        if sorted(swimmers) != [1, 2, 3, 4] or any(not s["name"] for s in swimmers.values()):
            report.append(f"{path}: relevo con nadadores incompletos: {result['team']} -> {text!r}")
        relay = None

    for key, line in stream:
        tokens = [w[4] for w in line]
        text = " ".join(tokens)

        match = EVENT_RE.match(clean(text))
        if match:
            close_relay()
            entry = None
            number, gender, group, distance, course, stroke = match.groups()
            ident = (int(number), gender, group)
            if text.startswith("(") and current and current["_id"] == ident:
                continue  # misma prueba, sigue en la columna siguiente
            if stroke not in STROKES:
                report.append(f"{path}: estilo desconocido '{stroke}'")
            current = {
                "_id": ident, "number": int(number), "session": session_id,
                "gender": GENDERS[gender], "ageGroup": group.replace("& Over", "y más").replace("&O", "y más").replace(" Year Olds", ""),
                "distance": int(distance), "stroke": STROKES.get(stroke, stroke),
                "relay": "Relay" in stroke, "course": "25m" if course == "SC" else "50m", "results": [],
            }
            events.append(current)
            continue
        if tokens[0] in {"Name", "Team", "Seed"}:
            continue
        if tokens[0] == "RNC:":
            continue  # récord nacional de la categoría, de referencia bajo el título de la prueba
        if current is None:
            report.append(f"{path}: línea fuera de prueba: {text!r}")
            continue
        if (not current["results"] and not re.search(r"[a-zñáéíóú]", text)
                and not any(TIME_RE.match(t) for t in tokens)):
            continue  # integrantes del récord de relevo ("A. SALAZAR, K. CRUZ, ..."), bajo el RNC

        # En las actas de solo podio, la edad partida de un relevista queda a
        # la misma altura que la fila del equipo siguiente: los números sueltos
        # en la zona de las celdas de nadadores vuelven al relevo anterior.
        if current["relay"] and relay and PLACE_RE.match(tokens[0]):
            starts = relay_starts(relay[1])
            if starts:
                stray = [w for w in line[1:] if re.fullmatch(r"\d{1,2}", w[4]) and w[0] >= starts[1] - 10]
                if stray:
                    relay[1].append((key, stray))
                    line = [w for w in line if w not in stray]
                    tokens = [w[4] for w in line]
                    text = " ".join(tokens)

        last = tokens[-1]
        is_result = PLACE_RE.match(tokens[0]) and len(tokens) >= 4 and (TIME_RE.match(last) or last in STATUSES)
        if is_result:
            place = None if tokens[0].startswith("-") else int(tokens[0].lstrip("*"))
            tie = tokens[0].startswith("*")
            if TIME_RE.match(last):
                time, exhibition = norm_time(last)
                status = None
            else:
                time, exhibition, status = None, False, last
            base = {"place": place}
            if tie:
                base["tie"] = True
            if exhibition:
                base["exhibition"] = True

            if current["relay"]:
                close_relay()
                middle = drop_seed(tokens[1:-1])
                letter = middle.pop() if middle and re.fullmatch(r"[A-F]", middle[-1]) else None
                result = {**base, "team": team_name(" ".join(middle)), "relayTeam": letter,
                          "time": time, "status": status, "swimmers": []}
                result["_row"] = text
                current["results"].append(result)
                relay = (result, [])
                continue

            middle = tokens[1:-1]
            age_at = None
            for i, token in enumerate(middle):
                if i >= 1 and re.fullmatch(r"\d{1,2}", token):
                    age_at = i
                    break
                glued = re.fullmatch(r"(\D+)(\d{1,2})", token)
                if i >= 1 and glued:  # "Angel19": Crystal corta el nombre y pega la edad
                    middle[i:i + 1] = [glued.group(1), glued.group(2)]
                    age_at = i + 1
                    break
            if age_at is None:
                report.append(f"{path}: resultado sin edad: {text!r}")
                continue
            entry = {**base, "name": fix_case(clean(" ".join(middle[:age_at]))), "age": int(middle[age_at]),
                     "team": team_name(" ".join(drop_seed(middle[age_at + 1:]))), "time": time, "status": status,
                     "_ageX": line[1 + age_at][0] if 1 + age_at < len(line) else None}
            current["results"].append(entry)
            continue

        # Parciales: solo tiempos (se omiten; vienen incompletos del cronometraje).
        if all(TIME_RE.match(t) or t in STATUSES for t in tokens):
            continue
        if current["relay"] and relay:
            if len(tokens) == 1 and re.fullmatch(r"[A-F]", tokens[0]) and relay[0]["relayTeam"] is None:
                relay[0]["relayTeam"] = tokens[0]  # letra del equipo un poco más abajo que su fila
                continue
            words = []
            for word in line:
                glued = re.fullmatch(r"(.+?)([1-4]\))", word[4])
                if glued:  # "W164)": el número del siguiente nadador pegado a la edad
                    words.append((word[0], word[1], word[2], word[3], glued.group(1)))
                    words.append((word[2], word[1], word[2], word[3], glued.group(2)))
                else:
                    words.append(word)
            relay[1].append((key, words))
            continue
        if entry is not None and not any(TIME_RE.match(t) for t in tokens):
            # Resto de un nombre (o de un club) partido en dos líneas.
            target = "team" if entry.get("_ageX") and line[0][0] > entry["_ageX"] else "name"
            entry[target] = fix_case(clean(entry[target] + " " + text))
            continue
        report.append(f"{path}: línea no interpretada: {text!r}")
    close_relay()

    for event in events:
        event.pop("_id")
        for result in event["results"]:
            result.pop("_ageX", None)
            result.pop("_row", None)
            for field in ("time", "status", "relayTeam"):
                if field in result and result[field] is None:
                    del result[field]
    return info, events


def merge_events(events):
    """Une los tramos de una misma prueba y categoría y revisa el orden."""
    merged = {}
    for event in events:
        key = (event["number"], event["gender"], event["ageGroup"])
        if key in merged:
            merged[key]["results"].extend(event["results"])
        else:
            merged[key] = event
    return list(merged.values())


def check_events(events, report):
    for event in events:
        tag = f"Prueba {event['number']} {event['gender']} {event['ageGroup']}"
        expected, previous = 1, None
        for index, result in enumerate(event["results"], 1):
            if result["place"] is None:
                continue
            if result["place"] != expected and not (result.get("tie") or result["place"] == expected - 1):
                report.append(f"{tag}: puesto {result['place']} donde se esperaba {expected}")
            expected = index + 1
            value = seconds(result.get("time"))
            if previous is not None and value is not None and value < previous - 0.001:
                report.append(f"{tag}: tiempo {result['time']} mejor que el del puesto anterior")
            previous = value if value is not None else previous


def parse_medals(path, report):
    rows = []
    for _w, _h, words in pdf_words(path):
        # El número de puesto queda 2 pt más abajo que el resto de su fila.
        for line in group_lines(words, tolerance=2.5):
            tokens = [w[4] for w in line]
            if len(tokens) >= 6 and tokens[0].isdigit() and all(t.isdigit() for t in tokens[-4:]):
                gold, silver, bronze, total = map(int, tokens[-4:])
                name = clean(" ".join(tokens[1:-4]))
                if gold + silver + bronze != total:
                    report.append(f"{path}: total del medallero no cuadra para {name}")
                rows.append({"rank": int(tokens[0]), "team": fix_case(name), "truncated": len(name) >= 30,
                             "gold": gold, "silver": silver, "bronze": bronze, "total": total})
    return rows


def parse_points(path, report):
    rows = []
    for _w, _h, words in pdf_words(path):
        for line in group_lines(words, tolerance=1.5):
            text = clean(" ".join(w[4] for w in line))
            match = re.match(
                rf"^\d+\s+(.+?)\s+([FM])\s+(\d{{1,2}})\s+(\S+)\s+(Girls|Boys)\s+(\S+)\s+(\d+)\s+(\w+)\s+\w\s+({TIME})\s+(\d+)$", text)
            if not match:
                continue
            name, gender, age, code, _g, group, distance, stroke, time, points = match.groups()
            stroke = {"Free": "Libre", "Back": "Espalda", "Breast": "Pecho", "Fly": "Mariposa", "IM": "Combinado Individual"}.get(stroke, stroke)
            rows.append({"name": fix_case(name), "gender": gender, "age": int(age), "teamCode": code,
                         "ageGroup": group.replace("18&O", "18 y más"), "distance": int(distance), "stroke": stroke,
                         "time": time.replace(",", "."), "points": int(points)})
    if not rows:
        report.append(f"{path}: no se encontraron filas de puntos")
    return rows


def apply_aliases(events, path, report):
    with open(path, encoding="utf-8") as handle:
        aliases = json.load(handle)
    teams, names = aliases.get("teams", {}), aliases.get("names", {})
    used = set()
    for event in events:
        for result in event["results"]:
            if result["team"] in teams:
                used.add(("teams", result["team"]))
                result["team"] = teams[result["team"]]
            for person in [result, *result.get("swimmers", [])]:
                if person.get("name") in names:
                    used.add(("names", person["name"]))
                    person["name"] = names[person["name"]]
    for kind, table in (("teams", teams), ("names", names)):
        for key in table:
            if (kind, key) not in used:
                report.append(f"{path}: corrección sin usar ({kind}): {key!r}")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--slug", required=True)
    parser.add_argument("--name", required=True)
    parser.add_argument("--session", action="append", required=True, help="PDF de resultados de una reunión (en orden)")
    parser.add_argument("--medals")
    parser.add_argument("--points")
    parser.add_argument("--aliases", help="JSON con correcciones de clubes y nombres")
    parser.add_argument("--out", required=True)
    args = parser.parse_args()

    report = []
    sessions, events = [], []
    for index, path in enumerate(args.session, 1):
        info, session_events = parse_session(path, index, report)
        sessions.append(info)
        events.extend(session_events)
    events = merge_events(events)
    if args.aliases:
        apply_aliases(events, args.aliases, report)
    check_events(events, report)

    data = {"slug": args.slug, "name": args.name, "sessions": sessions, "events": events}
    if args.medals:
        data["medals"] = parse_medals(args.medals, report)
    if args.points:
        data["points"] = parse_points(args.points, report)
        # El PDF de puntos solo trae la sigla del club: se toma el nombre de los resultados.
        for row in data["points"]:
            teams = {r["team"] for e in events if not e["relay"] for r in e["results"]
                     if r["name"] == row["name"] and r.get("time") == row["time"]}
            if len(teams) == 1:
                row["team"] = teams.pop()
            else:
                report.append(f"Marca técnica: {row['name']} {row['time']} no aparece en los resultados")

    with open(args.out, "w", encoding="utf-8") as handle:
        json.dump(data, handle, ensure_ascii=False, separators=(",", ":"))
        handle.write("\n")

    individual = [r for e in events if not e["relay"] for r in e["results"]]
    relays = [r for e in events if e["relay"] for r in e["results"]]
    print(f"Reuniones: {len(sessions)}  Pruebas (por categoría): {len(events)}")
    print(f"Resultados individuales: {len(individual)}  Equipos de relevo: {len(relays)}")
    print(f"Nadadores distintos: {len({(r['name'], r['team']) for r in individual})}  "
          f"Clubes: {len({r['team'] for r in individual + relays})}")

    if data.get("medals"):
        # Medallero calculado con los puestos 1-3, para comparar con el del PDF.
        counted = defaultdict(lambda: [0, 0, 0])
        for event in events:
            for result in event["results"]:
                if result["place"] in (1, 2, 3) and not result.get("exhibition"):
                    counted[result["team"]][result["place"] - 1] += 1
        print("\nMedallero calculado desde los resultados (oro/plata/bronce):")
        for team, (gold, silver, bronze) in sorted(counted.items(), key=lambda kv: [-v for v in kv[1]]):
            print(f"  {team:<28}{gold:>4}{silver:>4}{bronze:>4}")
        print("Medallero del PDF:")
        for row in data["medals"]:
            print(f"  {row['team']:<32}{row['gold']:>4}{row['silver']:>4}{row['bronze']:>4}")

    print(f"\nAvisos: {len(report)}")
    for line in report:
        print("  -", line)
    return 0


if __name__ == "__main__":
    sys.exit(main())
