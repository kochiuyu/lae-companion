"""Original diagrams that extend the harbour guide for class discussions.

All moving parts have named hooks. The same geometry is used with a clicker,
touch or keyboard. These are conceptual pictures, not operating instructions.
"""
from .ink import (INK, EDGE, PLUM, TEAL, TIDE, MINT, GOLD, RUST, PAPER, FOG, IRIS,
                  n, join, g, at, use, paint, path, line, box, ellipse, dot, label,
                  arrow, svg, paper)
from .frame import layer


def footer(text, key="caption", y=424):
    return (box(0, y, 760, 500-y, INK) +
            label(380, (500+y)/2+11, text, 32, PAPER, 670, data_fl_text=key))


def scenery():
    return (box(0, 0, 760, 500, paint("sky")) + dot(656, 81, 48, paint("sun")) +
            use("cloud", 20, 122, .75) + use("cloud", 296, 63, .67) +
            use("hills", 0, 201, .76, opacity=".6") +
            use("city", 0, 244, .76, opacity=".45") +
            box(0, 355, 760, 70, "#bcd7d3") +
            line("M0 355H760", TEAL, 3))


def carton():
    return join([
        # A sealed box, front face. The small handle belongs to the package.
        path("M-17 1Q-17 -16 0 -16T17 1", "none", INK, 4),
        box(-44, 0, 88, 49, paint("case"), 6, INK, 3),
        box(-45, 0, 90, 13, "#ffda82", 3, INK, 2),
        box(-8, 0, 16, 21, "#fff6cc", 1, INK, 1.6),
        box(-35, 20, 19, 19, PAPER, 3), line("M-31 26h11M-31 32h7", TEAL, 2),
        line("M24 39V25M19 30l5 -6 5 6", INK, 3)
    ])


def aircraft():
    # Side view with an open space under the body for two alternative carriers.
    return join([
        g(line("M-95 -4L-41 6H41L95 -4", PLUM, 9) +
          use("side-motor", -95, -5, .70) + use("side-motor", 95, -5, .70),
          at(0, -18), opacity=".63"),
        line("M-66 13L-83 91M66 13L83 91M-99 92h30M99 92H69", INK, 8),
        line("M-66 13L-83 89M66 13L83 89", LIFT, 3),
        line("M-140 -6L-29 4H29L140 -6", INK, 13),
        line("M-140 -7L-29 3H29L140 -7", FOG, 6),
        use("side-motor", -140, 2, .95), use("side-motor", 140, 2, .95),
        path("M-79 -5Q-66 -38 -21 -38H30Q74 -38 82 -4L67 17H-60Z",
             paint("enamel"), INK, 3),
        path("M-78 -4Q-24 1 80 -9L66 17H-60Z", TEAL, INK, 2.6),
        path("M-44 -36H-22L-14 -10H-42Z", GOLD, INK, 2),
        line("M-38 7H-4", MINT, 4), dot(68, 6, 13, EDGE, INK, 2),
        dot(72, 6, 7, TIDE), dot(74, 3, 2, PAPER),
    ])


LIFT = "#89a5b0"


