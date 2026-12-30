"""Build the optional technology guide in the normal course post-render pass."""
from html import escape
import re
from . import ink, quad, profiles, taxi, port, harbour, delivery, passenger, roof, network, site, check, detail, classroom, experiments, words
from .ink import g, at, use, svg, join
from .notes import TOUR, BOOKS

PICTURES = {
    'turnaround': site.turnaround,
    'vertiport': site.vertiport,
    'traffic': network.traffic,
    'signals': network.signals,
    'sensors': roof.sensors,
    'energy': passenger.energy,
    'evtol': passenger.evtol,
    'lift': delivery.lift,'aircraft': delivery.aircraft, 'drone': delivery.drone}


def extras():
    hints = {
        'motor': 'A rotating magnetic field drives the propeller of a brushless motor.',
        'balance': 'See how unequal thrust starts a roll.',
        'position': 'Finding a point from known distances is called trilateration. GPS uses this idea.',
        'wing': 'A wind tunnel shows how lift changes with airspeed.',
        'cells': 'See why the battery management system (BMS) monitors each cell in a series circuit.',
        'capacity': 'Parking can limit the throughput of a vertiport with several landing pads.',
        'chargers': 'Two chargers can share one power supply. Change the grid limit and compare charging times.'
    }
    for ch in TOUR:
        if ch.key in experiments.EXPERIMENTS:
            draw, title, lead, *_ = experiments.EXPERIMENTS[ch.key]
            yield draw.__name__, title, lead+' '+hints[draw.__name__]
    yield ('words', 'Picture dictionary',
           'Look up '+str(len(words.WORDS))+' illustrated terms. Choose one to see the relevant drawing.')


def finder():
    return [['technology', 'technology', ch.key, ch.question, ch.short+' '+ch.terms] for ch in TOUR] + [
        ['technology','technology','check','Six picture questions',
         'Test your understanding of drones, tilt, height, flight timing, electric air taxis and charging.']
    ]+[['technology', 'technology', key, title, lead] for key, title, lead in extras()]


def records():
    yield ('technology.html', '', 'Drones, air taxis and vertiports. Explore two fictional journeys '
           'across Hong Kong harbour through ten interactive illustrations.')
    for ch in TOUR:
        yield 'technology.html#'+ch.key, ch.question, ch.lead+' '+ch.terms
    yield ('technology.html#check', 'Try six questions',
           'Check what you remember about drones, lift, sensors, air traffic, batteries and vertiports.')
    for key, title, lead in extras():
        yield 'technology.html#'+key, title, lead


def symbols():
    return ink.library(quad.library(), taxi.library(), profiles.library(),
                       harbour.library(), port.library(), roof.library(), network.library())


def hero():
    art = symbols()
    scene = (harbour.panorama() +
             g(port.ground()+use('tractor', 346, 213, 1.16), at(515, 392, .83)) +
             use('courier', 223, 208, .57) + use('taxi-hover', 704, 229, .72))
    picture = svg(scene, 'A clinic drone and an electric air taxi over an imagined Hong Kong harbour. '
                  'A pier has a landing pad and space to park.', 1000, 738)
    targets = [('drone', 'Drone'), ('evtol', 'Air taxi'), ('vertiport', 'Vertiport')]
    jump = join(f'<a href="#{key}" class="tg-sign tg-{key}-sign">{word} '
                f'<span aria-hidden="true">↘</span></a>' for key, word in targets)
    return (art + '<div class="tg-scene">' + picture +
            '<nav aria-label="Explore the harbour">'+jump+'</nav></div>')


def route():
    items = [(ch.key, ch.short) for ch in TOUR] + [('check', 'Six questions')]
    select = '<option value="top">The harbour</option>'
    select += join(f'<option value="{key}">{i+1:02} · {name}</option>'
                   for i, (key, name) in enumerate(items))
    select = '<optgroup label="Harbour trips">'+select+'</optgroup><optgroup label="Experiments">'
    select += join(f'<option value="{key}">{name}</option>'
                   for key,name in experiments.MENU.items()) + '</optgroup>'
    links = join(f'<a href="#{key}" title="{name}" aria-label="{i+1}. {name}">'
                 f'<span>{i+1 if i < 10 else "?"}</span></a>' for i, (key, name) in enumerate(items))
    return f"""
    <nav class="tg-route" aria-label="Technology guide">
      <div class="tg-wrap tg-ribbon">
        <label class="tg-picker tg-action">
          <svg width="19" height="19" viewBox="0 0 20 20" aria-hidden="true" fill="none"
               stroke="currentColor" stroke-linecap="round" stroke-width="2">
            <path d="M2 4h1m4 0h11M2 10h1m4 0h11M2 16h1m4 0h11"/>
          </svg>
          <select aria-label="Jump to an illustration">{select}</select>
        </label>
        <div class="tg-stops">{links}</div>
        <button class="tg-index tg-action" type="button" data-index="open" title="Picture dictionary"
                aria-label="Open picture dictionary" aria-haspopup="dialog" hidden>
          <b>A–Z</b><span>Dictionary</span>
        </button>
        <button type="button" class="tg-room tg-action" data-project="current" hidden aria-label="Open classroom view">
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none"
               stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">
            <path d="M2 4h20M4 4v13h16V4M12 17v4m-5 0h10M9 9l3-2 4 4M9 13l3-3"/>
          </svg><span>Classroom</span>
        </button>
      </div>
    </nav>"""


