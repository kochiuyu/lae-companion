"""Other aircraft in the comparison, cabin cross-section and design sketches."""
from .ink import (INK, EDGE, PLUM, IRIS, LILAC, GOLD, ORANGE, TIDE, TEAL, MINT,
                  PAPER, FOG, at, box, dot, ellipse, g, join, line, n, paint,
                  path, poly, symbol, use)
from .quad import surface


def helicopter():
    # A conventional fuel-powered helicopter with one main and one tail rotor.
    tail=join([
        path('M-269 -66L-286 -146L-263 -143L-220 -77Z',paint('metal'),INK,3),
        path('M-280 -113L-286 -146L-263 -143L-240 -102Z',ORANGE,INK,3),
        path('M-276 -93L-76 -69L37 -36L-58 25L-93 -27L-252 -69Z',paint('enamel'),INK,3.5),
        path('M-248 -75L-93 -43L-57 -4L-44 5L-16 -16L-83 -56L-270 -87Z',ORANGE),
        path('M-212 -54L-198 -49L-161 -108L-180 -113Z',paint('metal'),INK,2.5),
        g(use('blade',rotate=42),'matrix(.34 .09 0 .5 -260 -88)'),
        g(use('blade',rotate=-48),'matrix(.34 .09 0 .5 -260 -88)'),
        dot(-260,-88,7,GOLD,INK,2.5)
    ])
    legs=join([
        line('M-38 61L84 93L111 93M-17 36L-15 65M61 51L64 88',INK,9),
        line('M-81 89L59 128L114 132Q134 132 145 120',INK,10),
        line('M-81 86L60 125L114 129Q134 129 144 117','#7e8fac',4),
        line('M-29 51L-50 95M70 79L62 124', INK,12),
        line('M-30 51L-51 95M69 79L61 124',FOG,5),
    ])
    fuselage=join([
        path('M-97 -50Q-59 -108 26 -82Q153 -62 191 35C222 88 183 120 114 106'
             'L-6 75Q-64 62 -90 22Q-114 -20 -97 -50Z',paint('enamel'),INK,4),
        path('M-100 -43Q-101 -14 -41 10L73 43Q131 67 194 54Q206 79 182 95'
             'Q155 116 79 96L-14 71Q-77 47 -89 19Q-103 -8 -100 -43Z',ORANGE,INK,2.2),
        path('M-81 28Q18 77 110 88Q160 98 190 76Q174 117 93 100L-11 75Z',PLUM),
        path('M53 -46Q91 -48 119 -21L139 51L76 34L52 20Z',paint('glaze'),INK,3.6),
        path('M122 -21Q171 -2 191 35L190 47L151 49Z',paint('glaze'),INK,3.2),
        path('M133 -9L166 11L171 19L142 2ZM64 -31L78 -31L64 6Z',MINT,opacity='.62'),
        use('aviator',92,5,1.25),
        g(join([box(-59,-52,96,112,'none',8,INK,2),
                box(-53,-44,37,48,paint('cabin'),6,INK,2.5),
                box(-9,-44,39,48,paint('cabin'),6,INK,2.5),
                path('M-48 -39H-26L-47 -24ZM-3 -39H18L-3 -24Z',MINT,opacity='.69'),
                box(9,14,18,5,INK,2)]),'matrix(1 .284 0 1 0 18)'),
        path('M-67 -57Q-35 -111 67 -63L62 -43L-39 -57L-54 -44Z',paint('metal'),INK,3),
        line('M-24 -70L-14 -69M-22 -63L-12 -62M-4 -65L34 -59',INK,4),
        ellipse(-68,-66,18,12,EDGE,INK,2.6),ellipse(-74,-66,10,8,INK),
        line('M20 -64L20 -102', INK,10),
        line('M20 -64L20 -102', '#76829a',4)
    ])
    disk=g(join([
        dot(0,0,284,'#fff','#6a93a1',2.6,opacity='.19'),
        dot(0,0,262,'none','#fff',13,opacity='.72',stroke_dasharray='300 35 232 63'),
        use('blade',0,0,2.42,14),use('blade',0,0,2.42,104),
    ]),'translate(20 -104) scale(1 .37)')
    return symbol('helicopter', tail+legs+fuselage+disk+use('hub',20,-105,1.6))