def parcel():
    # The delivery station, cargo cradle, hook and aircraft move independently.
    dock = join([
        box(0, 388, 457, 36, "#739299", stroke=INK, width=3),
        box(72, 381, 292, 13, PAPER, 5, INK, 3),
        line("M100 407h170M294 407h38", GOLD, 6),
        g(box(330, 371, 113, 11, PLUM, 4, INK, 2) +
          line("M345 375V389M428 375V389", INK, 5) +
          join(dot(x, 376, 4, PAPER) for x in range(341, 440, 17)), data_fl="roller")
    ])
    carrier = join([
        line("M-54 15V67Q-54 85 -40 85H40Q54 85 54 67V15", PLUM, 9),
        line("M-51 15v47M51 15v47", "#a993d5", 3)
    ])
    cable = box(-26, 14, 52, 17, PLUM, 6, INK, 3) + line("M-5 25h10", GOLD, 4)
    view = join([
        scenery(),
        box(0, 388, 760, 36, "#98b1b6"), line("M0 388H760", INK, 3),
        g(dock, data_fl="dock"),
        ellipse(212, 386, 117, 18, paint("shade")),
        g(aircraft()+g(carrier, data_fl="rack")+g(cable, data_fl="reel", opacity=0),
          at(217, 113), data_fl="ship"),
        line("M217 142V149", INK, 4, data_fl="cord", opacity=0),
        g(carton(), at(217, 147), data_fl="box"),
        g(box(-7, -7, 14, 15, EDGE, 3, INK, 1) +
          line("M0 4v9q1 10 8 3l1 -4", INK, 4), data_fl="hook", opacity=0),
        # Magnified section through the carrier. No dimensions are implied.
        line("M262 188L468 166", INK, 3, stroke_dasharray="6 8", data_fl="lead"),
        box(466, 25, 274, 375, PAPER, 24, PLUM, 2.8),
        label(603, 72, "Carrier", 33, PLUM, 760, data_fl_text="zoom"),
        box(486, 93, 234, 234, "#f2f0fa", 20),
        layer(join([
            box(507, 119, 192, 18, paint("metal"), 8, INK, 3),
            line("M525 138V261Q525 279 543 279H664Q683 279 683 261V138", PLUM, 13),
            g(carton(), at(604, 196, 1.57), data_fl="cargo"),
            box(509, 139, 32, 27, TEAL, 5, INK, 2), box(667, 139, 32, 27, TEAL, 5, INK, 2),
            line("M519 153h12M677 153h12", PAPER, 4),
            g(arrow(603, 219, 681, 219, TEAL, 8, 18), opacity=0, data_fl="out")
        ]), 0, "method"),
        layer(join([
            box(525, 108, 156, 19, paint("metal"), 5, INK, 2.8),
            line("M545 128V166H661V128", INK, 8),
            dot(604, 166, 44, TEAL, INK, 3),
            dot(604, 166, 35, PAPER, INK, 2.5),
            join(dot(604, 166, r, "none", PLUM, 2) for r in (13, 19, 25, 31)),
            g(line("M604 145V187M583 166H625", GOLD, 8)+dot(604, 166, 6, INK),
              data_fl="wheel"), line("M634 166V233", INK, 4, data_fl="detailcord"),
            g(box(-12, -7, 24, 23, TEAL, 4, INK, 2)+
              line("M0 15v18q5 16 14 5l3 -9", INK, 5), at(634, 230), data_fl="detailhook"),
            g(line("M590 296C594 260 651 260 660 296", PLUM, 5)+
              box(558, 293, 130, 24, GOLD, 5, INK, 2.5), data_fl="grip"),
            g(arrow(525, 218, 525, 279, RUST, 7, 15), data_fl="down"),
            g(arrow(525, 279, 525, 218, TEAL, 7, 15), data_fl="up", opacity=0)
        ]), 1, "method"),
        label(603, 373, "Held in tray", 29, INK, 670, data_fl_text="detail"),
        footer("The aircraft carries the box")
    ])
    return svg(view, "A parcel carried in a tray beneath the drone, with an enlarged view of the holder.")


def wind():
    def strip(y, outbound):
        key = "out" if outbound else "home"
        hue = TEAL if outbound else PLUM
        return join([
            label(28, y+37, "Out" if outbound else "Back", 31, hue, 765, "start"),
            label(203, y+37, "60 km/h", 29, INK, 610, "middle", data_fl_text=key+"speed"),
            label(725, y+37, "6 min", 32, hue, 710, "end", data_fl_text=key+"time"),
            box(295, y+9, 300, 32, FOG, 5),
            box(295, y+9, 150, 32, hue, 5, data_fl=key+"bar"),
            line("M445 "+n(y+4)+"v43", INK, 2.2, stroke_dasharray="3 6")
        ])
    art = join([
        scenery(), box(0, 0, 760, 59, PLUM),
        label(380, 40, "Still air", 30, PAPER, 680, data_fl_text="wind"),
        join(g(arrow(x+64, 90, x, 90, RUST, 6, 15),
               data_gust=i, opacity=0) for i,x in enumerate((22, 121, 220, 319, 418, 517, 616))),
        label(29, 152, "A", 35, INK, 740, "start"),
        label(731, 152, "B", 35, INK, 740, "end"),
        arrow(80, 144, 670, 144, TEAL, 5, 17, True),
        arrow(670, 219, 80, 219, PLUM, 5, 17, True),
        g(use("side-quad", 0, 0, .53), at(275, 138), data_fl="outcraft"),
        g(g(use("side-quad", 0, 0, .53), "scale(-1 1)"), at(464, 214), data_fl="homecraft"),
        box(0, 257, 760, 167, PAPER),
        label(28, 289, "Ground speed", 25, EDGE, 630, "start"),
        label(445, 289, "6 km each way", 25, EDGE, 630),
        label(725, 289, "Time", 25, EDGE, 630, "end"),
        strip(303, True), strip(362, False),
        footer("12 minutes in the air")
    ])
    return svg(art, "An out-and-back journey with six kilometres in each direction and a constant airspeed.")


