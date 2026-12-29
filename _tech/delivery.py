"""What sort of aircraft is it? Open the courier and trace the parts."""
from .ink import (INK, TEAL, PAPER, FOG, PLUM, TIDE, EDGE, GOLD, RUST, MINT,
                  use, at, g, join, label, path, paper, box, line, dot, ellipse,
                  paint, poly, arrow)
from .frame import (picture, layer, choice, stepper, toggle, answers,
                    pins, handle, leader, live)


def aircraft():
    planes = [
        ('courier', 358, 200, .86, True, True),
        ('plane', 380, 212, .97, True, False),
        ('taxi-hover', 380, 239, .79, False, True),
        ('helicopter', 367, 257, 1.02, False, False),
    ]

    def badge(x, word, match):
        yes = '#bcf0e1'
        no = '#f1eff6'
        c = TEAL if match else '#564c68'
        mark = line('M-9 0l6 7 13-14' if match else 'M-7 -7L7 7M7 -7L-7 7', PAPER, 4)
        return g(box(0, 0, 334, 64, yes if match else no, 15, c, 2) +
                 dot(37, 32, 20, c) + g(mark, at(37, 32)) +
                 label(75, 43, word, 33, c, 650, 'start') +
                 label(309, 43, 'Yes' if match else 'No', 33, c, 780, 'end'), at(x, 413))

    def covered(x, word):
        return g(box(0, 0, 334, 64, PAPER, 15, EDGE, 2) +
                 label(34, 43, word, 33, EDGE, 650, 'start') + dot(297, 32, 22, INK) +
                 label(297, 43, '?', 34, PAPER, 760), at(x, 413))
    view = paper(fill='#eff6f5') + ellipse(386, 376, 221, 31, paint('shade'))
    for i, (name, x, y, scale, drone, electric) in enumerate(planes):
        result = badge(35, 'Drone', drone) + badge(391, 'eVTOL', electric)
        view += layer(use(name, x, y, scale) + g(result, class_='tg-after'), i)
    view += g(covered(35, 'Drone') + covered(391, 'eVTOL'), class_='tg-before')
    panel = picture(view, 'A small electric quadcopter carrying a sample is both a drone and an eVTOL.')
    options = choice('Select an aircraft', ['Quadcopter', 'Survey plane', 'Air taxi', 'Helicopter'],
                     style='tg-four')
    notes = answers([
        ('Both names fit', 'A pilot on the ground controls this drone. Four electric rotors let it '
         'rise and land vertically. It fits both descriptions. The letters <b>eVTOL</b> mean '
         'electric vertical take-off and landing.'),
        ('A drone that needs a run-up', 'A pilot on the ground flies this survey plane. It has a battery. '
         'Its wings need air flowing past them to produce lift, so it must gather speed to take off.'),
        ('An eVTOL with a pilot', 'This passenger aircraft rises vertically on electric power. '
         'Look through the front window. A pilot sits in the cockpit, so this air taxi counts as a piloted aircraft.'),
        ('Neither name fits', 'This helicopter has a pilot on board. It can lift straight up, '
         'but its engine burns fuel. The letter “e” in eVTOL stands for electric.'),
    ])
    return panel, options, notes


def drone():
    names = ['Battery', 'Flight computer', 'Electric motor', 'Propeller', 'Radio antenna', 'Payload']
    anchors = [
        (245, 58, 339, 203), (488, 69, 413, 229), (687, 269, 583, 211),
        (70, 224, 135, 277), (96, 115, 292, 160), (277, 436, 354, 325)
    ]
    parts = join(use('quad-'+name) for name in
                 ('under', 'back-open', 'body', 'pack', 'computer'))
    parts += g(use('quad-cover'), class_='tg-shell')
    parts += use('quad-radio') + use('quad-front-open')
    leaders, buttons = pins(names, anchors)
    dots = join(layer(dot(u, v, 17, 'none', TEAL, 5) + dot(u, v, 8, TEAL, PAPER, 3), i)
                for i, (_, _, u, v) in enumerate(anchors))
    # Keep the part name in the picture even when the explanation is below a phone screen.
    legend = g(box(346, 404, 395, 72, INK, 34) +
               dot(387, 440, 24, GOLD) + join(
                   layer(label(387, 451, i+1, 31, INK, 790) +
                         label(432, 452, name, 34, PAPER, 680, 'start'), i)
                   for i, name in enumerate(names)), class_='tg-part-label')
    art = (paper(fill='#f4f0fb') + ellipse(377, 432, 196, 26, paint('shade')) +
           g(parts, at(380, 245, .88)) + g(leaders+dots+legend, class_='tg-leaders'))
    view = picture(art, 'The battery sits beside the flight computer under a removable cover. '
                   'Motors are at the ends of four arms. The sample box hangs underneath.', buttons)
    options = ('<div class="tg-inspect">' + stepper('part', 6) +
               toggle('open', 'Look inside', True) + '</div>')
    notes = answers([
        ('1 · Battery', 'The battery pack stores energy for the four motors and the computer between them. '
         'A bigger pack can store more energy, but the drone has to lift the extra weight too.'),
        ('2 · Flight computer', 'Imagine a gust tipping the box. Sensors pick up the change. '
         'The flight computer uses those readings to decide which motors should speed up or slow down.'),
        ('3 · Electric motor', 'A motor turns electricity into rotation. Each motor has an electronic '
         'speed controller that varies how fast it spins in response to the computer.'),
        ('4 · Propeller', 'The spinning blades form a <b>rotor</b>. Turning a propeller twists the body the other way. '
         'Two propellers turn clockwise and two turn anticlockwise, so the twists can cancel out.'),
        ('5 · Radio antenna', 'A remote pilot sends commands over a radio link. The drone can send '
         'back its battery reading or location. The antenna is where those signals come and go.'),
        ('6 · Payload', 'The clinic needs to move this sample. The useful load an aircraft carries '
         'for a job is its <b>payload</b>. An inspection drone might carry a camera instead.'),
    ])
    notes += ('<div class="tg-answer tg-outer"><h3>The protective shell</h3>'
              '<p>The cover sits above the battery and flight computer. '
              'Switch on “Look inside” to see where they fit.</p></div>')
    return view, options, notes


