"""SVG drawing tools shared by the ten illustrations. No client-side drawing library."""
from html import escape
from math import cos, sin, radians

INK = "#242039"
EDGE = "#34324c"
PLUM = "#3f285e"
IRIS = "#704097"
LILAC = "#bdabd7"
TEAL = "#06665f"
TIDE = "#10877e"
MINT = "#79d7bf"
GOLD = "#ffb743"
RUST = "#a23c19"
ORANGE = "#e76831"
PAPER = "#fffefb"
FOG = "#d0e1e4"


def n(v):
    if isinstance(v, float):
        return str(round(v, 2)).removesuffix(".0").replace("-0.", "-.")
    return str(v)


def join(parts):
    return "".join(parts)


def att(attrs):
    return "".join(f' {k.rstrip("_").replace("_", "-")}="{escape(n(v), quote=True)}"'
                   for k, v in attrs.items() if v is not None)


def g(art, transform=None, **attrs):
    return f'<g{att(dict(transform=transform, **attrs))}>{art}</g>'


def at(x, y, scale=1, rotate=0):
    result = f'translate({n(x)} {n(y)})'
    if rotate:
        result += f' rotate({n(rotate)})'
    if scale != 1:
        result += f' scale({n(scale)})'
    return result


def symbol(name, art, **attrs):
    return g(art, id='tg-'+name, **attrs)


def use(name, x=0, y=0, size=1, rotate=0, **attrs):
    tr = at(x, y, size, rotate) if x or y or size != 1 or rotate else None
    return f'<use href="#tg-{name}"{att(dict(transform=tr, **attrs))}/>'


def paint(name):
    return f'url(#tg-{name})'


def path(d, fill="none", stroke=None, width=None, **attrs):
    styles = att(dict(fill=fill, stroke=stroke, stroke_width=width, **attrs))
    return f'<path d="{d}"{styles}/>'


def line(d, stroke=INK, width=2, **attrs):
    return path(d, "none", stroke, width, **attrs)


def box(x, y, w, h, fill, r=None, stroke=None, width=None, **attrs):
    if r is not None and not isinstance(r, (int, float)):
        raise ValueError(f"Expected a numeric corner radius, got {r!r}")
    props = att(dict(x=x, y=y, width=w, height=h, rx=r, fill=fill,
                     stroke=stroke, stroke_width=width, **attrs))
    return f'<rect{props}/>'


def ellipse(x, y, rx, ry, fill, stroke=None, width=None, **attrs):
    props = att(dict(cx=x, cy=y, rx=rx, ry=ry, fill=fill, stroke=stroke,
                     stroke_width=width, **attrs))
    return f'<ellipse{props}/>'


def dot(x, y, r, fill, stroke=None, width=None, **attrs):
    props = att(dict(cx=x, cy=y, r=r, fill=fill, stroke=stroke, stroke_width=width, **attrs))
    return f'<circle{props}/>'


def points(pts, close=True):
    return "M" + " ".join(n(x)+","+n(y) for x, y in pts) + ("Z" if close else "")


def poly(pts, *args, **kwargs):
    return path(points(pts), *args, **kwargs)


def label(x, y, text, size=28, fill=INK, weight=700, anchor='middle', **attrs):
    props = att(dict(x=x, y=y, fill=fill, font_size=size, text_anchor=anchor,
                     font_weight=weight, **attrs))
    return f'<text{props}>{escape(str(text))}</text>'


def gradient(name, colors, direction='v'):
    if direction == 'r':
        tag, coords = 'radialGradient', ''
    else:
        tag = 'linearGradient'
        x, y = {'v': (0, 1), 'h': (1, 0), 'd': (1, 1), 'u': (1, -1)}[direction]
        coords = f' x2="{x}" y1="{int(y == -1)}" y2="{max(0,y)}"'
    stops = []
    for i, color in enumerate(colors):
        pos, shade = color if isinstance(color, tuple) else (i/(len(colors)-1), color)
        value, _, alpha = shade.partition('/')
        stops.append(f'<stop offset="{n(pos)}" stop-color="{value}"' +
                     (f' stop-opacity="{alpha}"' if alpha else '') + '/>')
    return f'<{tag} id="tg-{name}"{coords}>' + join(stops) + f'</{tag}>'


