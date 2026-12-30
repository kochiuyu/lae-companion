"""The same live controls can travel into a classroom view and back."""
import json
from html import escape
from pathlib import Path
from .ink import join
from .notes import TOUR
from .check import QUESTIONS as QUIZ
from .experiments import MENU

# A question for discussion before the explanation, and a short account of
# the second drawing. The fuller explanations stay in the reading view.
CLOSER = {
    'parcel': (
        'The dock can take the box once the aircraft lands. The winch holds it until the ground takes its weight. '
        'Both designs still need a handover to the customer.'),
    'payload': (
        'The two slim parcels share one HK$80 trip. Extra padding makes the pair too heavy. '
        'A wide box fills the tray on its own. Either change means two HK$80 trips for the same two customers.'),
    'wind': (
        'At 20 km/h of wind, the slow leg lasts nine minutes and the fast leg four and a half. '
        'Divide the whole distance by the whole time. The drone spends more of its trip at the lower speed.'),
    'utm': (
        'The services compare the teams’ plans and relay a warning. The operator decides what to do next. '
        'A gap in the booking diary alone cannot establish that a flight may go ahead.'),
    'message': (
        'Midnight on the reference clock and eight in the morning in Hong Kong describe the same instant here. '
        'Agree on the event, date and place too. A booking request still needs a decision.'),
    'mapping': (
        'Find the vent on the roof. Two photos taken from different positions give two lines of sight. '
        'Where they meet helps locate the vent. Can you see why repeated identical vents might cause a problem?'),
    'privacy': (
        'The two reports could be identical. Cropping the report leaves the original alone. '
        'The tighter camera view kept the windows out of the file in the first place.'),
    'meter': (
        'Each block here represents 6 kWh at the meter. Four reach the battery and one is lost. '
        'At an invented 0.8 kg of CO₂ equivalent per kWh drawn, the total is 24 kg.'),
    'taper': (
        'The two areas represent energy. At 120 kW the pack gains two units per minute for 12 minutes. '
        'Then it gains one per minute for eight minutes. The last eight units take 40% of the time.'),
    'swap': (
        'With two spares and 25 minutes per refill, follow the top bar to minute 25. '
        'That is five minutes after C arrives. A faster refill or another equipped bay could close that gap.'),
    'aircraft': (
        'Compare the two in the top row. Both have a pilot on the ground. Only the quadcopter '
        'can rise straight up on electric power. Read down the first column to find the eVTOLs.'),
    'drone': (
        'A gyroscope senses rotation. The computer compares the estimated tilt with the one it wants. '
        'It changes the motors’ speeds. The sensors then measure what happened. That is a feedback loop.'),
    'lift': (
        'Tilt the drone. Follow the dashed path up, then right. You reach the same tip as the single green arrow. '
        'Those are two parts of one push. At zero tilt, all of it acts upwards.'),
    'sensors': (
        'At the same flight height, the light pulse reaches the raised vent sooner. '
        'It also has a shorter trip back. Lidar uses that round-trip time to measure distance.'),
    'signals': (
        'A reflected copy of the same signal takes a longer path. If the receiver uses that arrival time, '
        'it can put the drone in the wrong place. We have drawn just one of the satellites.'),
    'traffic': (
        'The shaded box is a patch of airspace. Move the clock to see which teams have booked it. '
        'A solid line marks a booking at that minute. The diagram cannot tell us where an aircraft actually is.'),
    'evtol': (
        'In a wingless design the whole aircraft tips. The middle aircraft tilts its propellers instead. '
        'Our air taxi has a separate propeller at the rear. The arrows mark the direction of the push.'),
    'energy': (
        'The first stage uses four blocks per minute. Cruise uses one. '
        'Multiply kilowatts by minutes and divide by 60 to get kilowatt-hours. '
        'Every extra minute hovering adds another four blocks.'),
    'vertiport': (
        'The rotors push air down. At the surface the air turns and spreads across the pad. '
        'That outward flow is called outwash. It helps explain why people need a separate path.'),
    'turnaround': (
        'The battery needs energy from the grid through the charger. Divide kilowatt-hours by the average '
        'kilowatts entering the battery, then multiply by 60. Add both four-minute jobs to get the total stay.'),
}


