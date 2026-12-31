"""Progressive enhancement for the course readings and reference pages.

Runs after Quarto, including for a partial build. No network or external Python
packages. Generate the homepage and revision data from the actual slide cues,
so the interactive examples have a single set of assumptions.
"""
import _harbour
import _terms
from _tech import guide as technology, flight
import base64
import hashlib
import json
import os
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent
OUTPUT = Path(os.environ.get("QUARTO_PROJECT_OUTPUT_DIR", "_site"))
ORIENT = ("howto", "primer", "overview", "business-overview", "regulators", "faq", "key-figures", "videos")
REVIEW = ("formulas", "tables", "figures", "readings", "quizzes")
REFERENCE = ("glossary", "tracker", "landscape", "news", "industry", "usecases", "dates")
EVIDENCE = ("news", "tracker", "industry", "landscape", "usecases", "dates")
MOVED = ("weeks", "lectures", "notes-w1", "briefings")
WEEKS = tuple(f"week-{n:02}" for n in range(1, 13))
MATH = "katex-0.19.3"
DIAGRAMS = json.loads((ROOT / "_diagrams.json").read_text(encoding="utf-8"))


def diagram_index(name):
    # Each diagram has one home in the notes and reuses an existing class
    # slide. The review page can also run the models without loading a deck.
    lessons = DIAGRAMS if name == "figures" else (name,)
    return [dict(item, page=lesson) for lesson in lessons for item in DIAGRAMS.get(lesson, [])]


def check_diagrams(pages):
    ids = set()
    for name, cues in {"howto": projection("howto"), **pages}.items():
        items = DIAGRAMS[name]
        if len(items) != 2 or len({item["slide"] for item in items}) != 2:
            raise ValueError(f"Check the two diagram slides in {name}")
        for item in items:
            key, target = item["id"], item["target"]
            cue = cues[item["slide"]]
            if key in ids or not re.fullmatch("[a-z0-9-]+", key):
                raise ValueError(f"Check the diagram name {key}")
            if not re.fullmatch(r"[A-Za-z0-9+/]{230}==", item["code"]):
                raise ValueError(f"Check the QR code for {key}")
            ids.add(key)
            if target.startswith("explore-"):
                if target != "explore-" + cue["scene"]:
                    raise ValueError(f"Check the illustrated steps for {key}")
            else:
                lesson = OUTPUT / (name + ".html")
                if lesson.is_file() and f'id="{target}"' not in lesson.read_text(encoding="utf-8"):
                    raise ValueError(f"Check the figure {target} on {name}")


def install_math():
    """Use the offline teaching edition's renderer. Serve only the font
    faces a reader actually needs, without depending on another website.
    """
    package = ROOT / "_vendor" / MATH
    folder = OUTPUT / "assets" / MATH
    fonts = folder / "fonts"
    fonts.mkdir(parents=True, exist_ok=True)

    def write(path, value):
        if not path.is_file() or path.read_bytes() != value:
            path.write_bytes(value)

    def unpack(match):
        font = base64.b64decode(match[1], validate=True)
        if not font.startswith(b"wOF2"):
            raise ValueError("Unexpected KaTeX font format")
        filename = hashlib.sha256(font).hexdigest()[:16] + ".woff2"
        write(fonts / filename, font)
        return "url(fonts/" + filename + ")"

    for name in ("katex.min.js", "LICENSE.txt"):
        write(folder / name, (package / name).read_bytes())
    styles = (package / "katex.min.css").read_text(encoding="utf-8")
    styles = re.sub(r"url\(data:font/woff2;base64,([A-Za-z0-9+/=]+)\)", unpack, styles)
    write(folder / "katex.min.css", styles.encode("utf-8"))


def projection(key):
    text = (ROOT / (key + ".qmd")).read_text(encoding="utf-8")
    source = re.search(r'<script [^>]*class="lae-projection"[^>]*>(.+?)</script>', text, re.S)
    return json.loads(source[1])


def version(file):
    data = (ROOT / "assets" / file).read_bytes().replace(b"\r\n", b"\n")
    return "assets/" + file + "?v=" + hashlib.sha256(data).hexdigest()[:12]


