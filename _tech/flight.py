"""Attach optional technology discussions to the existing teaching route.

Quarto builds the SVGs and includes only the symbols each lesson uses. There
is no iframe, remote service, fetch or second copy of the slide collection.
"""
from functools import lru_cache
from html import escape
import json
from pathlib import Path
import re
import xml.etree.ElementTree as ET
from . import experiments, flight_art, guide
from .notes import BOOKS, TOUR

HERE = Path(__file__).resolve().parent
LESSONS = json.loads((HERE / "lessons.json").read_text(encoding="utf-8"))
CODES = json.loads((HERE / "flight-codes.json").read_text(encoding="utf-8"))
GUIDE_CODES = json.loads((HERE / "codes.json").read_text(encoding="utf-8"))
SERVICE = {ch.key: (n, ch) for n, ch in enumerate(TOUR, 1) if ch.key in guide.service.PICTURES}
BY_PICTURE = {row["guide"]: row for row in LESSONS if row["guide"] in SERVICE}
SOURCES = {**BOOKS,
    "package": ("Wing · A tether and hook delivery",
                 "https://wing.com/news/how-do-you-get-package-from-drone-to"),
    "land": ("Matternet · Receiving a package at a station",
              "https://www.matternet.com/newsroom/matternet-unveils-new-station-6al7n-ncnla"),
    "airspeed": ("NASA Glenn · Airspeed and ground speed",
                  "https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/relative-velocity/"),
    "exchange": ("FAA · How UTM services share information in the US (§11-4-7)",
                  "https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap11_section_4.html"),
    "pilot": ("Hong Kong Government · UTM demonstrations, 28 October 2026",
               "https://www.info.gov.hk/gia/general/202610/28/P2026102800372.htm"),
    "timehk": ("Hong Kong Observatory · Local time and UTC",
                "https://www.hko.gov.hk/en/gts/time/basicterms-localtime.htm"),
    "privacy": ("Hong Kong Privacy Commissioner · Cameras on vehicles (PDF)",
                 "https://www.pcpd.org.hk/english/resources_centre/publications/files/guidance_cameras_vehicles.pdf"),
}


def verify(cues):
    names = set()
    slides = set()
    for record in LESSONS:
        name = record["id"]
        slide = record["page"], record["slide"]
        cue = cues[slide[0]][slide[1]]
        if (not re.fullmatch("[a-z]+", name) or name in names or slide in slides or
                cue["title"] != record["cue"] or set(record["sources"]) - SOURCES.keys()):
            raise ValueError("Check technology discussion " + name)
        if not re.fullmatch(r"[A-Za-z0-9+/]{230}==", CODES[name]):
            raise ValueError("Missing public classroom code for " + name)
        names.add(name)
        slides.add(slide)
    paired = [row["guide"] for row in LESSONS if row["guide"] in SERVICE]
    if sorted(paired) != sorted(SERVICE):
        raise ValueError("Each service picture needs one slide and one practice question")
    if names != set(CODES):
        raise ValueError("Check that there is exactly one code per discussion")


def drawing(key):
    if key in ("chargers", "capacity"):
        return getattr(experiments, key)()[0]
    if key in ("wind", "parcel", "utm", "message", "privacy"):
        return getattr(flight_art, key)()
    # Keep the old deep link for the drone cutaway. The packing experiment
    # uses the guide's payload drawing, not the cutaway.
    key = {"payload": "drone", "packing": "payload"}.get(key, key)
    # Reuse just the guide drawing. The classroom has its own short narrative,
    # operating controls and keyboard focus, independent of the reading page.
    result = re.search(r"<svg\b.*?</svg>", guide.PICTURES[key]()[0], re.S)[0]
    return flight_art.meter(result) if key == "energy" else result


@lru_cache(maxsize=1)
def library():
    parts = ET.fromstring("<defs>" + guide.symbols().split("<defs>")[1].rsplit("</defs>", 1)[0] + "</defs>")
    return {node.attrib["id"]: ET.tostring(node, encoding="unicode") for node in parts}


def symbols_for(pictures):
    available = library()
    required = set()
    identifiers = re.compile(r'(?:href="|url\()#(tg-[\w-]+)')
    queue = [ref for s in pictures for ref in identifiers.findall(s) if f'id="{ref}"' not in s]
    while queue:
        name = queue.pop()
        if name not in required:
            required.add(name)
            queue.extend(identifiers.findall(available[name]))
    return "<defs>" + "".join(available[k] for k in sorted(required)) + "</defs>"


