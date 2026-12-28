"""Build the airport shuttle case into the reading and course search.
Each lesson is independently usable. The slider changes the example only.
"""
from html import escape
from pathlib import Path
import re
import json


CHAPTERS = json.loads(Path(__file__).with_name("_harbour.json").read_text(encoding="utf8"))
if len(CHAPTERS) != 12:
    raise ValueError("The continuing case needs one decision per lesson")


def search_records():
    for n, obj in enumerate(CHAPTERS, 1):
        href = f"week-{n:02}.html#harbour-air"
        yield href, "Harbour Air Mobility · " + obj["topic"], " ".join([
            "Airport to Central · Route case", obj["question"], obj["bridge"], obj["ask"]
        ])

        work = obj.get("workshop")
        if work:
            yield f"week-{n:02}.html#{work['id']}", work["title"], " ".join([
                work["name"], work["facts"], work["ask"]
            ])


def workshop_html(n, raw):
    data = {k: escape(v) if type(v) is str else v for k, v in raw.items()}
    settings = escape(json.dumps({key:raw[key] for key in ("range","start","stops","unit","control")}))
    return f"""<article class="air-workshop" data-chapter="{100+n}" id="{data['id']}" data-related="{data['slide']}" aria-labelledby="air-illustration-title">
  <header class="air-top"><strong>{data['name']}</strong><span>Illustrative example</span></header>
  <div class="air-body">
    <h3 id="air-illustration-title">{data['title']}</h3>
    <div class="air-demo" data-settings="{settings}" data-brief="{data['brief']}">
      <div class="air-inputs">
        <p class="air-facts">{data['facts']}</p>
        <div class="air-tools"></div>
      </div>
      <div class="air-output"></div>
    </div>
    <p class="air-ask"><strong>Think it through</strong> {data['ask']}</p>
    <details><summary>See the reasoning</summary>
      <p>{data['answer']}</p>
      <p><strong>Before you decide.</strong> {data['tip']}</p>
    </details>
  </div>
</article>"""


def case_html(n, pages):
    raw = CHAPTERS[n-1]
    data = {k: escape(v) if type(v) is str else v for k, v in raw.items()}
    exam = {k:escape(v) for k,v in raw["exam"].items()}
    slide = data["slide"]
    if slide not in pages[f"week-{n:02}"]:
        raise ValueError("No linked classroom slide: " + slide)
    if not all(raw["range"][0] <= x <= raw["range"][1] for x in raw["stops"]+[raw["start"]]):
        raise ValueError("Case controls out of range")
    if n < 12:
        onward = f'<a href="week-{n+1:02}.html#harbour-air">Week {n+1} · {escape(CHAPTERS[n]["topic"])} →</a>'
    else:
        onward = '<a href="week-01.html#harbour-air">Revisit Week 1 →</a>'
    back = f'<a href="week-{n-1:02}.html#harbour-air">← Week {n-1}</a>' if n > 1 else ""
    settings = escape(json.dumps({key:raw[key] for key in ("range","start","stops","unit","control")}))
    return f"""<article id="harbour-air" class="air-chapter" data-chapter="{n}" data-related="{slide}" aria-labelledby="air-chapter-title">
  <header class="air-top"><a href="overview.html#harbour-air">Harbour Air Mobility</a> <span>Airport to Central · Fictional case · {n} of 12</span></header>
  <div class="air-body">
    <h3 id="air-chapter-title">{data['question']}</h3>
    <p>{data['bridge']}</p>
    <div class="air-demo" data-settings="{settings}" data-brief="{data['brief']}">
      <div class="air-inputs">
        <p class="air-facts">{data['facts']}</p>
        <div class="air-tools"></div>
      </div>
      <div class="air-output"></div>
    </div>
    <p class="air-ask"><strong>Your decision</strong> {data['ask']}</p>
    <details><summary>Worked answer</summary>
      <p>{data['answer']}</p>
      <p><strong>Check your reasoning.</strong> {data['trap']}</p>
    </details>
    <details><summary>Go further · {data['deep']}</summary><p>{data['limit']}</p></details>
    <details class="air-exam"><summary>Exam practice · Apply the idea</summary>
      <p>{exam['task']}</p>
      <details><summary>Compare your answer</summary>
        <p>{exam['reasoning']}</p>
        <p><strong>For a stronger answer.</strong> {exam['evidence']}</p>
      </details>
    </details>
    <nav class="air-resources" aria-label="Related teaching examples">
      <a href="formulas.html#{data['ref']}">Related formula</a>
      <a href="week-{n:02}.html?present=1&amp;teach=1&amp;slide={slide}">Related slide</a>
      <a href="overview.html#harbour-air">All 12 decisions</a>
    </nav>
  </div>
  <footer><p>{data['next']}</p><nav aria-label="Follow the airport case">{back}{onward}</nav></footer>
</article>"""


def insert(html, name, pages):
    """Only the reading gets a new article. Keep the deck's section IDs intact."""
    html = re.sub(r"<!-- harbour:start -->.*?<!-- harbour:end -->\n?", "", html, flags=re.S)
    if name not in pages:
        return html
    flag = '<section id="summary"'
    if html.count(flag) != 1:
        raise ValueError("Check the summary placement in " + name)
    n = int(name[-2:])
    work = CHAPTERS[n-1].get("workshop")
    if work:
        target = f'<section id="{work["anchor"]}"'
        if html.count(target) != 1 or work["slide"] not in pages[name]:
            raise ValueError("Check the teaching example in " + name)
        demo = workshop_html(n, work)
        html = html.replace(target, "<!-- harbour:start -->\n" + demo + "\n<!-- harbour:end -->\n" + target, 1)
    # A full-week reader and a visitor using a narrow contents menu should
    # reach the decision as easily as the summary. Quarto reads these links
    # on load, so add a real anchor rather than a separate scroll listener.
    toc_entry = ('<li><a href="#harbour-air" id="toc-harbour-air" class="nav-link" '
                 'data-scroll-target="#harbour-air">Harbour Air Mobility</a></li>')
    summary_entry = '<li><a href="#summary" id="toc-summary"'
    if toc_entry not in html and summary_entry in html:
        html = html.replace(summary_entry, toc_entry + "\n  " + summary_entry, 1)
    article = case_html(n, pages)
    return html.replace(flag, "<!-- harbour:start -->\n" + article + "\n<!-- harbour:end -->\n" + flag, 1)