def related_examples(name, pages):
    """Associate review items with examples from their own lesson section.

    Match the same first direct-child diagram as study-week.js. A partial
    build without the corresponding lesson keeps its original notes link.
    """
    linked = {}
    for week, items in pages.items():
        actions = {}
        for key, cue in items.items():
            section = re.sub(r"-(?:visual|equation|table|points|activity)-\d+$", "", key)
            if cue.get("lab"):
                actions[section] = ["try-" + cue["lab"], cue["title"]]
            elif cue.get("work"):
                actions.setdefault(section, ["practise-" + key, cue.get("practiceTitle", cue["title"])])
            elif name == "tables" and cue.get("inline") and cue.get("scene"):
                actions.setdefault(section, ["explore-" + cue["scene"], cue["title"]])
        if name == "tables":
            linked.update({week + "/" + section: action for section, action in actions.items()})
            continue
        lesson = OUTPUT / (week + ".html")
        if not lesson.is_file():
            continue
        html = lesson.read_text(encoding="utf-8")
        path = []
        tags = re.finditer(r'<section\b([^>]*)>|</section>|<figure\b([^>]*)>', html)
        for tag in tags:
            if tag[0] == "</section>":
                if path:
                    path.pop()
            elif tag[1] is not None:
                attr = re.search(r'\bid="([^"]+)"', tag[1])
                path.append(attr[1] if attr else "")
            elif path and path[-1] in actions and "wdiag" in tag[2]:
                attr = re.search(r'\bid="([^"]+)"', tag[2])
                if attr:
                    linked[week + "/" + attr[1]] = actions.pop(path[-1])
    return linked


def catalogue(pages, cases):
    """Small finder's index. Keep the answers and slide internals on the lesson page."""
    lessons = {"howto": projection("howto"), **pages}
    activities = []
    for lesson, cues in lessons.items():
        if lesson in cases:
            case = cases[lesson]
            activities.append([lesson, "challenge", "challenge", case["title"],
                               "weekly challenge " + case["control"] + " " + case["terms"]])
        for key, cue in cues.items():
            if not (cue.get("lab") or cue.get("scene") or cue.get("work")):
                continue
            topic = re.sub(r"-(visual|table|equation|activity|points)-\d+$", "", key)
            text = re.sub(r"\[\d+\]|[\x60*]", "", cue.get("ask") or cue.get("lead") or "")
            for kind, anchor in (("lab", "try-"), ("work", "practise-"), ("scene", "explore-")):
                if cue.get(kind):
                    target = anchor + (key if kind == "work" else cue[kind])
                    title = cue.get("practiceTitle", cue["title"]) if kind == "work" else cue["title"]
                    activities.append([lesson, kind, target, title, topic + " " + text.strip()])
        for item in DIAGRAMS[lesson]:
            activities.append([lesson, "diagram", "diagram-" + item["id"], item["title"],
                               "interactive SVG diagram " + item["label"] + " " + item["terms"]])
    activities.extend(technology.finder())
    return activities


