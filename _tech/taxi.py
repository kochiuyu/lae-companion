"""A fictional battery-electric lift-plus-cruise taxi, with four double-ended booms."""
from .ink import (INK, EDGE, PLUM, IRIS, LILAC, GOLD, ORANGE, TIDE, TEAL, MINT,
                  PAPER, FOG, gradient, at, box, dot, ellipse, g, join, line,
                  n, paint, path, points, poly, symbol, use)
from .quad import xyz, surface, trace


def lift_parts():
    cap = symbol('taxi-motor', join([
        path('M-14 -8C-16 11 -10 16 2 16Q13 15 14 1V-8Z',paint('edge'),INK,2.2),
        path('M-14 -7C-16 6 14 6 14 -6V-8Z',GOLD),
        ellipse(0,-8,14,8,paint('enamel'),INK,1.8),
        ellipse(0,-9,10,5,EDGE),
        box(-4.5,-17,9,9,INK,2),
        line('M-9 3l4 3',MINT,2.5)
    ]))
    stopped = symbol('taxi-aligned', g(use('blade'), 'matrix(.488 .139 -.249 .274 0 0)') +
                     use('hub',0,0,.69))
    hover = [symbol(f'taxi-spinning-{i}', join([
        use('air-disk',0,0,.564),
        g(use('blade', rotate=angle), 'scale(.55 .309)',opacity='.81'),
        use('hub',0,0,.69)
    ])) for i,angle in enumerate((35, -17, 4, -34))]
    return cap + stopped + join(hover)


def booms(sign):
    # Each wing has two booms, with a pair of lifting rotors on each.
    base = []
    for j,y in enumerate([sign*305, sign*147][:: -sign]):
        boom = [
            path('M-162 4L-154 -12L-123 -15L-48 -10L22 -12L137 -13Q164 -10 165 0L155 13L104 16'
                 'L43 10L-53 12L-151 14Z',paint('edge'),INK,2.8),
            path('M-160 1Q-164 -13 -138 -14L-57 -10L18 -12L136 -13Q160 -11 159 -2'
                 'C147 13 112 7 76 9L36 7L-55 6L-130 9Q-157 9 -160 1Z',paint('enamel'),INK,2),
            path('M-129 -13L-105 -12L-98 7L-122 9ZM105 -13L120 -13L129 9L112 9Z',IRIS),
            path('M-99 -11L-94 -11L-87 7L-92 7ZM94 -13L99 -13L106 9L100 9Z',GOLD),
            line('M-80 -6H83',PAPER,3),
            line('M-38 0H-7M14 0H63','#9aabc0',1.6)
        ]
        # A short pylon sits between the wing and the longitudinal beam.
        for x0 in (-31,-10):
            base.append(trace([(x0,y,8),(x0,y,18)],INK,12))
            base.append(trace([(x0,y,8),(x0,y,18)],FOG,6))
        base.append(surface(g(join(boom),at(0,y)),18))
        for direction in (-1,1):
            base.append(use('taxi-motor',*xyz(direction*152,y,33)))
    return symbol('booms-'+('near' if sign>0 else 'far'),join(base))


def rotors(sign, stopped=False):
    label = ('stopped-' if stopped else 'rotating-')+('near' if sign>0 else 'far')
    bits = []
    for j,y in enumerate([sign*305, sign*147][:: -sign]):
        for i,forward in enumerate([-1,1]):
            kind = 'taxi-aligned' if stopped else 'taxi-spinning-'+str((j*2+i+(sign>0))%4)
            bits.append(use(kind, *xyz(152*forward,y,49)))
    return symbol(label, join(bits))


