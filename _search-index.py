"""Keep the website search excerpts readable without changing the lesson maths.

Quarto indexes the source of math spans. Convert just those spans to searchable
plain text, leaving the expressions in the web pages for KaTeX and MathJax.
"""
from functools import lru_cache
from html import unescape
import json
import os
from pathlib import Path
import re

OUTPUT = Path(os.environ.get("QUARTO_PROJECT_OUTPUT_DIR", "_site"))
SYMBOLS = {
    "times": " × ", "cdot": " · ", "approx": " ≈ ", "implies": " ⇒ ",
    "Pi": "Π", "Delta": "Δ", "alpha": "α", "beta": "β", "gamma": "γ",
    "delta": "δ", "pi": "π", "varepsilon": "ε", "sum": "Σ",
    "quad": " ", "left": "", "right": "",
}


def plain_math(source):
    source = source.replace("{,}", ",").replace(r"\%", "%")
    text = re.sub(r"\\(?:begin|end)\{[^}]+\}", " ", source)
    text = re.sub(r"\\(?:text|mathrm|mathbf)\{([^{}]*)\}", r"\1", text)
    # Handle nested text labels and subscripts before flattening fractions.
    text = re.sub(r"_\{([^{}]*)\}", r" (\1)", text)
    text = re.sub(r"\^\{([^{}]*)\}", r"^(\1)", text)
    text = re.sub(r"\\frac\{([^{}]*)\}\s*\{([^{}]*)\}", r"(\1) ÷ (\2)", text)
    text = re.sub(r"\\([A-Za-z]+)", lambda m: SYMBOLS.get(m[1], m[1]), text)
    text = re.sub(r"_([A-Za-z])\b", r" (\1)", text)
    text = text.replace(r"\$", "$").replace("{,}", ",").replace("&", " ")
    text = re.sub(r"\\[()[\],;!]?", " ", text)
    text = re.sub(r"[_{}]", " ", text)
    return " ".join(text.split())


@lru_cache(None)
def equations(page):
    html = (OUTPUT / page).read_text(encoding="utf-8")
    spans = re.findall(r'<span class="math (?:inline|display)"[^>]*>(.*?)</span>', html, re.S)
    # Replace the longest spans first. Plain single-letter variables need no changes.
    sources = {s.strip() for s in spans if any(mark in s for mark in ("\\", "_", "{"))}
    return sorted(sources | {unescape(s) for s in sources}, key=len, reverse=True)


def prepare():
    index = OUTPUT / "search.json"
    if not index.is_file():
        return
    entries = json.loads(index.read_text(encoding="utf-8"))
    for entry in entries:
        text = entry.get("text", "")
        if not any(mark in text for mark in ("\\", "_", "{")):
            continue
        for source in equations(entry["href"].partition("#")[0]):
            if source in text:
                text = text.replace(source, plain_math(unescape(source)))
        entry["text"] = text
    index.write_text(json.dumps(entries, ensure_ascii=False), encoding="utf-8")


if __name__ == "__main__":
    prepare()