def search_study(cases, pages):
    # Quarto indexes the raw homepage markup as a single paragraph. Group its
    # navigation and chart labels into readable, directly linkable destinations.
    file = OUTPUT / "search.json"
    if not file.is_file():
        return
    entries = json.loads(file.read_text(encoding="utf-8"))
    home = next((row for row in entries if row["href"] == "index.html"), None)
    if not home:
        return
    targets = {
        "": ("", "A 12-week course on the economics of low-altitude services in Hong Kong. Who benefits from a flight, who pays for it, and when can the service cover its costs?"),
        "delivery": ("Which arrives first?", "Change the van journey. Compare the time for a medical sample to travel from clinic to lab by drone or road courier."),
        "find-your-week": ("Find your week", "Open the notes, slides, weekly challenge and self-check questions for Weeks 1 to 12."),
        "review": ("Study by topic", "Try the 12 weekly challenges with three settings each. Find interactive examples, worked questions and illustrated walkthroughs. Review formulas, tables, figures, readings and quizzes. Explore the visual guide to drones, air taxis and vertiports."),
        "orient": ("Before Week 1", "Complete the eight Orient guides in order. Finish with the ten short LAE 101 videos."),
        "other-resources": ("Other resources", "Find the glossary, official status and industry updates. Try the Harbour Dispatch simulations on drone delivery, air taxis and light shows."),
    }
    # Use the same weekly destination as the home cards. Do not index the
    # answers or create duplicates on an incremental render.
    destinations = {name + ".html": case for name, case in cases.items()}
    old_challenges = {key + "#challenge" for key in destinations}
    airport = {href: (title, words) for href, title, words in _harbour.search_records()}
    walks = {"figures.html#interactive": ("Interactive diagrams",
              "Explore 26 interactive SVG diagrams. Change an assumption and explain the result. Each exercise has a worked answer and a classroom view.")}
    for item in diagram_index("figures"):
        href = item["page"] + ".html#diagram-" + item["id"]
        walks[href] = ("Interactive diagram · " + item["title"], item["summary"])
    for name, lesson in {"howto": projection("howto"), **pages}.items():
        for cue in lesson.values():
            if cue.get("inline") and cue.get("scene"):
                href = name + ".html#explore-" + cue["scene"]
                prompt = re.sub(r"[\x60*]", "", cue["path"][0][1])
                walks[href] = ("Work it out · " + cue["title"], cue["inline"] + " · " + prompt)
    updated = []
    tech = next((row for row in entries if row["href"] == "technology.html"), None)
    for row in entries:
        if tech and row["href"].split("#")[0] == "technology.html":
            if row is tech:
                for href, label, text in (*technology.records(), *flight.search()):
                    updated.append({**tech, "href": href, "objectID": href, "section": label, "text": text})
            continue
        if row["href"] in airport or row["href"] in walks:
            continue
        if row is home:
            for key, (section, text) in targets.items():
                href = "index.html" + ("#" + key if key else "")
                updated.append({**home, "href": href, "objectID": href, "section": section, "text": text})
        elif not row["href"].startswith("index.html#") and row["href"] not in old_challenges:
            updated.append(row)
            case = destinations.get(row["href"])
            if case:
                href = row["href"] + "#challenge"
                section = "Weekly challenge · " + case["title"]
                updated.append({**row, "href": href, "objectID": href, "section": section,
                                "text": section + "\n" + case["description"]})
    for href, (section, words) in {**airport, **walks}.items():
        lesson = next((row for row in entries if row["href"] == href.split("#")[0]), None)
        if lesson:
            updated.append({**lesson, "href": href, "objectID": href, "section": section, "text": words})
    if updated != entries:
        file.write_text(json.dumps(updated, ensure_ascii=False), encoding="utf-8")


def bundle(name, pages, cases):
    if name == "index":
        result = {week: {"question": items["title"]["sub"],
                         "challenge": {k: cases[week][k] for k in
                                       ("title", "control", "unit", "inputs", "model", "columns", "conclusion")},
                         "examples": [[cue["lab"], cue["title"]] for cue in items.values() if cue.get("lab")]}
                  for week, items in pages.items()}
        result["catalogue"] = catalogue(pages, cases)
        return result
    if name == "formulas":
        qmd = (ROOT / "formulas.qmd").read_text(encoding="utf-8")
        refs = re.findall(r"\((week-\d\d)\.html\?present=1&teach=1&slide=([^)]+)\)", qmd)
        return {page + "/" + key: pages[page][key] for page, key in refs}
    if name in ("tables", "figures"):
        return related_examples(name, pages)
    return None


def practice_keys(pages):
    """Keep optional answer checks in step with the actual slide identifiers."""
    keys = json.loads((ROOT / "_practice.json").read_text(encoding="utf-8"))
    for week, items in pages.items():
        expected = {key for key, cue in items.items() if cue.get("work")}
        if set(keys[week]) != expected:
            raise ValueError(f"Update _practice.json for {week}: {set(keys[week]) ^ expected}")
        for key, task in keys[week].items():
            if not re.fullmatch(r"-?\d+(?:\.\d+)?", task["value"]):
                raise ValueError(f"Check numeric value for {week}/{key}")
            if not all(task.get(s) for s in ("prompt", "unit", "hint")):
                raise ValueError(f"Incomplete practice check for {week}/{key}")
    return keys


def practice_data(name, data, keys):
    if name in WEEKS:
        return {key: task for key, task in keys[name].items()}
    if name == "formulas":
        return {ref: keys[week][key] for ref, cue in data.items() if cue.get("work")
                for week, key in [ref.split("/", 1)]}
    return {}


