"""Stylised Hong Kong harbour. A background for the teaching story, never an operating map."""
from .ink import (INK, EDGE, PLUM, IRIS, LILAC, GOLD, RUST, ORANGE, TIDE, TEAL, MINT, PAPER,
                  FOG, at, box, dot, ellipse, g, join, line, n, paint, path, poly, symbol, use,
                  gradient)


def weather():
    cloud=join([
        path("M0 0Q-2 -6 14 -7Q26 -19 46 -16C68 -48 103 -49 119 -19"
             "Q143 -25 150 -12Q172 -13 193 0Z", '#fff', opacity='.81'),
        line("M37 9H115M132 10H168",PAPER,3.5,opacity='.72')
    ])
    return symbol('cloud',cloud) + symbol('birds', join([
        line("M0 0q10 -2 17 7q1 -9 14 -13M42 -15q9 -1 15 5q4 -8 11 -10",EDGE,3.3),
        line("M37 12q6 0 9 4q3 -7 9 -8",EDGE,2.8)
    ]))


def hills():
    return symbol('hills', join([
        path("M0 86L65 113L111 102L157 137L191 132L222 163L308 129L359 166L396 135"
             "L483 80L533 94L596 55L658 114L782 157L836 144L880 155L955 121L1000 116V308H0Z",
             "#a8c8d0"),
        path("M0 121L98 162L158 150L225 190L281 168L312 175L361 146L407 166L497 145"
             "L530 149L595 124L637 160L692 149L759 193L855 174L900 172L936 144L1000 139V310H0Z",
             "#7cadaf"),
        path("M0 160L41 155L134 187L222 233L305 201L361 226L393 205L483 227L548 189L653 172"
             "L742 204L785 211L882 186L932 196L1000 166V305H0Z", "#6b9fa9"),
        line("M373 153L485 84L536 98L595 60L623 85M176 140L224 169L303 135",
             "#ebf3ed",3,opacity='.64'),
        line("M596 50V30M610 66V50", "#72919d",2.6),
    ]))


def skyline():
    # Far buildings, tall coastal towers and the lit windows nearest the water.
    coast=[]
    for i,h in enumerate([66,74,87,77,101,76,59,107,119,84,130,94,92,115,116,104,132,160,84,123,
                          97,54,114,128,103,144,101,104,80,106,112,88,129,68,97,100,72,87,133,81]):
        x=i*25
        shade=('#84adb8','#749dad','#92b7c0')[i%3]
        coast.extend([box(x,300-h,24,h,shade),box(x,300-h,5,h,'#c5d9d7',opacity='.68')])
    coast.append(box(0,207,1000,92,paint('mist')))
    # Curving crown with vertical ribs and stepped shoulders.
    tower=join([
        path('M0 0L4 -164L11 -213L21 -229H42L53 -212L59 -167L63 0Z', '#648fa4'),
        path('M4 -164L11 -211L20 -226L18 0H3Z','#bbd5d8'),
        path('M43 -225L53 -212L59 -166L63 0H46Z','#496e8a'),
        line('M22 -221L16 -148L15 -10M33 -217V-10M41 -222L43 -130V-10',
             '#c6dbd9',3,opacity='.82'),
        box(8,-118,46,5,'#83afbd'),box(8,-83,46,4,'#83afbd')
    ])
    grid=join([
        path('M0 0V-154L39 -186L53 -136V0Z','#56728e'),
        path('M31 -180L39 -186L53 -136V0H33Z','#365878'),
        line("M27 -166V-204M37 -180V-215", '#55758a',2.5),
        line('M1 -149L50 -98L1 -46L47 0M1 -57L51 -9M1 -149L38 -184V0'
             'M0 -96L44 -138M1 -48L50 -98M2 -99L39 -60','#b7dbdc',2)
    ])
    coast.extend([g(tower,at(333,286,1.05)),g(grid,at(494,286,.84)),g(tower,at(935,293,.72))])
    for i,(x,h,w) in enumerate([
        (-5,94,43),(34,58,33),(83,124,62),(147,68,27),(181,96,45),(218,77,33),
        (255,152,29),(282,98,43),(321,63,56),(379,91,40),(432,126,44),
        (466,62,62),(540,120,35),(577,104,28),(599,80,44),(650,172,50),(696,134,45),
        (748,72,19),(778,75,54),(858,92,50),(904,122,27),(930,83,62),(987,100,36)
    ]):
        b,side,glint=(('#487e96','#6295a7','#91c3cc'),('#6387a2','#486f8d','#b1ced2'),
                      ('#679eac','#859fa8','#d7e4e1'))[i%3]
        city=join([box(0,-h,w,h,b),box(3,-h-6,w*.41,6,side),
                   box(w*.7,-h,w*.3,h,side),
                   line('M5 0V-'+str(h-7)+'M14 0V-'+str(h-7),glint,3 if w>32 else 2,
                        stroke_dasharray='5 5'),
                   line(f'M{w-5} -5V-{h-6}',glint,2,stroke_dasharray='2 5'),
                   box(0,-h,w,3,glint)])
        coast.append(g(city,at(x,295)))
    coast.extend([
        path('M87 291Q152 251 249 277L209 292Z','#e9e3d1'),
        path('M109 289Q154 268 229 277L204 291Z','#8ca2af'),
        path('M754 286Q788 269 801 282L821 293H751Z','#d8e2e5'),
        line('M0 293H1000', '#527783',10),
        line('M0 292H1000', '#c6e7df',3, stroke_dasharray='28 9 7 8')
    ])
    return symbol('city',join(coast))


