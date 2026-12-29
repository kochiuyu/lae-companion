"""The second journey. The aircraft is fictional, as are the energy examples."""
from .ink import (INK, TEAL, GOLD, PAPER, EDGE, PLUM, MINT, TIDE, ORANGE, FOG,
                  RUST, at, join, g, dot, box, line, ellipse, label, path, poly,
                  paint, use, paper, arrow, svg, n)
from .quad import xyz
from .frame import layer, choice, handle, toggle, answers, picture, live, leader


def airflow(phase):
    # Flow directions around the aircraft, with no length or speed scale.
    ink = []
    if phase != 'cruise':
        for x in (-152, 152):
            for y in (-305, -147, 147, 305):
                u, v = xyz(x, y, 49)
                length = 77 if phase == 'transition' else 113
                drift = -35 if phase == 'transition' else 0
                ink += [
                    path(f'M{n(u-45)} {n(v)}h90l{drift+11} {length}h-112Z', '#49c1b5', opacity='.31'),
                    arrow(u-22, v+8, u-26+drift, v+length, TEAL, 5.3, 17, True),
                    arrow(u+22, v+8, u+26+drift, v+length, TEAL, 5.3, 17, True)
                ]
    if phase in ('transition', 'cruise'):
        for dy in (-28, 0, 28):
            ink.append(arrow(-254, -90+dy, -422, -138+dy, PLUM, 5.3, 17, True))
        for y in (-219, 219):
            x0, y0 = xyz(164, y, 0)
            for k in (-14, 14):
                ink.append(line(f'M{n(x0)} {n(y0+k)}l-185 -53q-117 -31 -177 10', TEAL, 5.6,
                                stroke_dasharray='8 12'))
                ink.append(arrow(x0-362, y0+k-43, x0-388, y0+k-22, TEAL, 5.6, 19))
    return g(join(ink), class_='tg-flow')


def flight_path(step):
    ink = [box(0, 410, 760, 90, PAPER),
           line('M64 476v-14Q64 431 102 431H619Q696 431 696 476', '#a6a6bb', 4)]
    positions = [(64, 458), (254, 431), (492, 431), (696, 458)]
    for j, ((x, y), word) in enumerate(zip(positions, ['Rise', 'Speed up', 'Cruise', 'Land'])):
        ink.append(dot(x, y, 9, TEAL if j <= step else '#a6a6bb', PAPER, 2))
        ink.append(label([130, 267, 483, 622][j], 480, word, 30,
                         TEAL if step == j else EDGE, 760 if step == j else 540))
    x, y = positions[step]
    ink.append(dot(x, y, 15, GOLD, INK, 3))
    return join(ink)


def evtol():
    phases = ('hover', 'transition', 'cruise', 'hover')
    view = join([
        box(0, 0, 760, 500, paint('sky')),
        dot(646, 91, 54, paint('sun')),
        use('cloud', 529, 154, 1.33), use('cloud', 9, 72, .98),
        use('hills', 0, 251, .76, opacity='.48'),
        use('city', 0, 283, .76, opacity='.36')
    ])
    for i, phase in enumerate(phases):
        word = ['Eight rotors', 'Rear propeller', 'Wing lift', 'Rotors restart'][i]
        target = ((599, 104), (201, 165), (289, 304), (599, 104))[i]
        left = i in (1, 2)
        x, y = (151, 54) if left else (609, 354)
        if i == 2:
            x, y = 626, 364
        art = [
            g(airflow(phase)+use('taxi-'+phase), at(385, 231, .78)),
            g(leader(x, y, *target, colour=TEAL) +
              box(x-134 if i != 2 else x-96, y-29, 268 if i != 2 else 192, 58, PAPER, 28, TEAL, 2) +
              label(x, y+10, word, 31, TEAL, 720), class_='tg-after'),
            flight_path(i)
        ]
        view += layer(join(art), i)
    panel = picture(view, 'The eight lift rotors support the aircraft for take-off. '
                    'The rear propeller pushes it forwards. Air flowing past the wing supplies lift in cruise.', extra='tg-pathway')
    options = choice('Flight phase', ['Rise', 'Speed up', 'Cruise', 'Land']) + toggle('flow', 'Trace the air')
    notes = answers([
        ('The rotors do the lifting', 'At the start there is little air flowing past the wing. '
         'Eight turning rotors push air down. The aircraft rises when the upward push exceeds its weight.'),
        ('The wing takes a share', 'The rear propeller pushes air backwards. As the aircraft speeds up, '
         'the wing turns more air downwards. Lift from the wing grows, so the rotors can do less. '
         'This handover is called <b>transition</b>.'),
        ('The wing carries the weight', 'Air still flows past the wing when the lift rotors stop. '
         'A pressure difference between its lower and upper surfaces produces lift. The rear propeller keeps the aircraft moving.'),
        ('The rotors take over again', 'As the air taxi slows, the wing provides less lift. '
         'The rotors must take up the load before the aircraft can hover above the landing pad.'),
    ])
    return panel, options, notes


def energy():
    # A vertical column is one minute. A row is 60 kW.
    # Each 34 x 34 tile therefore represents one kilowatt-hour.
    def column(i, base, height, tint):
        return join(box(184+34*i, base-34*(j+1), 30, 30, tint, 4) for j in range(height))

    art = join([
        paper(height=578, fill='#eef6f5'),
        ellipse(338, 226, 230, 19, paint('shade')),
        use('slice', 306, 137, .91),
        leader(625, 192, 349, 171, TEAL),
        box(553, 164, 168, 53, PAPER, 26, TEAL, 2),
        label(637, 200, 'Battery', 31, TEAL, 725),
        box(0, 242, 760, 337, PAPER),
        label(25, 295, 'Vertical', 31, TEAL, 740, 'start'),
        label(25, 333, '240 kW', 28, INK, 570, 'start'),
        label(25, 371, '3 min', 28, INK, 570, 'start', data_ink='duration'),
        label(734, 333, '12 kWh', 32, TEAL, 710, 'end', data_ink='vertical', class_='tg-after'),
        join(column(i, 397, 4, TEAL) for i in range(3)),
        join(g(column(i, 397, 4, '#c35b23'), data_added=i-2, opacity=0) for i in range(3, 6)),
        label(25, 431, 'Cruise', 31, PLUM, 740, 'start'),
        label(25, 466, '60 kW', 28, INK, 570, 'start'),
        join(column(i, 476, 1, PLUM) for i in range(12)),
        label(734, 466, '12 kWh', 32, PLUM, 710, 'end', class_='tg-after'),
        label(25, 499, '12 min', 28, INK, 570, 'start'),
        box(0, 514, 760, 64, INK),
        label(28, 556, '1 block = 1 kWh', 30, PAPER, 650, 'start'),
        label(733, 558, 'Total 24 kWh', 34, '#ffcf7a', 730, 'end', data_ink='energy', class_='tg-after'),
        g(label(734, 333, '? kWh', 32, TEAL, 710, 'end') + label(734, 466, '? kWh', 32, PLUM, 710, 'end') +
          label(733, 558, 'Total ?', 34, '#ffcf7a', 730, 'end'), class_='tg-before'),
    ])
    view = picture(art, 'The battery sits below the cabin floor. Three columns of four blocks '
                   'and twelve columns of one block each contain 12 kilowatt-hours.', h=578)
    options = handle('hover', 'Extra hover', 3, 'min')
    notes = live('A tie at 12 kWh each',
                 'Each column is one minute. In the vertical phase the battery supplies four times the '
                 'power for a quarter of the time. Both phases use the same energy. Try an extra minute.')
    return view, options, notes