def json_block(identifier, data):
    safe = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
    return f'<script type="application/json" id="{identifier}">{safe}</script>'


def self_check_data(name, html, pages, keys, choices, checks):
    """Bind feedback by question and letter. Refuse to silently change the answer key."""
    source = re.findall(r'<fieldset class="selfcheck-q" id="([^"]+)" data-correct="([a-d])"', html)
    expected = {qid: item["key"] for qid, item in choices.items()
                if name == "quizzes" or qid.startswith("sc-w" + name[-2:] + "-")}
    if not source or len(source) != len(expected) or dict(source) != expected:
        raise ValueError(f"Check question IDs and answers against _choices.json in {name}")
    result, examples = {}, {}
    for qid, correct in source:
        item = choices[qid]
        if set(item["why"]) != set("abcd") or len(set(item["why"].values())) != 4:
            raise ValueError(f"Check choice feedback for {qid}")
        entry = {"why": item["why"]}
        if "link" in item:
            url, title = item["link"]
            week, key = url.split(".html#practise-", 1)
            if week != "week-" + qid[4:6]:
                raise ValueError(f"Check practice link for {qid}")
            ref = key if name == week else week + "/" + key
            if name == "quizzes":
                examples[ref] = pages[week][key]
                checks[ref] = keys[week][key]
            entry.update({"example": ref, "label": title})
        else:
            followup = item["apply"]
            if len(followup["options"]) != 2 or followup["right"] not in (0, 1):
                raise ValueError(f"Check application question for {qid}")
            entry["apply"] = followup
        result[qid] = entry
    return {"choices": result, "examples": examples}


def frame(html, links, code):
    for marker, entries in (("</head>", links), ("</body>", code)):
        if marker not in html:
            raise RuntimeError("Missing " + marker + " in a course page")
        html = html.replace(marker, "<!-- study:start -->\n" + "\n".join(entries) +
                            "\n<!-- study:end -->\n" + marker, 1)
    return html