def references(ch):
    links = []
    for key in ch.sources.split():
        title, href = BOOKS[key]
        links.append(f'<li><a href="{escape(href)}">{escape(title)}</a></li>')
    lesson = ''
    if ch.lesson:
        page, title = ch.lesson
        lesson = (f'<a class="tg-lesson" href="{page}">{title} '
                  '<span aria-hidden="true">↗</span></a>')
    body = ''.join(f'<p>{part}</p>' for part in ch.detail.split('|'))
    return f"""
        <div class="tg-extra">
          <details class="tg-more">
            <summary>{ch.more}</summary>
            <div class="tg-inset">
              {detail.PLATES[ch.key]()}
              <div class="tg-explain">
                {body}
                <h4>Sources and further reading</h4>
                <ul>{join(links)}</ul>
              </div>
            </div>
          </details>
          {lesson}
          {experiments.experiment(ch.key)}
        </div>"""


def spread(index, ch):
    if ch.key not in PICTURES:
        return ''
    media, controls, outcome = PICTURES[ch.key]()
    title = 'The clinic delivery' if index <= 6 else 'The passenger trip'
    if index == 1:
        title = 'Meet the aircraft'
    if index == 4:
        title = 'An inspection detour'
    return f"""
    <section class="tg-chapter" id="{ch.key}" data-unit="{index}" aria-labelledby="tg-title-{ch.key}">
      <div class="tg-wrap tg-spread">
        <header class="tg-heading">
          <div class="tg-kicker"><span>{index:02}</span> {title}</div>
          <h2 id="tg-title-{ch.key}">{ch.question}</h2>
          <p class="tg-lead">{ch.lead}</p>
        </header>
        <div class="tg-art">{media}</div>
        <div class="tg-work">
          <p class="tg-task tg-action">{ch.instruction}</p>
          {classroom.annotations(ch)}
          {controls}
          <div class="tg-result" role="status" aria-atomic="true">{outcome}</div>
        </div>
        {references(ch)}
      </div>
    </section>"""


def lens():
    return """
    <dialog class="tg-lens" aria-label="Enlarged illustration">
      <header class="tg-lens-head">
        <div class="tg-lens-name"></div>
        <div class="tg-magnify" role="group" aria-label="Magnification">
          <button type="button" data-look="less" aria-label="Zoom out" title="Zoom out (−)">−</button>
          <output aria-live="polite" aria-label="Zoom level">100%</output>
          <button type="button" data-look="more" aria-label="Zoom in" title="Zoom in (+)">+</button>
          <button type="button" data-look="fit" title="Fit whole illustration (0)">Fit</button>
        </div>
        <button type="button" data-look="exit" aria-label="Close enlarged illustration" title="Close (Esc)">Close <b aria-hidden="true">×</b></button>
      </header>
      <div class="tg-viewport" tabindex="0" role="region" aria-label="Enlarged picture" aria-describedby="tg-move">
        <div class="tg-paper"></div>
      </div>
      <footer class="tg-lens-foot">
        <div class="tg-apron">
          <div>
            <p class="tg-caption-live" role="status"></p>
            <p id="tg-move"></p>
          </div>
          <button type="button" data-look="controls" aria-controls="tg-adjust" aria-expanded="false">Controls</button>
        </div>
        <div id="tg-adjust" hidden></div>
      </footer>
    </dialog>"""


def tour():
    pages = join(spread(i, ch) for i, ch in enumerate(TOUR, start=1))
    return route()+pages+check.section()+check.paper_answers()+words.dictionary()+lens()+classroom.classroom()


def insert(html):
    for slot, make in (('cover', hero), ('tour', tour)):
        start = f'<!-- technology:{slot} -->'
        end = f'<!-- /technology:{slot} -->'
        if html.count(start) != 1:
            raise ValueError('Missing or duplicate technology slot '+slot)
        html = re.sub(re.escape(start)+'(?:.*?'+re.escape(end)+')?',
                      lambda m: start+make()+end, html, count=1, flags=re.S)
    return html
