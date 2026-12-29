"""One fictional waterfront vertiport seen from the air and in the working model."""
from .ink import (INK, EDGE, PLUM, IRIS, LILAC, GOLD, ORANGE, TIDE, TEAL, MINT,
                  PAPER, FOG, at, box, dot, ellipse, g, join, line, n, paint, path,
                  poly, points, symbol, use, arrow)
from .quad import xyz, surface, trace, slab, iso


def front(x, y, z=0):
    a,b=xyz(x,y,z)
    return f'matrix(.891 .254 0 1 {n(a)} {n(b)})'


def right(x, y, z=0):
    a,b=xyz(x,y,z)
    return f'matrix(-.454 .499 0 1 {n(a)} {n(b)})'


def island():
    shape=[(0,40),(42,0),(605,0),(635,32),(635,321),(566,378),(48,378),(0,318)]
    def outline(z, color, border, sw):
        return poly(iso([(x,y,z) for x,y in shape]),color,border,sw)
    supports=[]
    for x,y in [(38,340),(147,362),(507,366),(611,310),(619,128)]:
        u,v=xyz(x,y,-29)
        supports.extend([
            box(u-11,v-8,22,53,paint('dark'),4,INK,2),ellipse(u,v+42,14,5,'#327f93'),
            line(f'M{n(u-24)} {n(v+45)}h43m9 -1h25',PAPER,2),
            line(f'M{n(u-9)} {n(v+50)}h32', '#97ebe1',3)
        ])
    return symbol('pier',join([
        g(join(supports)),
        outline(-28,INK,INK,3.5),
        outline(-22, '#545879',INK,2),
        outline(-14, '#9daebf',None,1),
        outline(0, '#f1f2e9',INK,3),
        surface(join([
            box(26,28,574,317,'#e1e7e1',29),
            box(111,168,372,70,'#b8c5ca',5),
            line('M133 167H462M133 239H462',PAPER,4),
            line('M122 204H471','#f6cd65',6),
            line('M16 265H624M55 12V363M333 19V355M535 24V357','#bccac8',1.8,opacity='.73'),
            dot(163,203,154,'none','#967caa',3.5,stroke_dasharray='11 9'),
            dot(163,203,119,'#779093',PAPER,4),
            dot(163,203,98,'#65878a',PAPER,4),
            dot(163,203,81,'none',PAPER,2,opacity='.6',stroke_dasharray='5 5'),
            # Generic V on the pad, separate from the parking outline.
            line('M119 160L163 247L207 160',PAPER,15),
            box(346,112,218,185,'#b1c4c9',28,PAPER,5),
            box(350,116,210,177,'#ced9d9',25,'#607e8d',2,stroke_dasharray='14 10'),
            line('M368 204H542M430 188V220','#ebaa45',4.2),
            line('M420 77V103H486V169',PAPER,30),
            line('M420 77V103H486V169',TEAL,16,stroke_dasharray='7 5'),
            line('M327 77V104H391M512 104H533V83','#a399bb',3.2),
            join(box(x,302,20,9,TEAL,1) for x in range(365,559,31)),
            line('M607 80V278M328 313H580L608 284',PAPER,7),
            line('M607 80V278M328 313H580L608 284','#6e849d',2.6,stroke_dasharray='12 10')
        ])),
        g(join([box(i,3,48,9,'#7489a6',2) for i in range(25,496,61)]),front(49,378)),
        g(join([box(i,4,13,16,'#687d9b',1) for i in range(0,249,26)]),right(635,40)),
    ]))


