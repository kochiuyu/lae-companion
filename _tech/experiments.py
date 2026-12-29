"""Seven optional experiments with one idea and one change at a time.

Keep these apart from the ten core questions. The aircraft and equipment
are deliberately simple so that a reader can see the mechanism at work.
"""
from html import escape
from .ink import (INK, TEAL, PLUM, GOLD, MINT, RUST, IRIS, TIDE, ORANGE, EDGE, FOG,
                  PAPER, join, at, g, use, label, dot, ellipse, box, line, path, poly,
                  paper, paint, arrow, arc, svg)
from .notes import BOOKS


def motor():
    """A two-pole magnet with a simplified six-position rotating field."""
    # The drawing indicates the combined field. It deliberately omits the wiring.
    coil = join([
        box(-20,-141,40,54,paint('edge'),5,INK,2),
        box(-35,-102,70,15,paint('metal'),5,INK,2),
        join(box(-31, y, 62, 8, '#c75e23', 3, '#723922', 1.5)+
             line(f'M-23 {y+3}H10','#ffcc8c',2.5)
             for y in [-139,-130,-121,-112])
    ])
    ring = join([
        dot(0,0,152,paint('enamel'),INK,4), dot(0,0,143,paint('dark')),
        dot(0,0,94,'#e7efef'),
        join(g(coil,at(0,0,1,30+60*i)) for i in range(6)),
        dot(0,0,82,PAPER,EDGE,2),
        g(arrow(0,-104,0,-186,PAPER,22,45)+arrow(0,-106,0,-179,TEAL,13,34),
          data_wheel='field')
    ])
    magnet = join([
        box(-28,-75,56,150,PLUM,10),
        path('M-28 1V-63Q-28 -75 -16 -75H16Q28 -75 28 -63V1Z',GOLD),
        box(-28,-75,56,150,'none',10,INK,3),
        dot(0,0,20,paint('metal'),INK,3),dot(0,0,11,paint('dark')),
        g(label(0,11,'N',31,INK,780),at(0,-49),data_pole='-49'),
        g(label(0,11,'S',31,PAPER,750),at(0,49),data_pole='49')
    ])
    blade = join([
        path('M-8 -9C-32 -59 -40 -122 -26 -147Q-14 -160 1 -149'
             'L19 -60Q24 -29 9 -9Z',paint('dark'),INK,3),
        path('M-25 -145Q-15 -159 0 -148L5 -127L-31 -121Q-31 -135 -25 -145',GOLD),
        line('M-20 -115Q-12 -67 3 -25','#9ca5b6',2.6)
    ])
    propeller = join([
        blade,g(blade,at(0,0,1,180)),
        dot(0,0,27,paint('engine'),INK,3),dot(0,0,15,paint('metal'),INK,3),
        dot(0,0,7,INK),dot(-14,-137,6,INK),
    ])
    art = join([
        paper(height=486,fill='#f2f5fa'),
        label(192,47,'Motor',33,INK,705),label(572,47,'Propeller',33,INK,705),
        g(ring+g(magnet,data_wheel='magnet'),at(192,244,.94)),
        g(dot(0,0,154,'none','#8094a9',2.5,stroke_dasharray='6 10')+
          g(propeller,data_wheel='blade'),at(572,244,.94)),
        line('M347 244H410',INK,3,stroke_dasharray='4 8'),
        dot(344,244,6,INK),dot(413,244,6,INK),
        box(0,419,760,67,INK),
        arrow(32,453,85,453,MINT,8,23),
        label(105,465,'Magnetic field',32,PAPER,670,'start'),
        label(725,465,'Step 1 of 6',32,'#ffcf7a',670,'end',data_lab_text='motion')
    ])
    alt = ('Six fixed coils surround a magnet. The north end of the magnet and the marked '
           'propeller tip point up. A green arrow marks the magnetic field.')
    buttons = ('<button type="button" data-spin="one">Next step <span aria-hidden="true">↻</span></button>'
               '<button type="button" data-spin="six">Turn once</button>')
    return svg(art,alt,h=486,cls='tg-device'), buttons


