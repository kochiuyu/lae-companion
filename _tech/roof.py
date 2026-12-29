"""Three aligned, schematic views of one fictional rooftop. No real data."""
from math import cos, sin, pi
from .ink import (INK, EDGE, TEAL, TIDE, GOLD, PAPER, MINT, PLUM, FOG, g, join, n, at,
                  gradient, dot, ellipse, box, line, path, poly, label, paint,
                  symbol, use)
from .frame import picture, choice, answers, handle, layer


# Each view uses the same equipment positions, trees and panel grid.
TREES = [(23, 124, 67), (12, 341, 51), (68, 415, 56),
         (739, 200, 70), (719, 300, 41), (679, 425, 52)]
PANELS = [(132+85*i, 194+j*88) for j in range(2) for i in range(6)]
VENTS = [(477, 108), (560, 108)]


def plaza(fill, road, plants, marks):
    ink = [box(0, 0, 760, 500, fill), box(0, 43, 760, 93, road),
           line('M0 73H760', marks, 4, stroke_dasharray='34 22'),
           box(0, 379, 760, 55, road)]
    for k, (x, y, r) in enumerate(TREES):
        ink.extend([dot(x+8, y+7, r, INK, opacity='.17'), dot(x, y, r, plants[0])])
        for j, a in enumerate(range(k*40, 358+k*40, 67)):
            ink.append(dot(x+r*.55*cos(a*pi/180), y+r*.52*sin(a*pi/180), r*.56,
                           plants[1+j%3]))
        ink.append(dot(x-8, y-8, r*.6, plants[-1], opacity='.77'))
    return join(ink)


def plan():
    plate = join([
        box(-1, 6, 82, 84, '#6f8491', 1),
        box(0, 0, 80, 82, INK, 2, INK, 2),
        box(2, 2, 76, 78, paint('cell'), 1, '#ecf5f1', 2),
        join(line(f'M{x} 3v76', '#97bbcd', 1.1) for x in (20, 40, 60)),
        join(line(f'M3 {y}h74', '#a4ccd2', 1.1) for y in (21, 41, 61)),
        path('M3 48L44 3H59L3 65Z', PAPER, opacity='.12')
    ])
    vent = join([
        box(9, 9, 69, 68, '#899aa4', 3), box(0, 0, 70, 68, PAPER, 4, EDGE, 3),
        dot(35, 34, 26, FOG, EDGE, 2),
        join(g(path('M35 34C16 28 15 15 36 13Q47 14 35 34Z', '#55778a'),
               f'rotate({a} 35 34)') for a in range(0, 360, 72)),
        dot(35, 34, 7, PAPER, INK, 1.8),
    ])
    return join([
        symbol('panel', plate), symbol('vent', vent),
        symbol('photo', join([
            plaza('#dde7dc', '#adb6be', ['#256563','#428671','#5f9b77','#72b194'], PAPER),
            box(108, 105, 589, 317, '#233349', 3, opacity='.29'),
            box(92, 83, 577, 316, PAPER, 4, INK, 3),
            box(105, 96, 551, 290, '#d9dfdc', 1, '#899da0', 2),
            line('M109 383V100H653','#90a7ac',6),
            join(line(f'M{x} 104V383','#c5d0cf',2) for x in range(198,650,97)),
            box(141, 120, 135, 57, '#84919f',3),box(130, 109, 135, 57, '#ebf4f2',2, INK, 2.5),
            line('M140 121H255M140 132H255M140 143H255M140 154H255','#7f9499',4),
            line('M279 147H451V367H129', '#809698', 8),
            line('M277 145H449V365H127', '#fcf9ef', 5),
            join(use('vent', x, y) for x, y in VENTS),
            join(use('panel', x, y) for x, y in PANELS)
        ]))
    ])


