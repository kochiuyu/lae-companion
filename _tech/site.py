"""Arrivals, the transfer to a stand and the working timetable."""
from .ink import (INK, GOLD, PAPER, TEAL, MINT, FOG, PLUM, TIDE, RUST, ORANGE, EDGE,
                  g, n, join, at, box, ellipse, poly, line, label, path, dot, use,
                  paint, arrow, paper, symbol)
from .quad import xyz, surface
from . import port
from .frame import answers, choice, picture, layer, handle, live, toggle


def pavement():
    return surface(dot(163,203,123,'#00b497',PAPER,7,opacity='.57') +
                   dot(163,203,123,'none',TEAL,5)+
                   line('M119 160L163 247L207 160',PAPER,15))


def winds():
    # Air drawn under a hovering aircraft and curving away over the surface.
    streams = []
    for i in (-1,1):
        for j in range(2):
            x=53+i*(33+j*23)
            curve = f'M{x} {56+j*5}v51q0 {32+j*3} {i*52} {39+j*3}'
            streams += [
                line(curve,PAPER,10),
                line(curve,TEAL,5,stroke_dasharray='8 9',class_='tg-current'),
                arrow(x+i*51,146+j*8,x+i*82,151+j*8,TEAL,6,21)
            ]
    return join(streams)


def cabin_xy(x,y,height=0):
    return xyz(x,y,22+height)


def shuttle(x,y,scale=.76):
    return use('bus',*xyz(x,y,0),scale)


def tow():
    x,y=cabin_xy(290,204)
    tractor_x,tractor_y=xyz(390,204,0)
    return (surface(line('M267 205H450',TEAL,13)+
                    arrow(370,205,475,205,TEAL,9,33)) +
            line(f'M{n(x+36)} {n(y+32)}L{n(tractor_x)} {n(tractor_y)}',INK,5) +
            use('tractor',tractor_x,tractor_y,.93))


def route():
    return join([
        surface(line('M420 77V103H486V169',PAPER,30)+
                line('M420 77V103H486V169',TEAL,16,stroke_dasharray='9 4')),
        surface(arrow(481,104,440,104,TEAL,6,17)),
        surface(line('M416 -114V-210',PAPER,15)+
                arrow(416,-116,416,-265,TEAL,9,36,True))
    ])


def plug():
    cable = 'M449 192C460 229 419 268 360 253Q343 249 339 228'
    return join([
        line(cable,INK,13),
        line(cable,GOLD,6,stroke_dasharray='12 9',class_='tg-current'),
        dot(339,228,8,TEAL,PAPER,3),
        g(dot(0,0,27,TEAL,PAPER,4)+path('M2 -19L-13 5H-2L-4 19L14 -5H3Z',GOLD),
          at(451,147))
    ])


def landing_art():
    # Six states use the same surface, scale and viewing angle.
    aircraft = [
        (163,203,88),(163,203,42),(290,204,0),
        (472,217,0),(472,217,0),(472,217,0)
    ]
    base = join([
        box(0,0,760,500,paint('sea')),
        use('water',-45,-7,1.26,opacity='.43'),
        use('sail',55,395,.68),
        g(use('strip'),at(180,77))
    ])
    details=[]
    for i,(x,y,z) in enumerate(aircraft):
        ink=[]
        if i==0:
            ink += [
                path('M-186 -67L-107 -99L105 6L34 75L-189 8Z',PAPER,opacity='.6'),
                line('M-191 8L25 71M-131 -92L108 5',TEAL,3.7,stroke_dasharray='14 8'),
                arrow(-172,-34,-43,16,TEAL,6,25,True)
            ]
        if i==1:
            ink += [pavement(),winds()]
        if i==2:
            ink.append(tow())
        if i==3:
            ink += [surface(box(345,111,221,188,'#18b498',26,TEAL,6,opacity='.46')),
                    surface(box(345,111,221,188,'none',26,TEAL,5))]
        if i==4:
            ink.append(route())
        ink += [shuttle(471,-170 if i<4 else -255)]
        u,v=xyz(x,y,0)
        ink.append(ellipse(u,v,103 if i<2 else 90,32,paint('shade')))
        ink.append(use('taxi-hover' if i<2 else 'taxi-parked',*cabin_xy(x,y,z),.22))
        if i==4:
            ink += [use('person',*xyz(a,b,1),.9) for a,b in ((417,92),(450,103),(486,125))]
        if i==5:
            ink.append(plug())
        details.append(layer(g(join(ink),at(180,77)),i))
    return base+join(details)