def wing():
    """A wind tunnel, from the side. Relative lift at three set airspeeds."""
    curves = [
        ('M32 128H108C201 128 213 100 286 100Q448 100 644 182L711 215','M692 204L717 218L689 221'),
        ('M32 182H97C195 182 195 136 285 136Q441 136 639 222L709 258','M691 246L716 262L687 264'),
        ('M32 235H101C156 235 158 254 225 255Q473 257 638 283L709 300','M685 289L718 302L685 308'),
        ('M32 280H86C169 280 219 302 303 302Q514 302 710 343','M685 330L718 345L685 349')
    ]
    threads = join(line(d,TIDE,4.5,stroke_dasharray='14 13',class_='tg-stream') +
                   path(tip,TEAL) for d,tip in curves)
    aerofoil = join([
        path('M165 218C166 171 270 155 338 170Q450 190 607 258'
             'Q433 226 259 230C204 233 168 242 165 218Z',paint('enamel'),INK,4),
        path('M179 218C182 204 203 190 226 184Q258 176 305 179'
             'Q406 194 465 216Q390 205 325 203Q266 201 179 218Z',PAPER),
        ellipse(254,207,29,11,paint('metal'),EDGE,2.4),
        line('M300 174L300 228M435 201L430 234',EDGE,3),
        line('M316 188L349 222L385 201L412 227',EDGE,2.6),
        line('M453 221L535 242',EDGE,3),
    ])
    art = join([
        paper(height=511,fill='#eff6f7'),
        label(28,51,'Full speed',32,INK,690,'start',data_lab_text='air'),
        g(threads,data_wind='lines'),
        aerofoil,
        label(735,52,'Air turns down',31,INK,680,'end',data_lab_text='down'),
        g(arrow(345,178,345,30,PAPER,21,43)+arrow(345,178,345,39,IRIS,12,31),
          data_wind='rise'),
        g(arrow(345,178,345,136,PAPER,17,27)+arrow(345,178,345,143,IRIS,10,18),
          data_wind='part',opacity='0'),
        label(378,78,'Lift',34,PLUM,735,'start',data_lab_text='push',stroke='#eff6f7',stroke_width=8,paint_order='stroke'),
        box(0,374,760,137,INK),
        label(36,428,'Wing lift',33,PAPER,670,'start'),
        label(724,428,'100%',36,'#a6ecdf',735,'end',data_lab_text='lift'),
        box(36,452,688,28,'#645d79',8),
        box(36,452,688,28,MINT,8,data_wind='bar'),
        join(line(f'M{36+i*172} 451v30',INK,5) for i in range(1,4))
    ])
    alt = ('Air flows past a fixed wing and leaves angled downwards. The wing experiences '
           'an upward force. The gauge reads 100% of the lift at our chosen speed.')
    return svg(art,alt,h=511,cls='tg-device'), switch(
        'speed','Air speed',[('0','Still air'),('1','Half speed'),('2','Full speed')],'2')


