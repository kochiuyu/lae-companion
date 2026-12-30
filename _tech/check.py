"""Short visual questions. The answers are also available without JavaScript."""
from html import escape
from . import service_check
from typing import NamedTuple
from .ink import (INK, EDGE, PLUM, TEAL, MINT, GOLD, RUST, PAPER, TIDE, FOG,
                  at, use, g, join, dot, box, ellipse, arrow, label, line,
                  paper, paint, svg, path)
from . import network


def gust():
    winds = join([
        line('M-10 114H141Q202 114 193 72Q185 44 156 58Q143 64 146 74', TEAL, 6),
        line('M-15 182H120Q180 182 168 216Q155 247 120 220', TEAL, 6),
        arrow(-12,148,220,148,TEAL,8,27),
        line('M-11 264H95M11 298H168', '#5e9eac', 5),
    ])
    return join([
        paper(height=420), winds,
        use('cloud', 487, 80, .78),
        ellipse(440,370,210,21,paint('shade')),
        g(join(use('quad-'+part) for part in
               ['under','back-open','body','pack','computer','radio','front-open']),
          at(456,213,.76,10)),
        label(51,73,'Gust',31,TEAL,700,'start'),
    ])


def forces():
    return join([
        box(0,0,760,420,paint('sky')), use('cloud',450,69,.91),
        use('hills',0,265,.76,opacity='.43'),use('city',0,297,.76,opacity='.31'),
        line('M355 20V396',INK,3,stroke_dasharray='5 8'),
        g(use('side-quad',0,0,1.25),at(355,203,1,30)),
        arrow(355,203,439,57.5,PAPER,19,43),
        arrow(355,203,439,57.5,TEAL,11,32),
        arrow(355,203,355,371,PAPER,19,43),arrow(355,203,355,371,RUST,11,32),
        dot(355,203,8,INK,PAPER,4),
        box(480,37,225,59,PAPER,29),label(592,79,'Thrust',34,TEAL,725),
        box(97,311,220,59,PAPER,29),label(207,352,'Weight',34,RUST,725),
    ])


def scans():
    views = []
    for j, (img, caption) in enumerate([('photo','Photo'),('infra','Thermal'),('lidar','Lidar')]):
        x = 8+j*251
        views += [
            f'<svg x="{x}" y="13" width="240" height="322" viewBox="420 75 244 327" '
            f'overflow="hidden" aria-hidden="true">{use(img)}</svg>',
            box(x,13,240,322,'none',0,INK,2.5),
            label(x+120,389,caption,33,INK,695)
        ]
    return paper(height=420,fill='#f3f0fc',pattern=None)+join(views)


def windows():
    return join([
        network.harbour_map(show_overlap=False),
        box(0,248,760,172,PAPER),
        box(65,275,210,59,TEAL,6),label(170,316,'A · Clinic',32,PAPER,680),
        box(275,275,70,59,'#ffe3b1',3,INK,2,stroke_dasharray='7 5'),
        box(275,275,70,59,paint('stripe'),3),
        line('M65 349H695',EDGE,3),
        join(line(f'M{65+i*70} 339v21',EDGE,3) for i in range(10)),
        join(label(65+i*70,398,5+i,29,EDGE,625) for i in range(10)),
        label(695,315,'Time in minutes',30,PLUM,710,'end')
    ])


def cruise():
    return join([
        box(0,0,760,420,paint('sky')),dot(639,77,48,paint('sun')),
        use('cloud',47,69,.77),use('cloud',530,291,.83),
        use('hills',0,316,.76,opacity='.42'),use('city',0,333,.76,opacity='.2'),
        use('taxi-cruise',396,238,.85),
        join(arrow(179,179+v,53,143+v,PLUM,5.6,19,True) for v in (-28,0,28))
    ])


