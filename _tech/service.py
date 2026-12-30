"""The ten service comparisons in the second half of the technology guide.

Diagrams shared with the classroom challenges use their existing geometry.
Other illustrations start with a complete example before scripts load.
"""
from . import flight_art as art
from .ink import (INK, EDGE, TEAL, PLUM, IRIS, PAPER, MINT, GOLD, FOG, RUST,
                  join, g, at, use, paint, path, line, box, ellipse, dot, label, arrow, paper)
from .frame import picture, choice, handle, live, layer

SEA = '#d5efec'
PALE = '#efeaf6'


def shared(svg, controls, head, note):
    return ('<div class="tg-picture tg-follow">' + svg + '</div>', controls, live(head, note))


def parcel():
    return shared(
        art.parcel(),
        choice('Handover design', ['Land at a dock', 'Use a winch'], 'method') +
        choice('Handover stage', ['Carry', 'Arrive', 'Unload', 'Finish']),
        'The box travels in a carrier',
        'This drone secures the parcel in a tray under its body. The box, its packaging and the tray add weight.')


def wind():
    return shared(
        art.wind(), choice('Wind speed', ['Still air', '12 km/h', '20 km/h', '30 km/h'], 'wind'),
        'Six minutes each way', 'In still air the drone covers 6 km in 6 minutes. Both legs take 12 minutes together.')


def utm():
    return shared(
        art.utm(),
        choice('Follow a plan', ['Share', 'Check', 'Revise', 'Monitor', 'Review'], style='tg-five') +
        choice('Airspace at minute 10', ['No change', 'New restriction'], 'limit'),
        'What do operators share?',
        'Unmanned aircraft system traffic management (UTM) helps operators coordinate. The clinic shares the area, height and time it intends to use through a digital service.')


def message():
    return shared(
        art.message(),
        choice('Message contents', ['Time only', 'Add zone', 'Add event', 'Full request'], style='tg-four') +
        choice('Receiver assumes', ['Assume arrival', 'Assume departure'], 'event', 1),
        'A missing time zone',
        'The sender meant 08:00 in Hong Kong. The receiver assumed 08:00 UTC. That is 16:00 in Hong Kong.')


def privacy():
    return shared(
        art.privacy(),
        choice('Framing', ['Wide view', 'Crop later', 'Aim closer'], 'view') +
        choice('Inspect the file', ['Original', 'Report']),
        'The frame takes in two homes',
        'The wide view records two people as well as the crack. An uncropped report repeats that view.')


def small_battery(x, y, colour=TEAL, **attrs):
    return g(box(-47, -26, 91, 52, PAPER, 8, colour, 4) +
             box(44, -12, 9, 24, colour, 3) +
             join(box(k, -17, 15, 34, colour, 3) for k in (-38, -18, 2, 22)), at(x,y), **attrs)


def crate(x, y, tag, wide=False, insulated=False):
    half=145 if wide else 69
    return g(join([
        box(-half, 0, 2*half, 102, paint('case'), 8, INK, 3),
        box(-half, 0, 2*half, 24, '#ffdb92', 6, INK, 2),
        box(-12, 0, 24, 39, '#fff5ca', 2, INK, 2),
        box(-51, 48, 102, 42, PAPER, 5),
        label(0, 79, tag, 27, INK, 720),
        (line('M-57 32V90M57 32V90', PLUM, 10) +
         line('M-57 32V90M57 32V90', '#d6bdea', 5, stroke_dasharray='4 7')) if insulated else ''
    ]), at(x,y))


