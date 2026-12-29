"""Original axonometric and side views of the same four-rotor courier."""
from .ink import (INK, EDGE, PLUM, GOLD, TEAL, TIDE, MINT, PAPER, FOG, ORANGE, IRIS,
                  at, box, dot, ellipse, g, join, line, n, paint, path, points, poly,
                  symbol, use)

# The plan axes share one projection. Height is positive towards the top of the page.
PLAN = 'matrix(.891 .254 -.454 .499 0 0)'
MOTORS = [(-172,-172), (172,-172), (-172,172), (172,172)]


def xyz(x, y, z):
    return .891*x-.454*y, .254*x+.499*y-z


def iso(coords):
    return [xyz(*xyz0) for xyz0 in coords]


def trace(coords, *args, **kwargs):
    return line(points(iso(coords), False), *args, **kwargs)


def surface(art, z=0):
    return g(art, at(0, -z) + ' ' + PLAN)


def slab(x, y, z, w, d, h, top, side, front, border=INK, thickness=2):
    # z is the top face. The visible sides are the +y and +x walls.
    a, b, c = x+w, y+d, z-h
    return join(poly(iso(pts), color, border, thickness) for pts, color in [
        ([(x,b,z),(a,b,z),(a,b,c),(x,b,c)], side),
        ([(a,b,z),(a,y,z),(a,y,c),(a,b,c)], front),
        ([(x,y,z),(a,y,z),(a,b,z),(x,b,z)], top)
    ])


def rotor_art():
    # A tapered blade, with a bright tip. The light arc in the moving version
    # describes the path of the tips, separate from the mechanical part.
    blade = join([
        path('M0 -4C25 -12 46 -17 68 -15L107 -11Q119 -7 116 -2L108 4'
             'C80 1 50 15 32 11Q8 5 0 4Z', paint('dark'), INK, 2),
        path('M94 -12L107 -11Q119 -7 116 -2L108 4L94 4Z', GOLD),
        line('M20 -3Q48 -12 84 -9', '#777996', 2)
    ])
    blade_pair = symbol('blade', blade + g(blade, 'rotate(180)'))
    hub = symbol('hub', ellipse(0,0,12,7,INK) + ellipse(0,-3,10,6,paint('metal'),INK,2)
                 + ellipse(0,-4,4,2.8,EDGE))
    ring = g(join([
        dot(0,0,115,'#ffffff', '#8fabb4', 1.7, opacity='.22'),
        dot(0,0,104,'none','#ffffff',11,opacity='.58',stroke_dasharray='175 25 101 29'),
        dot(0,0,110,'none',PLUM,2,opacity='.48',stroke_dasharray='172 30 73 93'),
        dot(0,0,98,'none',TEAL,2,opacity='.29',stroke_dasharray='93 43 147 64'),
        dot(0,0,93,'none','#fff',8,opacity='.4')
    ]), 'scale(1 .56)')
    return blade_pair + hub + symbol('air-disk', ring)


def wheel(angle, spinning=False):
    layers = []
    if spinning:
        layers.append(use('air-disk'))
    else:
        layers.append(ellipse(0,0,116,65,'none','#94acb6',1.4,opacity='.56',
                              stroke_dasharray='5 6'))
    layers.append(g(use('blade', rotate=angle), 'scale(1 .56)', opacity='.55' if spinning else 1))
    layers.append(use('hub'))
    return join(layers)


def motors():
    return symbol('quad-engine', join([
        ellipse(0,8,27,15,INK),
        path('M-27 -10V7C-26 27 26 27 27 7V-10Z',paint('metal'),INK,2.6),
        path('M-25 5Q-4 17 25 4V12Q-2 26 -25 11Z',TEAL),
        ellipse(0,-9,27,15,PAPER,INK,2.6),
        path('M-22 -21V-10C-22 7 22 7 22 -10V-21Z',paint('dark'),INK,2),
        line('M-21 -14C-15 -4 13 -4 21 -14',GOLD,3),
        ellipse(0,-21,22,12,'#545574',INK,2),
        ellipse(0,-22,14,7,'#24213a'),
        join(line(f'M{x} -13v4',INK,2) for x in (-12,-5,2,9)),
    ]))


def arms():
    def arm(i):
        x, y = MOTORS[i]
        coords = [(x*.20,y*.2,0),(x*.72,y*.72,0),(x,y,4)]
        return join([
            trace([(a,b,z-5) for a,b,z in coords],INK,24),
            trace(coords,INK,26),trace(coords,paint('metal'),21),
            trace([(a,b,z+5) for a,b,z in coords],PAPER,5),
            trace([(x*.73,y*.73,0),(x*.88,y*.88,2)],TEAL,21),
            trace([(x*.84,y*.84,2),(x*.872,y*.872,2)],GOLD,21),
            trace([(x*.46,y*.46,0),(x*.68,y*.68,0)],EDGE,16),
            trace([(x*.48,y*.48,2),(x*.66,y*.66,2)],'#6d809a',6),
        ])
    return symbol('quad-arms', join(arm(i) for i in range(4)))