def chargers():
    """Split one supply across two occupied stands or use a single charger."""
    grid = join([
        line('M-56 69L0 -65L56 69M-39 67L-22 -36H22L39 67M0 -65V-36',INK,4),
        line('M-51 -28L0 -56L51 -28ZM-65 7L0 -22L65 7ZM-68 33H68',PLUM,5),
        line('M-26 7L38 65M25 7L-38 65',EDGE,4),
        join(line(f'M{x} {y}v13',TEAL,6) for x,y in [(-53,-23),(53,-23),(-63,11),(63,11)])
    ])

    def outlet():
        return join([
            box(-35,-49,70,104,paint('enamel'),9,INK,3),
            box(-26,-40,52,57,TEAL,4),
            path('M5 -36L-16 -7H-2L-7 13L15 -18H2Z',GOLD),
            line('M-19 34H6',EDGE,4),dot(18,34,6,TEAL)
        ])

    def bay(y, ident):
        return join([
            box(386,y-79,346,163,'#e4e1f0',15,'#988fae',2.4),
            g(outlet(),at(334,y,.91)),
            g(join([
                use('slice',573,y-18,.51),
                line(f'M366 {y-19}h17q17 0 17 18v15q0 13 15 13H492q20 0 20-20v-19',INK,5),
                label(555,y+67,'120 kW',31,TEAL,735,data_lab_text=ident),
            ]),data_branch=ident),
            label(554,y+12,'Free stand',32,PLUM,670,data_lab_text='open'+ident,opacity='0')
            if ident=='B' else ''
        ])
    art = join([
        paper(height=510,fill='#f4f4f9',pattern=None),
        label(123,54,'Site limit',32,INK,680),
        label(123,100,'240 kW',35,TEAL,730,data_lab_text='limit'),
        g(grid,at(123,219,1.06)),
        line('M206 209H250',EDGE,19),
        line('M206 209H250',MINT,10,data_cable='shared')
    ])
    for y,k in [(112,'A'),(307,'B')]:
        art += join([
            line(f'M250 209V{y}H299',EDGE,15),
            line(f'M250 209V{y}H299',MINT,7,data_cable=k),
            dot(292,y,7,INK),
            bay(y,k)
        ])
    art += join([
        dot(250,209,17,INK),dot(250,209,10,GOLD),
        line('M58 307H187',INK,4),
        box(0,414,760,96,INK),
        label(28,474,'24 kWh each',34,PAPER,675,'start',data_lab_text='pack'),
        label(731,474,'12 min',35,'#ffcf7a',720,'end',data_lab_text='minutes')
    ])
    alt = ('Two charging points share 240 kW equally. Each receives 120 kW and '
           'replaces 24 kWh in 12 minutes.')
    switches = switch('plugs','Aircraft charging',[('1','One'),('2','Two')],'2')
    switches += switch('supply','Power available',[('240','240 kW'),('480','480 kW')],'240')
    return svg(art,alt,h=510,cls='tg-device'), switches


def balance():
    """Look from behind, record a pair's total, then show the initial roll."""
    stage=[
        paper(height=511,fill='#ebf4f7'),
        join(line(f'M{x} 100V237', '#c5dbe0',2,stroke_dasharray='8 7') for x in (185,575)),
        line('M105 122H655M60 236H700','#bdcfd4',2.5,stroke_dasharray='6 8'),
        label(380,43,'Share of the upward push',32,INK,740),
        use('side-quad',380,254,1.25),
        dot(380,251,11,INK,PAPER,4)
    ]
    for side,x,colour in [('left',230,TEAL),('right',530,PLUM)]:
        stage.extend([box(x-84,64,168,54,colour,27),
                      label(x,103,'50%',35,PAPER,710,data_lab_text=side),
                      g(arrow(0,0,0,-78,colour,13,29),at(x,217),data_push=side)])
    stage.extend([
        box(0,357,760,154,INK),
        label(32,409,'A moment later',30,'#c1dbed',630,'start'),
        label(32,466,'Stays level',35,GOLD,740,'start',data_lab_text='roll'),
        line('M347 437H724',PAPER,2.5,stroke_dasharray='6 9',opacity=.65),
        g(use('side-quad',0,0,.8),at(535,435),data_balance='result'),
        dot(535,435,6,GOLD,INK,1.6)
    ])
    alt=('A rear view combines two rotors on each side. Both pairs supply half the upward push. '
         'The body stays level.')
    return svg(join(stage),alt,h=511,cls='tg-device'),switch(
        'strong','Which side pushes harder?',[(-1,'Left'),(0,'Equal'),(1,'Right')],0)