def payload():
    tray = join([
        box(35, 116, 356, 160, '#dae1e8', 20, INK, 4),
        line('M212 118V274', EDGE, 3, stroke_dasharray='7 8'),
        box(28, 249, 370, 32, paint('metal'), 10, INK, 3),
        line('M66 260H356', PAPER, 3), dot(50,264,5,EDGE), dot(376,264,5,EDGE)
    ])
    def arrangement(style):
        heavy=style==1
        tag='1,100 g' if heavy else '900 g'
        return layer(
            (crate(213,141,tag,True) if style==2 else
             crate(132,141,tag,insulated=heavy)+crate(294,141,tag,insulated=heavy)) +
            label(213,330,('Two slim boxes','More padding','One wide box')[style],31,INK), style)
    body=join([
        paper(fill='#eef4f5'),
        label(213,46,'Can both fit?',32,PLUM,740),
        label(581,46,'Both on the scale',31,TEAL,740),
        use('side-quad',215,92,.60), tray, join(arrangement(i) for i in range(3)),
        box(446,141,271,112,TEAL,18,INK,3),
        box(465,162,232,66,INK,11),
        label(581,208,'1,800 g',36,MINT,730,data_fl_text='grams'),
        box(425,117,312,29,paint('metal'),9,INK,3),line('M445 126H717',PAPER,3),
        box(446,281,271,21,FOG,6),
        box(446,281,203.25,21,TEAL,6,data_fl='mass'),
        line('M671.83 270V313',INK,5),label(581,352,'Limit 2,000 g',29,INK,670),
        label(213,373,'Two spaces',27,EDGE,590),
        art.footer('One flight for both orders')
    ])
    return (picture(body,'Two 900 g boxes fit in the tray, weighing 1,800 g together against a 2,000 g limit.',extra='tg-follow'),
            choice('Packing method',['Slim boxes','Padded boxes','Wide boxes'])+
            choice('Cost per flight',['HK$80 / trip','HK$96 / trip'],'fee'),
            live('HK$40 per parcel','Two slim boxes fit. Each weighs 800 + 100 = 900 g. One HK$80 flight carries both orders.'))


def landmark(x, y, size=1):
    return g(join([
        ellipse(7,8,22,23,'#56556b',opacity='.28'),
        dot(0,0,20,PAPER,INK,3), dot(0,0,13,TEAL,INK,2),
        line('M-7 0H7M0 -7V7',PAPER,3)
    ]), at(x,y,size))


def pier():
    """Matching survey features on a fictional pier. One metre spans eight units."""
    scenery = [
        box(0,0,760,500,'#b5dfde'),
        join(line(f'M{x} {y}q11 7 22 0t22 0',PAPER,2.3,opacity='.75')
             for y in (102,324,386) for x in range((y%25)+6,720,83)),
        box(30,138,700,172,'#719599',6,INK,3),
        box(30,130,700,165,'#f4e5cf',5,INK,3),
        line('M37 274H720',PAPER,4,stroke_dasharray='19 13'),
        join(box(x,157,109,84,shade,4,INK,2)
             +line(f'M{x+9} 170h91M{x+9} 182h91M{x+9} 194h91',PAPER,2,opacity='.7')
             for x,shade in [(92,'#b9a7cb'),(250,'#96bbb7'),(414,'#dfad73'),(563,'#9bafc5')]),
        join(box(x,120,28,13,INK,4) for x in range(79,710,80)),
        join(landmark(x,y,.78) for x,y in [(200,225),(280,184),(360,239)]),
        g(box(-23,-12,46,24,PAPER,7,INK,3)+box(-12,-8,27,16,PLUM,2),
          at(607,262,.72)),
        join(dot(459+i*31,213,10,TEAL,INK,2) for i in range(3))
    ]
    return join(scenery)