def sea():
    # Horizontal reflections and small broken wavelets.
    lines=[box(0,0,1000,410,paint("harbour"))]
    for i,x in enumerate([12,46,94,106,142,196,239,305,355,403,465,541,599,635,805,903,977]):
        color=('#3d93a0','#f8f0d8','#c3f7f0','#4e8aaf')[i%4]
        h=(36,60,88,51,126)[i%5]
        lines.append(path(f'M{x} 0l32 0l-11 12l4 13l-9 {h-25}l-10 -13l5 -15l-12 -32Z',
                          color,opacity='.30'))
    for y0 in range(0,408,9):
        d=[]
        for i in range(3):
            length=15+(y0*7+i*27)%83
            x=(y0*37 + i*398 + (y0%5)*27) % 1000
            d.append(f'M{x} {y0+i%2}h{length}m13 0h17')
        lines.append(line(join(d), '#ecfff9' if y0%4<3 else '#268394',
                          2 if y0<140 else 3,opacity=('.66','.45','.33')[y0%5%3]))
    return symbol('water',join(lines))


def ferry():
    # A two-deck harbour ferry passing the island shore.
    windows=join([box(i*14+18,-20,10,15,INK,1) for i in range(11)])
    return symbol('ferry',join([
        path('M-78 7L175 -2Q214 -3 221 7Q155 9 129 14H-142L1 8Z', '#fff',opacity='.78'),
        line('M-58 17H18M39 23H152M6 2H-39M-80 24H-141',PAPER,2.6),
        path('M-8 -2L195 -2L177 12H13Z', '#114d54',INK,2.5),
        path('M7 -28L9 0H181L175 -28Z',PAPER,INK,2),
        path('M25 -28V-45H151L165 -26Z','#f0f1dc',INK,2),
        path('M12 -28L17 -43H25V-28M162 -40H174V-29H162Z',TEAL,INK,2),
        g(windows,'translate(0 0)'),g(windows,'translate(14 -23) scale(.8 .85)'),
        line('M21 -45H164M2 -26H183', TEAL,4.5),
        box(74,-63,24,17,TEAL,2,INK,2),box(73,-67,26,6,INK,1),
        line('M51 -45V-76M41 -67H63M117 -44V-70',INK,2.5),
        path('M118 -71l16 4l-16 6Z',ORANGE),dot(53,-79,3.4,GOLD),
        join(dot(x,-12,5.8,'none',ORANGE,3.7) for x in (34,149)),
        line('M23 3H169', '#67c1a6',2)
    ]))


def sail():
    return symbol('sail', join([
        line('M0 0V-58',INK,2),
        path('M-3 -54L-28 -5L-3 -8ZM6 -47Q36 -28 25 -6L5 -8Z',PAPER),
        path('M22 -28L7 -27V-31L20 -33Z',GOLD),
        path('M-32 0H32L25 9H-22Z',PLUM),
        line('M-57 8H-17M2 11H25',PAPER,2)
    ]))


def library():
    return join([
        gradient('harbour',[('#badfdc'), '#70c5c2', '#4aabb0', '#347f9e']),
        gradient('mist',['#f5f0de/0','#e3f5eb/.42']),
        gradient('dawn',['#aedce6','#e2f3f1',(1,'#fff1cf')]),
        weather(), hills(), skyline(), sea(), ferry(), sail(),
    ])


def panorama():
    return join([
        box(0,0,1000,436,paint('dawn')),
        dot(678,148,197,paint('light')),dot(678,148,102,paint('sun')),
        use('cloud',0,148,1.19),use('cloud',811,99,1.16),use('cloud',433,196,.65),
        use('hills',0,109,opacity='.69'),use('city',0,109,opacity='.68'),use('water',0,406),
        use('ferry',115,555,1.22),use('sail',84,464,.58),use('sail',412,473,.67)
    ])


def horizon():
    # Alternate quieter canvas for diagrams with forces or electronic signals.
    return join([
        box(0,0,760,500,paint('sky')),
        dot(580,90,58,paint('sun')),use('cloud',30,113,.67),use('cloud',567,164,1.24),
        use('hills',0,204,.76,opacity='.54'),use('city',0,204,.76,opacity='.42'),
        use('water',0,430,.76,opacity='.67')
    ])