def building():
    # Palette and geometry distinguish the terminal, its glazed front and plug-in bay.
    windows=join(box(7+24*i,5,20,43,paint('glaze'),1,'#c0e3dd',1.3) for i in range(8))
    glazing=join([
        windows,
        path('M8 11H42L12 39H8ZM92 10H117L88 41Z',MINT,opacity='.32'),
        box(72,21,42,44,'#edf4f9',1,INK,1.5),box(76,25,16,39,TEAL),
        box(95,25,15,39,TEAL),line('M82 42v5M102 42v5', MINT,2),
        box(66,15,55,7, GOLD,1,INK,1.4),box(72,57,42,5,INK),
    ])
    blocks=[
        surface(path('M309 75L541 71L509 137L297 112Z', '#222243',opacity='.15')),
        slab(326,6,67,203,71,67,'#e7edee','#daceda','#7f97ac',INK,2),
        g(glazing,front(326,77,64)),
        g(join([box(10,5,19,43,paint('cabin'),1),box(34,5,19,43,paint('cabin'),1),
                box(3,49,63,10,'#3a5471')]),right(529,6,65)),
        slab(317,-1,77,222,93,11,'#fbf7ee','#879db3','#64768f',INK,2.3),
        surface(box(324,7,207,77,'#e0e6e5',6)+line('M326 78H529','#9fbec1',3),78),
        slab(341,13,84,84,42,7,'#78b2b6','#4a7684','#35425a',INK,1.6),
        surface(line('M370 13V55M400 13V55M343 31H425',PAPER,2),85),
        join(slab(x,21,91,28,28,14,'#fffdf0','#b5c2cc','#8698ad',INK,1.6)
             +surface(dot(x+14,35,8,'#8797aa',INK,2),92) for x in (450,489))
    ]
    return symbol('terminal',join(blocks))


def power():
    cabinets=[]
    for x in (556,589):
        cabinets.append(slab(x,74,55,27,26,55,'#faf9ec','#ffca68','#ee8b3f',INK,2.2))
        cabinets.append(g(join([box(4,5,19,14,EDGE,1.5),box(6,7,12,4,MINT,1),
                                path('M14 24L7 35H13L10 45L20 31H14Z',INK)]),
                          front(x,100,55)))
    cabinets.extend([
        slab(566,121,35,21,17,35,PLUM,TEAL,INK,INK,2),
        g(box(5,4,11,8,MINT,1),front(566,138,35)),
        trace([(596,101,13),(595,124,0),(584,140,2),(579,138,12)],INK,4.3),
    ])
    return symbol('charger',join(cabinets))


def bus():
    return symbol('bus',join([
        surface(box(-23,-68,38,111,INK,6,opacity='.19')),
        slab(-17,-60,32,34,100,28,PAPER,GOLD,'#ffbf51',INK,2),
        g(box(3,3,28,14,TEAL,2)+box(5,20,24,5,ORANGE),front(-17,40,32)),
        g(join([box(i,4,15,14,paint('cabin'),1) for i in range(5,90,19)])+
          box(3,20,93,4,ORANGE),right(17,-60,32)),
        join(ellipse(*xyz(17,y,5),5,8,INK) for y in (-44,26)),
        slab(-10,-34,36,20,31,4,FOG,EDGE,EDGE,INK,1.3),
    ]))


def connector():
    return symbol('road',join([
        surface(box(350,-380,177,412,INK)+box(350,-380,177,403,'#a8b7bd'),
                -12),
        surface(box(350,-380,177,387,FOG) + box(372,-380,127,399,'#748394')
                + line('M436 0v-379',PAPER,4,stroke_dasharray='22 16')
                + line('M368 -379V0M503 0V-379',PAPER,4)),
    ]))


def person():
    return symbol('person',join([
        ellipse(-7,1,13,4,INK,opacity='.23'),
        line('M-3 -12L-4 0M2 -12L5 -1',INK,3.5),
        path('M-5 -10L-6 -20Q-1 -24 5 -21L6 -10Z',GOLD,INK,1.4),
        dot(0,-25,4.8,'#f5a96c',INK,1.4),path('M-5 -25Q-5 -33 4 -29L6 -26Z',INK),
        line('M5 -16L11 -12',INK,2.1),
        box(8,-12,9,11,IRIS,2,INK,1.5),
    ]))


def tractor():
    return symbol('tractor',join([
        slab(-23,-14,19,46,28,17,'#ffca63',ORANGE,GOLD,INK,1.8),
        slab(-6,-11,28,19,22,12,FOG,TEAL,EDGE,INK,1.9),
        use('wheel',-18,3,.54),use('wheel',10,11,.54),
        line('M-18 -22L-8 -19',PAPER,3)
    ]))


def library():
    return (island()+building()+power()+connector()+bus()+person()+tractor()
            +symbol('strip',use('road')+use('pier')+use('terminal')+use('charger')))


def ground():
    return join([
        # The access road reaches the shore behind the terminal.
        use('strip'),use('bus',*xyz(471,-183,0),.76)
    ])


def parked():
    return join([ground(),ellipse(299,222,100,33,paint('shade')),
                 use('taxi-parked',308,195,.255)])
