#!/usr/bin/env python3
"""Convierte los PDF de resultados de HY-TEK Meet Manager a un JSON legible.

Meet Manager exporta los resultados a dos columnas, con los nombres largos y
los relevos partidos en varias líneas. Aquí se lee la posición de cada palabra
(pdftotext -bbox, de poppler-utils) para reconstruir las filas sin depender del
texto "aplanado", y se deja una estructura por prueba y categoría. Lee las
actas en inglés y en español, a dos o tres columnas, también las que pasaron
por Word. Si una jornada tiene varias actas (infantil y juvenil), van en el
mismo --session separadas por comas.

Uso:
  python3 scripts/meet-results-pdf-to-json.py \
      --slug v-copa-delfines-swim-club-2026 \
      --name "V Copa Delfines Swim Club" \
      --session jornada1.pdf --session jornada2.pdf ... \
      [--medals medallero.pdf] [--points marca-tecnica.pdf[,otra.pdf]] \
      [--aliases scripts/resultados-alias/<slug>.json] [--course 25m] \
      --out app/data/resultados/v-copa-delfines-swim-club-2026.json

--aliases: correcciones de la competencia en un JSON {"teams": {...},
"names": {...}, "events": [...]} (texto leído -> texto final). Sirve para unificar el nombre
de un club cuando las actas de distintas jornadas lo escriben distinto (las
de solo podio traen el nombre completo) y para arreglar un nombre que el PDF
trae mal. Cada corrección que no se usa sale en el informe. "events" reemplaza
los resultados de una prueba ({"session", "number", "gender", "ageGroup",
"results"}) cuando el acta la trae tan revuelta que no se puede leer.

Al terminar imprime un informe: líneas que no se pudieron interpretar, saltos en
los puestos y la comparación del medallero calculado con el del PDF.
"""
import argparse
import datetime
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
# Título de prueba de Meet Manager, en inglés ("Event 1 Girls 11 Year Olds 200
# SC Meter IM"), en su forma corta ("#1 Girls 13 50 Meter Back", sin piscina)
# o en español ("Evento 1 Niñas 9 Años de Edad 50 CC Metro Estilo Libre"). Las
# actas pasadas por Word pegan palabras ("9Year Olds", "SCMeter"), y en las
# pruebas abiertas no hay categoría ("Event 1 Girls 100 LC Meter Freestyle").
EVENT_RE = re.compile(
    r"^\(?(?:Event\s*|#)(\d+)\s*(Girls|Boys|Mixed|Women|Men)\s*(.*?)\s*(?<!\d)(\d+)\s*(SC|LC)?\s*Meter\s*(.+?)\)?$")
EVENT_ES_RE = re.compile(
    r"^\(?(?:Evento\s*|#)(\d+)\s*(Niñas|Niños|Mixto|Damas|Varones|Mujeres|Hombres)\s*(.*?)\s*(?<!\d)(\d+)\s*(CC|CL)?\s*Metros?\s*(.+?)\)?$")
TITLE_START_RE = re.compile(r"^\(?(?:Event|Evento|#\d+)$")

STROKES = {
    "Freestyle": "Libre", "Backstroke": "Espalda", "Breaststroke": "Pecho",
    "Butterfly": "Mariposa", "IM": "Combinado Individual",
    "Freestyle Relay": "Relevo Libre", "Medley Relay": "Relevo Combinado",
    # Forma corta de Meet Manager.
    "Free": "Libre", "Back": "Espalda", "Breast": "Pecho", "Fly": "Mariposa",
    # Meet Manager en español.
    "Estilo Libre": "Libre", "Estilo de Espalda": "Espalda", "Estilo de Pecho": "Pecho",
    "Estilo de Mariposa": "Mariposa", "CI": "Combinado Individual", "Combinado": "Combinado Individual",
    "Libre": "Libre", "Espalda": "Espalda", "Pecho": "Pecho", "Mariposa": "Mariposa",
    "Libre Relevo": "Relevo Libre", "Estilo Libre Relevo": "Relevo Libre", "Combinado Relevo": "Relevo Combinado",
    # Pruebas propias de los circuitos (Futuras Promesas): el acta las nombra a mano.
    "MARIP-ESP": "Mariposa-Espalda", "ESP-PECHO": "Espalda-Pecho", "SUB-MARIP": "Subacuático Mariposa",
    "LIBRE KO": "Libre K.O.", "CI LPEM": "Combinado JPCH", "CI LMPE": "Combinado JPCH", "CI PEML": "Combinado JPCH",
}
GENDERS = {"Girls": "F", "Women": "F", "Boys": "M", "Men": "M", "Mixed": "X",
           "Niñas": "F", "Damas": "F", "Mujeres": "F", "Niños": "M", "Varones": "M", "Hombres": "M", "Mixto": "X"}