def aerofoil():
    # Thin trailing edge, broad leading edge, visible aileron seam and painted tip.
    base = path('M-76 32L-67 343Q-66 364 -59 370L-23 370Q-17 367 -16 344L44 32Z',
                paint('metal'),INK,2.8)
    foil = path('M-76 32L-67 346Q-67 359 -59 364L-30 364Q-14 362 -14 337L44 32Z',
                paint('enamel'),INK,2.6)
    details = join([
        path('M-67 306L-11 306L-15 343Q-18 364 -30 364H-59Q-67 359 -67 340Z',IRIS),
        path('M-67 319L-13 319L-14 327H-67Z',GOLD),
        path('M-67 282L-4 282L-6 292H-67Z',PLUM),
        line('M-75 104L-48 106L-52 269H-68M-72 191H-50M-69 246H-51', '#7d91a3',1.8),
        line('M33 67L-6 273M36 57L0 233',PAPER,3),
        path('M17 61L-8 210L-7 104Z','#d8e4eb'),
        line('M-35 327L-34 361', '#9669c1',3),
    ])
    return symbol('foil',base+foil+details) + join(
        symbol('wing-'+side, surface(g(use('foil'), f'scale(1 {sgn})'),8)
               + dot(*xyz(-23,357*sgn,10),3.6,bulb,INK,1.6))
        for side,sgn,bulb in [('far',-1,'#fb7766'),('near',1,MINT)])


def rudder():
    pieces = [
        surface(path('M-228 -105L-207 -105L-175 -12L-175 13L-207 105L-228 105Z',
                     paint('metal'),INK,3),19),
        surface(path('M-228 -105H-207L-181 -12V13L-207 105H-228Z',paint('enamel'),INK,2.3),23)
    ]
    fin = join([
        path('M-13 0L-25 -60Q-26 -67 -21 -66L-7 -62L16 6Z',paint('enamel'),INK,2.3),
        path('M-20 -35L-25 -63Q-26 -67 -21 -66L-7 -62L5 -26Z',PLUM),
        path('M-21 -44L0 -39L2 -34L-19 -40Z',GOLD),
        line('M-16 -26L-8 -5','#7f94aa',1.5),
        line('M-13 0L13 6',INK,2.2)
    ])
    pieces.extend(g(fin,at(*xyz(-218,y,25))) for y in (-101,101))
    return symbol('tail',join(pieces))


def pusher():
    # The pusher has a vertical disc. Its axis is along the fuselage.
    paddle=join([
        path('M-5 2C-10 -10 -9 -25 -5 -57Q-2 -70 5 -64L6 -45C12 -11 5 -15 5 -1Z',
             paint('dark'), INK, 2),
        path('M-6 -52L-5 -57Q-2 -70 5 -64L6 -52Z',GOLD)
    ])
    fan=join(g(paddle,'rotate('+str(72*i)+')') for i in range(5))
    blur=join([dot(0,0,67,'white','#416383',2.2,opacity='.58'),
               dot(0,0,59,'none','#59619c',3,stroke_dasharray='120 38',opacity='.49'),
               dot(0,0,53,'none','white',7,stroke_dasharray='202 63',opacity='.64')])
    return join(symbol('push-'+key, join([
        g(inner,'matrix(.51 -.55 0 1 -232 -84)'),
        ellipse(-232,-84,11,9,paint('edge'),INK,1.8),
        dot(-235,-85,6,GOLD,INK,1.4)
    ])) for key,inner in [('on',blur+g(fan,opacity='.69')), ('off',fan)])


def gear():
    tire=symbol('wheel',join([
        ellipse(1,1,11,13,INK),ellipse(-3,1,9,12,EDGE,INK,1.8),
        ellipse(-3,1,5,7,paint('metal'),INK,1.5),dot(-3,1,2,INK)
    ]))
    far=symbol('gear-far',line('M-22 6L-2 55',INK,7)+use('wheel',-2,55))
    near=symbol('gear-near',join([
        line('M-31 22L-57 97M-81 22L-57 97M166 85L160 133M173 88L160 133',INK,7),
        line('M-31 22L-57 97M-81 22L-57 97M166 85L160 133',FOG,3),
        use('wheel',-57,98),use('wheel',160,133,.89)
    ]))
    return tire+far+near


