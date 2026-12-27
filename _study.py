"""Progressive enhancement for the course readings, separate from the evidence desk.

Runs after Quarto, including for a partial build. No network or external Python
packages. Generate the homepage and revision data from the actual slide cues,
so the interactive examples have a single set of assumptions.
"""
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
WEEKS = tuple(f"week-{n:02}" for n in range(1, 13))
MATH = "katex-0.19.3"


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
                actions.setdefault(section, ["practise-" + key, cue["title"]])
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


def catalogue(pages):
    """Small finder's index. Keep the answers and slide internals on the lesson page."""
    lessons = {"howto": projection("howto"), **pages}
    activities = []
    for lesson, cues in lessons.items():
        for key, cue in cues.items():
            if not (cue.get("lab") or cue.get("scene") or cue.get("work")):
                continue
            topic = re.sub(r"-(visual|table|equation|activity|points)-\d+$", "", key)
            text = re.sub(r"\[\d+\]|[\x60*]", "", cue.get("ask") or cue.get("lead") or "")
            for kind, anchor in (("lab", "try-"), ("work", "practise-"), ("scene", "explore-")):
                if cue.get(kind):
                    target = anchor + (key if kind == "work" else cue[kind])
                    activities.append([lesson, kind, target, cue["title"], topic + " " + text.strip()])
    return activities


def search_home():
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
        "find-your-week": ("Find your week", "Open the notes, slides, examples and self-check questions for Weeks 1 to 12."),
        "review": ("Study by topic", "Search for interactive examples, worked questions and illustrated walkthroughs. Review formulas, tables, figures, readings and quizzes."),
        "orient": ("Before Week 1", "Complete the eight Orient guides in order. Finish with the ten short LAE 101 videos."),
        "other-resources": ("Other resources", "Find the glossary, official status and industry updates. Try the Harbour Dispatch simulations on drone delivery, air taxis and light shows."),
    }
    updated = []
    for row in entries:
        if row is home:
            for key, (section, text) in targets.items():
                href = "index.html" + ("#" + key if key else "")
                updated.append({**home, "href": href, "objectID": href, "section": section, "text": text})
        elif not row["href"].startswith("index.html#"):
            updated.append(row)
    if updated != entries:
        file.write_text(json.dumps(updated, ensure_ascii=False), encoding="utf-8")


def bundle(name, pages):
    if name == "index":
        result = {week: {"question": items["title"]["sub"],
                         "examples": [[cue["lab"], cue["title"]] for cue in items.values() if cue.get("lab")]}
                  for week, items in pages.items()}
        result["catalogue"] = catalogue(pages)
        return result
    if name == "formulas":
        qmd = (ROOT / "formulas.qmd").read_text(encoding="utf-8")
        refs = re.findall(r"\((week-\d\d)\.html\?present=1&teach=1&slide=([^)]+)\)", qmd)
        return {page + "/" + key: pages[page][key] for page, key in refs}
    if name in ("tables", "figures"):
        return related_examples(name, pages)
    return None


def prepare(name, group, pages):
    target = OUTPUT / (name + ".html")
    if not target.is_file():
        return
    original = target.read_text(encoding="utf-8")
    html = re.sub(r"<!-- study:start -->.*?<!-- study:end -->\n?", "", original, flags=re.S)
    html = re.sub(r'(<html\b)(?: data-study="[^"]+" data-page="[^"]+")?',
                  rf'\1 data-study="{group}" data-page="{name}"', html, count=1)
    if name == "index":
        # The hand-drawn opening already has a semantic h1. Some Quarto
        # builds also emit both a default title and an empty header.
        html = re.sub(r'<header id="title-block-header"[^>]*>\s*(?:<h1[^>]*>[^<]+</h1>)?\s*</header>', "", html)
    style = ["study.css", "study-" + group + ".css"]
    scripts = ["study.js", "study-" + group + ".js"]
    if group == "week" or name in ("howto", "formulas"):
        style.insert(1, "study-examples.css")
        scripts.insert(1, "study-examples.js")
    links = [f'<link rel="stylesheet" href="{version(css)}">' for css in style]
    code = []
    data = bundle(name, pages)
    if data:
        safe = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
        code.append(f'<script type="application/json" id="study-data">{safe}</script>')
    # The interactive models and deck are constructed before the reading UI.
    code.extend(f'<script defer src="{version(js)}"></script>' for js in scripts)
    html = re.sub(r'assets/experiments\.js\?v=[\w.-]+', version('experiments.js'), html)
    html = re.sub(r'assets/scenes\.js\?v=[\w.-]+', version('scenes.js'), html)
    html = re.sub(r'assets/presentation\.js\?v=[\w.-]+', version('presentation.js'), html)
    html = re.sub(r'(?:https://cdn\.jsdelivr\.net/npm/katex@[^/]+/dist/|assets/katex-[0-9.]+/)'
                  r'(?=katex\.min\.(?:css|js))', "assets/" + MATH + "/", html)
    for marker, entries in (("</head>", links), ("</body>", code)):
        if marker not in html:
            raise RuntimeError("Missing " + marker + " in " + str(target))
        html = html.replace(marker, "<!-- study:start -->\n" + "\n".join(entries) +
                            "\n<!-- study:end -->\n" + marker, 1)
    if html != original:
        target.write_text(html, encoding="utf-8")


if __name__ == "__main__":
    install_math()
    search_home()
    pages = {week: projection(week) for week in WEEKS}
    for group, names in (("home", ("index",)), ("orient", ORIENT), ("week", WEEKS), ("review", REVIEW)):
        for name in names:
            prepare(name, group, pages)
