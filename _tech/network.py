"""Illustrative signals and airspace bookings. There is no real route."""
from .ink import (INK, EDGE, PLUM, GOLD, TEAL, TIDE, MINT, RUST, PAPER, FOG, ORANGE, IRIS,
                  at, box, dot, ellipse, g, join, label, line, n, paint, path, points, poly,
                  symbol, use, arrow)
from .frame import picture, layer, choice, answers, handle, live
from .harbour import horizon


def satellite():
    array = join([
        box(21, -17, 62, 34, '#1d436c', 3, INK, 3),
        path('M37 -15H55L41 15H24Z', '#3b7199'),
        line('M36 -16v32M52 -16v32M68 -16v32M23 0h58', '#a6d4ed', 1.5)
    ])
    return symbol('satellite', join([
        line('M-26 0h52', INK, 9), array, g(array, 'scale(-1 1)'),
        box(-19, -23, 38, 48, paint('case'), 4, INK, 3.5),
        box(-9, -18, 18, 28, '#fff2cc', 2, INK, 2),line('M-6 -9h12M-6 -2h12', ORANGE, 3),
        line('M-3 -24v-10', INK, 3),
        path('M-22 37Q-18 18 0 18Q18 18 22 37Z', PAPER, INK, 3),
        ellipse(0, 37, 22, 5, paint('metal'), INK, 3),
        line('M0 31v12', INK, 3), dot(0, 43, 3.5, GOLD, INK, 2)
    ]))


def console():
    pads = join([
        line('M-77 -30L-91 -74', INK, 7), line('M-85 -52l-6 -22', EDGE, 12),
        path('M-50 -40H-96Q-117 -35 -118 -18L-125 32Q-126 71 -93 65L-68 30H-50Z',
             paint('enamel'), INK, 4),
        path('M-117 15Q-115 42 -93 43L-77 34L-94 62Q-128 70 -117 15Z', '#afbed1'),
        box(-105, -45, 25, 7, GOLD, 3, INK, 2.5),
        dot(-87, -4, 20, EDGE, INK, 2),dot(-87, -11, 12, INK),dot(-87, -14, 9, '#5f6481'),
        line('M-91 -14h8m-4 -4v8',FOG,2),
        dot(-99, 27, 5, TEAL, INK, 1.8)
    ])
    return symbol('console', join([
        ellipse(0, 61, 145, 16, paint('shade')),
        box(-80, -32, 160, 61, FOG, 14, INK, 4), pads, g(pads, 'scale(-1 1)'),
        box(-61, -50, 122, 89, INK, 8), box(-54, -43, 108, 74, '#dfebea', 3),
        path('M-54 -43H-12L2 -14L-20 31H-54Z', '#7abfc0'),
        line('M-14 -41L8 -10L-7 27M25 -41L41 -7M7 -2L52 6', PAPER, 6),
        line('M-30 17L22 -14', PLUM, 3, stroke_dasharray='3 6'),
        dot(-30, 17, 5, PAPER, PLUM, 3), dot(22, -14, 7, GOLD, PLUM, 3),
        box(-53, -43, 105, 12, INK), box(26, -41, 20, 6, MINT, 2),
        dot(-45, -38, 3, ORANGE)
    ]))


def crane():
    tower = [
        box(638, 165, 39, 276, '#ffd47f', 2, INK, 3.5),
        box(643, 160, 21, 252, '#fff2d5'),
        line('M668 170V424', RUST, 2.5),
        join(line(f'M641 {i}l23 22 -23 22', '#d47a2c', 4) for i in range(178, 396, 44)),
        line('M528 151L656 98L744 151M578 151L654 111M654 98L674 151M654 98L636 151', INK, 3.6),
        box(631, 154, 54, 43, GOLD, 3, INK, 3),
        box(697, 174, 48, 39, '#868aa0', 2, INK, 3),
        line('M709 177v34M721 177v34M733 177v34', EDGE, 2.5),
        box(522, 144, 242, 32, GOLD, 2, INK, 3),
        box(526, 149, 236, 20, '#faf1d6', 1),
        join(line(f'M{x} 168l15 -18 15 18', '#b75618', 3.7) for x in range(528, 742, 30)),
        box(608, 164, 42, 45, GOLD, 3, INK, 3),
        path('M612 170h28v24h-28Z', paint('glaze'), INK, 2),
        box(544, 175, 24, 8, EDGE, 2),
        line('M549 183v58h14v-58', INK, 3),
        dot(556, 241, 10, GOLD, INK, 3),
        line('M556 252v8M555 260l-28 25M555 260l28 25', INK, 3),
        box(516, 284, 80, 29, ORANGE, 2, INK, 3),
        box(522, 290, 68, 8, GOLD),line('M533 284v30M578 284v30', EDGE, 5),
    ]
    return symbol('crane',join(tower))