def network_hub(x, name, colour, code, time):
    return g(join([
        box(-164, 0, 328, 92, PAPER, 17, colour, 3),
        dot(-119, 44, 29, colour),
        label(-119, 55, code, 31, PAPER, 730),
        label(-78, 39, name, 31, colour, 740, "start"),
        label(-78, 73, time, 29, INK, 650, "start", data_fl_text="time"+code),
        g(arrow(-21, 94, -21, 135, colour, 5, 12), data_fl="upload"+code),
        g(arrow(21, 135, 21, 94, RUST, 5, 12), opacity=0, data_fl="return"+code),
        box(-140, 136, 280, 61, colour, 14),
        label(0, 176, "Service "+code, 32, PAPER, 670)
    ]), at(x, 12))


def utm():
    # Time is drawn on a common linear scale. Restriction and conflict bands
    # are independently keyed so their causes remain visible without colour.
    view = join([
        paper(fill="#f0f6f7"),
        network_hub(186, "Clinic", TEAL, "A", "5–8 min"),
        network_hub(574, "Survey", PLUM, "B", "Draft"),
        g(arrow(326, 166, 435, 166, TEAL, 5, 14) +
          arrow(434, 193, 325, 193, PLUM, 5, 14), data_fl="exchange"),
        box(0, 221, 760, 203, PAPER),
        label(25, 256, "Same area and height", 28, INK, 700, "start"),
        label(737, 256, "Time in minutes", 26, EDGE, 620, "end"),
        join(line(f"M{101+70*i} 275v89", FOG, 2.3)+
             label(101+70*i, 401, 4+i, 26, EDGE, 620) for i in range(10)),
        label(45, 311, "A", 31, TEAL, 790), label(45, 360, "B", 31, PLUM, 790),
        box(171, 276, 210, 41, TEAL, 5),
        g(box(0, 325, 210, 41, PLUM, 5), at(241, 0), data_fl="request", opacity=0),
        g(box(241, 275, 140, 91, "#ffd384", 4, INK, 2) +
          box(241, 275, 140, 91, paint("hatch"), 4),
          data_fl="utmoverlap", opacity=0),
        g(box(521, 268, 70, 106, "#ffbd91", 4, RUST, 3) +
          path("M556 282l-25 46h50Z", INK)+line("M556 298v14", PAPER, 4)+dot(556, 320, 2.8, PAPER),
          data_fl="restriction", opacity=0),
        g(dot(380, 56, 29, PAPER, RUST, 3)+
          line("M380 42v19", RUST, 6)+dot(380, 72, 3.5, RUST),
          data_fl="notice", opacity=0),
        footer("The clinic shares a plan")
    ])
    return svg(view, "Two operators share proposed times through traffic services. The lower timeline compares their use of one area.")


def clock(x, time, tag, colour):
    marks = join(g(line("M0 -67V-60", colour, 4 if k%3==0 else 2.5),
                   f"rotate({30*k})") for k in range(12))
    return g(join([
        dot(0, 0, 77, PAPER, colour, 4), marks,
        line("M0 6V-52", EDGE, 5),
        g(line("M0 0V-36", colour, 8), f"rotate({time*30})", data_fl=tag+"hand"),
        dot(0, 0, 6, GOLD, INK, 2)
    ]), at(x, 262))


def message():
    # All clocks show the local wall clock once any conversion has been made.
    def party(x, title, side, hue):
        return join([
            box(x-170, 127, 340, 281, PAPER, 18, hue, 2.6),
            label(x, 165, title, 29, hue, 710),
            clock(x, 8 if side=="from" else 16, side, hue),
            label(x, 381, "08:00" if side=="from" else "16:00",
                  33, INK, 715, data_fl_text=side+"when")
        ])
    view = join([
        paper(fill="#f2f1f7"),
        box(23, 16, 714, 94, PLUM, 18),
        label(380, 51, "Message sent", 26, "#e1d5f7", 640),
        label(380, 89, "08:00", 31, PAPER, 740, data_fl_text="sent"),
        party(193, "Sender’s intention", "from", TEAL),
        party(567, "Receiver’s reading", "to", PLUM),
        dot(380, 262, 36, INK, PAPER, 3),
        arrow(362, 262, 398, 262, GOLD, 5, 14),
        footer("Local time in Hong Kong")
    ])
    return svg(view, "Two clocks compare the sender’s intended departure with the receiver’s interpretation in Hong Kong time.")


