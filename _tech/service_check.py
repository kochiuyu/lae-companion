"""Picture questions 7–20. The first six retain their original numbering."""
from .ink import (INK, EDGE, PLUM, TEAL, MINT, GOLD, RUST, PAPER, FOG,
                  at, use, g, join, dot, box, ellipse, arrow, label, line,
                  paper, paint, path)
from . import flight_art
from .service import SEA, PALE, small_battery, crate, landmark
from .service_detail import fragment


def base(hue=SEA):
    return paper(height=420,fill=hue)


def survey():
    return join([
        base(), box(0,316,760,104,'#bddaca'),
        path('M0 338H760V402H0Z',EDGE),
        line('M0 371H760',PAPER,5,stroke_dasharray='28 26'),
        use('plane',380,136,.635,-12),
        label(380,296,'Remote pilot  ·  Electric motor',34,PLUM)
    ])


def contact():
    return join([
        base(),use('side-quad',383,100,.83),
        small_battery(383,214),
        dot(383,310,38,PAPER,PLUM,4),label(383,324,'?',40,PLUM),
        line('M383 244v27M344 310H167V343M422 310H593V343',PLUM,4),
        label(167,390,'Pilot’s screen',30,INK),label(593,390,'Map position',30,INK)
    ])


def extra_minute():
    def row(y,stage,count,rate,hue):
        return join([
            label(38,y,stage,31,hue,750,'start'),
            label(724,y,rate,31,INK,670,'end'),
            join(box(48+i*55,y+29,50,60,hue,6) for i in range(count))
        ])
    return base(PALE)+row(70,'Vertical · 4 min',4,'240 kW',TEAL)+row(236,'Cruise · 12 min',12,'60 kW',PLUM)+label(380,394,'Each bar is one minute',28,EDGE,630)


def space():
    return join([
        base(PALE),ellipse(182,170,148,107,'#386e79'),ellipse(182,170,127,91,'none',PAPER,5),
        line('M120 137L180 227L245 137',PAPER,10),arrow(342,177,423,177,INK,5,17),
        box(446,46,270,247,'#d0d9df',21,TEAL,4,stroke_dasharray='15 9'),
        use('taxi-parked',578,177,.31),
        label(182,365,'Landing pad',34,PLUM),label(580,365,'Parking stand',34,TEAL)
    ])


def hook():
    return join([
        base(),g(flight_art.aircraft(),at(225,103,.86)), line('M225 121V254',INK,5),
        line('M225 254v19q1 21 16 8l2 -9',TEAL,6),g(flight_art.carton(),at(225,294,1.35)),
        box(83,360,284,21,TEAL,5),line('M260 280L480 236',PLUM,3,stroke_dasharray='7 8'),
        dot(580,208,131,PAPER,PLUM,4),
        line('M580 78V207Q580 262 611 227L623 198',TEAL,13),
        line('M508 259Q570 171 653 259',PLUM,7),
        box(484,259,191,34,GOLD,6,INK,3),
        label(580,394,'Hook and handle',29,PLUM)
    ])


def bulky():
    return join([
        base(),label(380,54,'Two orders · One tray',35,INK),
        box(33,95,333,165,PAPER,16,PLUM,4),line('M199 100V253',PLUM,3,stroke_dasharray='6 8'),
        crate(199,126,'900 g',True),crate(561,126,'900 g',True),
        label(199,312,'In the tray',30,TEAL),label(561,312,'Waiting',30,PLUM),
        label(380,389,'Weight limit 2,000 g',33,INK)
    ])


def return_trip():
    return join([
        base(),label(380,57,'6 km each way',35,PLUM),
        use('side-quad',183,121,.48),
        label(690,141,'40 km/h',31,TEAL,740,'end'),
        arrow(70,180,690,180,TEAL,8,22),
        arrow(690,260,70,260,PLUM,8,22),
        g(use('side-quad',0,0,.48),'translate(580 323) scale(-1 1)'),
        label(75,344,'80 km/h',31,PLUM,740,'start'),
        label(380,394,'Speeds over the ground',27,EDGE)
    ])


def restriction():
    return join([
        base(),label(380,55,'One patch of sky · Minutes',32,PLUM),
        join(line(f'M{125+i*79} 91V351',FOG,3)+label(125+i*79,392,5+i,27,INK) for i in range(8)),
        label(62,145,'A',36,TEAL),label(62,230,'B',36,PLUM),
        box(125,105,237,53,TEAL,7),box(441,190,237,53,PLUM,7),
        box(520,93,79,230,'#ffc576',3,INK,2),box(520,93,79,230,paint('hatch')),
        label(249,309,'Restriction 10 to 11',30,RUST),arrow(408,298,510,298,RUST,5,15)
    ])


def clocks():
    return join([
        base(PALE), label(380,63,'Message · 08:00 HKT',32,PLUM),
        g(flight_art.clock(185,8,'a',TEAL)+flight_art.clock(575,8,'b',PLUM),at(0,-66)),
        label(185,332,'Leave at eight',31,TEAL),label(575,332,'Land at eight',31,PLUM),
        arrow(309,196,451,196,INK,6,17)
    ])