def feet():
    def foot(sign):
        support = []
        for x in (-76, 76):
            pts = [(x*.85,sign*59,-19),(x,sign*101,-108)]
            support.extend([trace(pts, INK, 13), trace(pts, '#78849d', 5)])
        bar = [(-104,sign*101,-108),(105,sign*101,-108),(121,sign*101,-101)]
        support.extend([trace(bar, INK, 13), trace([(x,y,z+2) for x,y,z in bar], '#8392a6', 5)])
        return join(support)
    return symbol('quad-farfoot', foot(-1)) + symbol('quad-nearfoot', foot(1))


def parcel():
    # Medical sample case with a droplet, latch, sealing band and corner ribs.
    body = [
        slab(-67,-48,-32,134,96,66, '#ffc861',paint('case'),'#e57833', INK, 2.8),
        slab(-69,-50,-27,138,100,17, '#ffdda0','#ffbe53','#ee8f3c', INK, 2.4),
        g(join([
            box(-17,35,34,18,EDGE,3),box(-11,38,22,8,PAPER,1),
            box(-60,47,10,47,'#d4732e',2),box(50,47,10,47,'#d4732e',2),
            box(-27,57,54,30,PAPER,6),
            path('M-12 63C-15 69 -19 72 -19 76a7 7 0 1 0 14 0c0 -4 -4 -7 -7 -13Z',TEAL),
            line('M2 68h18M2 76h12',PLUM,3)
        ]),'matrix(.891 .254 0 1 -21.8 24)'),
        g(join([box(-35,49,8,45,'#b2522a',2),box(26,49,8,45,'#b2522a',2),
                box(-18,49,36,20,'#9e4522',4),box(-12,54,24,10,'#fcb053',2)]),
          'matrix(-.454 .499 0 1 59.7 17)'),
    ]
    return symbol('sample', join(body))


def frame():
    return symbol('quad-body', join([
        slab(-93,-61,3,196,122,33,paint('enamel'),paint('edge'),INK,INK,2.7),
        trace([(-91,61,-21),(97,61,-21),(104,60,-21)],MINT,5),
        slab(-110,-69,17,220,138,21,'#b2c7cb',paint('enamel'),'#adcad3',INK,2.5),
        surface(box(-101,-60,202,120,'#25243e',8,INK,2) +
                box(-94,-54,188,108,'#485270',7,'#7989a0',2),17.5),
        # A lens on the front. It is distinct from the sample underneath.
        g(join([ellipse(0,7,24,16,EDGE,INK,2),ellipse(2,7,18,14,PAPER,INK,2),
                ellipse(7,7,15,13,INK),ellipse(8,6,9,9,'#1b657d'),
                dot(9,4,4,'#abebe6'),dot(4,10,2,'white')]), at(97,40)),
        path('M106 12l12 -13v9l-12 13Z', GOLD, INK, 1.4),
        g(join([box(-85,-12,45,9,INK,4),box(-81,-10,27,5,MINT,2),
                join(line(f'M{x} -12l5 8', '#647084',2.5) for x in range(29,82,8))]),
          'matrix(.891 .254 0 1 -31 34)'),
    ]))


def battery():
    return symbol('quad-pack', join([
        slab(-93,-48,44,75,96,25,paint('case'),'#c8622e','#b4512a', INK, 2),
        surface(join([box(-89,-43,67,86,'#ef8c34',4),
                      join(box(-86,y,61,12,'#ffcb59',5,INK,1.3) for y in range(-39,40,16)),
                      box(-68,-44,26,88,INK,3),
                      path('M-52 -23L-65 5H-57L-61 21L-46 -5H-54Z',GOLD),
                      box(-33,-38,9,15,INK,2)]),44),
        trace([(-21,-38,44),(-5,-51,40),(11,-49,30),(17,-37,33)],INK,8),
        trace([(-21,-38,44),(-5,-51,40),(11,-49,30),(17,-37,33)],'#ff8161',4.5),
        trace([(-21,31,44),(-2,37,30),(18,40,30),(25,29,32)],INK,6),
    ]))


def computer():
    circuit = join([box(-1,-42,79,85,TEAL,5,'#64cfa8',2),
                    join(line(f'M{t} -18v-12l3 -4v-5M{t} 18v9l3 4v8',MINT,1.7) for t in range(21,60,7)),
                    join(line(f'M9 {t}h54l6 5h5',MINT,1.8) for t in range(-18,19,6)),
                    box(16,-22,44,44,INK,4,'#afcbd3',1.8),
                    box(22,-16,32,32,'#495270',3),
                    dot(29,-8,3,GOLD),dot(68,-34,4,GOLD),dot(8,35,4,PAPER),
                    box(4,-12,8,24,'#28263e',2)])
    return symbol('quad-computer', join([
        slab(-3,-44,32,83,89,9,TEAL,EDGE,'#1a4f5b',INK,1.6),
        surface(circuit,32),
        join(trace([(65,y,33),(96,y,21),(110,y*1.45,18)], col, 3)
             for y,col in [(-22,'#ffae4d'),(-12,'#b8dcf5'),(26,'#f48351')]),
    ]))


