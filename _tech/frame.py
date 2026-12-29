"""Small, accessible building blocks shared by the illustrated spreads."""
from html import escape
from .ink import INK, PAPER, TEAL, join, n, g, line, dot, svg


def layer(art, value, key='step', start=0):
    return g(art, data_state=key, data_is=value, class_='tg-layer' + (' is-on' if value == start else ''))


def choice(prompt, labels, key='step', start=0, style=''):
    controls = join(
        f'<button type="button" data-value="{i}" aria-pressed="{str(i == start).lower()}">{label}</button>'
        for i, label in enumerate(labels))
    return (f'<div class="tg-choice tg-action {style}" role="group" aria-label="{escape(prompt)}" '
            f'data-set="{key}" style="--options:{len(labels)}">{controls}</div>')


def handle(key, title, maximum, unit, minimum=0, start=0, step=1):
    # The input has its own accessible name and its value text includes the unit.
    return (f'<div class="tg-range tg-action"><div class="tg-rhead">'
            f'<label for="tg-{key}">{title}</label><b data-read="{key}" aria-hidden="true">{start} {unit}</b></div>'
            f'<div class="tg-track"><button type="button" aria-label="Decrease {title.lower()}" '
            f'data-nudge="-1" data-for="{key}">−</button>'
            f'<input type="range" id="tg-{key}" min="{minimum}" max="{maximum}" step="{step}" '
            f'value="{start}" data-level="{key}" data-unit="{unit}">'
            f'<button type="button" aria-label="Increase {title.lower()}" '
            f'data-nudge="1" data-for="{key}">+</button></div></div>')


def toggle(name, label, pressed=False):
    return (f'<button type="button" class="tg-toggle tg-action" data-toggle="{name}" '
            f'aria-pressed="{str(pressed).lower()}"><i aria-hidden="true"></i>{label}</button>')


def stepper(action, limit):
    return ('<div class="tg-stepper tg-action">'
            f'<button type="button" data-go="-1" aria-label="Previous {action}">←</button>'
            f'<span data-count="step">1 of {limit}</span>'
            f'<button type="button" data-go="1">Next {action} <span aria-hidden="true">→</span></button></div>')


def answers(items, start=0, key='step'):
    return join(f'<div class="tg-answer{" is-on" if i == start else ""}" data-state="{key}" data-is="{i}">'
                f'<h3>{title}</h3><p>{note}</p></div>' for i, (title, note) in enumerate(items))


def live(title, note):
    return (f'<div class="tg-answer is-on"><h3 data-head>{title}</h3>'
            f'<p data-note>{note}</p></div>')


def picture(art, desc, overlays='', extra='', h=500):
    return (f'<div class="tg-picture {extra}">' +
            svg(art, desc, h=h) + overlays + '</div>')


def leader(x, y, u, v, colour=INK):
    path = f'M{n(x)} {n(y)}L{n(u)} {n(v)}'
    return (line(path, PAPER, 7.5)+line(path, colour, 3) +
            dot(u, v, 8.3, colour, PAPER, 3))


def pins(labels, anchors, key='step', start=0):
    leaders, buttons = [], []
    for i, (title, point) in enumerate(zip(labels, anchors)):
        x, y, u, v = point
        leaders.append(leader(x, y, u, v))
        if i == start:
            pressed = 'true'
        else:
            pressed = 'false'
        buttons.append(f'<button type="button" class="tg-pin" disabled data-value="{i}" '
                       f'style="left:{n(x/7.6)}%;top:{n(y/5)}%" aria-pressed="{pressed}" '
                       f'aria-label="{i+1}. {escape(title)}" title="{escape(title)}">{i+1}</button>')
    return (join(leaders),
            f'<div data-set="{key}" role="group" aria-label="Inspect a part" '
            f'class="tg-pins">{join(buttons)}</div>')