def prepare(name, group, pages, keys, choices, cases):
    target = OUTPUT / (name + ".html")
    if not target.is_file():
        return
    original = target.read_text(encoding="utf-8")
    html = re.sub(r"<!-- study:start -->.*?<!-- study:end -->\n?", "", original, flags=re.S)
    html = re.sub(r'(<html\b)(?: data-study="[^"]+" data-page="[^"]+")?',
                  rf'\1 data-study="{group}" data-page="{name}"', html, count=1)
    # Reference articles have a separate publication workflow. Apply the
    # reading layout only, preserving the entire article and its own scripts.
    if group == "reference":
        css_files = ["study.css", "study-reference.css"]
        js_files = ["study.js", "study-reference.js"]
        if name in EVIDENCE:
            css_files.append("evidence.css")
            js_files.append("evidence.js")
        html = frame(html,
                     [f'<link rel="stylesheet" href="{version(css)}">' for css in css_files],
                     [f'<script defer src="{version(js)}"></script>' for js in js_files])
        if html != original:
            target.write_text(html, encoding="utf-8")
        return
    html = _harbour.insert(html, name, pages)
    html = _terms.insert(html, name)
    if name == "technology":
        html = flight.extend(technology.insert(html))
    if name in ("index", "technology"):
        # The hand-drawn opening already has a semantic h1. Some Quarto
        # builds also emit both a default title and an empty header.
        html = re.sub(r'<header id="title-block-header"[^>]*>\s*(?:<h1[^>]*>[^<]+</h1>)?\s*</header>', "", html)
    style = ["study.css", "study-" + group + ".css"]
    scripts = ["study.js", "study-" + group + ".js"]
    if name == "technology":
        scripts[1:1] = ["flight-models.js", "study-technology-service.js"]
    if group == "home":
        # Embed the same artwork used by the offline cover, so the page can
        # pause every moving part together without fetching an SVG via JS.
        scene = (ROOT / "assets" / "harbour.svg").read_text(encoding="utf-8").strip()
        html, count = re.subn(r'<img src="assets/harbour\.svg"[^>]*>|<svg id="hk-sunset".*?</svg>',
                              lambda _: scene, html, flags=re.S)
        if count != 1:
            raise ValueError("Expected one harbour illustration on the homepage")
        # Only the course finder projects links for classroom groups.
        style.append("study-groups.css")
        scripts[1:1] = ["study-qr.js", "study-cases.js", "study-case-art.js",
                        "study-together.js", "study-groups.js"]
    if group == "week" or name in ("howto", "formulas", "quizzes"):
        style.insert(1, "study-examples.css")
        scripts.insert(1, "study-examples.js")
    if group == "week" or name in ("formulas", "quizzes"):
        style.append("study-answers.css")
        scripts.insert(1, "study-answers.js")
    if group == "week" or name == "quizzes":
        style.append("study-feedback.css")
        scripts.append("study-feedback.js")
    if group == "week" or name == "overview":
        style.append("study-harbour.css")
    if group == "week":
        scripts.append("study-harbour.js")
        style.append("study-challenge.css")
        scripts.extend(["study-cases.js", "study-case-art.js", "study-challenge.js"])
    diagrams = diagram_index(name)
    if diagrams:
        style.append("study-visual.css")
        scripts.extend(["visual-ink.js", "visual-journeys.js", "visual-decisions.js", "study-visual.js"])
    technology_lesson = flight.data(name)
    if technology_lesson or name == "technology":
        style.append("flight.css")
    if technology_lesson:
        scripts.extend(["flight-models.js", "flight.js"])
    links = [f'<link rel="stylesheet" href="{version(css)}">' for css in style]
    code = []
    if technology_lesson:
        code.append(json_block("flight-index", technology_lesson))
    if diagrams:
        code.append(json_block("diagram-index", diagrams))
    # Quarto doesn't include a renderer when all equations arrive on demand.
    if name == "quizzes" and "katex.min.js" not in html:
        links.append(f'<link rel="stylesheet" href="assets/{MATH}/katex.min.css">')
        code.append(f'<script defer src="assets/{MATH}/katex.min.js"></script>')
    data = bundle(name, pages, cases)
    if data:
        code.append(json_block("study-data", data))
    checks = practice_data(name, data, keys)
    practice = {}
    if group == "week" or name == "quizzes":
        practice.update(self_check_data(name, html, pages, keys, choices, checks))
    if group == "week":
        case = cases[name]
        if len(set(case["inputs"])) != 3 or f'id="{case["section"]}"' not in html:
            raise ValueError(f"Check the challenge settings and reading link in {name}")
        practice["challenge"] = case
    if checks:
        practice["calculations"] = checks
    if practice:
        code.append(json_block("practice-data", practice))
    # The interactive models and deck are constructed before the reading UI.
    code.extend(f'<script defer src="{version(js)}"></script>' for js in scripts)
    html = re.sub(r'assets/experiments\.js\?v=[\w.-]+', version('experiments.js'), html)
    html = re.sub(r'assets/scenes\.js\?v=[\w.-]+', version('scenes.js'), html)
    html = re.sub(r'assets/projector\.js\?v=[\w.-]+', version('projector.js'), html)
    html = re.sub(r'assets/presentation\.js\?v=[\w.-]+', version('presentation.js'), html)
    html = re.sub(r'(?:https://cdn\.jsdelivr\.net/npm/katex@[^/]+/dist/|assets/katex-[0-9.]+/)'
                  r'(?=katex\.min\.(?:css|js))', "assets/" + MATH + "/", html)
    html = frame(html, links, code)
    if html != original:
        target.write_text(html, encoding="utf-8")


if __name__ == "__main__":
    install_math()
    pages = {week: projection(week) for week in WEEKS}
    check_diagrams(pages)
    flight.verify({"howto": projection("howto"), **pages})
    keys = practice_keys(pages)
    choices = json.loads((ROOT / "_choices.json").read_text(encoding="utf-8"))
    cases = json.loads((ROOT / "_cases.json").read_text(encoding="utf-8"))
    if set(cases) != set(WEEKS):
        raise ValueError("Each weekly lesson needs a challenge")
    search_study(cases, pages)
    for group, names in (("home", ("index",)), ("orient", ORIENT), ("week", WEEKS), ("review", REVIEW),
                         ("technology", ("technology",)), ("reference", REFERENCE + MOVED)):
        for name in names:
            prepare(name, group, pages, keys, choices, cases)