def trim():
    return symbol('quad-cover', join([
        path('M-125 -47Q-130 -67 -74 -86C-59 -94 -38 -91 -10 -83'
             'L75 -57Q112 -47 124 -15L129 -8Q130 -2 122 4L70 49Q65 53 52 48'
             'L-112 0Q-127 -5 -125 -15Z',paint('metal'),INK,3),
        path('M-125 -48Q-120 -69 -72 -86Q-57 -91 -40 -89L62 -58Q98 -49 116 -23'
             'C80 -35 73 -28 55 -8L36 17Q28 27 12 21L-100 -11Q-125 -19 -125 -48Z',
             paint('enamel'),INK,2.5),
        path('M-125 -47Q-120 -31 -99 -26L20 8Q35 11 43 -1L53 -13L35 17Q27 25 12 21'
             'L-100 -11Q-125 -19 -125 -47Z', '#a3c0cd'),
        path('M65 45L88 8Q97 -7 123 -11L129 -6L70 49Z',INK),
        path('M-9 -79L23 -69L-44 -25L-76 -35Z',TEAL),
        path('M28 -67L37 -64L-29 -21L-38 -24Z',GOLD),
        line('M-106 -50Q-89 -70 -54 -79L-22 -70M46 -51Q67 -46 80 -37', PAPER, 4),
        g(join(line(f'M{x} -6h4v24h-4', '#547488',2) for x in [0,9,18,27]),
          'matrix(.891 .254 -.454 .499 21 -34)'),
        ellipse(-51,-60,12,7,INK),ellipse(-51,-62,8,4.5,MINT),
    ]))


def radio():
    return symbol('quad-radio', join([
        line('M-89 -53l-9 -35', INK, 6),line('M-97 -82l-3 -14',PLUM,8),
        dot(-100,-96,4.5,GOLD,INK,1.8),
        line('M-113 -11L-130 -47',INK,6),
        line('M-126 -38L-132 -51',PLUM,9),
        dot(-132,-51,5,GOLD,INK,1.8),
    ]))


def wingset(moving):
    suffix='flight' if moving else 'open'
    layers=[]
    for i,(x,y) in enumerate(MOTORS):
        xx, yy = xyz(x,y,4)
        layers.append(use('quad-engine',xx,yy))
        layers.append(g(wheel((16, -27, 134, 51)[i],moving),at(xx,yy-28)))
    return symbol('quad-back-'+suffix, join(layers[:6])) + symbol('quad-front-'+suffix, join(layers[6:]))


def courier():
    core = symbol('quad-under',use('quad-farfoot') + use('sample') + use('quad-nearfoot') + use('quad-arms'))
    enclosed = symbol('courier', join([
        use('quad-under'), use('quad-back-flight'), use('quad-body'), use('quad-cover'),
        use('quad-radio'), use('quad-front-flight')
    ]))
    return (rotor_art() + motors() + feet() + arms() + parcel() + frame() + battery() +
            computer() + trim() + radio() + wingset(True) + wingset(False) + core + enclosed)


def side():
    engine = symbol('side-motor', join([
        box(-15,-31,30,26,paint('dark'),5,INK,2), box(-15,-16,30,13,paint('engine'),3,INK,2),
        box(-12,-24,24,3,GOLD,1),ellipse(0,-31,79,8,PAPER,TEAL,1.4,opacity='.67'),
        path('M-76 -32Q-60 -38 -15 -32H15Q60 -38 76 -32L73 -30H-73Z',INK),
        dot(0,-32,6,paint('metal'),INK,2)
    ]))
    return engine + symbol('side-quad', join([
        line('M-59 65H63M-49 65L-31 6M49 65L31 6', INK, 8),
        line('M-49 65L-31 6M49 65L31 6', '#6c8195', 3),
        box(-36,11,72,42,paint('case'),5,INK,2.7),
        box(-37,11,74,14,GOLD,3,INK,2.7),box(-7,20,14,10,INK,2),
        box(-12,32,24,15,PAPER,3),
        line('M-6 37H6M-6 42H2',TEAL,2),
        line('M-120 -13L-16 -5H16L120 -13', INK, 14),
        line('M-120 -15L-16 -7H16L120 -15', FOG, 8),
        use('side-motor',-120,0),use('side-motor',120,0),
        path('M-65 -9Q-52 -34 -26 -34H21Q55 -34 65 -8L56 10H-49Z',paint('enamel'),INK,3),
        path('M-65 -9Q-32 -3 10 -8L65 -15L55 8H-48Z',TEAL,INK,2),
        path('M-43 -31H-24L-20 -11H-39Z',GOLD),
        line('M-45 -27l-14 -16', INK,4), box(-31,2,18,3,MINT,1),
        dot(55,4,12,EDGE,INK,2),dot(59,5,7,'#5bb6bd'),
        dot(61,2,2,PAPER),
    ]))


def library():
    return courier() + side()