def plane():
    half=join([
        path('M-60 0L-68 344L-13 344L33 0Z',paint('enamel'),INK,3.7),
        path('M-68 278H-5L-13 344H-68Z',TEAL,INK,2.6),
        path('M-67 253H-2L-3 267H-67Z',GOLD),
        line('M-61 114H-38L-43 270H-66M-41 208H-65','#628296',2)
    ])
    return symbol('plane',join([
        surface(path('M-238 -100L-209 -99L-185 0L-209 99L-238 100Z',paint('metal'),INK,3),5),
        path('M-207 -55L-237 -151L-206 -143L-158 -51Z',TEAL,INK,3),
        path('M-232 -133L-203 -126L-198 -116L-228 -124Z',GOLD),
        surface(g(half,'scale(1 -1)'),13),
        path('M-211 -72L-93 -40Q-76 -75 2 -49L157 -2Q228 16 233 65'
             'Q222 99 145 74L-55 14L-101 -14L-216 -54Z',paint('enamel'),INK,3.2),
        path('M-214 -65L-72 -25L164 39L215 65Q180 79 140 64L-62 4L-105 -24L-211 -53Z',
             paint('engine')),
        line('M-40 -11L153 46',GOLD,9),
        line('M22 -24L121 4M70 -30L66 -52', INK,3),
        path('M151 -1Q224 10 224 58Q186 61 144 29L115 4Z',paint('cabin'),INK,2.5),
        path('M146 7L167 10L144 20Z',MINT),
        ellipse(127,72,22,20,paint('metal'),INK,3),
        dot(135,79,13,INK),dot(140,75,5,'#86e6f1'),
        surface(half,13),use('push-on',457,145,1)
    ]))


def seat():
    return join([
        path('M-27 -31Q-22 -36 -18 -26L-9 21H15V33H-21L-32 -25Z',paint('metal'),INK,2.2),
        line('M-11 33V48M-20 49H12',INK,4.4),
    ])


def traveller(index, fill, skin, hair, pilot=False):
    # Drawn in profile. Seats and belts remain visible in the cutaway.
    seated=seat()+join([
        path('M-3 10L24 16L34 42H23L14 27H-8Q-13 24 -10 12Z',EDGE,INK,1.9),
        line('M25 43H38',INK,5),
        path('M-14 16Q-20 -18 -8 -22L3 -21Q9 -11 9 1L16 16Z',fill,INK,2),
        path('M-11 -20L-13 -36Q-12 -48 0 -46Q9 -44 10 -35L13 -30L10 -29'
             'L8 -21H1L0 -15L-8 -13Z',skin,INK,1.7),
        path('M-12 -24Q-26 -45 -8 -50Q9 -54 11 -39L-1 -38L-8 -28Z',hair),
        line('M-11 -12L11 15',PLUM,3.8),
        line('M-6 -6L5 5L20 4',skin,6),
        dot(5,-34,1.4,INK),
    ])
    if index==0:
        seated+=dot(-14,-49,8,hair)
    if index==1:
        seated+=path('M-14 -37Q-32 -20 -20 -6L-9 -11Z',hair)
    if pilot:
        seated+=line('M-6 -33Q-9 -51 7 -45M-7 -32L6 -25',INK,2.5)+dot(-6,-33,5,INK,FOG,1.8)
    return g(seated,at(0,0,.94))