def from_space():
    return join(use('satellite', x, y, scale, rotation)
                for x,y,scale,rotation in [(89,66,.85,-25),(259,48,.8,-9),(456,48,.8,16),(659,54,.84,26)])


def link(a,b,c,d,colour):
    return arrow(a,b,c,d,PAPER,11,25)+arrow(a,b,c,d,colour,5.5,18,True)


def signals():
    incoming = join([
        link(110,107,298,195,TEAL),link(265,89,316,185,TEAL),
        link(444,90,344,185,TEAL),link(638,94,355,195,TEAL),
        dot(328,205,8,GOLD,INK,2.8),
    ])
    radio = link(209,311,296,222,PLUM)+link(321,242,236,332,TEAL)
    sight = join([
        path('M395 239L519 203V350Z', GOLD, opacity='.46'),
        line('M407 241L511 209M407 248L510 342',RUST,3,stroke_dasharray='8 8'),
        line('M508 271h-10v13M605 271h10v13M508 325h-10v-12M605 325h10v-12',RUST,6),
        path('M556 336L528 385H584Z',GOLD,INK,3.5), line('M556 351v16',INK,5),
        dot(556,376,3.4,INK)
    ])
    art = horizon()+box(0,0,760,500,'#ecf7f5',opacity='.42')
    for i, name in enumerate(['Satellites → Receiver','Pilot ⇄ Aircraft','Camera → Warning']):
        art += layer(join([
            g(from_space(),opacity=1 if i==0 else '.26'),
            use('crane',opacity=1 if i==2 else '.42'),
            use('console',145,350,.92,opacity=1 if i==1 else '.42'),
            use('courier',351,234,.46),
            incoming if i==0 else '',
            radio if i==1 else sight if i==2 else '',
            box(0,422,760,78,INK),
            label(380,473,name,37,PAPER,705)
        ]),i)
    panel=picture(art,'Satellite signals travel to the receiver on the drone. A separate radio links '
                  'the pilot and the aircraft. A camera faces the hanging load on a crane.')
    options=choice('Trace a signal',['Satellites','Radio','Obstacle'])
    notes=answers([
        ('Where am I?', 'Several satellites send precise timing signals. The receiver on the drone '
         'uses their arrival times to work out where it is. The satellites do not steer it.'),
        ('What should I do?', 'A remote pilot can send a command to the drone. The aircraft can reply '
         'with information such as its battery level. This two-way radio channel is the control link.'),
        ('What is in front of me?', 'A camera can help spot the load hanging from the crane. '
         'Recognising a hazard, alerting a pilot and making a safe response are three separate steps.'),
    ])
    return panel, options, notes


def library():
    return satellite()+console()+crane()