def recharge():
    ticks = join(box(59+32*(i%8),69+32*(i//8),28,28,GOLD,3) for i in range(32))
    return join([
        paper(height=420,fill='#f4f2fc'),
        line('M343 140Q441 132 451 97H485',INK,15),
        line('M343 140Q441 132 451 97H485',GOLD,5,stroke_dasharray='8 8'),
        box(324,102,24,63,INK,6),box(42,52,285,159,INK,15),ticks,
        box(106,199,161,61,INK,8),label(186,242,'32 kWh',32,PAPER,735),
        box(470,26,219,235,TEAL,16,INK,4),
        box(471,208,218,55,INK,9),
        label(581,246,'240 kW',32,PAPER,745),
        box(497,51,165,135,'#a3efd4',13,INK,3),
        path('M602 66L544 128H572L557 173L620 105H592Z',INK),
        box(0,298,760,122,PAPER),
        box(30,318,193,76,PLUM,11),box(236,318,288,76,TEAL,11),box(537,318,193,76,PLUM,11),
        label(126,369,'4 min',34,PAPER,690),label(380,369,'Charging',34,PAPER,690),
        label(633,369,'4 min',34,PAPER,690)
    ])


class Task(NamedTuple):
    topic: str
    name: str
    draw: object
    alt: str
    question: str
    options: tuple
    correct: int
    feedback: tuple


QUESTIONS = [
    Task(
        'drone', 'Inside the drone', gust,
        'A gust tips a four-rotor drone. Its cover is open.',
        'A gust tips the drone. Which part decides how to adjust the motors?',
        ('The battery', 'The flight computer', 'The gyroscope'), 1,
        ('The battery supplies energy. Which part compares the sensor readings with the intended tilt?',
         'The flight computer compares the measured tilt with the intended tilt. It sends corrections to the motor controllers.',
         'A gyroscope measures how fast the drone is turning. Which part uses that reading to make a decision?')),
    Task(
        'lift', 'Lift and tilt', forces,
        'Two equal-length arrows. Thrust points up and to the right, weight points straight down.',
        'The drone tips right from a hover. Total thrust stays the same. Which way does it start to move?',
        ('Right at the same height', 'Straight down', 'Right and down'), 2,
        ('Look at the tilted arrow. Less of the push now points up, so something else changes too.',
         'The drone loses upward support. Look again at the sideways part of the tilted arrow.',
         'The sideways part moves it to the right. The upward part falls short of its weight, so the drone starts to drop.')),
    Task(
        'sensors', 'The roof inspection', scans,
        'The same roof vents and panels in one photo, a thermal view and a lidar scan.',
        'You want to measure how far the two vents stick up above the panels. Which view gives height readings?',
        ('The single photo', 'The thermal image', 'The lidar scan'), 2,
        ('One photo helps you count the vents. To measure height directly, look for the instrument that measures distance.',
         'Infrared light can tell you about warmth. What kind of signal can you time to find a distance?',
         'Lidar measures distance with laser pulses. The mapped points let you compare the tops of the vents with the panels.')),
    Task(
        'traffic', 'Sharing the sky', windows,
        'Flight A books the shared area from minute 5 to 8. One more minute is striped.',
        'A leaves at minute 8. In this puzzle, leave one full minute clear. When can B enter at the earliest?',
        ('Minute 9', 'Minute 8', 'Minute 7'), 0,
        ('The gap runs from minute 8 to 9. B can enter at 9. The one-minute rule belongs to this puzzle only.',
         'At 8 the first booking has just ended. How much time would there be between the two bookings?',
         'A still has one minute to go at minute 7. Start counting the gap when A leaves.')),
    Task(
        'evtol', 'The passenger trip', cruise,
        'The electric aircraft flies level. The eight lift rotors have stopped. The rear propeller keeps turning.',
        'The lift rotors have stopped in steady cruise. What is supporting this air taxi’s weight now?',
        ('The rear propeller', 'The wing', 'The stopped rotors'), 1,
        ('The rear propeller pushes air backwards to keep the aircraft moving. What part uses that motion to produce lift?',
         'Air flowing past the wing provides lift. The rear propeller keeps the aircraft moving against air resistance.',
         'The idle blades are lined up to reduce air resistance. Which part now turns the passing air downwards?')),
    Task(
        'turnaround', 'The charging stand', recharge,
        'Replace 32 kilowatt-hours at 240 kilowatts, with four minutes of work before and four after.',
        'At 240 kW the battery gains 4 kWh a minute. The next aircraft needs the stand at minute 15. Will it have to wait?',
        ('Yes, for one minute', 'No, it fits exactly', 'No, seven minutes spare'), 0,
        ('32 ÷ 4 gives 8 minutes of charging. Add 4 minutes before and 4 after. The stand is free at minute 16, one minute late.',
         'A 15-minute stay leaves 7 minutes for charging after the two ground tasks. How much energy goes in during those 7 minutes?',
         'The charger replaces the energy in eight minutes. How much time do the two ground tasks add to those eight minutes?')),
]


QUESTIONS.extend(service_check.additional(Task))


def item(i, task):
    card = svg(task.draw(), task.alt, h=420)
    buttons = join(
        f'<li><button type="button" data-pick="{k}" aria-pressed="false">'
        f'<span aria-hidden="true">{"ABC"[k]}</span>{escape(answer)}</button>'
        f'<span class="tg-option">{escape(answer)}</span></li>'
        for k,answer in enumerate(task.options))
    hints = join(f'<span data-why="{k}" hidden>{escape(hint)}</span>'
                 for k, hint in enumerate(task.feedback))
    answer = escape(task.options[task.correct])
    why = escape(task.feedback[task.correct])
    return f"""
    <article class="tg-test" id="question-{i+1}" data-test="{i}" data-right="{task.correct}" aria-labelledby="tg-task-{i}">
      <div class="tg-prompt">
        <div class="tg-eyebrow">Question {i+1} of {len(QUESTIONS)}</div>
        <h3 id="tg-task-{i}" tabindex="-1">{escape(task.question)}</h3>
      </div>
      <div class="tg-sketch">{card}</div>
      <div class="tg-solve">
        <ol class="tg-options" aria-labelledby="tg-task-{i}">{buttons}</ol>
        <div class="tg-response tg-action" role="status" aria-atomic="true"></div>
        <details class="tg-key"><summary>Check your answer</summary><b>{answer}.</b> {why}</details>
        {hints}
        <div class="tg-qnav">
          <a class="tg-revisit" href="#{task.topic}">Review the picture <span aria-hidden="true">↑</span></a>
          <button type="button" data-next-question class="tg-action">Next question →</button>
        </div>
      </div>
    </article>"""


def section():
    prompts = join(item(i, task) for i, task in enumerate(QUESTIONS))
    links = join(f'<button type="button" data-question="{i}" aria-label="Question {i+1}, {q.name}">'
                 f'<span>{i+1}</span><b aria-hidden="true"></b></button>'
                 for i, q in enumerate(QUESTIONS))
    return f"""
    <section class="tg-chapter" id="check" data-unit="{len(QUESTIONS)+1}" aria-labelledby="tg-title-check">
      <div class="tg-wrap tg-quiz">
        <header class="tg-check-head">
          <div>
            <h2 id="tg-title-check">{len(QUESTIONS)} picture questions</h2>
            <p class="tg-action tg-small">Try as often as you like. Answers stay on this page.</p>
          </div>
          <div class="tg-action tg-quiz-rail" role="group" aria-label="Pick a question">{links}</div>
        </header>
        {prompts}
        <div class="tg-action tg-tally">
          <span data-total aria-live="polite" aria-atomic="true">0 of {len(QUESTIONS)} solved</span>
          <button type="button" class="tg-link" data-retry hidden>Try missed questions</button>
          <button type="button" class="tg-link" data-clear>Start again</button>
        </div>
      </div>
    </section>"""


def paper_answers():
    answers=[]
    for i, task in enumerate(QUESTIONS):
        response=escape(task.options[task.correct])
        explanation=escape(task.feedback[task.correct])
        letter='ABC'[task.correct]
        answers.append(f'<div class="tg-key-row"><h3>{i+1} · {letter} · {response}</h3><p>{explanation}</p></div>')
    return ('<div class="tg-answer-page"><h2>Answers to the picture questions</h2>'+
            join(answers)+'</div>')