MONTHS = {"ENERO": 1, "FEBRERO": 2, "MARZO": 3, "ABRIL": 4, "MAYO": 5, "JUNIO": 6, "JULIO": 7,
          "AGOSTO": 8, "SEPTIEMBRE": 9, "OCTUBRE": 10, "NOVIEMBRE": 11, "DICIEMBRE": 12}
WEEKDAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]
# Encabezados de columna y restos del título "Tiempo de Finales" que las
# actas en español dejan sueltos en la fila del primer resultado.
HEADER_WORDS = {"Finales", "Finals"}


def parse_title(text):
    """(número, género, categoría, distancia, piscina, estilo, relevo) de un título de prueba."""
    match = EVENT_RE.match(text) or EVENT_ES_RE.match(text)
    if not match:
        return None
    number, gender, group, distance, course, stroke = match.groups()
    group = group.replace("& Over", "y más").replace("&O", "y más")
    group = re.sub(r"\s*(?:Year\s*Olds|Años\s+de\s+Edad|Años)$", "", group).strip()
    group = re.sub(r"(\d)\s*(?:&|y)\s*(?:Over|Mayores|más)$|(\d)y más$", r"\1\2 y más", group)
    stroke = re.sub(r"\s+P[CLE]$", "", stroke.replace("MedleyRelay", "Medley Relay"))
    stroke = re.sub(r"^\d+\s*", "", stroke)  # "200 ESP-PECHO": la distancia repetida
    relay = "Relay" in stroke or "Relevo" in stroke
    course = {"SC": "25m", "CC": "25m", "LC": "50m", "CL": "50m"}.get(course)
    return int(number), GENDERS[gender], group or "Absoluto", int(distance), course, stroke, relay


def column_starts(pages):
    """Inicio de cada columna de la página según dónde empiezan los títulos de prueba.

    Las actas pasadas por Word no parten la página justo por la mitad y
    algunas van a tres columnas (Word junta dos páginas de Meet Manager en
    una). Sin títulos en dos columnas o más, se parte la página por la mitad.
    """
    xs = sorted(w[0] for _w, _h, words in pages for w in words if TITLE_START_RE.match(w[4]))
    clusters = []
    for x in xs:
        if clusters and x - clusters[-1][-1] < 15:
            clusters[-1].append(x)
        else:
            clusters.append([x])
    starts = [min(c) for c in clusters if len(c) >= 2]
    return starts if len(starts) >= 2 else None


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


PARTICLES = {"De", "DE", "Del", "DEL", "La", "Las", "Los", "Van", "Von", "Da", "Do", "Dos", "Di"}
GENDER_AGE_RE = re.compile(r"^([WM])?(\d{1,2})$")


def unnumbered_relay(result, chunks):
    """Relevistas de las actas sin "1)".."4)" (Meet Manager en español pasado por Word).

    Van en dos celdas: 1 y 3 a la izquierda, 2 y 4 a la derecha, cada uno como
    "Apellido, Nombres" con su edad ("W13", "M14" o solo "14") donde quepa. La
    celda derecha empieza en el apellido más a la izquierda de los que quedan
    lejos del margen; en cada celda cada apellido abre un nadador y las edades
    se reparten en orden.
    """
    words = []
    for _key, line in chunks:
        for word in line:
            text = word[4]
            glued = re.fullmatch(r"(.+,)([WM]\d{1,2})", text)  # "Hernandez,W13"
            if glued:
                words += [(word[0], word[1], glued.group(1)), (word[2], word[1], glued.group(2))]
            else:
                words.append((word[0], word[1], text))
    surnames = sorted(w[0] for w in words if w[2].endswith(","))
    if not surnames:
        result["swimmers"] = []
        return
    left_edge = surnames[0]
    right = [x for x in surnames if x > left_edge + 60]
    edge = (min(right) - 3) if right else 1e9
    cells = ([w for w in words if w[0] < edge], [w for w in words if w[0] >= edge])
    found = []
    for cell in cells:
        names, ages = [], []
        for _x, _y, text in sorted(cell, key=lambda w: (round(w[1]), w[0])):
            age = GENDER_AGE_RE.match(text)
            if age:
                ages.append(age.groups())
            elif text.endswith(",") and names and not any(part.endswith(",") for part in names[-1]):
                names[-1].append(text)  # "De" / "Icaza,": el apellido empezó en la palabra anterior
            elif text.endswith(",") or not names:
                # Partícula del apellido ("De Icaza,") que quedó al final del nadador anterior.
                lead = []
                if names and len(names[-1]) > 2 and names[-1][-1] in PARTICLES:
                    lead = [names[-1].pop()]
                names.append(lead + [text])
            else:
                names[-1].append(text)
        people = []
        for i, parts in enumerate(names):
            person = {"name": fix_case(clean(" ".join(parts)))}
            if i < len(ages):
                gender, age = ages[i]
                if gender:
                    person["gender"] = "F" if gender == "W" else "M"
                person["age"] = int(age)
            people.append(person)
        found.append(people)
    left, right_people = found
    ordered = []
    for i in range(max(len(left), len(right_people))):
        ordered += left[i:i + 1] + right_people[i:i + 1]
    result["swimmers"] = ordered