def lift():
    from . import harbour
    streams = []
    for mid in (-117, 117):
        streams.append(path(f'M{mid-66} -30h132l28 175h-188Z', '#fcffff', opacity='.32'))
        for dx in (-38, 0, 38):
            streams.append(line(f'M{mid+dx} -8l{dx*.29} 106', '#378c95', 3,
                                stroke_dasharray='9 12', opacity='.75'))
            streams.append(arrow(mid+dx*1.29, 97, mid+dx*1.33, 127, '#378c95', 3, 11))
    arrows = join([
        arrow(0, 0, 0, -156, PAPER, 17, 37),
        arrow(0, 0, 0, -156, TEAL, 9, 27)
    ])
    picture_plane = join([
        line('M0 -180V143', '#35395b', 2.7, stroke_dasharray='4 7'),
        g(join(streams)+use('side-quad', 0, 0, .97), data_angle='plane'),
        arrow(0, 0, 0, 156, PAPER, 17, 37),
        arrow(0, 0, 0, 156, RUST, 9, 27),
        g(arrows, data_angle='thrust'),
        dot(0, 0, 9, INK, PAPER, 4)
    ])

    def meter(y, name, key, value, colour):
        return join([
            label(485, y, name, 29, INK, 625, 'start'),
            label(721, y, str(value)+'%', 31, colour, 780, 'end', data_ink=key, class_='tg-after'),
            label(721, y, '?', 33, colour, 760, 'end', class_='tg-before'),
            box(485, y+21, 236, 27, '#e8e6ed', 5),
            box(485, y+21, 1.96*value, 27, colour, 5, data_meter=key),
            line(f'M681 {y+14}v40', INK, 3)
        ])

    art = join([
        harbour.horizon(),
        use('ferry', 291, 457, .87),
        line('M222 31 A193 193 0 0 1 318.5 56.85', TEAL, 3, stroke_dasharray='6 9'),
        dot(222, 31, 5, PAPER, TEAL, 3), dot(318.5, 56.85, 5, PAPER, TEAL, 3),
        g(picture_plane, at(222, 224)),
        label(136, 64, 'Thrust', 33, TEAL, 720),
        label(136, 378, 'Weight', 33, RUST, 720, stroke=PAPER, stroke_width=6, paint_order='stroke'),
        box(459, 21, 288, 458, PAPER, 20, '#344d691f', 2),
        label(603, 71, 'As % of weight', 30, INK, 695),
        line('M485 94h236', '#cdd6d9', 2),
        meter(148, 'Thrust', 'total', 100, TEAL),
        meter(260, 'Up', 'up', 100, TEAL),
        meter(372, 'Forward', 'away', 0, PLUM),
        label(679, 459, '100%', 28, INK, 625)
    ])
    panel = picture(art, 'A drone hovering in balance. The upward push equals its weight. '
                    'There is no forward push.', extra='tg-tilt')
    options = handle('angle', 'Tilt', 30, '°', step=5) + choice(
        'Change the total push', ['Fixed thrust', 'Hold height'], 'support')
    notes = live('Balanced in a hover',
                 'At zero tilt, all the thrust points up. It balances the drone’s weight. '
                 'The black tick on each scale marks the force needed to hold the drone up.')
    return panel, options, notes