def windows(x):
    return g(join([
        box(0, 0, 143, 201, "#ece2d9", 2, EDGE, 3),
        box(9, 9, 125, 183, paint("glaze"), 1),
        path("M9 112L106 9h27v37L9 175Z", "#80c2c6", opacity=".27"),
        dot(75, 97, 19, "#d2b6a8"),
        path("M31 179Q33 119 72 119Q119 119 117 179Z", "#c1ddd9"),
        path("M9 9H41L25 124L37 192H9ZM134 9H107L119 129L109 192H134Z", "#eee2c3"),
        line("M70 8V193M9 69H134", EDGE, 5),
        box(-8, 197, 159, 15, "#bfb4b2", 3, INK, 2)
    ]), at(x, 124))


def privacy():
    wall = join([
        box(0,0,760,424,"#e5d6be"),
        join(line(f"M0 {y}H760","#c7b7a1",1.6) for y in range(90,424,42)),
        join(line(f"M{x} {y}v42","#c7b7a1",1.6)
             for y in range(90,400,42) for x in range(20+(y//42%2)*64,760,128)),
        box(240,72,280,324,"#e8e3df",4,EDGE,2),
        line("M247 73V395M513 73V395",PAPER,4),
        windows(52), windows(565),
        line("M332 140l44 50 -11 17 39 22 -27 33 19 10 -4 44", INK, 6),
        line("M403 230l21 -7 27 16M378 263l-17 -2 -22 17", EDGE, 3.4),
        dot(390,227,108,"none",RUST,4,stroke_dasharray="9 12")
    ])
    art = join([
        g(wall, data_fl="raw"),
        g(box(0,71,255,353,INK)+box(505,71,255,353,INK)+
          join(label(x,240,"Outside",30,PAPER,670)+label(x,277,"frame",30,PAPER,670)
               for x in (125,635)),data_fl="crop",opacity=0),
        box(0,0,760,72,PLUM),
        label(380,47,"Original image",32,PAPER,700,data_fl_text="stage"),
        g(line("M56 138v-35h37M704 138v-35h-37M56 332v35h37M704 332v35h-37", TEAL, 8),
          data_fl="wide"),
        g(line("M266 138v-35h37M494 138v-35h-37M266 332v35h37M494 332v35h-37", TEAL, 8),
          data_fl="narrow",opacity=0),
        footer("Two windows and a crack")
    ])
    return svg(art, "A wall with one crack between two occupied windows. Framing changes which details enter the record.")

def meter(picture):
    """Compare energy at the battery with a meter at the grid connection."""
    title, original = picture.split('stroke-linejoin="round">', 1)
    terminals = join(box(x, 0, 28, 26, EDGE, 4) for x in (-85, 57))
    readout = join([
        paper(height=578, fill="#f1f6f5"), label(380, 60, "Where do we measure?", 39, INK, 740),
        label(178, 126, "At the meter", 32, TEAL, 680),
        label(582, 126, "Into the battery", 31, PLUM, 680, data_fl_text="position"),
        line("M177 159V142M177 345V382", EDGE, 9),
        box(42, 161, 273, 189, paint("enamel"), 22, INK, 4),
        box(66, 189, 225, 86, INK, 10),
        label(178, 245, "30 kWh", 38, MINT, 730, data_fl_text="fromGrid"),
        join(line(f"M{x} 299v25", PLUM, 3.7) for x in range(89,193,13)),
        dot(258, 311, 12, TEAL, INK, 3), arrow(333, 253, 426, 253, TEAL, 8, 25),
        g(g(terminals, at(580, 155)) + box(454, 176, 251, 176, PLUM, 15, INK, 3) +
          box(470, 194, 219, 141, PAPER, 7)+
          join(box(486+38*i, 289, 31, 32, TEAL, 4) for i in range(5)), data_fl="battery"),
        g(path("M467 314C406 278 458 200 494 216C488 121 618 131 636 200C733 188 748 304 672 320Z",
               PAPER, PLUM, 4), data_fl="carbon", opacity=0),
        label(580, 263, "24 kWh", 37, PLUM, 730, data_fl_text="intoPack"),
        box(68, 394, 624, 70, "#c8eee2", 29),
        label(380, 440, "80% reaches the battery", 34, TEAL, 725, data_fl_text="factor"),
        box(0, 490, 760, 88, INK),
        label(380, 545, "6 kWh lost while charging", 32, PAPER, 700, data_fl_text="loss")
    ])
    return (title + 'stroke-linejoin="round">' +
            g(original.removesuffix("</svg>"), data_fl="blocks") +
            g(readout, data_fl="meter", opacity=0)+"</svg>")