def picture_tools(key):
    """Use the same close-up, prompts, feedback and fixed links as Review."""
    n, chapter = SERVICE[key]
    number = guide.QUESTION_NUMBER[key]
    task = guide.check.QUESTIONS[number - 1]
    target = "question-" + str(number)
    if task.topic != key or number != n or not 0 <= task.correct < len(task.options) == len(task.feedback):
        raise ValueError("Unexpected question for " + key)
    for code in (GUIDE_CODES[key], GUIDE_CODES[target]):
        if not re.fullmatch(r"[A-Za-z0-9+/]{230}==", code):
            raise ValueError("Missing guide code for " + key)
    art = re.search(r"<svg\b.*?</svg>", guide.PLATES[key](), re.S)[0]
    quiz = dict(target=target, code=GUIDE_CODES[target], question=task.question,
                svg=guide.svg(task.draw(), task.alt, h=420), options=task.options,
                correct=task.correct, feedback=task.feedback)
    return dict(number=n, title=chapter.more, label=chapter.short, code=GUIDE_CODES[key],
                body=guide.classroom.CLOSER[key], svg=art, quiz=quiz)


def data(page):
    items = []
    for lesson in LESSONS:
        if lesson["page"] != page:
            continue
        key = lesson["id"]
        item = dict(lesson, svg=drawing(key), code=CODES[key],
                    sources=[SOURCES[name] for name in lesson["sources"]])
        if lesson["guide"] in SERVICE:
            item["picture"] = picture_tools(lesson["guide"])
        items.append(item)
    if items:
        drawings = [item["svg"] for item in items]
        for item in items:
            if "picture" in item:
                picture = item["picture"]
                drawings.extend((picture["svg"], picture["quiz"]["svg"]))
        return {"items": items, "symbols": symbols_for(drawings)}


def week(record):
    return "Orient" if record["page"] == "howto" else "Week " + str(int(record["page"][-2:]))


def urls(record):
    home = record["page"] + ".html?"
    activity = "tech=" + record["id"]
    return home + activity, home + "present=1&teach=1&slide=" + record["slide"] + "&" + activity


def search():
    for lesson in LESSONS:
        href = "technology.html#flight-" + lesson["id"]
        yield (href, week(lesson) + " · " + lesson["question"],
               lesson["label"] + ". " + lesson["ask"] + " " + lesson["teach"])


def directory():
    groups = {
        "Aircraft and deliveries": ("parcel", "evtol", "aircraft", "packing", "payload", "wind"),
        "Landing and charging": ("vertiport", "capacity", "taper", "turnaround", "chargers", "swap"),
        "Signals and traffic": ("signals", "utm", "traffic", "message"),
        "Images and electricity": ("mapping", "sensors", "privacy", "energy", "meter")
    }
    if sorted(name for names in groups.values() for name in names) != sorted(item["id"] for item in LESSONS):
        raise ValueError("Check the lesson list on the technology guide")
    lookup = {item["id"]: item for item in LESSONS}
    parts = []
    for title, keys in groups.items():
        cards = []
        for name in keys:
            item = lookup[name]
            student, teacher = urls(item)
            label = escape(item["question"])
            tag = week(item)
            if item["guide"] in SERVICE:
                tag += " · Picture " + str(SERVICE[item["guide"]][0])
            cards.append(
                f'<li id="flight-{name}"><a href="{escape(student)}"><b>{tag}</b> {label}</a>'
                f'<a href="{escape(teacher)}" aria-label="Teach {label}">Teach <span aria-hidden="true">↗</span></a></li>')
        parts.append(f'<div><h3>{title}</h3><ul>{"".join(cards)}</ul></div>')
    return ('<section class="fl-directory" id="class-tech" aria-labelledby="fl-index-title">'
            '<div class="tg-wrap"><h2 id="fl-index-title">Technology in the lessons</h2>'
            '<p>Choose a question to try it yourself. Choose <b>Teach</b> to open the same experiment over its slide. '
            'Press <b>H</b> on a slide marked (H). For pictures 11–20, press <b>D</b> for a close-up '
            'or <b>P</b> for a practice question. Press <b>Esc</b> to go back.</p>'
            '<div class="fl-groups">' + "".join(parts) + '</div></div></section>')


def extend(html):
    # Keep the guide's classroom view and printed sequence unchanged.
    marker = '<footer class="tg-finish">'
    start, end = "<!-- class:directory -->", "<!-- /class:directory -->"
    html = re.sub(re.escape(start) + ".*?" + re.escape(end), "", html, flags=re.S)
    if html.count(marker) != 1:
        raise ValueError("Missing technology guide footer")
    return html.replace(marker, start + directory() + end + marker, 1)