def parse_session(path, session_id, report, course=None):
    """Devuelve (info de la reunión, lista de pruebas) de un PDF de resultados."""
    pages = pdf_words(path)
    stream = []  # (clave de columna, línea)
    header = None
    meet_lines = []
    starts = column_starts(pages)
    for number, (width, _height, words) in enumerate(pages, 1):
        if not words:
            continue  # página en blanco al final del acta
        lines = group_lines(words)
        # Cabecera de página: todo lo que queda hasta la línea "Results - ..."
        # ("Resultados - ..." en las actas en español).
        cut = None
        for line in lines:
            text = " ".join(w[4] for w in line)
            if re.search(r"\bResult(?:s|ados)\b", text) and cut is None:
                cut = line[0][1]
                if header is None:
                    header = text
            if cut is None and number == 1:
                meet_lines.append(text)
        if cut is None:
            report.append(f"{path} p{number}: sin cabecera 'Results', página omitida")
            continue
        body = [w for w in words if w[1] > cut + 1]
        if starts:
            columns = [[w for w in body if (i == 0 or w[0] >= start - 10)
                        and (i == len(starts) - 1 or w[0] < starts[i + 1] - 10)]
                       for i, start in enumerate(starts)]
            for col, column in enumerate(columns):
                for line in group_lines(column):
                    stream.append(((number, col), line))
            continue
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
    # "Results - PRIMERA REUNIÓN - JUEVES 9 DE ABRIL 2026", también sin el
    # guion ni el día de la semana ("PRIMERA JORNADA - 15 JULIO 2026").
    match = re.search(r"Result(?:s|ados)\s*-\s*(.+?)\s*-?\s*(?:(?:LUNES|MARTES|MI[EÉ]RCOLES|JUEVES|VIERNES|S[AÁ]BADO|DOMINGO)\s+)?"
                      r"(\d{1,2})\s+(?:DE\s+)?(\w+)\s+(?:DE\s+|DEL\s+)?(\d{4})", header or "", re.I)
    if match and match.group(3).upper() in MONTHS:
        label, day, month, year = match.groups()
        when = datetime.date(int(year), MONTHS[month.upper()], int(day))
        info["label"] = label.strip(" -").capitalize()
        info["weekday"] = WEEKDAYS[when.weekday()]
        info["date"] = when.isoformat()
    else:
        report.append(f"{path}: no se pudo leer la fecha de la reunión en '{header}'")

    # Posición de la segunda columna de nadadores de relevo, por columna de página.
    cell2 = {}
    for key, line in stream:
        for word in line:
            if word[4] in {"2)", "4)"}:
                cell2[key] = min(cell2.get(key, 1e9), word[0])

    # Piscina de la reunión, para los títulos que no la dicen ("#1 Girls 13 50 Meter Back").
    pool = re.search(r"(25|50)\s*M", " ".join(meet_lines), re.I)
    default_course = f"{pool.group(1)}m" if pool else course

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
        if not any(w[4] in {"1)", "2)", "3)", "4)"} for _key, words in chunks for w in words):
            unnumbered_relay(result, chunks)
            relay = None
            return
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

        title = parse_title(clean(text))
        if title:
            close_relay()
            entry = None
            number, gender, group, distance, course, stroke, is_relay = title
            ident = (number, gender, group)
            if text.startswith("(") and current and current["_id"] == ident:
                continue  # misma prueba, sigue en la columna siguiente
            if stroke not in STROKES:
                report.append(f"{path}: estilo desconocido '{stroke}'")
            if not (course or default_course):
                report.append(f"{path}: prueba {number} sin piscina (usa --course)")
            current = {
                "_id": ident, "_raw": stroke, "number": number, "session": session_id,
                "gender": gender, "ageGroup": group, "distance": distance, "stroke": STROKES.get(stroke, stroke),
                "relay": is_relay, "course": course or default_course, "results": [],
            }
            events.append(current)
            continue
        # Título partido en dos líneas: "... 400 Metro Combinado" / "Relevo PC".
        if current and not current["results"] and tokens[0] == "Relevo" and set(tokens) <= {"Relevo", "PC", "PE", "PL"}:
            current["_raw"] += " Relevo"
            current["stroke"] = STROKES.get(current["_raw"], current["_raw"])
            current["relay"] = True
            continue
        if (tokens[0] in {"Name", "Team", "Seed", "Nombre", "Equipo", "Edad"} or set(tokens) <= HEADER_WORDS | {"Tiempo", "de"}
                or (len(tokens) > 1 and tokens[1] == "Equipo")):
            continue
        if tokens[-1] in HEADER_WORDS and len(tokens) > 1:
            line = [w for w in line if w[4] not in HEADER_WORDS]
            tokens = [w[4] for w in line]
            text = " ".join(tokens)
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

        # "26.40 #" o "26.40#": marca de récord del acta; el tiempo es el mismo.
        if len(tokens) > 4 and tokens[-1] == "#":
            tokens = tokens[:-1]
        last = tokens[-1].rstrip("#")
        is_result = PLACE_RE.match(tokens[0]) and len(tokens) >= 4 and (TIME_RE.match(last) or last in STATUSES)
        if is_result:
            place = None if tokens[0].startswith("-") else int(tokens[0].lstrip("*"))
            tie = tokens[0].startswith("*")
            if TIME_RE.match(last):
                time, exhibition = norm_time(last)
                status = None
            else:
                time, exhibition, status = None, False, last
            # "--- Lozada, Martin 12 DSC DQ 43,16" o "... ICHI DQ DQ": el estado
            # repetido o con el tiempo que nadó; manda el estado.
            while len(tokens) > 4 and tokens[-2].lstrip("Xx") in STATUSES:
                if status is None:
                    time, exhibition, status = None, False, tokens[-2].lstrip("Xx")
                del tokens[-2]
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
        event.pop("_raw")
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
        # El número de puesto queda 2 a 4 pt más abajo que el resto de su fila.
        for line in group_lines(words, tolerance=4.5):
            tokens = [w[4] for w in line]
            if len(tokens) >= 6 and tokens[0].isdigit() and all(t.isdigit() for t in tokens[-4:]):
                gold, silver, bronze, total = map(int, tokens[-4:])
                name = clean(" ".join(tokens[1:-4]))
                if gold + silver + bronze != total:
                    report.append(f"{path}: total del medallero no cuadra para {name}")
                rows.append({"rank": int(tokens[0]), "team": fix_case(name), "truncated": len(name) >= 30,
                             "gold": gold, "silver": silver, "bronze": bronze, "total": total})
    return rows


