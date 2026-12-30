"""Second pictures. These fixed comparisons are readable on paper and in class."""
from .ink import (INK, EDGE, TEAL, PLUM, PAPER, MINT, GOLD, FOG, RUST,
                  join, g, at, use, paint, path, line, box, dot, label, arrow, paper)
from .detail import plate
from .service import SEA, PALE, small_battery, landmark
from .flight_art import carton, clock, windows


def comparison(art, alt, h=440):
    return plate(paper(height=h,fill='#eef4f6')+art,alt,h)


def parcel():
    def cell(x, caption, hook, base):
        return g(join([
            box(-113,24,226,382,PAPER,17,PLUM,2),
            dot(0,75,31,PLUM),dot(0,75,19,GOLD,INK,2),
            line('M-12 76h24M0 64v24',INK,4),
            line(f'M0 107V{hook}',INK,4),
            line(f'M0 {hook}v10q0 14 10 7l3 -8',TEAL,7),
            g(carton(),at(0,base,1.27)),
            box(-84,302,168,16,TEAL,4),
            label(0,375,caption,29,PLUM,710)
        ]),at(x,0))
    return comparison(cell(132,'Line holds',142,176)+cell(380,'Box rests',206,239)+cell(628,'Hook clear',135,239),
                     'First the line supports the box. Once the ground supports it, the hook can disengage and rise.')


def payload():
    def row(y, labeltext, trips, cost, each, colour):
        badges=join(use('side-quad',286+92*j,y,.21) for j in range(trips))
        return (box(20,y-49,720,98,PAPER,14)+
                label(38,y+10,labeltext,28,INK,650,'start')+badges+
                label(548,y+10,cost,30,colour,710,'end')+
                label(715,y+10,each,32,colour,755,'end'))
    return comparison(join([
        label(38,56,'Two boxes',27,PLUM,690,'start'),
        label(330,56,'Flights',27,PLUM,690),label(548,56,'Total',27,PLUM,690,'end'),
        label(715,56,'Each',27,PLUM,690,'end'),
        row(132,'Together',1,'HK$80','HK$40',TEAL),
        row(246,'Higher cost',1,'HK$96','HK$48',TEAL),
        row(360,'One by one',2,'HK$160','HK$80',RUST)
    ]),'Two orders. A single HK$80 trip costs HK$40 each, a HK$96 trip costs HK$48 each, and two HK$80 trips cost HK$80 each.')


def wind():
    return comparison(join([
        label(380,53,'6 km each way · Wind 20 km/h',33,PLUM),
        box(57,91,646,87,PLUM,16), box(57,91,431,87,TEAL,16),
        box(462,91,26,87,TEAL),
        label(266,147,'9 min out',35,PAPER,730),
        label(596,145,'4.5 min back',31,PAPER,730),
        line('M57 192v18h646v-18',INK,4),
        label(380,259,'13.5 minutes = 0.225 hours',32,INK),
        box(30,298,700,111,PAPER,12,TEAL,3),
        label(380,369,'12 km ÷ 0.225 h ≈ 53.3 km/h',36,TEAL,730)
    ]),'Out at 40 km/h takes 9 minutes. Back at 80 km/h takes 4.5 minutes. The trip average is about 53.3 km/h.')


def utm():
    def node(x,y,words,colour):
        return (box(x-151,y-42,302,84,PAPER,16,colour,3)+label(x,y+10,words,30,colour))
    return comparison(join([
        label(380,48,'Information and decisions',34,PLUM,740),
        node(183,133,'Flight plan',TEAL),node(576,133,'Restriction',RUST),
        arrow(183,179,311,237,TEAL,5,16),arrow(576,179,449,237,RUST,5,16),
        box(182,237,396,72,PLUM,18),label(380,284,'Service sends alert',32,PAPER,720),
        arrow(380,312,380,351,PLUM,6,17),
        box(125,353,510,67,TEAL,17), label(380,397,'Operator reassesses the plan',30,PAPER,730),
    ]),'The service compares a flight plan with new information and sends a warning. The operator decides how to respond.')


def message():
    def clock_card(x,ink,h,zone):
        return (box(x-158,31,316,302,PAPER,18,ink,3)+label(x,90,zone,34,ink,760)+
                g(clock(x,h,zone,ink),at(0,-65))+label(x,308,'14 May',26,INK,670))
    return comparison(join([
        clock_card(184,TEAL,0,'00:00 UTC'),clock_card(576,PLUM,8,'08:00 HKT'),
        arrow(334,192,426,192,INK,6,17),label(379,171,'+8 h',25,INK),
        label(380,403,'Same departure · Same instant',33,TEAL,730)
    ]),'A departure on 14 May at midnight UTC occurs at eight in the morning in Hong Kong on the same date.')


def camera(x):
    return (use('side-quad',x,59,.54)+box(x-24,84,48,32,INK,8)+dot(x,105,12,TEAL,PAPER,3))