def strip():
    return join([
        base(),box(70,95,410,219,TEAL,10),box(274,95,410,219,PLUM,10),
        box(274,95,206,219,GOLD,5),box(274,95,206,219,paint('hatch')),
        landmark(378,204,1.5),label(170,215,'A',43,PAPER),label(584,215,'B',43,PAPER),
        label(274,61,'Photo A · 40 m',31,TEAL),label(482,367,'Photo B · 40 m',31,PLUM),
        line('M273 103V313M480 103V313',INK,3),
        box(296,254,161,50,PAPER,9),label(377,290,'20 m',30,INK)
    ])


def report():
    return join([
        base(PALE), label(380,62,'The editor crops a copy',34,PLUM),
        dot(188,213,74,PAPER,PLUM,4),label(188,232,'?',57,PLUM),
        arrow(303,213,417,213,INK,6,18),
        g(fragment(0,0,False),at(576,213,1.21)),
        label(188,363,'Stored original',30,INK),label(576,363,'Report',30,TEAL)
    ])


def plug():
    return join([
        base(), label(380,66,'80% of the input is stored',33,PLUM),
        box(50,127,205,150,INK,19),box(69,145,167,86,PAPER,8),dot(216,253,9,MINT),
        label(151,203,'? kWh',39,INK),arrow(285,204,469,204,TEAL,9,24),
        g(small_battery(0,0),at(600,204,2.28)),
        label(155,357,'At the meter',30,PLUM), label(597,357,'24 kWh',34,TEAL)
    ])


def final_units():
    return join([
        base(),label(380,54,'Two stages, one battery',33,INK),
        box(39,102,682,229,PAPER,23,INK,5),box(722,166,16,101,INK,4),
        box(60,126,126,181,FOG,9),box(186,126,378,181,TEAL),box(564,126,136,181,GOLD,8),
        label(123,227,'Start',30,INK),label(376,212,'24 kWh',34,PAPER),label(376,260,'240 kW',30,PAPER),
        label(634,212,'8 kWh',28,INK),label(634,260,'60 kW',27,INK),
        label(187,385,'20%',28,INK),label(564,385,'80%',28,INK),label(692,385,'100%',28,INK)
    ])


def spares():
    return join([
        base(),label(380,57,'Arrival times',34,PLUM),
        join(use('side-quad',x,146,.47)+label(x,243,name,29,INK)
             for x,name in ((140,'A · 0 min'),(380,'B · 10 min'),(620,'C · 20 min'))),
        box(30,286,700,105,PAPER,19),
        small_battery(112,339),small_battery(234,339),
        label(500,350,'25 minutes to recharge',29,TEAL)
    ])