def position():
    """Flat map. A and B are equally distant from both fixes. C selects the upper fix."""
    backdrop=join([
        box(0,0,760,448,'#c7eeee'),
        path('M0 0H760V159H628V193H563V155H479V92H288V142H175V209H111V279H0Z',
             '#ebeee8','#8ab5ab',2),
        path('M760 444H0V351H248V372H415V299H489V326H663V240H760Z',
             '#ebeee8','#8ab5ab',2),
        line('M0 142H51V51H711V163M114 51V145M566 53V127M0 401H727V268M463 401V356',
             PAPER,14),
        join(box(x,y,w,h,'#c4d2d0',5) for x,y,w,h in [
            (14,32,19,77),(73,69,22,46),(25,165,55,22),(25,201,39,39),
            (142,76,43,31),(200,76,53,16),(263,12,92,21),(509,92,33,38),
            (591,79,17,82),(634,131,48,21),(628,86,29,31),(678,272,29,75),
            (126,369,86,13),(553,344,32,39),(614,348,65,16),(110,412,86,16)]),
        line('M122 165H66V260M692 74V216M35 373H109M472 386H643',
             '#cedad6',3),
    ])
    # Distances are fictional. No map scale or geographic coordinates.
    beacons=[(218,236,TEAL,'A'),(490,236,PLUM,'B'),(354,89,RUST,'C')]
    circles=[];anchors=[]
    for i,(x,y,colour,name) in enumerate(beacons,1):
        radius=((354-x)**2+(149-y)**2)**.5
        circles.append(g(dot(x,y,radius,'none',PAPER,12)+dot(x,y,radius,'none',colour,6),
                         data_ring=i,opacity=1 if i==1 else 0))
        anchors.append(g(dot(x,y,29,colour,PAPER,5)+label(x,y+11,name,32,PAPER,775),data_beacon=i))
    def spot(x,y,which):
        return g(dot(x,y,18,GOLD,INK,5)+dot(x,y,6,INK),data_fix=which,opacity=0)
    art=join([
        backdrop,join(circles),join(anchors),
        spot(354,149,'a'),spot(354,323,'b'),
        box(0,443,760,78,INK),
        label(29,494,'One distance',33,'#a5e6d7',660,'start',data_lab_text='ranges'),
        label(731,494,'Anywhere on the ring',32,PAPER,710,'end',data_lab_text='result')
    ])
    return svg(art,'One measured distance leaves a whole circle of possible positions around A.',
               h=521,cls='tg-device'),switch(
        'ranges','Distances from',[(1,'A'),(2,'A + B'),(3,'All three')],1)


def cells():
    """Four equal cells in series. Use equal units of charge, not energy."""
    layer=[
        paper(height=516,fill='#f1f4fa'),
        label(380,49,'Charge above the lower limit',34,INK,720),
        box(41,113,678,288,'#dadfe9',27,'#52556e',4),
        box(53,127,654,261,'#f8fbfc',22,'#bec8d3',3)
    ]
    for i,x in enumerate([147,302,457,612],1):
        layer.append(g(join([
            box(-24,131,48,36,paint('edge'),8,INK,4),
            box(-54,147,108,194,paint('enamel'),14,INK,5,data_cell=i),
            join(box(-42,291-44*j,84,37,'#d0dbe3',6) for j in range(4)),
            join(box(-42,291-44*j,84,37,TEAL if i!=3 else PLUM,6,
                     data_unit=j,data_column=i,opacity=0 if i==3 and j>1 else 1) for j in range(4)),
            label(0,375,'Cell '+str(i),29,INK,685),
            g(box(-55,202,110,85,INK,12)+label(0,255,'Limit',32,GOLD,750),
              data_limit=i,opacity=0)
        ]),at(x,0)))
    layer.extend([
        box(0,434,760,82,INK),
        label(31,488,'Cell 3 starts low',32,'#abe9db',695,'start',data_lab_text='weak'),
        label(729,488,'2 steps left',35,GOLD,710,'end',data_lab_text='run'),
    ])
    switches=switch('start','Starting charge',[(1,'Cell 3 low'),(0,'All full')],1)
    switches+=switch('used','Steps used',[(i,str(i)) for i in range(5)],0)
    alt=('A four-cell battery. The third cell has two blocks of usable charge. The other three have four each.')
    return svg(join(layer),alt,h=516,cls='tg-device'),switches