def mapping():
    return comparison(join([
        camera(150),camera(610),
        box(0,348,760,92,'#b9d7ce'),box(277,254,206,94,'#d0c1d9',0,PLUM,3),
        box(257,238,246,24,PLUM,6),
        join(box(x,276,27,51,PAPER,3) for x in range(303,451,53)),
        line('M150 105L380 237L610 105',TEAL,6),
        line('M150 105L95 346M610 105L665 346',PLUM,3,stroke_dasharray='7 8'),
        dot(380,237,13,GOLD,INK,4),
        label(380,162,'Same feature',28,INK),arrow(380,176,380,216,RUST,5,14),
        label(380,404,'Two views of one roof',34,INK)
    ]),'Two cameras see the same point on a raised roof. In an ideal side view the two lines of sight meet at that point.')


def fragment(x,y,full):
    picture=join([
        box(-111,-47,222,94,'#e5d6be',8,EDGE,2),
        (g(windows(0),at(-94,-84,.32))+g(windows(0),at(51,-84,.32))) if full else
        (box(-111,-47,76,94,INK,6)+box(35,-47,76,94,INK,6)),
        line('M-12 -37l10 19 -5 16 20 9 -6 7 4 19M14 7l9 3',EDGE,4)
    ])
    return g(picture,at(x,y))


def privacy():
    return comparison(join([
        label(315,58,'Stored file',30,PLUM),label(609,58,'Report',30,PLUM),
        label(26,148,'Crop',29,INK,680,'start'), label(26,185,'later',29,INK,680,'start'),
        fragment(315,155,True), fragment(609,155,False),
        arrow(430,155,495,155,PLUM,5,15),
        label(26,287,'Frame',29,INK,680,'start'),label(26,324,'tightly',29,INK,680,'start'),
        fragment(315,295,False), fragment(609,295,False),
        arrow(430,295,495,295,TEAL,5,15),
        label(380,405,'Same report, different originals',32,TEAL,730)
    ]),'Two reports show only the crack. Only the original captured with the wide framing also shows the windows.')


def meter():
    return comparison(join([
        label(380,55,'30 kWh enters the charger',33,INK),
        join(box(48+i*135,99,123,108,TEAL if i<4 else RUST,13)+
             label(109+i*135,164,'6',40,PAPER,750) for i in range(5)),
        line('M55 226v16h511v-16M597 226v16h106v-16',INK,4),
        label(311,291,'24 kWh stored',31,TEAL,700),
        label(648,291,'6 lost',31,RUST,690),
        box(27,333,706,80,PLUM,16),
        label(380,386,'30 kWh × 0.8 kg/kWh = 24 kg CO₂e',31,PAPER,730)
    ]),'Four equal 6 kWh blocks reach the battery and one does not. The example grid factor applies to the entire 30 kWh input.')


def taper():
    return comparison(join([
        label(380,52,'Power entering the battery',32,PLUM),
        box(137,106,348,198,TEAL),
        box(485,205,232,99,GOLD),
        box(485,205,232,99,paint('hatch')),
        line('M137 80V304H727',INK,4),
        label(115,116,'120',28,INK,650,'end'),label(115,216,'60',28,INK,650,'end'),
        label(115,292,'kW',27,INK,610,'end'),
        label(310,208,'24 kWh',36,PAPER,740),
        box(512,229,174,53,PAPER,12),label(599,266,'8 kWh',32,INK,740),
        join(label(x,347,t,29,INK) for x,t in ((137,'0'),(485,'12'),(717,'20'))),
        label(425,408,'Minutes since charging began',29,PLUM,650)
    ]),'The height is power and the width is time. The first rectangle represents 24 kWh, the second 8 kWh.')


def swap():
    return comparison(join([
        label(380,54,'Two bays · 25 minutes to refill',33,INK),
        join(line(f'M{151+160*i} 98V313',FOG,3)+label(151+160*i,343,10*i,26,INK,650)
             for i in range(4)),
        label(80,149,'Bay 1',28,PLUM,680),label(80,239,'Bay 2',28,PLUM,680),
        box(151,108,400,62,TEAL,7),label(351,150,'A’s empty pack',30,PAPER,740),
        box(311,198,400,62,PLUM,7),label(511,240,'B’s empty pack',30,PAPER,740),
        box(471,276,80,27,GOLD,4),
        line('M471 83V318M551 83V318',INK,3,stroke_dasharray='5 7'),
        label(551,343,'25',26,RUST,730),
        label(380,408,'C arrives at 20 and leaves at 25',32,TEAL,730)
    ]),'A returns a pack at minute 0. It finishes charging at 25. B returns one at 10. It finishes at 35. C must wait five minutes.')


PLATES = {fn.__name__:fn for fn in (parcel,payload,wind,utm,message,mapping,privacy,meter,taper,swap)}
