"""Optional close-ups for the curious reader.

Each plate makes a different comparison. They are only visible when the reader
opens the matching question. They share the larger drawings and live examples.
"""
from .ink import (INK, TEAL, PLUM, GOLD, MINT, RUST, IRIS, TIDE, ORANGE, EDGE, FOG, PAPER,
                  join, n, at, g, use, label, dot, ellipse, box, line, path, poly,
                  paper, paint, arrow, arc, svg)
from .frame import handle, layer


def plate(art, alt, height, extra=''):
    return '<div class="tg-closer">'+svg(art, alt, h=height, cls='tg-reading')+extra+'</div>'


def matrix():
    aircraft = [
        ('courier', 'Quadcopter', .237), ('plane', 'Survey plane', .29),
        ('taxi-hover', 'Air taxi', .216), ('helicopter', 'Helicopter', .276)
    ]
    art = [
        box(0,0,760,480,'#f0f2f8'),box(221,0,539,94,INK),
        label(492,37,'Electric vertical take-off?',32,PAPER,670),
        label(354,79,'Yes',32,'#a2efd7',740),label(621,79,'No',32,'#ffcc74',740),
        label(110,197,'No pilot',33,INK,680),label(110,236,'on board',29,EDGE,500),
        label(110,371,'Pilot',33,INK,680),label(110,409,'on board',29,EDGE,500)
    ]
    for j,(asset,name,size) in enumerate(aircraft):
        x,y = 355+267*(j%2),105+185*(j//2)
        art.append(box(x-128,y,254,175,PAPER,13))
        art.append(layer(box(x-128,y,254,175,'#dff4ed',13,TEAL,5),j))
        art.append(use(asset,x,y+(66 if j!=2 else 72),size))
        art.append(label(x,y+153,name,30,PLUM,665))
    return plate(join(art), 'Four combinations. The quadcopter and survey plane have no pilot on board. '
                 'The quadcopter and our piloted air taxi can rise vertically on electric power. '
                 'Our piloted helicopter uses fuel.',480)


def feedback():
    phone = join([
        box(-61,-47,122,92,paint('metal'),12,INK,3),
        box(-53,-39,106,76,INK,8),
        line('M-43 0H43M0 -28V29','#e6f1ff',2,stroke_dasharray='5 8'),
        line('M-42 -15L42 15',GOLD,6),
        dot(0,0,7,INK,PAPER,3)
    ])
    return plate(join([
        paper(height=333,fill='#eef7f6'),g(phone,at(121,94)),
        use('quad-computer',335,114,1.31),
        use('quad-engine',638,109,1.9),use('blade',638,60,.73,4),
        arrow(212,94,293,94,TEAL,7,23),arrow(487,94,554,94,TEAL,7,23),
        label(121,190,'Measure',32,TEAL,710),label(388,190,'Compare',32,TEAL,710),
        label(637,190,'Adjust',32,TEAL,710),
        label(121,229,'Sensors',28,INK,570),label(388,229,'Computer',28,INK,570),
        label(637,229,'Motors',28,INK,570),
        line('M638 251V272Q638 288 621 288H544M213 288H137Q121 288 121 272',
             PLUM,5),
        arrow(121,275,121,243,PLUM,5,19),
        label(380,299,'Measure again',32,PLUM,725),
    ]), 'Sensors measure the motion. The computer compares it with what it wants. '
        'The motors adjust, and the sensors measure again.',333)


def triangle():
    # The head of the teal arrow and the corner reached by the two components
    # coincide. One percent of weight spans 2.25 drawing units.
    art = join([
        paper(height=362,pattern='grid',fill='#f1f6f5'),
        line('M50 75H323',EDGE,2.8,stroke_dasharray='6 8'),
        label(50,52,'Full support (100%)',27,INK,660,'start'),
        line('M99 300V75',IRIS,7,stroke_dasharray='9 9',data_split='up'),
        line('M99 75H99',RUST,7,stroke_dasharray='9 9',data_split='side'),
        g(arrow(0,0,0,-225,TEAL,8,28),at(99,300),data_split='total'),
        dot(99,300,8,INK),dot(99,75,7,PAPER,TEAL,4,data_split='tip'),
        label(202,337,'0° tilt',30,INK,685,data_ink='tilt'),
        box(363,32,370,294,PAPER,18),
        label(393,82,'As % of weight',32,INK,715,'start'),
        line('M393 106H704','#c9c7d3',2),
        join(g(line('M0 0h33',c,6,stroke_dasharray=pattern)+
               label(48,10,text,29,c,665,'start')+
               label(315,10,v,30,c,736,'end',data_ink=value),at(391,149+65*j))
             for j,(text,c,pattern,value,v) in enumerate([
                 ('Up',IRIS,'8 8','up','100%'),('Right',RUST,'8 8','away','0%'),
                 ('Thrust',TEAL,None,'total','100%')
             ]))
    ])
    return plate(art,'At zero tilt all of the thrust points upwards.',362)


def echoes():
    # Two equally high passes above different parts of the same roof.
    ink = [
        box(0,0,760,410,paint('sky')), use('cloud',21,147,.83),use('cloud',530,226,.54),
        box(0,319,760,91,INK),
        box(79,289,224,31,paint('glaze'),5,INK,3),
        line('M107 293V315M155 293V315M203 293V315M251 293V315',FOG,3),
        box(485,213,170,105,paint('metal'),6,INK,3),
        box(495,225,150,77,'#f8ffff',4,INK,2),
        join(line(f'M507 {y}H633',EDGE,7) for y in (237,254,271,288)),
        label(190,376,'Later return',33,PAPER,680),
        label(570,376,'Earlier return',33,'#ffcf78',680)
    ]
    for x,y in [(190,285),(570,209)]:
        ink += [use('side-quad',x,50,.73),box(x-22,74,44,27,INK,7),
                ellipse(x,101,16,6,MINT,INK,2),
                arrow(x-13,106,x-13,y,PLUM,6,20,True),
                arrow(x+13,y,x+13,106,TEAL,6,20,True),
                dot(x,y,6,GOLD,INK,2)]
    return plate(join(ink),'At the same flight height, a pulse to a raised vent travels a shorter '
                 'distance than a pulse to a lower panel and comes back sooner.',410)


def reflected():
    # Schematic reflection on a vertical wall. The origin and receiver are
    # intentionally close together to show the path on the page.
    return plate(join([
        box(0,0,760,390,paint('sky')),use('city',0,280,.76,opacity='.32'),
        box(650,0,110,393,'#466077',0,INK,3),
        join(box(x,y,26,42,paint('glaze'),1,'#d6f0ee',2)
             for x in (670,710) for y in range(20,390,63)),
        line('M659 0V390',PAPER,4),
        use('satellite',116,60,1.02,2),
        line('M115 105L648 214L320 284',PAPER,14),
        line('M115 105L648 214L320 284',PLUM,6,stroke_dasharray='9 10'),
        arrow(423,168,480,180,PLUM,6,20),arrow(393,268,340,280,PLUM,6,20),
        line('M115 105L320 284',PAPER,14),
        arrow(115,105,314,278,TEAL,7,22),dot(648,214,8,GOLD,INK,3),
        use('side-quad',318,311,.69),dot(320,284,7,TEAL,PAPER,3),
        label(415,77,'Reflected',32,PLUM,725),
        label(47,237,'Direct',32,TEAL,740,'start'),
    ]),'One satellite signal travels straight to the receiver. Another copy bounces off a tall building '
        'and arrives later.',390)


def sky_clock():
    # A transparent patch at one example height. Only reservations, not
    # aircraft positions, appear in the volume.
    view = join([
        box(0,0,760,430,paint('sky')),use('hills',0,193,.76,opacity='.53'),
        use('city',0,212,.76,opacity='.61'),use('water',0,365,.77),
        use('ferry',581,392,.69),
        poly([(30,247),(306,115),(738,236),(463,390)],'#dce8fb',INK,2.3,opacity='.55'),
        poly([(230,254),(349,190),(537,240),(417,304)],'#a4ebda',TEAL,3),
        poly([(230,254),(230,130),(417,180),(417,304)],'#6bcdb5',TEAL,3,opacity='.55'),
        poly([(417,304),(417,180),(537,116),(537,240)],'#409db4',TEAL,3,opacity='.48'),
        poly([(230,130),(349,66),(537,116),(417,180)],PAPER,TEAL,3,opacity='.55'),
        line('M349 66V190',TEAL,3,stroke_dasharray='7 5'),
        line('M75 107L685 275M160 302L586 71',INK,4,stroke_dasharray='9 12',opacity='.55'),
        arrow(75,107,685,275,TEAL,9,27,data_window='A'),
        arrow(160,302,586,71,PLUM,9,27,data_window='B'),
        dot(379,191,14,GOLD,INK,4,data_window='together'),
        box(16,17,226,66,TEAL,12),label(129,61,'A · 5 to 8',32,PAPER,670),
        box(514,304,230,66,PLUM,12),label(629,348,'B · 6 to 9',32,PAPER,670,data_ink='diary'),
        dot(78,108,25,PAPER,TEAL,4),label(78,119,'A',30,TEAL,745),
        dot(160,302,25,PAPER,PLUM,4),label(160,313,'B',30,PLUM,745),
        box(15,355,481,62,INK,16),
        label(255,396,'Both have a booking',31,PAPER,680,data_ink='booked')
    ])
    return plate(view, 'At minute 6, the clinic and survey both have a booking in this patch of sky.',430,
                 handle('clock','Time in the diary',15,'min',start=6)+
                 '<p class="tg-clock-text" role="status" aria-atomic="true" data-ink="clock">'
                 'Minute 6. Both have a booking.</p>')


def layouts():
    # Arrows show the direction of rotor thrust. The wings share the load
    # during the changeover in both winged examples.
    left_x, right_x = 345,626

    def profile(kind, angle):
        body = use('side-wing')
        if kind==0:
            body += use('motor-icon',-40,-4,1,angle)+use('motor-icon',18,-4,1,angle)
        if kind==1:
            body = use('wingless',0,0,1,angle)
        if kind==2:
            body = use('separate')
        return body

    art = [box(0,0,760,538,'#f2f4fa'),box(0,0,760,75,INK),
           label(345,50,'Hover',34,PAPER,695),label(626,50,'Forward',34,PAPER,695)]
    for j,(name,kind,end) in enumerate([('Rotors only',1,20),('Tilting',0,90),('Separate',2,0)]):
        y = 163+153*j
        art += [
            box(18,y-79,724,144,PAPER,15),
            label(34,y+7,name,29,INK,680,'start'),
            g(profile(kind,0),at(left_x+23,y+23,1.22)),
            g(profile(kind,end),at(right_x+20,y+23,1.22)),
            arrow(left_x,y-15,left_x,y-65,TEAL,7,21)
        ]
        if kind==1:
            art.append(arrow(right_x,y-12,right_x+17,y-61,TEAL,7,21))
        elif kind==0:
            art.append(arrow(right_x+72,y+17,right_x+110,y+17,TEAL,7,19))
        else:
            art.append(arrow(right_x-92,y-49,right_x-28,y-49,TEAL,7,21))
    return plate(join(art),'A wingless aircraft tips to travel forwards. A second design tilts the '
                 'rotors. A third has separate rotors and a rear propeller. The arrows mark the push '
                 'that matters at each stage.',538)


def rates():
    def row(y, rate, blocks, tint):
        return g(join([
            label(34,35,str(rate)+' kW',31,tint,715,'start'),
            arrow(196,22,275,22,INK,5,22),
            join(box(312+i*47,0,40,40,tint,5) for i in range(blocks)),
            label(714,34,str(blocks)+' kWh',31,tint,730,'end')
        ]),at(0,y))
    return plate(join([
        paper(height=391,fill='#f3f5f9',pattern=None),
        label(34,49,'Power',30,INK,675,'start'),
        label(714,49,'Energy in one minute',30,INK,675,'end'),
        line('M34 71H716',FOG,3),
        row(104,240,4,TEAL),row(178,60,1,PLUM),
        box(0,255,760,136,INK),
        label(380,309,'240 × 3 ÷ 60 = 12 kWh',34,'#a3efd4',715,data_ink='worked'),
        label(380,359,'60 × 12 ÷ 60 = 12 kWh',34,PAPER,715)
    ]),'In a minute the vertical phase uses four kilowatt-hours. Cruising uses one. '
        'At three and twelve minutes respectively, the totals are equal.',391)


def winds():
    art = [
        box(0,0,760,378,paint('sky')),use('hills',0,202,.76,opacity='.36'),
        use('city',0,239,.76,opacity='.37'),box(0,312,760,66,INK),
        box(0,301,760,13,EDGE),box(207,301,350,8,'#fff8db',4),
        use('slice',388,105,.71),
        label(381,249,'Downwash',30,INK,710),
        label(129,356,'Outwash',31,PAPER,670),label(630,356,'Outwash',31,PAPER,670)
    ]
    for mirror in [False,True]:
        lines = []
        for i in range(3):
            x, y=213+25*i,228+24*i
            lines += [
                line(f'M{x} 140V{y-70}Q{x} {y} {x-100} {y}H81',PAPER,11),
                line(f'M{x} 140V{y-70}Q{x} {y} {x-100} {y}H81',TEAL,5,
                     stroke_dasharray='9 10',class_='tg-stream'),
                arrow(95,y,44,y,TEAL,5,18),
                arrow(x,137,x,168,TEAL,4,16) if i>0 else ''
            ]
        art.append(g(join(lines),'translate(760 0) scale(-1 1)' if mirror else None))
    return plate(join(art),'The air goes down below the rotors and spreads out across the ground.',378)


def supply():
    pylon = join([
        line('M-51 55L0 -60L51 55M-33 53L-24 -34H24L33 53M0 -60V-34',INK,4),
        line('M-47 -29L0 -51L47 -29ZM-62 1L0 -19L62 1ZM-63 28H63',PLUM,5),
        line('M-25 2L31 52M25 2L-31 52',EDGE,3),
        join(line(f'M{x} {y}v13',TEAL,6) for x,y in [(-50,-29),(50,-29),(-60,2),(60,2)])
    ])
    station = join([
        box(-49,-60,98,114,paint('enamel'),9,INK,4),
        box(-36,-46,72,68,TEAL,5),
        path('M6 -39L-18 -10H-3L-7 14L17 -17H3Z',GOLD),
        line('M-27 36H8',EDGE,5),dot(31,35,7,TEAL),
        line('M49 -22q25 -4 25 22v40q0 21 -18 12',INK,6)
    ])
    battery = join([
        box(-74,-40,144,80,INK,8),box(62,-18,20,36,INK,5),
        join(box(i,-29,25,58,GOLD,3) for i in [-62,-30,2,34])
    ])
    return plate(join([
        paper(height=372,fill='#f3f4f9',pattern=None),
        g(pylon,at(118,88)),g(station,at(371,88)),g(battery,at(635,90)),
        arrow(203,88,290,88,TEAL,6,22),arrow(462,88,531,88,TEAL,6,22),
        label(118,197,'Grid',31,INK,700),label(380,197,'Charger',31,INK,700),
        label(635,197,'Battery',31,INK,700),
        box(0,226,760,146,INK),
        label(30,280,'Charging',30,PAPER,555,'start'),
        label(726,281,'24 ÷ 120 × 60 = 12 min',34,'#a3efd4',670,'end',data_ink='worked'),
        label(30,339,'On the stand',30,PAPER,555,'start'),
        label(726,340,'4 + 12 + 4 = 20 min',34,'#ffcf7a',670,'end',data_ink='sum'),
    ]),'Electricity passes from the grid through the charger to the battery. '
        '12 minutes of charging plus two tasks of four minutes each occupy the stand for 20 minutes.',372)


PLATES = {
    'aircraft':matrix, 'drone':feedback, 'lift':triangle, 'sensors':echoes,
    'signals':reflected, 'traffic':sky_clock, 'evtol':layouts, 'energy':rates,
    'vertiport':winds, 'turnaround':supply
}