# A teacher can start at any state in the diagrams. Pick a question
# that matches what is on screen before revealing that state’s explanation.
QUESTIONS = {
    'parcel': (
        'What carries the weight of the parcel right now?',
        'Who will support the box when the aircraft lets go?',
        'What must have happened before the box could come free?',
        'Which part of the delivery might still take time?'),
    'payload': (
        'Two 900 g boxes fit side by side. How much of the trip cost does each order bear?',
        'Will the packed pair fit within the weight allowance? How many trips will the shop pay for?',
        'The pair weighs less than the limit. Is that enough to put both on board?'),
    'wind': ('Which leg takes longer? Will the return make up all the time lost on the outward trip?',),
    'utm': (
        'What information would the survey team need to compare its plan with the clinic’s?',
        'Which minutes do the two operators both want?',
        'Moving B to minute 9 leaves a gap. What else could prevent the flight?',
        'If a restriction starts at minute 10, which team will need to review its plan?',
        'What could a manager learn from the log about the cost of coordination?'),
    'message': (
        'Does 08:00 alone tell the two systems when to expect the aircraft?',
        'The clocks now agree. What else could the two systems still misunderstand?',
        'The message says departure. Which details would identify a particular booking?',
        'What does the receiver still need to decide?'),
    'mapping': ('How much of the pier is covered once you count the shared part just once?',),
    'privacy': ('Which details will remain in the saved original?',
                'Does this report tell you everything the inspector originally recorded?'),
    'meter': ('How much electricity must the operator buy to replenish this battery?',),
    'taper': ('Which part of the charge could a more powerful supply shorten?',),
    'swap': ('When C arrives at minute 20, which pack could it take? How long will C wait?',),
    'aircraft': (
        'Can this quadcopter be both a drone and an eVTOL?',
        'The survey plane runs on a battery. Why does it need a run-up?',
        'Which detail in the cockpit tells us whether this air taxi is a drone?',
        'This helicopter can rise straight up. Why is it outside both groups?'),
    'drone': (
        'What does the drone gain and lose when the battery gets bigger?',
        'Which part decides how the motors should respond when a gust tips the drone?',
        'How does the computer change the speed of a propeller?',
        'When one propeller turns, the body tends to twist the other way. What can the other three do?',
        'Which messages could go back to the pilot?',
        'The yellow box is useful to the clinic. What might a roof inspector carry instead?',
        'Which parts would you expect to find under the cover?'),
    'lift': (
        'Where does all the thrust point when the drone hovers?',
        'The thrust arrow is still as long as the weight arrow. Why does the drone start to drop?',
        'How much more thrust keeps the upward push equal to the weight?'),
    'sensors': (
        'Does the bright patch prove that a solar panel is faulty?',
        'What do the gold dots tell us about the vents?'),
    'signals': (
        'Can a satellite tell the drone which way to steer?',
        'The pilot sends a command. What information could come back?',
        'What could the camera tell the pilot that a position on a map would miss?'),
    'traffic': ('Do these two bookings overlap, just touch or leave a gap?',),
    'evtol': (
        'With almost no air flowing past the wing yet, how does the aircraft rise?',
        'As the aircraft speeds up, which part can start helping the rotors?',
        'The eight lift rotors have stopped. Which part now carries the weight?',
        'As the air taxi slows, why must the rotors spin up again?'),
    'energy': (
        'Vertical flight uses four times the power. Which stage takes more energy from the battery?',
        'How much extra energy will the charger need to replace?'),
    'vertiport': (
        'What could rule out this site even if the pier is big enough?',
        'Why does an arriving aircraft need space around the pad?',
        'How can the aircraft move once the rotors stop?',
        'Why use scarce waterfront space for parking?',
        'Why might passengers still be a long way from their destination?',
        'Why might a large charger still be slow?'),
    'turnaround': ('Can the next aircraft park at minute 15? Would another pad make any difference?',),
}