def thermal():
    layers = [
        plaza('#46317c','#7d3e92',['#1a265a','#252d64','#3b3d7c','#303170'],'#a44795'),
        box(92, 83, 577, 316,'#da527d', 4),
        box(105, 96, 551, 290,'#b1438d',2),
        box(130, 109, 135, 57,'#573582',3),
        line('M277 145H449V365H127', '#d9437c',5),
    ]
    for x, y in VENTS:
        layers.extend([box(x, y, 70, 68, '#cf418b', 3),
                       dot(x+35, y+34, 27, '#ef6a70'),dot(x+35, y+34, 16, '#db5589')])
    for i, (x, y) in enumerate(PANELS):
        layers += [
            box(x, y, 80, 82, '#342872', 1),
            join(box(x+2+a*19, y+2+b*20, 18, 19,
                     ('#5d378d','#523481','#673685','#623482','#713584')[(i+2*b+a)%5])
                 for a in range(4) for b in range(4))]
    layers.extend([dot(522, 244, 45, paint('infrared')),
                   box(513, 236, 16, 17, '#fff6aa', 2)])
    return symbol('infra',join(layers))


def survey_dots():
    # Repeated dot patterns keep the page small even on a slow connection.
    hues = ['#485779','#58818b','#57d1c0','#b6edd8','#ffd278']
    patterns=[]
    for j,c in enumerate(hues):
        patterns.append(f'<pattern id="tg-depth-{j}" width="10" height="10" patternUnits="userSpaceOnUse">'
                        +dot(5,5,2.7 if j>0 else 2.2,c)+'</pattern>')
    def grid(x,y,w,h,level):
        return box(x,y,w,h,'#191c36')+box(x,y,w,h,paint('depth-'+str(level)))
    def hedge(x,y,r):
        return dot(x,y,r,'#191c36')+dot(x,y,r,paint('depth-1'))
    cloud=join([
        grid(0,0,760,500,0),join(hedge(*t) for t in TREES),
        grid(92,83,577,316,3), grid(105,96,551,290,2),
        grid(130,109,135,57,3),
        join(grid(x,y,70,68,4) for x,y in VENTS),
        join(grid(x,y,80,82,3) for x,y in PANELS)
    ])
    return join(patterns)+symbol('lidar',cloud)


def library():
    return join([
        gradient('cell', ['#183966','#134973','#4d80a4'], 'd'),
        gradient('infrared', ['#fff8b1','#ffdd47','#fa692e','#c93d6e','#c93d6e/0'], 'r'),
        plan(), thermal(), survey_dots()
    ])


def strip(i, name, tone, key):
    return layer(join([
        box(0, 0, 760, 64, INK),
        label(25, 43, 'Photo', 32, PAPER, 675, 'start', data_ink='photo'),
        label(735, 43, name, 32, PAPER, 675, 'end', data_ink='sensor'),
        box(0, 429, 760, 71, INK),
        dot(41, 464, 10, tone),
        label(68, 475, key, 30, PAPER, 600, 'start', data_ink='key')
    ]), i)


def sensors():
    # A real slider and nudge buttons are available alongside the draggable split.
    clip = ('<defs><clipPath id="tg-curtain"><rect x="304" y="60" width="760" '
            'height="374" data-slice="roof"/></clipPath></defs>')
    handle_art = join([
        line('M0 64V429',INK,10),line('M0 64V429',PAPER,6),
        g(dot(0,247,34,PAPER,INK,3)+
          path('M-7 235L-20 247L-7 259ZM7 235L20 247L7 259Z',INK),data_grip='roof')
    ])
    art = join([
        clip, use('photo'),
        g(layer(use('infra'),0)+layer(use('lidar'),1), clip_path=paint('curtain')),
        g(handle_art, at(304,0), data_divider='roof'),
        strip(0, 'Thermal', '#ffdc42', 'Yellow marks a warm patch'),
        strip(1, 'Lidar', '#ffd278', 'Gold dots mark the highest points')
    ])
    view = picture(art, 'A photo of a rooftop and a thermal view of the same panels. '
                   'One panel on the right has a warm patch.', extra='tg-roof')
    options = (choice('Compare the photo with', ['Thermal camera', 'Laser scan']) +
               handle('reveal','Photo on left',100,'%',start=40,step=1))
    notes = answers([
        ('A warm patch invites a closer look', 'The panels look alike in daylight. The thermal '
         'camera picks out a warm patch on one panel. We would need an inspection to find the cause.'),
        ('A map made of dots', 'A laser scanner sends out pulses of light and times their return. '
         'Each dot marks a surface. The vents stand above the panels, so their dots are gold. '
         'Here the colour means height.'),
    ])
    return view, options, notes