def mapping():
    # The frames share the same north-south extent. Only horizontal overlap varies.
    body=join([
        pier(),
        box(0,0,760,71,PLUM),label(380,47,'Each photo covers 40 m',32,PAPER,700),
        box(300,96,80,228,'#ffdd79',opacity='.58',data_fl='over'),
        box(300,96,80,228,paint('hatch'),opacity='.72',data_fl='stripes'),
        box(60,96,320,228,'none',7,TEAL,7),
        box(48,79,55,53,TEAL,13), label(75,116,'A',32,PAPER,750),
        g(box(0,96,320,228,'none',7,PLUM,7,stroke_dasharray='17 9')+
          box(278,294,55,53,PLUM,13)+label(305,331,'B',32,PAPER,750),
          at(300,0),data_fl='second'),
        join(g(landmark(x,y,.78)+dot(x,y,27,'none',GOLD,7)+dot(x,y,31,'none',INK,2),
               data_match=380-x,opacity=1 if x==360 else 0)
             for x,y in [(200,225),(280,184),(360,239)]),
        line('M60 372H620M60 357V387M620 357V387',INK,4,data_fl='span'),
        g(box(-68,-24,136,48,PAPER,12,INK,2)+label(0,10,'70 m',30,INK,740,data_fl_text='metres'),
          at(340,372),data_fl='distance'),
        art.footer('10 m appears in both photos')
    ])
    return (picture(body,'Two 40 m footprints share 10 m. One vent appears in both photos. Together the frames cover 70 m.',extra='tg-map-frame'),
            handle('overlap','Length in both photos',30,'m',0,10,5),
            live('70 m of the pier','The 10 m shared strip contains one marked vent. Count that strip once. The two frames cover 40 + 40 − 10 = 70 m.'))


def meter_box(x,y):
    return g(box(-122,-103,244,188,paint('enamel'),19,INK,4)+
             box(-104,-80,208,80,INK,9)+
             label(0,-26,'30 kWh',39,MINT,730,data_fl_text='grid')+
             join(line(f'M{i} 23v31',PLUM,4.4) for i in range(-88,11,11))+
             dot(74,40,15,TEAL,INK,3)+dot(74,40,7,MINT),at(x,y))


def meter():
    contents=join([
        paper(), label(164,56,'Grid meter',33,TEAL),label(589,56,'Battery',33,PLUM),
        line('M164 103V82M162 263V293',INK,8),
        meter_box(164,205),
        box(479,110,218,164,PLUM,17,INK,4),
        box(506,94,42,17,EDGE,3),box(628,94,42,17,EDGE,3),
        box(494,125,188,128,PAPER,8),
        label(588,188,'24 kWh',36,PLUM,730,data_fl_text='pack'),
        join(box(x,208,25,27,TEAL,4) for x in range(508,652,34)),
        arrow(299,182,462,182,TEAL,9,19),
        g(arrow(380,182,380,282,RUST,7,17)+dot(380,182,9,RUST,INK,2),data_fl='lost'),
        label(380,324,'6 kWh lost',31,RUST,710,data_fl_text='loss'),
        box(55,353,650,38,FOG,6),box(55,353,520,38,TEAL,6,data_fl='into'),
        box(575,353,130,38,GOLD,6,data_fl='waste'),
        box(575,353,130,38,paint('hatch'),6,data_fl='stripe'),
        art.footer('80% stored  ·  20% lost')
    ])
    return (picture(contents,'30 kWh at the meter stores 24 kWh in the battery. The difference is 6 kWh.',extra='tg-follow'),
            choice('Share of energy stored',['80%','90%','100%'],'efficiency')+
            handle('extra','Extra hover time',3,'min'),
            live('30 kWh at the meter','At 80% efficiency, divide 24 by 0.80. The equipment draws 30 kWh to store 24 kWh. The other 6 kWh count on the bill too.'))