POINT_STROKES = {"Free": "Libre", "Freestyle": "Libre", "Back": "Espalda", "Backstroke": "Espalda",
                 "Breast": "Pecho", "Breaststroke": "Pecho", "Fly": "Mariposa", "Butterfly": "Mariposa",
                 "IM": "Combinado Individual", "LIBRE": "Libre", "ESPALDA": "Espalda", "PECHO": "Pecho",
                 "MARIPOSA": "Mariposa", "COMB. IND.": "Combinado Individual"}


def parse_points(paths, report):
    """Marca técnica (puntos World Aquatics): la mejor marca de cada categoría.

    Lee el listado de Meet Manager ("1 Arias, Scarlet 13 CA4 Girls 13-14 100
    Back F 1:08.22 587", con o sin el género, la ronda y el título largo de
    la prueba) y el cuadro de Excel de algunas competencias ("1 Torres, Ariel
    David 15-17 CDDQ 400 LIBRE 4:10.73 676", bajo DAMAS o VARONES, sin edad).
    Si el acta trae todas las marcas, queda la de más puntos por categoría.
    """
    rows = []
    for path in paths.split(","):
        found = 0
        gender_section = None
        for _w, _h, words in pdf_words(path):
            for line in group_lines(words, tolerance=1.5):
                text = clean(" ".join(w[4] for w in line))
                if text in {"DAMAS", "VARONES"}:
                    gender_section = "F" if text == "DAMAS" else "M"
                match = re.match(
                    rf"^\d+\s+(.+?)\s+(?:([FM])\s+)?(\d{{1,2}})\s+(\S+)\s+(Girls|Boys)\s+(\S+)\s+(\d+)\s+(?:[LS]C\s+Meter\s+)?(\w+)"
                    rf"(?:\s+P[CLE]?)?(?:\s+[A-Z])?\s+({TIME})\s+(\d+)$", text)
                if match:
                    name, gender, age, code, title, group, distance, stroke, time, points = match.groups()
                    row = {"name": fix_case(name), "gender": gender or GENDERS[title], "age": int(age), "teamCode": code,
                           "ageGroup": group.replace("18&O", "18 y más")}
                else:
                    match = re.match(rf"^\d+\s+(.+?)\s+(\d+-\d+|\d+|MAYORES)\s+(\S+)\s+(\d+)\s+(LIBRE|ESPALDA|PECHO|MARIPOSA|COMB\. IND\.)"
                                     rf"\s+({TIME})\s+(\d+)$", text)
                    if not match or not gender_section:
                        continue
                    name, group, code, distance, stroke, time, points = match.groups()
                    row = {"name": name, "gender": gender_section, "teamCode": code,
                           "ageGroup": "18 y más" if group == "MAYORES" else group, "_lookup": True}
                row.update({"distance": int(distance), "stroke": POINT_STROKES.get(stroke, stroke),
                            "time": time.replace(",", "."), "points": int(points)})
                rows.append(row)
                found += 1
        if not found:
            report.append(f"{path}: no se encontraron filas de puntos")
    best = {}
    for row in rows:
        key = (row["gender"], row["ageGroup"])
        if key not in best or row["points"] > best[key]["points"]:
            best[key] = row
    return [row for row in rows if best[(row["gender"], row["ageGroup"])] is row]