def hull():
    # Three-quarter view. A single shell holds the cockpit and the cabin.
    body=join([
        path('M-228 -95L-189 -92L-61 -80Q-30 -80 8 -69L111 -39'
             'Q179 -20 227 33Q262 71 220 89C194 100 155 95 122 86L-61 32'
             'Q-98 22 -118 -11L-170 -49L-220 -67Z', paint('enamel'),INK,3.2),
        path('M-220 -80L-140 -55L-98 -33L52 44Q154 86 234 74Q225 102 151 91L-71 27'
             'L-122 -14L-178 -53L-220 -69Z',paint('edge')),
        path('M-226 -94L-193 -89L-113 -63Q-66 -38 -34 -15L79 17L128 40L181 49'
             'Q217 55 237 53C235 70 213 80 168 77L-57 13Q-101 -8 -128 -32L-216 -69Z',
             paint('engine')),
        path('M-108 -10Q-81 6 -21 21L155 73Q201 87 222 77Q204 94 146 83L-53 24Z',PLUM),
        path('M-116 -29Q-79 -8 -51 -4L125 47L166 65Q135 64 98 52L-61 5Q-96 -8 -116 -29Z',GOLD),
        path('M-211 -91L-76 -79Q-35 -79 -3 -71L115 -36L150 -18Q86 -39 74 -33L-92 -64Z',PAPER),
        line('M-197 -83L-93 -57L-54 -34', '#95adbc',2),
        line('M-158 -75L-149 -60M-152 -73L-143 -58M-146 -72L-137 -57', '#5e768a',2.5),
        line('M-31 -70L103 -31M-16 -62L64 -39','#b5c8d1',2),
        line('M-2 -75L-5 -92', INK,3),dot(-5,-93,3,GOLD),
    ])
    return symbol('air-hull',body)


def aviator():
    body = join([
        path('M-12 21Q-10 8 -6 4H4L12 17V23Z','#d3eef2'),
        box(-4,-2,9,10,'#a86044',2),
        path('M-8 -7Q-6 -16 4 -12L8 -6L11 -1L8 0Q8 7 3 6L-6 3Z','#efa977'),
        path('M-7 2Q-14 -11 -3 -15Q6 -16 8 -10Q0 -11 -1 -4L-5 -4L-4 1Z',INK),
        line('M-7 -3Q-7 -14 2 -14',FOG,1.7),dot(-6,-2,4,PLUM,FOG,1.4),
        line('M-5 0Q0 5 8 3', INK,1.4)
    ])
    return symbol('aviator',body)


def cabin():
    panes = []
    for i in range(4):
        x=-83+i*37
        panes.extend([
            box(x,-34,31,34,paint('cabin'),8,INK,2.4),
            path(f'M{x+4} -23Q{x+7} -33 {x+22} -29L{x+5} -12Z','#afefec',opacity='.52'),
            line(f'M{x+17} -28l-12 13',PAPER,1.3,opacity='.72')
        ])
    door=join([
        box(-17,-41,85,88,'none',10,'#596886',1.9),
        line('M56 9H47M22 -40V45', '#445675',1.9),
        box(46,7,12,5,INK,2),
    ])
    glass=join([
        path('M79 -12L96 -18Q115 -21 144 -7L161 28L154 36L86 16Q76 11 79 -12Z',paint('cabin'),INK,2.6),
        path('M151 -10Q190 -6 227 39L204 46L167 32Z',paint('glaze'),INK,2.6),
        use('aviator',125,7,.84),
        path('M85 -8L93 -12L90 11L84 7ZM151 -6L170 0L202 32L190 24ZM173 5L184 10L205 30Z',
             '#d9ffff',opacity='.48'),
        line('M115 -13L136 -5M176 4L195 20',PAPER,2.6,opacity='.7'),
        path('M155 44L202 54L225 48L235 54L205 62L174 58Z',PAPER),
        path('M201 58Q240 52 239 60Q231 77 209 78L175 67Z',paint('metal'),INK,1.5),
        ellipse(221,64,8,4,'#f7e6ae',INK,1.5),
        dot(182,63,2.2,INK)
    ])
    return aviator()+symbol('cab',g(door+join(panes),'matrix(1 .284 0 1 0 12)')+glass)


def assembly(phase='hover'):
    lifting=phase!='cruise'
    departing=phase in ('hover','parked')
    turning=lifting and phase!='parked'
    type_='rotating-' if turning else 'stopped-'
    order=['wing-far','booms-far',type_+'far','gear-far' if departing else None,'tail',
           'push-off' if departing else 'push-on','air-hull','cab',
           'gear-near' if departing else None,
           'wing-near','booms-near',type_+'near']
    return symbol('taxi-'+phase,join(use(name) for name in order if name))


def library():
    return join([lift_parts(),aerofoil(),booms(-1),booms(1),rotors(-1),rotors(1),
                 rotors(-1, True),rotors(1, True),rudder(),pusher(),gear(),hull(),cabin(),
                 *(assembly(key) for key in ('parked','hover','transition','cruise'))])
