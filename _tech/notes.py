"""Chapter text, further reading and terms used in the course finders.

Keep technical references next to the claims they support. All aircraft, sites,
readings and timings in these exercises are hypothetical.
"""
from typing import NamedTuple

BOOKS = {
    'circles': ('GPS.gov · Finding a position from distances',
                'https://www.gps.gov/trilateration'),
    'four': ('European Space Agency · How satellite navigation works',
             'https://www.esa.int/sl/articles/about-us/directorates/resilience-navigation-and-connectivity/navigation/how-satellite-navigation-works'),
    'series': ('Georgia Tech · Series circuits',
               'https://www.physicsbook.gatech.edu/Series_Circuits'),
    'cells': ('Analog Devices · Charge differences between cells',
              'https://www.analog.com/en/resources/analog-dialogue/articles/simplicity-wins-part-1.html'),
    'capacity': ('NASA · Parking and landing capacity at a vertiport',
                 'https://ntrs.nasa.gov/citations/20205001421'),
    'motor': ('Renesas · How a brushless motor turns',
              'https://www.renesas.com/en/support/engineer-school/brushless-dc-motor-02-inverter-pmw'),
    'equation': ('NASA Glenn · The lift equation',
                 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/lift-equation/'),
    'pier': ('National Renewable Energy Laboratory · Electricity at a vertiport',
             'https://www.nlr.gov/news/detail/program/2024/electric-aircrafts-will-need-powerful-ports'),
    'shared': ('Banwell and colleagues · Sharing a charging supply (PDF, p. 5)',
               'https://afdc.energy.gov/files/u/publication/Cracking%20the%20Code%20to%20EV%20Readiness%20in%20New%20Buildings_ACEEE%20Summer%20Study_2022.pdf'),
    'local': ('Hong Kong Civil Aviation Department · Small unmanned aircraft',
             'https://www.cad.gov.hk/english/sua.html'),
    'dist': ('European Union Aviation Safety Agency · Drones and air mobility',
             'https://www.easa.europa.eu/en/domains/drones-air-mobility/drones-air-mobility-landscape/basics-explained'),
    'quad': ('NASA · The science behind quadcopters (PDF, pp. 4–5)',
             'https://www.nasa.gov/wp-content/uploads/2020/05/aam-science-behind-quadcopters-reader-student-guide_0.pdf'),
    'pxctrl': ('PX4 · Flight controllers, sensors and motors',
             'https://docs.px4.io/main/en/getting_started/px4_basic_concepts'),
    'gyro5': ('Analog Devices · How a gyroscope senses rotation',
             'https://www.analog.com/en/resources/analog-dialogue/articles/imems-angular-rate-sensing-gyroscope.html'),
    'wing': ('NASA Glenn · How a wing produces lift',
             'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/lift-3/'),
    'lift': ('NASA Glenn · What changes lift?',
             'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/factors-that-affect-lift/'),
    'eu': ('European Commission · Air mobility and urban transport (PDF, p. 11)',
             'https://urban-mobility-observatory.transport.ec.europa.eu/system/files/2023-11/urban_air_mobility_and_sump.pdf'),
    'lpc': ('NASA · Lift and cruise aircraft in forward flight',
             'https://ntrs.nasa.gov/citations/20240008005'),
    'aircraft': ('NASA · The lift and cruise aircraft layout',
             'https://ntrs.nasa.gov/citations/20230018312'),
    'gps': ('GPS.gov · Signals from satellites',
             'https://www.gps.gov/gps'),
    'gerr': ('GPS.gov · Reflections and blocked signals',
             'https://www.gps.gov/gps-accuracy'),
    'daa': ('NASA · Aircraft commands and obstacle detection',
             'https://www.nasa.gov/aeronautics/a-story-for-axel-detect-and-avoid-command-and-control/'),
    'utm': ('Federal Aviation Administration · Drone traffic management',
             'https://www.faa.gov/uas/advanced_operations/traffic_management'),
    'utm4': ('NASA · Planning activities in space and time (PDF, pp. 25–27)',
             'https://www.nasa.gov/wp-content/uploads/2024/04/2018-utm-conops-v1-0-508.pdf'),
    'ir': ('NASA Science · Infrared light',
             'https://science.nasa.gov/ems/07_infraredwaves/'),
    'lasers': ('NOAA · How lidar measures distance',
             'https://oceanservice.noaa.gov/facts/lidar.html'),
    'hkmap': ('Hong Kong Lands Department · Imagery and survey data',
             'https://www.landsd.gov.hk/en/spatial-data/imagery-intelligence-collection.html'),
    'psu': ('Penn State · Battery demands in vertical flight',
             'https://www.psu.edu/news/research/story/innovative-batteries-put-flying-cars-horizon'),
    'volt': ('U.S. Energy Information Administration · Measuring electricity',
             'https://www.eia.gov/energyexplained/electricity/measuring-electricity.php'),
    'easavert': ('European Union Aviation Safety Agency · Vertiports in cities',
             'https://www.easa.europa.eu/en/light/topics/vertiports-urban-environment'),
    'co': ('Federal Aviation Administration · Air mobility infrastructure',
             'https://www.faa.gov/airports/new_entrants/aam_infrastructure'),
    'nr': ('National Renewable Energy Laboratory · Charging at airports (PDF, executive summary)',
             'https://docs.nlr.gov/docs/fy24osti/86245.pdf'),
    'eb': ('Federal Aviation Administration · Airflow near a vertiport (PDF, p. 10)',
             'https://www.faa.gov/airports/engineering/engineering_briefs/eb_105a_vertiports'),
    'therm': ('U.S. Department of Energy · Investigating solar panel faults (PDF, p. 27)',
             'https://www.energy.gov/sites/default/files/2021-09/pv-system-owners-guide-to-weather-vulnerabilities.pdf'),
}


class Chapter(NamedTuple):
    key: str
    short: str
    question: str
    lead: str
    instruction: str
    more: str
    detail: str
    sources: str
    terms: str
    lesson: tuple = ()


TOUR = [
    Chapter(
        'aircraft', 'Four aircraft', 'Is an air taxi a drone?',
        'A drone has no pilot on board. An eVTOL uses electric power to take off and land vertically. Can one aircraft be both?',
        'Choose an aircraft. Look for a pilot and a way to rise straight up.',
        'Where do the four aircraft fit?',
        'The coloured frame marks the aircraft you selected above. Read across to compare how the aircraft take off. Read down to see where the pilot sits.|'
        'Imagine moving the air taxi’s pilot to a control room on the ground. '
        'The aircraft could then fit both descriptions. The letters in eVTOL stand for '
        '<b>electric vertical take-off and landing</b>. A drone has no pilot on board. '
        'A person can still fly it from the ground. Some systems fly parts of a route automatically. '
        'These everyday descriptions tell us little about the approvals a service needs.',
        'local dist',
        'Compare a helicopter, a survey plane, an air taxi with electric vertical take-off and landing '
        '(eVTOL) and a delivery drone. Which ones need a pilot on board? Unmanned aircraft, '
        'remote pilot, UAV, fixed wing and multicopter.',
        ('primer.html', 'How does an aircraft become a service?')),
    Chapter(
        'drone', 'Inside a drone', 'What is inside a delivery drone?',
        'The clinic’s sample hangs in the yellow box. What keeps all four propellers working together?',
        'Tap a number to see what that part does.',
        'How does the drone correct a tilt?',
        'Suppose a gust tips the drone. A <b>gyroscope</b> senses how quickly the body turns. '
        'The computer combines that reading with other measurements to estimate the tilt. '
        'It compares this with the intended tilt and adjusts the motors.|The sensors measure '
        'the result and the cycle repeats. Engineers call this a <b>feedback loop</b>.',
        'pxctrl gyro5 daa',
        'Explore the battery, flight controller, motor, electronic speed controller (ESC), propeller, '
        'radio link and payload on a quadcopter. A gyroscope senses rotation. Brushless motors and magnetic fields.'),
    Chapter(
        'lift', 'Lift and tilt', 'Why does the drone tilt to move?',
        'In a steady hover, the spinning blades, or rotors, push air down. The air pushes the drone up. This upward thrust balances its weight.',
        'Drag across the drone or use the slider to tilt it. How much of the push still points up?',
        'How can one push have two parts?',
        'A push has a size and a direction. Follow the green arrow from its base to its tip. '
        'When the drone tilts, you can reach the same tip in two steps. Go up, then right. '
        'The dashed lines mark those two parts of the same push. Adding them to the original arrow '
        'would count it twice.|This picture freezes the first instant, '
        'ignoring air resistance. It tells you how motion starts. The final speed depends on air resistance too.',
        'quad wing',
        'A quadcopter balances weight in hover. Tilt redirects thrust, the push from the rotors. '
        'Compare vertical support and horizontal acceleration. Roll and balance with two pairs of rotors.'),
    Chapter(
        'sensors', 'Seeing a roof', 'What can a drone see on a roof?',
        'A drone is inspecting solar panels. Can you find a warm patch and two raised vents on the same roof?',
        'Switch instruments. Drag the divider to compare.',
        'Why does the pulse come back sooner?',
        'The drone passes over the panel and the vent at the same height. The vent is closer, so a pulse '
        'of light makes the round trip sooner. <b>Lidar</b> times these journeys. Knowing where the '
        'scanner was pointing lets us put each measured point on a three-dimensional map.|'
        'A normal camera picks up reflected visible light. A thermal camera senses infrared radiation. '
        'Reflections and differences between surfaces can make a patch look warmer than it is.|'
        'In Hong Kong the Lands Department uses aerial photographs from different years to spot '
        'changes on the ground. Our rooftop inspection is fictional.',
        'hkmap ir lasers therm',
        'Compare a visible photograph, thermal infrared and laser scanning (lidar). '
        'A point cloud is a collection of measured points. Solar panel inspection and mapping.'),
    Chapter(
        'signals', 'Three signals', 'Who tells the drone where to go?',
        'The sample is on its way. Finding a position, passing a message and spotting a hazard are different jobs.',
        'Trace one signal at a time.',
        'Why can the dot on the map be wrong?',
        'A receiver compares timing signals from several satellites to work out its position. '
        'The Global Positioning System (<b>GPS</b>) is one such network. Buildings can block '
        'a direct signal. They can also reflect a signal along a longer path.|The reflected copy arrives '
        'late. If the receiver uses that time, it can overestimate the distance to the satellite. '
        'This can put the dot in the wrong place. The drawing traces one satellite for clarity.',
        'gps gerr daa',
        'GPS, GNSS satellite navigation, communication by radio, command and control, '
        'obstacle detection, city buildings and reflected signals. Radio beacons, distance circles and trilateration.',
        ('week-06.html#diagram-standby', 'Who pays when the aircraft stays grounded?')),
    Chapter(
        'traffic', 'Sharing the sky', 'Do crossing routes mean a clash?',
        'A clinic drone and a survey drone request the same patch of sky at the same height. Each needs three minutes there.',
        'Slide booking B along the timetable. Can you remove the overlap without changing either route?',
        'Who has a booking at this instant?',
        'Each dashed line marks a route. At the minute you pick, a solid line means that team has '
        'booked the shared area. The lines cannot tell you where an aircraft '
        'actually is.|A proposed flight needs a place, a height and a time window. Sharing these plans helps '
        'operators find conflicts before departure. This is one task in <b>drone traffic management</b>, '
        'often called UTM. Real services must also deal with uncertainty, changing conditions and other '
        'aircraft. Two bookings that just touch are separate in this diary. That convention says nothing '
        'about safe separation or permission to fly.',
        'utm utm4',
        'Test a shared airspace booking. Drone traffic management (UTM) compares routes in space and time. '
        'Check for overlap in flight plans or slots.',
        ('week-08.html#diagram-delay-cost', 'What does a delay cost the next customer?')),
    Chapter(
        'evtol', 'Rotors to wings', 'Can the rotors stop in mid-air?',
        'Our second trip has a pilot and passengers. Their electric air taxi, an eVTOL, can rise like a helicopter and cruise like a plane.',
        'Tap a stage of the flight. Which part carries the weight?',
        'Do all electric air taxis work this way?',
        'Read the arrows as pushes. A wingless design tips to go forwards, like our drone. Some '
        'winged aircraft tilt their propellers to point the push forwards.|Our fictional aircraft '
        'uses <b>lift and cruise</b>. It has eight lifting rotors on four supports '
        'and a separate propeller at the rear. As the wing takes over, idle blades line up with the flow '
        'to reduce air resistance.|'
        'The NASA example below inspired the layout. We invented the battery figures and timings for this flight.',
        'aircraft lpc wing lift eu',
        'Follow a passenger eVTOL from vertical take-off through transition to wing lift, cruise and landing. '
        'Compare lift rotors, a pusher propeller, tiltrotors and wingless designs. Test wing lift at half speed in a wind tunnel.'),
    Chapter(
        'energy', 'Battery use', 'Which stage uses more energy?',
        'Three minutes of vertical flight or twelve minutes cruising? Take a look under the passenger cabin.',
        'The battery supplies power in kilowatts (kW). Each block is one kilowatt-hour (kWh) of energy. Try an extra minute.',
        'Power and energy in plain English',
        '<b>Power</b> tells you how fast energy is used. Think of water flowing out of a tank. '
        '<b>Energy</b> tells you how much has left. Multiply power in kilowatts (kW) by time in hours '
        'to get kilowatt-hours (kWh). If your time is in minutes, divide by 60 first.|'
        'Read the two calculations as power × minutes ÷ 60. Our simplified battery readings combine departure and arrival '
        'in one vertical phase. The averages include the changeover. They leave out reserves and '
        'other demands a real aircraft would have to cover.',
        'psu volt',
        'Compare high power in a short vertical phase with a longer cruise. Kilowatt (kW), '
        'kilowatt-hour (kWh), hover, electric battery, energy use and charging. Battery cells in series and '
        'battery management system (BMS).',
        ('week-10.html#diagram-annual-carbon', 'How does electricity use affect emissions?')),
    Chapter(
        'vertiport', 'At the vertiport', 'What does a vertiport need?',
        'A vertiport is a place built for vertical arrivals and departures. Follow the air taxi from the sky to the street.',
        'Follow the arrival or use the map pins to explore the pier.',
        'Where does the moving air go?',
        'The rotors push air down. Near the ground this <b>downwash</b> spreads outwards as '
        '<b>outwash</b>. That is one reason to keep people and loose objects away from an active pad. '
        '|A real site also needs clear airspace for arrivals and departures, a power supply, '
        'emergency access and a route into town. This pier is an imaginary layout.',
        'easavert co eb',
        'Explore the landing pad, downwash, outwash, tow route, parking stand, charger, terminal '
        'and public transport at a vertiport. Pad and stand capacity, visits per hour and bottlenecks.',
        ('week-05.html#diagram-access', 'When is the site closer to town worth more?')),
    Chapter(
        'turnaround', 'The next arrival', 'Why wait when the pad is empty?',
        'Our pier has one pad and one parking stand. The next aircraft needs that stand 15 minutes after the first parks.',
        'Choose a charging rate. The extra hover time comes from the battery picture.',
        'What sets the charging time?',
        'Divide the energy to replace by the average power entering the battery. The result is in hours. '
        'Multiply by 60 to get minutes. The second line adds the time for other jobs. '
        'Assume the crew needs four minutes before charging and four afterwards. None of these jobs overlap.|'
        'Chargers, cables, the battery and the local electricity supply all '
        'limit the rate. The rate can fall as a battery fills. This example uses an average at the battery '
        'and leaves out losses between grid and aircraft.',
        'nr psu co',
        'A free pad can still have a busy stand. Test a charger and see how parking, ground service, '
        'the grid, queues and turnaround time constrain the next arrival. Try two chargers sharing power.',
        ('week-08.html#diagram-bottleneck', 'Which investment would increase capacity?')),
]