def annotations(ch):
    choices = escape(json.dumps(QUESTIONS[ch.key], ensure_ascii=False))
    note = CLOSER[ch.key]
    return (f'<p class="tg-ask" data-prompts="{choices}"></p>'
            f'<div class="tg-close-note"><h2>{escape(ch.more)}</h2><p>{escape(note)}</p></div>')


def classroom():
    codes = json.loads(Path(__file__).with_name('codes.json').read_text(encoding='utf-8'))
    entries = [(ch.key, f'{i:02} · {ch.short}') for i, ch in enumerate(TOUR,1)]
    questions = ['question-'+str(i+1) for i in range(len(QUIZ))]
    assert set(codes) == {key for key,short in entries} | set(MENU) | set(questions) | {'check'}
    options = ''
    for i, label in enumerate(('Harbour trips', 'Behind the scenes')):
        options += f'<optgroup label="{label}">'
        options += join(f'<option value="{key}" data-code="{codes[key]}">{short}</option>'
                        for key,short in entries[i*10:i*10+10]) + '</optgroup>'
    quiz_codes = '.'.join(codes[key] for key in questions)
    options += (f'<option value="check" data-code="{codes["check"]}" data-quiz="{quiz_codes}">'
                f'{len(QUIZ)} picture questions</option><optgroup label="Experiments">')
    options += join(f'<option value="{key}" data-code="{codes[key]}">{short}</option>'
                    for key,short in MENU.items()) + '</optgroup>'
    return f"""
    <dialog class="tg-theatre" aria-label="Technology guide in classroom view">
      <div class="tg-showbar">
        <div class="tg-exhibit">
          <button type="button" data-class="back" title="Previous picture" aria-label="Previous picture">←</button>
          <select aria-label="Choose a picture">{options}</select>
          <button type="button" data-class="skip" title="Next picture" aria-label="Next picture">→</button>
        </div>
        <div class="tg-utility">
          <button type="button" data-class="experiment" title="Try an experiment (E)" aria-pressed="false" hidden>Experiment</button>
          <button type="button" data-class="qr" aria-haspopup="dialog" aria-label="QR code for this picture" title="Show a QR code (Q)">
            <svg width="1.23em" height="1.23em" viewBox="0 0 22 22" fill="none"
                 stroke="currentColor" stroke-width="2.2" aria-hidden="true">
              <path d="M2 2H8V8H2ZM14 2H20V8H14ZM2 14H8V20H2ZM13 12V16H16V20M19 12H21M20 15V20M12 20V18"/>
            </svg><span>QR code</span>
          </button>
          <button data-class="leave" type="button" aria-label="Close classroom view" title="Back to the guide (Esc)">
            <span>Exit</span><b aria-hidden="true">×</b>
          </button>
        </div>
      </div>
      <div class="tg-stage"></div>
      <div class="tg-stagebar">
        <button type="button" data-class="closer" title="Switch to the second illustration (D)" aria-pressed="false">Closer look</button>
        <button type="button" data-class="explain" title="Toggle the explanation (R)">Explain</button>
        <span class="tg-key-hint">Page Down to continue</span>
        <div class="tg-walk">
          <button type="button" data-class="prev" aria-label="Previous step" title="Previous step (Page Up)">←</button>
          <span data-stage-count></span>
          <button type="button" data-class="next" title="Continue (Page Down)">
            <span>Show answer</span><span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
      <dialog class="tg-join" aria-labelledby="tg-join-title">
        <div class="tg-join-layout">
          <svg viewBox="0 0 45 45" shape-rendering="crispEdges" role="img" aria-label="QR code for the public guide">
            <rect width="45" height="45" fill="#fff"/><path fill="#171429"/>
          </svg>
          <div class="tg-remote">
            <h2 id="tg-join-title">Follow on your phone</h2>
            <p class="tg-which"></p>
            <p>Scan for a fresh copy of this activity. Opening the link needs internet access.</p>
            <a data-address href="#top"></a>
            <button type="button" data-class="hide">Back to the picture</button>
          </div>
        </div>
      </dialog>
    </dialog>"""