def harbour_map(show_overlap=True):
    # Top-down booking sketch. The same map applies to every time choice.
    coast = join([
        path('M0 0H130V62L167 88V149H139V205L85 242H0Z', '#c9dcd6', '#65989c',2),
        path('M760 0H607L572 71L604 145L597 179L670 245H760Z','#d6ded8','#658895',2),
        line('M89 0V37L49 82V232M0 176H131M0 35H123M117 241V192L85 89H160',
             PAPER,11),
        line('M687 0V242M602 81H760M613 165H760M643 0V42H760',PAPER,11),
        line('M22 229q46 -53 32 -109M28 72q61 -13 74 49', '#93bbb6',4),
        dot(706,190,16,'#88b0a0'),
        box(212,37,73,6,'#e5fbfd',3),box(197,61,44,5,'#e5fbfd',3),
        box(467,191,81,5,'#d7f9f6',3),box(482,204,36,5,'#d7f9f6',2.5),
    ])
    towers=[]
    for x,y,h in [(8,48,80),(62,69,50),(78,151,40),(125,87,24),
                  (9,182,45),(608,88,51),(628,5,54),(710,20,67),(676,183,54)]:
        towers.append(box(x+6,y+7,28,h,'#658b9b',opacity='.49'))
        towers.append(box(x,y,28,h,'#fffef3',2,EDGE,1.3))
        towers.append(box(x+4,y+6,18,11,'#6a949c'))
    return join([box(0,0,760,240,'#aeebe4'),coast,join(towers),
                 line('M96 120H687',PAPER,22),
                 arrow(94,120,691,120,TEAL,10,35),
                 line('M244 217L516 23',PAPER,22),
                 arrow(245,217,516,23,PLUM,10,35),
                 box(321,67,118,106,'#fff9e5',13,INK,3.5,fill_opacity='.41',
                     stroke_dasharray='10 7'),
                 dot(88,120,26,TEAL,PAPER,4),label(88,131,'A',32,PAPER,735),
                 dot(239,216,26,PLUM,PAPER,4),label(239,227,'B',32,PAPER,735),
                 box(401,164,292,59,RUST,29,INK,2,data_tint='clash',class_='tg-after') if show_overlap else '',
                 label(547,204,'2 min overlap',33,PAPER,720,data_ink='clash',class_='tg-after') if show_overlap else '',
                 g(box(401,164,292,59,INK,29,PAPER,2)+
                   label(547,204,'Overlap?',33,PAPER,720),class_='tg-before') if show_overlap else ''
    ])


# The scale runs from minute 0 to minute 15. A 36px column is one minute.
def diary():
    axis=join(line(f'M{179+36*i} 305v132', '#bbc9d0' if i%3==0 else '#e3e9eb',2)
              for i in range(16))
    ticks=join(label(179+36*i, 473, i, 29, INK, 600) for i in range(0,16,3))
    return join([
        box(0,244,760,256,PAPER),
        label(30,285,'Time in the shared area',31,INK,710,'start'),
        label(720,284,'Minutes',27,EDGE,560,'end'),
        label(23,346,'A · Clinic',29,TEAL,690,'start'),
        label(23,417,'B · Survey',29,PLUM,690,'start'),axis,ticks,
        box(359,310,108,53,TEAL,8),label(413,347,'5–8',30,PAPER,665),
        g(path('M-7 11L-24 26L-7 41Z',PLUM,data_slot='earlier') +
          path('M115 11L132 26L115 41Z',PLUM,data_slot='later') +
          box(0,0,108,53,PLUM,8)+label(54,37,'6–9',30,PAPER,665,data_ink='slot'),
          at(395,380),data_slot='second'),
        box(395,355,72,33,'none',4,RUST,4,data_slot='overlap'),
        box(395,363,72,17,'#e08033',2,data_slot='stripe'),
        box(395,363,72,17,paint('stripe'),2,data_slot='hatch'),
        line('M0 301V440',INK,4,stroke_dasharray='4 8',opacity=0,data_slot='touch')
    ])


def traffic():
    art = harbour_map()+diary()
    panel = picture(art,'Two paths cross in a marked area. The clinic reserves minutes 5 to 8 '
                    'and the survey team requests 6 to 9. Both request minutes 6 to 8.', extra='tg-diary')
    options = handle('slot', 'Team B enters at', 12, 'min', start=6)
    notes = live('Both teams want minutes 6 to 8',
                 'The clinic needs the shared area until minute 8. Moving the survey to minute 8 '
                 'would remove the two-minute overlap in this timetable.')
    return panel, options, notes