def capacity():
    """A resource limit with spare land to add units. This is not a flight plan."""
    def pad(x,k):
        marking=(dot(0,0,60,TEAL,PAPER,3.5)+dot(0,0,51,'none',PAPER,2.4)+
                 line('M-29 -20L0 27L29 -20',PAPER,10))
        return join([dot(x,149,60,'none','#8596a6',3,stroke_dasharray='7 7'),
                     g(marking,at(x,149),data_pad=k,opacity=1 if k==1 else 0)])
    def stand(x,k):
        plane=join([
            path('M0 -25L33 10V18L4 7L4 26L16 34V40L0 36L-16 40V34L-4 26L-4 7L-33 18V10Z',
                 PAPER,PLUM,3.4),ellipse(0,-9,6.5,24,PAPER,PLUM,3),
            path('M-5 -21Q0 -31 5 -21V-15H-5Z',TEAL),
            join(line(f'M{x} -11V19',PAPER,3)+
                 join(dot(x,y,4.1,GOLD,PLUM,1.7) for y in (-10,19)) for x in (-28,-14,14,28))
        ])
        return g(box(-42,-50,84,100,'none',10,'#8c91a3',3,stroke_dasharray='7 7')+
                 g(box(-42,-50,84,100,PLUM,10)+plane,data_stand=k,opacity=1 if k==1 else 0),at(x,339))
    # Each row contains one slot for each hourly visit that the resource can support.
    def boxes(y,key,colour,howmany):
        return join(box(449+47*(j%6),y+46*(j//6),38,36,'#d1dae2',5)+
                    box(449+47*(j%6),y+46*(j//6),38,36,colour,5,data_cap=key,
                        data_mark=j+1,opacity=1 if j<howmany else 0) for j in range(12))
    panel=join([
        paper(height=522,fill='#f2f7f5'),
        box(0,223,760,202,'#f3f1f9'),
        label(29,54,'Landing pads',34,TEAL,720,'start'),
        pad(122,1),pad(285,2),
        label(29,267,'Parking stands',34,PLUM,720,'start'),
        join(stand(69+96*i,i+1) for i in range(4)),
        line('M421 33V388','#bdcdd1',3),
        label(452,54,'6 visits / hour',32,TEAL,720,'start',data_lab_text='pad'),
        boxes(113,'pad',TEAL,6),
        label(452,267,'3 visits / hour',32,PLUM,720,'start',data_lab_text='stand'),
        boxes(299,'stand',PLUM,3),
        box(0,425,760,97,INK),
        label(29,487,'Site limit',35,PAPER,695,'start'),
        label(731,487,'3 visits per hour',36,GOLD,705,'end',data_lab_text='cap')
    ])
    alt='One pad could handle six visits per hour. One stand could handle three. Parking sets the site limit of three visits per hour.'
    switches=switch('pads','Landing pads',[(1,'1'),(2,'2')],1)
    switches+=switch('stands','Parking stands',[(i,str(i)) for i in range(1,5)],1)
    return svg(panel,alt,h=522,cls='tg-device'),switches


def switch(key, title, choices, selected):
    options = join(f'<button type="button" data-option="{i}" '
                   f'aria-pressed="{str(i==selected).lower()}">{name}</button>'
                   for i,name in choices)
    return (f'<div class="tg-switches" data-setting="{key}" role="group" aria-label="{title}">'
            f'<strong>{title}</strong><div>{options}</div></div>')


EXPERIMENTS = {
    'lift': (
        balance, 'What starts the tilt?',
        'Look from behind. Each arrow combines the push from the two rotors on that side. '
        'Which side will rise first?',
        'An even split keeps the drone level. The two turning effects cancel.',
        'The flight computer can ask one pair of motors to spin faster and the opposite pair to slow down. '
        'The side pushing harder starts to rise. The aircraft turns about a line from nose to tail. '
        'Pilots call this <b>roll</b>.|'
        'The arrows divide the same total push between the two sides. We have paused the upper picture '
        'just before the drone tips. The smaller picture shows which way it starts to turn. '
        'The angle is a sketch. When the body has tilted, the direction of the push changes too.',
        'quad pxctrl'),
    'signals': (
        position, 'How do distances put a dot on the map?',
        'Imagine three radio beacons on a flat map. Start with one exact distance. Add a second '
        'and then a third. How many places fit all the distances?',
        'The receiver could be anywhere on the green circle. Every point on it is equally far from A.',
        'A beacon is a known reference point. A distance from A draws a circle around A. '
        'The two points where the green and purple circles cross both fit A and B. '
        'Only the upper point also fits C. Finding a position from distances is called <b>trilateration</b>.|'
        'GPS uses the same idea in three dimensions. Each distance gives a sphere. '
        'The receiver’s clock also needs a correction. To find three coordinates and the clock correction, '
        'a receiver normally uses at least four satellites. Buildings and timing errors complicate the picture.',
        'circles four'),
    'energy': (
        cells, 'Can one low cell limit a whole pack?',
        'Look inside a tiny model battery. Four cells are connected in a single chain. '
        'Each step takes one block of charge from every cell. What happens at step two?',
        'Cell 3 has two blocks left. It will reach the lower limit first.',
        'A battery is made of individual <b>cells</b>. In this chain, called a series connection, '
        'the same current passes through all four. If one cell starts low, it can reach its lower '
        'limit while the others still have charge left.|'
        'A <b>battery management system</b> monitors individual cells. In this example it stops the chain '
        'at the first limit. Real packs may also use several chains and keep the cells closer in charge. '
        'Our counts represent electric charge above a chosen limit. The flight picture counts energy in kWh.',
        'cells series'),
    'vertiport': (
        capacity, 'Would a second pad help?',
        'Try a larger pier. Allow ten minutes of pad time per visit for landing and departure together. '
        'Each aircraft also needs 20 minutes on a stand. Add a pad, then add parking.',
        'One pad could serve six visits an hour. One stand could serve only three. Parking sets the limit.',
        'We count a visit from arrival through departure. A pad can serve at most 60 ÷ 10 = 6 visits per hour. '
        'A stand can serve 60 ÷ 20 = 3. Each square counts one potential visit. '
        'Every aircraft needs both resources, so the <b>smaller total</b> limits the site.|'
        'These are long-run ceilings for a separate planning exercise. We hold both times fixed. '
        'We assume enough customers, staff and electricity and allow pads to work independently. '
        'Real movement conflicts, uneven arrivals or bad weather could reduce the number served.',
        'capacity co'),
    'drone': (
        motor, 'How does an electric motor turn?',
        'The magnet and the propeller are on the same shaft. Watch the yellow tip with the black dot.',
        'At the start, the north end of the magnet points up.',
        'Tap <b>Next step</b>. The green arrow jumps ahead. The magnet follows, '
        'and so does the propeller.|'
        'The copper coils stay still. The controller sends electric current through them. Each coil becomes a '
        'magnet while current flows. By switching the current between coils and reversing it, '
        'the controller turns the combined <b>magnetic field</b>. The magnet on the shaft tries to '
        'line up with it.|'
        'This is one simple brushless motor. We show its motion in six slow steps. '
        'In flight the magnet turns continuously and the field keeps moving ahead of it.',
        'motor'),
    'evtol': (
        wing, 'What makes the wing lift the aircraft?',
        'Imagine a wing fixed inside a wind tunnel. Slow the air to half speed. How much lift remains?',
        'At our chosen full speed the gauge reads 100%.',
        'The wing turns the passing air downwards. The air pushes the wing upwards. '
        'Why does lift change so much? Doubling the speed sends twice as much air past the '
        'wing each second. If the air turns through the same angle, it also leaves with twice the '
        'downward speed.|'
        'Put the two effects together. <b>Doubling the speed gives four times the lift.</b> '
        'The air density, wing, angle and lift coefficient stay the same. The coefficient describes '
        'how effectively this wing produces lift under these conditions.|'
        'The percentages compare forces in this tunnel. In flight a pilot can change the wing’s angle. '
        'The rotors can also send air across the wing.',
        'wing equation'),
    'turnaround': (
        chargers, 'Would a second charger double the power?',
        'Suppose the pier adds a second stand. Each charger can deliver up to 240 kW. Both draw on the same supply.',
        'With both connected, each gets 120 kW. Replacing 24 kWh takes 12 minutes.',
        'Try <b>One</b> and then <b>Two</b>. The site divides available power equally between the '
        'connected aircraft. A single charger cannot use more than 240 kW even if the supply doubles.|'
        'This is a separate test with two 240 kW chargers. Both aircraft start '
        'together and need the same amount of energy as our <a href="#energy">passenger trip</a>. '
        'The clock counts charging alone. It leaves out other work and electricity losses.|'
        'Electric cars can share a power supply in a car park. Whether that saves money here '
        'depends on how often the second aircraft arrives while the first is still charging.',
        'shared pier')
}



# A short explanation belongs beside the static version of each experiment.
PAPER_CAPTIONS = {
    'lift': ('The top picture shows the push just before the drone responds. '
             'The side with more thrust starts to rise. This roll turns the drone about a line '
             'from nose to tail. The lower drawing sketches the direction of the turn.'),
    'signals': ('On a flat map the two distances from A and B fit two points. A third distance '
                'from C selects the upper one. GPS uses spheres in three dimensions. '
                'A fourth measurement helps to correct the receiver’s clock.'),
    'energy': ('On this single chain the same current flows through all four cells. Each step uses '
               'one block of charge from each. The battery management system stops the chain when '
               'the first cell reaches its lower limit.'),
    'vertiport': ('A visit needs ten minutes of pad time and 20 minutes on a stand. '
                  'That allows six visits per pad per hour and three per stand. The lower total '
                  'sets the ceiling. This separate planning exercise assumes steady demand '
                  'and independent pads.'),
    'drone': ('The controller changes the current in the copper coils. Their combined magnetic '
              'field turns. The magnet on the shaft follows it and turns the propeller. '
              'The coils stay still. We have drawn one of six steps in a continuous turn.'),
    'evtol': ('At half speed the wing meets half as much air each second and gives it half the '
              'downward speed. Lift falls to a quarter. This assumes the same wing, air density, '
              'angle and lift coefficient in the tunnel. A pilot can change the angle in flight.'),
    'turnaround': ('Each charger can supply up to 240 kW. Two aircraft sharing a 240 kW supply '
                   'equally get 120 kW each. To gain 24 kWh each takes 12 minutes. A 480 kW supply '
                   'cuts this to six minutes. The clock counts charging alone and ignores losses.')
}

# Short captions keep both reading and classroom selectors legible on a phone.
MENU = {
    'motor': 'Inside a motor',
    'balance': 'Starting a roll',
    'position': 'Map distances',
    'wing': 'Wing lift',
    'cells': 'Battery cells',
    'capacity': 'Landing pads',
    'chargers': 'Two chargers'
}

# Each short conclusion is for projection after a prediction. Reading view
# has its own fuller explanation with assumptions and references.
LESSONS = {
    'motor': 'The coils stay still. Switching the current moves the magnetic field. The magnet follows it and turns the shaft.',
    'balance': 'The two sides push at equal distances from the centre. The stronger push wins and that side begins to rise.',
    'position': 'A distance gives a circle. Two circles can cross twice. The third circle passes through just one of those points.',
    'wing': 'Half as much air passes the wing each second and its downward speed halves. In this tunnel that leaves a quarter of the lift.',
    'cells': 'The same current passes through every cell in this chain. The first one to reach its limit stops them all.',
    'capacity': 'Each visit needs both landing time and parking time. The smaller of the two hourly limits sets the ceiling.',
    'chargers': 'Each charger can deliver at most 240 kW. To run both at full power, the site needs to supply 480 kW in this example.'
}


def experiment(key):
    if key not in EXPERIMENTS:
        return ''
    draw, title, lead, first, explanation, references = EXPERIMENTS[key]
    image, buttons = draw()
    paragraphs = join('<p>'+p+'</p>' for p in explanation.split('|'))
    reads = join(f'<li><a href="{escape(BOOKS[ref][1])}">{escape(BOOKS[ref][0])}</a></li>'
                 for ref in references.split())
    return f"""
        <details class="tg-more tg-lab" id="{draw.__name__}">
          <summary><span><span class="tg-lab-badge">Experiment</span> {title}</span></summary>
          <div class="tg-inset">
            <div class="tg-bench">{image}</div>
            <div class="tg-lab-right">
              <h2 class="tg-trial-title" id="tg-trial-{draw.__name__}">{title}</h2>
              <div class="tg-lab-actions">
                <p>{lead}</p>
                <div class="tg-lab-controls tg-action">{buttons}</div>
              </div>
              <p class="tg-lab-output" role="status" aria-atomic="true">{first}</p>
              <p class="tg-trial-why">{LESSONS[draw.__name__]}</p>
              <div class="tg-explain">
                {paragraphs}
                <p class="tg-print-note">{PAPER_CAPTIONS[key]}</p>
                <h4>Sources and further reading</h4>
                <ul>{reads}</ul>
              </div>
            </div>
          </div>
        </details>"""