def additional(Task):
    return [
        Task('aircraft','Four aircraft',survey,
             'A remote pilot flies a battery-powered survey plane. It needs a runway.',
             'A remotely piloted plane runs on electricity and needs a runway. Which description fits?',
             ('A drone only','An eVTOL only','Both'),0,
             ('The pilot is on the ground. This makes it a drone. It needs a runway, so it cannot take off vertically.',
              'Electric power supplies only the first letter of eVTOL. How does this plane get airborne?',
              'It qualifies as a drone. Check whether the plane can rise straight up.')),
        Task('signals','Signals',contact,
             'An aircraft has a battery reading to send to its pilot.',
             'The aircraft knows its position. Which link carries its battery reading back to the pilot?',
             ('A satellite timing signal','The two-way radio link','A picture of the roof'),1,
             ('The satellite transmits timing information. Which link lets the aircraft send something back?',
              'The radio link carries status reports back to the pilot. Satellite timing signals help the aircraft estimate its position.',
              'A photograph records the view outside. The pilot needs a status report from inside the aircraft.')),
        Task('energy','Power and energy',extra_minute,
             'The vertical phase lasts four minutes at 240 kW. Cruise lasts twelve at 60 kW.',
             'One extra minute of hovering makes four minutes of vertical flight. How much energy does the whole trip use?',
             ('16 kWh','24 kWh','28 kWh'),2,
             ('That covers vertical flight. How much more does cruising take?',
              'That was the original trip. An extra minute at 240 kW adds four more units.',
              'Vertical flight uses 240 × 4 ÷ 60 = 16 kWh. Cruise uses 60 × 12 ÷ 60 = 12 kWh. Together they use 28 kWh.')),
        Task('vertiport','The pier',space,
             'The landing pad is empty. An aircraft occupies the only stand.',
             'The first air taxi is charging. The next one needs somewhere to park. Which part of the pier is full?',
             ('The stand','The pad','The terminal'),0,
             ('Charging occupies the only stand. An empty landing pad cannot supply a second parking place in this layout.',
              'Look where the aircraft is parked after it leaves the pad.',
              'The terminal handles passengers. Which space holds the aircraft?')),
        Task('parcel','Parcel handover',hook,
             'A winch has lowered a parcel to the ground. The hook is still in the handle.',
             'In this winch design, what takes the weight before the hook comes free?',
             ('The customer','The ground','The returning hook'),1,
             ('The customer can collect it later. Which surface supports the box first?',
              'The ground supports the parcel. The line can go slack and the hook can come free.',
              'The hook returns alone. What supports the parcel at that point?')),
        Task('payload','Packing a load',bulky,
             'One 900 g box occupies both tray spaces. A second identical box is waiting. The allowance is 2,000 g.',
             'Why do these two orders need separate flights?',
             ('Too much weight','Too much wind','Too little space'),2,
             ('Two lots of 900 g make 1,800 g. Compare that with the 2,000 g allowance.',
              'No wind measurement appears here. Compare a single box with the whole tray.',
              'The weight is acceptable in this example, but one wide box occupies both spaces. The other needs a second flight.')),
        Task('wind','Round-trip time',return_trip,
             'Six kilometres at 40 km/h, then six at 80 km/h.',
             'How many minutes does the round trip take if there is no stop?',
             ('12','13.5','18'),1,
             ('Averaging the two speeds gives 60 km/h. Check whether the aircraft spends equal time at both speeds.',
              'The first leg takes 6 ÷ 40 × 60 = 9 minutes. The return takes 4.5 minutes. The sum is 13.5.',
              'Two nine-minute legs would both be at the slower speed. What changes on the way back?')),
        Task('utm','Traffic services',restriction,
             'A requests minutes 5 to 8, B requests 9 to 12, and a restriction appears from 10 to 11 in that area.',
             'A new restriction covers minutes 10 to 11. Whose proposed time overlaps it?',
             ('B only','A and B','Neither team'),0,
             ('B requests minutes 9 to 12. The operator needs to reconsider this plan even though it no longer overlaps A.',
              'When does A leave the shared area? Compare that with minute 10.',
              'The plans no longer overlap each other. Check B against the later restriction too.')),
        Task('message','Booking messages',clocks,
             'Both parties read 08:00 Hong Kong time. One expects departure, the other arrival.',
             'Both clocks agree. Which missing detail explains the disagreement?',
             ('The power rating','The time zone','The event'),2,
             ('A charger rating tells us about power. Look at the verbs under the clocks.',
              'HKT already gives the time zone. What will the aircraft do at eight?',
              'One party reads departure and the other arrival. They must say which event happens at 08:00.')),
        Task('mapping','Photo coverage',strip,
             'Two photographs cover 40 metres each with 20 metres in common.',
             'How much of the pier appears in at least one photograph?',
             ('60 m','80 m','40 m'),0,
             ('Together they cover 40 + 40 − 20 = 60 m. Count the shared length only once.',
              'The sum counts the middle strip twice. Subtract one copy.',
              'That is one photograph. How much new ground does the second add?')),
        Task('privacy','The inspection record',report,
             'A cropped copy in the report contains a crack and no windows. The editor keeps the original.',
             'An editor crops a copy for a report. What can the client conclude about the windows in the original?',
             ('They were never captured','They were deleted','They may still be visible'),2,
             ('A cropped report can look the same as a tightly framed original. Which one do we have here?',
              'Changing a copy leaves the original file alone. Which file is the client viewing?',
              'The report leaves out the windows. The original may still show both. Check what the camera stored.')),
        Task('meter','Meter readings',plug,
             'A battery stores 24 kWh with 80% efficiency.',
             'If the pack gained 24 kWh at 80% efficiency, how much did the electricity meter record?',
             ('24 kWh','30 kWh','28.8 kWh'),1,
             ('That is what reached the battery. Some of the electricity was lost along the way.',
              'The pack received four fifths of the input. Divide 24 by 0.8 to get 30 kWh at the meter.',
              'That adds 20% of the output. The loss is 20% of the larger input.')),
        Task('taper','Changing charge rate',final_units,
             'The first 24 kWh arrive at 240 kW, then 8 kWh at 60 kW.',
             'How long does this two-stage charge take, excluding other ground work?',
             ('8 minutes','14 minutes','32 minutes'),1,
             ('Eight minutes assumes 240 kW throughout. The last eight units arrive at a quarter of that rate.',
              'The first stage adds four kWh a minute, taking six minutes. The last stage adds one a minute, taking eight. Total time is 14 minutes.',
              'That would apply the slower rate to the entire charge. Calculate each part separately.')),
        Task('swap','Ready packs',spares,
             'Two charged packs at the start. Arrivals at minutes 0, 10 and 20. Each recharge takes 25 minutes in its own bay.',
             'Each drone exchanges its pack instantly and both bays can work together. How long does C wait?',
             ('5 minutes','15 minutes','25 minutes'),0,
             ('A returns a pack at 0. It is ready at 25. C arrives at 20, so it waits for five minutes.',
              'B’s pack is ready at 35. When can C use the one A returned?',
              'The first empty pack has already spent 20 minutes charging when C arrives. How many minutes remain?'))
    ]