def vertiport():
    art = landing_art()
    legends = ('Space in the sky','Air spreads across the pad','A tug moves the air taxi',
               'Parking away from the pad','On foot, then by road','Power at the stand')
    for i, words in enumerate(legends):
        art += layer(box(0,426,760,74,INK) +
                     dot(48,463,23,GOLD)+label(48,474,i+1,29,INK,770)+
                     label(94,475,words,32,PAPER,655,'start'), i)
    labels = ['Approach', 'Pad', 'Tow', 'Stand', 'Terminal', 'Charger']
    points = [(77, 75), (212, 224), (364, 255), (514, 309), (516, 105), (666, 220)]
    pins = join(
        f'<button type="button" data-place="{i}" class="tg-pin" aria-label="{i+1}. {title}" '
        f'style="left:{n(x/7.6)}%;top:{n(y/5)}%">{i+1}</button>'
        for i, ((x, y), title) in enumerate(zip(points, labels)))
    overlay = '<div class="tg-pins" hidden role="group" aria-label="Explore the pier">'+pins+'</div>'
    panel = picture(art,'An air taxi approaches a waterfront pad. A separate parking stand '
                    'sits beside the terminal, charging equipment and shuttle road.', overlay)
    options = choice('Follow the arrival', labels, style='tg-six') + toggle('pins', 'Show map pins')
    notes = answers([
        ('1 · Approach', 'Look beyond the edge of the pier. The aircraft needs room to arrive and '
         'depart. A site can have plenty of ground space and still be hemmed in by tall buildings.'),
        ('2 · Landing pad', 'Here the air taxi slows to a hover above the marked pad. '
         'Air pushed down by the rotors spreads out across the surface. People need to be kept clear.'),
        ('3 · Tow', 'With the rotors stopped, a small vehicle called a tug pulls the aircraft '
         'off the pad. This layout uses a separate path for people.'),
        ('4 · Parking stand', 'The stand is where the aircraft parks. A separate stand frees '
         'the landing pad sooner, but takes up scarce space on this pier.'),
        ('5 · Terminal', 'Passengers leave the parked aircraft and follow the marked path to the '
         'terminal. The journey clock keeps running while they wait for the shuttle.'),
        ('6 · Charger', 'Once everyone is off, the crew connects the aircraft to a charger. '
         'A large plug alone cannot guarantee a quick turn. The site has to supply the power.'),
    ])
    return panel, options, notes


def kiosk():
    # Yellow cable runs to a battery inlet at the front of the pack.
    lead = 'M604 145Q604 220 522 213Q447 220 419 173'
    return join([
        ellipse(636,221,118,16,paint('shade')),
        box(551,210,179,16,INK,5),
        box(577,58,132,158,paint('case'),4,INK,3),
        box(562,22,157,128,paint('enamel'),13,INK,4),
        box(572,40,137,63,INK,4),
        label(641,81,'120 kW',29,'#a6f6dc',745,data_ink='rate'),
        line('M647 125h48',TEAL,7),dot(592,124,9,TIDE,INK,3),
        line('M672 163v40M684 163v40M696 163v40','#aa5026',4),
        line(lead,INK,14),line(lead,GOLD,6,stroke_dasharray='13 8',class_='tg-current'),
        dot(604,148,10,EDGE,INK,3),
        box(401,155,24,24,INK,3),
        line('M408 169h12',MINT,4),
        box(0,0,196,50,PLUM,9),
        label(98,35,'24 kWh',32,PAPER,740,data_ink='energy')
    ])


def stand_timeline():
    # Stand use lasts 14 to 44 min. One minute always measures 15 SVG units.
    return join([
        box(0,249,760,291,PAPER),
        label(41,297,'Time on the stand',34,INK,710,'start'),
        label(719,297,'20 min',34,PLUM,760,'end',data_ink='time',class_='tg-after'),
        box(42,318,675,61,'#e8e5ed',6),
        box(42,318,60,61,PLUM,5),
        box(102,318,180,61,TEAL,4, data_slot='charging'),
        label(72,359,4,31,PAPER,720),
        label(192,359,12,31,PAPER,720,data_ink='charging'),
        g(box(0,0,60,61,PLUM,5)+label(30,41,4,31,PAPER,720),
          at(282,318),data_slot='finish'),
        line('M102 319v59',PAPER,3),
        line('M282 319v59',PAPER,3,data_slot='border'),
        join(line(f'M{42+i*15} 382v{16 if i%15==0 else 8}',EDGE,2) for i in range(0,46,5)),
        join(label(42+15*i,428,i,27,EDGE,630) for i in range(0,46,15)),
        box(267,386,75,12,RUST,2,data_slot='lag'),
        line('M267 384v13',INK,4),path('M255 383H279L267 370Z', GOLD, INK,2.5),
        dot(57,469,11,PLUM),label(80,479,'Before / after',27,INK,610,'start'),
        dot(57,511,11,TEAL),label(80,521,'Charging',27,INK,610,'start'),
        box(325,448,396,77,INK,14),
        label(523,477,'Next request at 15 min',28,PAPER,585),
        label(523,513,'5 min late',32,'#ffd381',740,data_ink='lag',class_='tg-after'),
        g(label(719,297,'? min',34,PLUM,760,'end') +
          label(523,513,'Will it fit?',32,'#ffd381',740),class_='tg-before')
    ])


def turnaround():
    art = join([
        paper(height=300,fill='#f4f0fb'),
        ellipse(302,220,227,25,paint('shade')),
        use('empty-slice',295,144,.79),
        kiosk(),stand_timeline(),
    ])
    panel = picture(art,'At 120 kW, replacing 24 kWh takes 12 minutes. Preparation and final '
                    'checks take four minutes each. The stand is occupied for 20 minutes.',h=540)
    options = choice('Average power going into the battery', ['60 kW','120 kW','240 kW'],
                     'power',1) + handle('wait','Extra hover on arrival',3,'min')
    notes = live('The next aircraft waits 5 minutes',
                 'Charging takes 12 minutes. Four minutes before and four after bring the total to '
                 '20 minutes. The next request is at minute 15. Another pad would leave the stand busy.')
    return panel, options, notes