def cabin_slice(parked=False):
    # Diagrammatic side view. Each pair of rotors on the opposite side is hidden in projection.
    disc = 'slice-idle' if parked else 'slice-disc'
    blade = symbol(disc, join([
        box(-12,-22,24,23,paint('engine'),5,INK,2.6),box(-10,-25,20,6,GOLD,2,INK,2),
        '' if parked else ellipse(0,-30,69,9,'#fff',TEAL,2,opacity='.69'),
        path('M-69 -30Q-45 -38 -12 -31L11 -31Q57 -36 69 -29L11 -27H-11Z',INK),
        dot(0,-31,6,paint('metal'),INK,2)
    ]))
    tail=join([
        path('M-225 -40L-260 -117L-238 -117L-173 -42Z',paint('enamel'),INK,3),
        path('M-260 -117L-238 -117L-201 -74H-240Z',PLUM),
        box(-260,-62,131,14,paint('metal'),6,INK,2),
        line('M-252 -101H-230',GOLD,5),
        '' if parked else ellipse(-273,-47,11,77,'#fff',TEAL,2,opacity='.7'),
        path('M-275 -119Q-261 -89 -274 -54Q-260 4 -275 25Z',INK),
        ellipse(-268,-47,15,12,paint('metal'),INK,2),
        box(-263,-60,37,26,paint('engine'),7,INK,2.5),
    ])
    cab=join([
        path('M-233 -73L-170 -72Q-118 -104 -67 -104H110Q152 -104 190 -65'
             'L255 -7Q286 20 253 49Q233 61 197 61H-86Q-140 60 -164 -6L-239 -28Z',
             paint('enamel'),INK,3),
        path('M-152 13Q-122 70 -85 61L195 61L242 53L269 18Z',paint('engine')),
        path('M-129 -22Q-120 -78 -80 -80H102Q143 -81 161 -61L234 3L194 9H-120Z',
             '#dff1f1',INK,2.6),
        path('M-106 -69H-81L-121 -27Q-121 -55 -106 -69ZM126 -68L155 -58L130 -20Z',
             PAPER,opacity='.83'),
        box(68,-78,6,86,INK,2),
        line('M-127 10H202',INK,5),
        line('M-116 -88H135',PAPER,3),
        path('M182 -28L216 -14L222 3L175 7Z',EDGE,INK,2),
        line('M158 0L168 -22L160 -28',INK,3.6),
        g(g(seat(),at(0,0,.94)) if parked else traveller(0,'#ffcf64','#e8a176',PLUM),at(-78,-25,.76)),
        g(g(seat(),at(0,0,.94)) if parked else traveller(1,IRIS,'#a95738',INK),at(-22,-25,.76)),
        g(g(seat(),at(0,0,.94)) if parked else traveller(2,MINT,'#faca85','#723c3d'),at(32,-25,.76)),
        g(g(seat(),at(0,0,.94)) if parked else traveller(3,'#f4f7ff','#d4824f',INK,True),at(127,-25,.76)),
        line('M-65 59L-76 83M181 58L188 83', INK,6),use('wheel',-76,85),use('wheel',188,85),
        box(-94,21,227,32,INK,6),
        box(-90,24,220,26,'#3e4359',4),
        join(box(-86+18*i,27,15,21,GOLD,3) for i in range(12)),
        line('M-77 33H109','#ffe3a3',2,stroke_dasharray='10 8'),
        path('M175 32H228L223 43H178Z',INK),
        join(line(f'M{x} 34l-3 7',MINT,2) for x in range(182,226,8)),
    ])
    beam=join([
        box(-186,15,347,17,paint('metal'),8,INK,2.6),
        use(disc,-170,17), use(disc,146,17,opacity='.82'),
        # Wires indicate the energy path, not a wiring layout.
        line('M-94 39H-108V23H-170V5M130 39H146V5M-108 23H-142L-164 -47H-251',INK,7),
        line('M-94 39H-108V23H-170V5M130 39H146V5M-108 23H-142L-164 -47H-251',GOLD,3.6),
        box(-183,-4,26,14,TEAL,4,INK,2),
        box(133,-4,26,14,TEAL,4,INK,2)
    ])
    return blade+symbol('empty-slice' if parked else 'slice',tail+cab+beam)


def silhouettes():
    # Side profiles show different ways to generate forward thrust.
    outline = symbol('pod', join([
        path('M-55 -21L-17 -21Q18 -21 28 3Q23 16 0 16L-27 12Z', paint('enamel'),INK,2),
        path('M-4 -15Q12 -15 21 0L-4 0Z',TEAL),
        box(-26,-15,16,13,PLUM,2),
        line('M-33 6L8 9',ORANGE,3)
    ]))
    shaft = symbol('motor-icon', box(-4,-14,8,17,INK,2)+line('M-19 -14H19',TEAL,4))
    long = symbol('side-wing',use('pod')+path('M-47 -21L-81 -23L-86 -40L-79 -40Z',IRIS,INK,2)
                  +line('M-43 -5H18',INK,5))
    return outline + shaft + long + join([
        symbol('wingless',use('pod')+line('M-61 -6H35',INK,5)+use('motor-icon',-59,-6)+use('motor-icon',33,-6)),
        symbol('separate',use('side-wing')+use('motor-icon',-42,-5)+use('motor-icon',19,-5)+use('motor-icon',-75,-22,1,-90)),
        symbol('tilt',use('side-wing')+use('motor-icon',-40,-4,1,45)+use('motor-icon',18,-4,1,45))
    ])


def library():
    return helicopter()+plane()+cabin_slice()+cabin_slice(True)+silhouettes()