def apply_aliases(events, path, report):
    with open(path, encoding="utf-8") as handle:
        aliases = json.load(handle)
    teams, names = aliases.get("teams", {}), aliases.get("names", {})
    used = set()
    # Pruebas que el acta trae revueltas (Word parte una fila y no hay forma
    # de rearmarla): sus resultados se escriben a mano, tomados del PDF.
    for fix in aliases.get("events", []):
        key = (fix["session"], fix["number"], fix["gender"], fix["ageGroup"])
        targets = [e for e in events if (e["session"], e["number"], e["gender"], e["ageGroup"]) == key]
        if len(targets) != 1:
            report.append(f"{path}: prueba a corregir no encontrada: {key}")
            continue
        targets[0]["results"] = fix["results"]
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
    parser.add_argument("--session", action="append", required=True,
                        help="PDF de resultados de una reunión (en orden); varios de la misma jornada, separados por comas")
    parser.add_argument("--course", choices=["25m", "50m"], help="piscina, si el acta no la dice en la cabecera ni en las pruebas")
    parser.add_argument("--medals")
    parser.add_argument("--points", help="PDF de marca técnica; si son varios (damas y varones), separados por comas")
    parser.add_argument("--aliases", help="JSON con correcciones de clubes y nombres")
    parser.add_argument("--out", required=True)
    args = parser.parse_args()

    report = []
    sessions, events = [], []
    for index, paths in enumerate(args.session, 1):
        # Varias actas de una misma jornada (por ejemplo, infantil y juvenil)
        # van separadas por comas: la jornada toma la fecha de la primera.
        infos = []
        for path in paths.split(","):
            info, session_events = parse_session(path, index, report, args.course)
            infos.append(info)
            events.extend(session_events)
        if len({i.get("date") for i in infos}) > 1:
            report.append(f"Jornada {index}: las actas {paths} tienen fechas distintas")
        sessions.append(infos[0])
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
            if row.pop("_lookup", False):
                # Cuadro sin edad y con el nombre escrito a mano: se busca la
                # marca en los resultados por prueba, género y tiempo.
                hits = [(r, e) for e in events if not e["relay"] and e["gender"] == row["gender"]
                        and e["distance"] == row["distance"] and e["stroke"] == row["stroke"]
                        for r in e["results"] if r.get("time") == row["time"]]
                if len({r["name"] for r, _e in hits}) == 1:
                    row["name"], row["age"] = hits[0][0]["name"], hits[0][0]["age"]
            teams = {r["team"] for e in events if not e["relay"] for r in e["results"]
                     if r["name"] == row["name"] and r.get("time") == row["time"]}
            if not teams:
                # El listado corta los nombres largos ("Perez de Arce, Daniel"): se
                # completa con el de los resultados que empieza igual y tiene ese tiempo.
                hits = {(r["name"], r["team"]) for e in events if not e["relay"] for r in e["results"]
                        if r.get("time") == row["time"] and r["name"].lower().startswith(row["name"].lower())}
                if len(hits) == 1:
                    row["name"], team = hits.pop()
                    teams = {team}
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