def arrow(x1, y1, x2, y2, color, width=6, head=16, dotted=False, **attrs):
    # Explicit heads stay the same size on short and long paths.
    dx, dy = x2-x1, y2-y1
    length = (dx*dx+dy*dy)**.5
    if length < 1:
        return ''
    h = min(head, length*.67)
    xn, yn = dx/length, dy/length
    x, y, w = x2-h*xn, y2-h*yn, h*.59
    stem = line(points([(x1, y1), (x+xn, y+yn)], False), color, width,
                stroke_dasharray='7 10' if dotted else None)
    tip = poly([(x2, y2), (x+yn*w, y-xn*w), (x-yn*w, y+xn*w)], color)
    return g(stem+tip, **attrs) if attrs else stem+tip


def arc(cx, cy, radius, start, finish):
    def pair(angle):
        return n(cx+radius*cos(radians(angle))) + ' ' + n(cy+radius*sin(radians(angle)))
    return f'M{pair(start)}A{n(radius)} {n(radius)} 0 {int(abs(finish-start)>180)} {int(finish>start)} {pair(finish)}'


def paper(width=760, height=500, fill="#f1f6f5", pattern="dots", **attrs):
    layer = box(0, 0, width, height, fill)
    if pattern:
        layer += box(0, 0, width, height, paint(pattern))
    return g(layer, **attrs) if attrs else layer


def svg(art, description, w=760, h=500, cls="tg-canvas", **attrs):
    # Each picture also has a visible, equivalent explanation in the article.
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" '
            f'class="{cls}" role="img" aria-label="{escape(description, quote=True)}" focusable="false" '
            f'stroke-linecap="round" stroke-linejoin="round"{att(attrs)}>'
            f'{art}</svg>')


def palette():
    return join([
        gradient('enamel', [PAPER, '#eef4f5', '#b5cbd3'], 'd'),
        gradient('metal', ['#e6f2f2', '#bacbd5', '#8699b4'], 'v'),
        gradient('edge', ['#9caac4', '#667591', '#4e587c'], 'h'),
        gradient('glaze', ['#5aa2af', '#215470', '#282741'], 'd'),
        gradient('cabin', ['#539f9a', '#236072', '#28254c'], 'v'),
        gradient('dark', ['#585570', INK, '#43415f'], 'h'),
        gradient('case', ['#ffd077', GOLD, '#eb7738'], 'd'),
        gradient('engine', ['#2eb8a3', '#117871', '#155366'], 'd'),
        gradient('box', ['#f5feff', '#d2eff2', '#c9d4eb'], 'd'),
        gradient('sun', ['#ffcf8d', '#fff1ba'], 'v'),
        gradient('sky', ['#b9e0eb', '#e2f1f2', '#fff1d9'], 'v'),
        gradient('sea', ['#91d4d1', '#53b5b6', '#389aae'], 'v'),
        gradient('shade', ['#252038/.23', '#242039/.11', '#352d55/0'], 'r'),
        gradient('light', ['#ffffff/.8', '#ffffff/0'], 'r'),
        '<pattern id="tg-dots" width="24" height="24" patternUnits="userSpaceOnUse">'
        + dot(12, 12, 1.28, "#375d70", opacity=".15") + '</pattern>',
        '<pattern id="tg-grid" width="38" height="38" patternUnits="userSpaceOnUse">'
        + line("M0 38V0H38", "#324a66", 1.2, opacity=".15") + '</pattern>',
        '<pattern id="tg-stripe" width="10" height="10" patternUnits="userSpaceOnUse">'
        + line('M-1 1L1 -1M-1 11L11 -1M9 11L11 9', 'white', 3, opacity=".6") + '</pattern>',
        '<pattern id="tg-hatch" width="12" height="12" patternUnits="userSpaceOnUse">'
        + line('M-1 1L1 -1M-1 13L13 -1M11 13L13 11', INK, 2.6, opacity=".33") + '</pattern>',
    ])


def library(*drawings):
    return ('<svg class="tg-defs" width="0" height="0" aria-hidden="true" focusable="false" '
            'xmlns="http://www.w3.org/2000/svg"><defs>' + palette() +
            join(drawings) + '</defs></svg>')