def taper():
    # x=60..700 represents 0..100% on the battery, 0..32 min on the time axis.
    artboard=join([
        paper(fill=PALE),label(38,52,'40 kWh battery',33,PLUM,740,'start'),
        label(722,52,'20% to 100%',31,PLUM,670,'end',data_fl_text='fill'),
        box(46,97,667,91,PAPER,16,INK,4),box(713,120,12,45,INK,3),
        box(60,111,128,63,FOG,5),box(188,111,384,63,TEAL),
        box(572,111,128,63,GOLD,5,data_fl='last'),
        box(572,111,128,63,paint('hatch'),5,data_fl='lastline'),
        label(124,153,'Start',27,INK,720),label(380,155,'+24 kWh',34,PAPER,730),
        line('M188 95V185M572 95V185',INK,3),
        label(188,222,'20%',27,INK),label(572,222,'80%',27,INK),
        label(60,277,'120 kW first',29,TEAL,730,'start',data_fl_text='first'),
        label(700,277,'60 kW at the end',29,RUST,730,'end',data_fl_text='second'),
        box(60,301,640,46,FOG,5),box(60,301,240,46,TEAL,4,data_fl='quick'),
        box(300,301,160,46,GOLD,4,data_fl='slow'),
        box(300,301,160,46,paint('hatch'),4,data_fl='slashes'),
        join(line(f'M{60+i*160} 350v10',INK,3)+label(60+i*160,393,8*i,26,INK,670) for i in range(5)),
        line('M460 290V353',INK,5,data_fl='finish'),
        art.footer('12 + 8 = 20 minutes')
    ])
    return (picture(artboard,'From 20% to full. A 120 kW supply adds 24 kWh in 12 minutes, then 8 kWh at 60 kW in eight minutes.',extra='tg-follow'),
            choice('Target charge',['To 80%','To 90%','To 100%'],'target',2)+
            choice('Available charging power',['60 kW','120 kW','240 kW'],'rate',1),
            live('20 minutes to reach 100%','Adding 24 kWh takes 12 minutes at 120 kW. The last 8 kWh take eight more minutes at 60 kW.'))


def timeline(i, wait=0):
    start=114+10*i*10
    end=start+10*wait
    return g(join([
        label(59,11,chr(65+i),33,INK,770),
        line('M108 0H621',FOG,3),
        box(start,-11,end-start,22,GOLD,6,data_fl=f'wait{i}'),
        dot(start,0,17,PAPER,PLUM,4),
        dot(end,0,10,TEAL,INK,1.5,data_fl=f'leave{i}'),
        label(723,11,10*i+wait,31,TEAL,730,'end',data_fl_text=f'time{i}')
    ]),at(0,213+66*i))


def swap():
    body=join([
        paper(fill='#eaf4f2'),
        label(30,58,'Ready at the start',30,PLUM,700,'start'),
        join(small_battery(410+i*126,47,data_fl=f'spare{i}',opacity=1 if i<2 else .15) for i in range(3)),
        box(22,101,716,301,PAPER,22),
        dot(57,145,13,PAPER,PLUM,4),label(85,155,'Arrive',27,INK,670,'start'),
        box(230,134,58,19,GOLD,4),label(306,155,'Wait',27,INK,670,'start'),
        dot(437,145,11,TEAL),label(463,155,'Leave',27,INK,670,'start'),
        label(725,155,'Min',26,PLUM,740,'end'),
        join(line(f'M{114+100*i} 182v178','#d0d8df',2.6)+label(114+100*i,391,i*10,26,EDGE,650) for i in range(6)),
        timeline(0),timeline(1),timeline(2,5),
        art.footer('Drone C waits 5 minutes')
    ])
    return (picture(body,'Two spare packs. Drones A and B leave at minutes 0 and 10. C arrives at 20 and leaves at 25.',extra='tg-follow'),
            choice('Spares with charging bays',['1 spare','2 spares','3 spares'],'bays',1)+
            choice('Minutes to refill a pack',['15 min to refill','25 min to refill'],'refill',1),
            live('Five minutes of waiting','A and B take the two spare packs. At minute 20 neither has been replaced. C waits five minutes for the first recharge to finish.'))


PICTURES = {fn.__name__:fn for fn in (parcel,payload,wind,utm,message,mapping,privacy,meter,taper,swap)}
