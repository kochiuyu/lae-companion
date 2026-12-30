"""Build the optional technology guide in the normal course post-render pass."""
from html import escape
import re
from . import ink, quad, profiles, taxi, port, harbour, delivery, passenger, roof, network, site, check, detail, classroom, experiments, words
from .ink import g, at, use, svg, join
from .notes import TOUR
from . import service, service_detail

PLATES = {**detail.PLATES, **service_detail.PLATES}
QUESTION_NUMBER = {q.topic: i for i, q in enumerate(check.QUESTIONS, 1)}
if len(QUESTION_NUMBER) != len(check.QUESTIONS) or set(QUESTION_NUMBER) != {ch.key for ch in TOUR}:
    raise ValueError("Each picture needs one practice question")

PICTURES = {
    **service.PICTURES,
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
        ['technology','technology','check','20 picture questions',
         'Test your understanding of drones, lift, parcels, UTM, mapping, privacy, electric air taxis and charging.']
    ]+[['technology', 'technology', key, title, lead] for key, title, lead in extras()]


def records():
    yield ('technology.html', '', 'Drones, air taxis and vertiports. Explore two fictional journeys '
           'across Hong Kong harbour through 20 interactive pictures. Explore parcel delivery, traffic services, mapping and charging.')
    for ch in TOUR:
        yield 'technology.html#'+ch.key, ch.question, ch.lead+' '+ch.terms
    yield ('technology.html#check', 'Try 20 picture questions',
           'Check what you remember about drones, lift, sensors, air traffic, parcel delivery, photos, batteries and vertiports.')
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


ICONS = ('plane', 'courier', 'thrust', 'heat', 'satellite', 'crossing',
         'taxi-hover', 'kwh', 'strip', 'charger', 'tether', 'tray', 'against',
         'notices', 'local', 'pair', 'crop', 'lost', 'curve', 'swap-pack')
GROUPS = ('01–10 · The harbour trips', '11–20 · Behind the scenes')


def gallery():
    """A direct route to a picture, independent of the slide demonstrations."""
    if len(TOUR) != len(ICONS) or set(PICTURES) != {ch.key for ch in TOUR}:
        raise ValueError("Every chapter needs an illustration and an index entry")
    groups = []
    for n, name in enumerate(GROUPS):
        links = []
        for i in range(n * 10, n * 10 + 10):
            ch = TOUR[i]
            links.append(
                f'<li><a href="#{ch.key}" title="{escape(ch.question)}">'
                f'{words.thumb(ICONS[i])}<span><small>{i+1:02}</small> {escape(ch.short)}</span></a></li>')
        groups.append(f'<div><h3>{name}</h3><ul>{join(links)}</ul></div>')
    return ('<nav id="pictures" class="tg-gallery" aria-labelledby="tg-contents">'
            '<div class="tg-wrap"><h2 id="tg-contents">Pick a picture</h2>' + join(groups) +
            '<p>Ready to practise? <a href="#check">Try all 20 questions</a> or '
            '<a href="#question-11">start with the parcel</a>.</p></div></nav>')


def route():
    items = [(ch.key, ch.short) for ch in TOUR]
    select = '<option value="top">The harbour</option><option value="pictures">All 20 pictures</option>'
    for n, name in enumerate(GROUPS):
        select += f'<optgroup label="{name}">'
        select += join(f'<option value="{key}">{i:02} · {short}</option>'
                       for i, (key, short) in enumerate(items[10*n:10*n+10], 10*n+1)) + '</optgroup>'
    select += '<option value="check">20 picture questions</option><optgroup label="Experiments">'
    select += join(f'<option value="{key}">{name}</option>'
                   for key,name in experiments.MENU.items()) + '</optgroup>'
    links = join(f'<a href="#{key}" title="{name}" aria-label="{i}. {name}">'
                 f'<span>{i}</span></a>' for i, (key, name) in enumerate(items, 1))
    links += '<a href="#check" title="20 picture questions" aria-label="20 picture questions"><span>?</span></a>'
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
    from .flight import SOURCES, BY_PICTURE, urls, week
    links = []
    for key in ch.sources.split():
        title, href = SOURCES[key]
        links.append(f'<li><a href="{escape(href)}">{escape(title)}</a></li>')
    lesson = ''
    if ch.lesson:
        page, title = ch.lesson
        lesson = (f'<a class="tg-lesson" href="{page}">{title} '
                  '<span aria-hidden="true">↗</span></a>')
    teach = ''
    if ch.key in BY_PICTURE:
        item = BY_PICTURE[ch.key]
        teach = (f'<p class="tg-action fl-teach"><a href="{escape(urls(item)[1])}">'
                 f'Teach this picture in {week(item)} <span aria-hidden="true">↗</span></a></p>')
    body = ''.join(f'<p>{part}</p>' for part in ch.detail.split('|'))
    return f"""
        <div class="tg-extra">
          <details class="tg-more">
            <summary>{ch.more}</summary>
            <div class="tg-inset">
              {PLATES[ch.key]()}
              <div class="tg-explain">
                {body}
                {teach}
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
    if index > 10:
        title = ('Delivering a parcel' if index <= 13 else
                 'Sharing the sky' if index <= 15 else
                 'Surveying the waterfront' if index <= 17 else 'Supplying electricity')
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
          <a class="tg-question-link tg-action" href="#question-{QUESTION_NUMBER[ch.key]}">Try question {QUESTION_NUMBER[ch.key]} <span aria-hidden="true">↓</span></a>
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
    return gallery()+route()+pages+check.section()+check.paper_answers()+words.dictionary()+lens()+classroom.classroom()


def insert(html):
    for slot, make in (('cover', hero), ('tour', tour)):
        start = f'<!-- technology:{slot} -->'
        end = f'<!-- /technology:{slot} -->'
        if html.count(start) != 1:
            raise ValueError('Missing or duplicate technology slot '+slot)
        html = re.sub(re.escape(start)+'(?:.*?'+re.escape(end)+')?',
                      lambda m: start+make()+end, html, count=1, flags=re.S)
    return html
