"""Picture dictionary. The entry links select the labelled part in its own chapter."""
from html import escape
from .ink import (INK, TEAL, PLUM, IRIS, PAPER, GOLD, MINT, TIDE, RUST, FOG, EDGE,
                  join, n, use, label, line, g, at, path, arrow, box, ellipse, dot, paint, arc)

# Display name, plain explanation, illustration, destination, picture settings, search words.
WORDS = [
    ('Air taxi', 'An aircraft offering a short passenger trip on request. Some designs have a pilot on board.',
     'slice','aircraft','step=2','passenger urban advanced air mobility AAM UAM'),
    ('Battery', 'A pack of cells that stores energy and supplies electric power. A larger pack also adds weight.',
     'quad-pack','drone','step=0','cell electricity pack'),
    ('Battery cell', 'One unit that stores energy inside a battery. The pack has to stay within the limits of each cell.',
     'battery-cell','cells','','pack BMS charge electricity battery management system'),
    ('Capacity', 'The most a site could handle in a given time. A busy stand can limit the whole vertiport.',
     'limit','capacity','','slot rate throughput ceiling pad stands'),
    ('Charger', 'Equipment that supplies controlled electric power to refill a battery.',
     'charger','vertiport','step=5','charging station'),
    ('Downwash', 'Air driven down by the rotors. You can follow it from the aircraft to the pad.',
     'down','vertiport','step=1 more','wind airflow rotor wash'),
    ('Drone', 'An aircraft without a pilot on board. A remote pilot can still fly it from the ground.',
     'plane','aircraft','step=1','uncrewed unmanned aircraft remote control UAV UAS SUA'),
    ('Electric motor', 'A machine that uses electricity to turn a shaft. Here the shaft spins a propeller.',
     'quad-engine','motor','','motor magnets magnetic field brushless coil wire'),
    ('Electronic speed controller', 'The device that changes how fast a motor spins. Often called an ESC.',
     'speed','drone','step=2','ESC electric motor power'),
    ('eVTOL', 'Short for electric vertical take-off and landing. The aircraft rises and lands on electric power.',
     'taxi-hover','evtol','step=0','electric vertical takeoff and landing air taxi'),
    ('Flight controller', 'The computer that compares what the drone is doing with what it should do, then adjusts the motors.',
     'quad-computer','drone','step=1','flight computer autopilot feedback'),
    ('GPS', 'The Global Positioning System. A receiver works out its position using timing signals from several satellites.',
     'satellite','signals','step=0','receiver GNSS navigation location positioning satellite'),
    ('Gyroscope', 'A sensor that measures how fast the aircraft is turning. Its readings help the computer estimate tilt.',
     'gyro','drone','step=1 more','gyro IMU feedback loop rotation'),
    ('Hover', 'Staying in one place in the air. In calm conditions the upward push balances the weight.',
     'hover','lift','angle=0 support=0','hovering height'),
    ('Kilowatt (kW)', 'A measure of power. It tells you how fast a motor uses energy or a charger supplies it.',
     'power','energy','more','kilowatts watts rate'),
    ('Kilowatt-hour (kWh)', 'A measure of energy. A device using one kilowatt for one hour uses one kilowatt-hour.',
     'kwh','energy','more','kilowatt hours energy use battery'),
    ('Landing pad', 'The part of the site where the aircraft touches down. It can be clear while the stand is busy.',
     'pad','vertiport','step=1','take off touchdown'),
    ('Lidar', 'A scanner that times pulses of laser light travelling out and back to measure distances.',
     'cloud-map','sensors','step=1 reveal=32','laser height point cloud distance scan mapping'),
    ('Lift', 'A force that acts across the airflow. On this level trip the wing turns air down and the air pushes the wing up.',
     'wing-up','wing','','airfoil aerofoil wind tunnel aerodynamic'),
    ('Lift and cruise', 'A layout with separate propellers for rising vertically and for moving forwards. A wing carries the weight in cruise.',
     'separate','evtol','step=2','pusher propeller lift plus cruise architecture'),
    ('Load sharing', 'Two or more chargers dividing the power available at the same site.',
     'split','chargers','','grid supply charging energy management'),
    ('Obstacle detection', 'Using sensors to spot an object in the way. The aircraft or its pilot still needs to decide how to respond.',
     'crane','signals','step=2','detect and avoid obstacle avoidance safety sensor'),
    ('Outwash', 'Air spreading sideways when downwash reaches the ground. It can move loose objects.',
     'out','vertiport','step=1 more','wind rotor wash'),
    ('Parking stand', 'A space where an aircraft can wait or receive service between flights.',
     'parked','vertiport','step=3','stand bay apron'),
    ('Payload', 'What the aircraft carries to do its job. Here it is the clinic’s sample in the yellow box.',
     'sample','drone','step=5','parcel cargo package useful load'),
    ('Propeller', 'A set of spinning blades that pushes air one way and the aircraft the other way.',
     'prop','drone','step=3','blade rotor'),
    ('Quadcopter', 'An aircraft with four lifting rotors. Changing how fast they spin lets it tilt and turn.',
     'courier','drone','step=3','multi rotor multicopter four quad'),
    ('Radio link', 'A connection that carries commands to the drone and can send readings back to the pilot.',
     'console','signals','step=1','antenna command and control C2 communications remote pilot'),
    ('Roll', 'Tilting to one side. The body turns about a line from the nose to the tail.',
     'bank','balance','','tilt roll balance forces torque side'),
    ('Rotor', 'A rotating assembly. On our air taxi each lift rotor spins its blades to push air down.',
     'rotor','evtol','step=0 flow=1','blade rotary wing'),
    ('Terminal', 'The place where passengers move between ground transport and the aircraft.',
     'terminal','vertiport','step=4','passengers buildings shuttle public transport'),
    ('Thermal camera', 'A camera that senses infrared radiation. It can flag a warm patch for closer inspection.',
     'heat','sensors','step=0 reveal=35','temperature infrared panel heat'),
    ('Thrust', 'A push from moving air. Tilt the drone to direct part of that push forwards.',
     'thrust','lift','angle=20 support=0','force tilt'),
    ('Tiltrotor', 'A design in which the lifting rotors can tilt to provide a forward push.',
     'tilt','evtol','more','tilting rotors'),
    ('Transition', 'The change between vertical flight and wing-supported flight. During the change, the rotors and wing can share the work.',
     'transition','evtol','step=1 flow=1','changeover vertical take-off'),
    ('Trilateration', 'Finding a position from distances to known points. On a flat map each distance gives a circle.',
     'fix','position','','GPS receiver ground beacon distance ruler navigation'),
    ('Turnaround', 'The work between arrival and the next departure. Our example times the tasks on the stand.',
     'tractor','turnaround','','ground service recharging delay time'),
    ('UTM', 'Traffic management for uncrewed aircraft. Services help operators compare plans and receive updates.',
     'notices','utm','limit=0 step=1','UAS unmanned drone traffic management shared airspace timing booking clash conflict'),
    ('Vertiport', 'A place built for aircraft that take off and land vertically. Explore the pad, stand, charger and terminal.',
     'strip','vertiport','step=0','landing facility infrastructure terminal hub'),
    ('Wing', 'A surface shaped to produce lift as air flows past. Airspeed and the angle to the flow both matter.',
     'aerofoil','wing','','air speed lift wind tunnel'),
    ('Airspeed', 'Speed through the air. The wind can change progress over the ground while this speed stays the same.',
     'through-air','wind','wind=2','wind ground speed headwind tailwind'),
    ('Battery swap', 'A drone leaves a depleted battery at a station and takes a charged one. Recharging still takes time.',
     'swap-pack','swap','bays=1 refill=1','pack exchange spares stock replacement recharge queue inventory'),
    ('Carrier', 'The holder that secures a parcel during flight. One example uses a tray under the aircraft.',
     'tray','parcel','method=0 step=0','tray cargo cradle holder storage parcel package'),
    ('Charging curve', 'A picture of how charging power changes during a refill. It can fall as the battery gets full.',
     'curve','taper','target=2 rate=1 more','taper slow limit rate charging power'),
    ('Charging loss', 'Energy drawn from the supply that does not reach the battery as stored energy.',
     'lost','meter','efficiency=0 extra=0','heat energy bill electricity wasted'),
    ('Crop', 'Cut away the edges of a picture. A stored original can still include those edges.',
     'crop','privacy','view=1 step=1','edit privacy window data minimisation report cropping'),
    ('Dock', 'A station where an aircraft can land and pass a package to equipment on the ground.',
     'dock','parcel','method=0 step=2','landing station transfer box handover'),
    ('Efficiency', 'The useful share of what went in. Here it is energy stored in the battery divided by energy from the grid.',
     'share','meter','efficiency=0 extra=0 more','power losses meter wall energy grid kWh'),
    ('Field of view', 'The part of a scene a camera takes in. A tighter view can exclude nearby windows.',
     'frame','privacy','view=2 step=0','camera frame image capture privacy cropping'),
    ('Ground speed', 'Speed relative to the ground. The distance along the route and this speed determine travel time.',
     'over-land','wind','wind=2','groundspeed velocity tail wind kilometre distance'),
    ('Headwind', 'Wind blowing against the direction of travel. At a fixed airspeed it slows the outward trip in our example.',
     'against','wind','wind=3','wind slower outbound ground speed'),
    ('HKT', 'Hong Kong time, eight hours ahead of Coordinated Universal Time. The same clock reading can mean a different instant elsewhere.',
     'local','message','step=1 event=0','local clock time zone Hong Kong standard date UTC'),
    ('Overlap', 'The part of the ground that appears in both photographs. Matching features can help join the views.',
     'pair','mapping','overlap=20','survey map photos coverage common strip'),
    ('Payload limit', 'The greatest load allowed in this example. A parcel can meet the weight limit and still take up too much space.',
     'weight','payload','step=1 fee=0','mass dimensions size package weight limit scales load'),
    ('Photogrammetry', 'Measuring from photographs. Matching the same feature in different views helps locate it in three dimensions.',
     'sight','mapping','overlap=20 more','3D camera drone survey tie points mapping measurement stitching'),
    ('State of charge', 'The share of a battery’s capacity currently filled, often given as a percentage.',
     'charge','taper','target=0 rate=1','SOC SoC battery current level'),
    ('Tailwind', 'Wind blowing in the direction of travel. At a fixed airspeed it speeds up the return leg here.',
     'with','wind','wind=3','wind faster inbound ground speed'),
    ('Tether', 'A line connecting an aircraft to something else. This one connects the drone to a parcel hook.',
     'tether','parcel','method=1 step=1','rope cable line string package delivery winch'),
    ('UTC', 'Coordinated Universal Time. A shared time reference helps teams compare bookings across time zones.',
     'universal','message','step=0 event=1 more','clock HKT zone time standard local GMT'),
    ('Winch', 'A powered reel that lets out a line and winds it back in. A drone can use one to lower a parcel.',
     'winch','parcel','method=1 step=1','reel delivery cable tether hook release lower package'),
]
WORDS.sort(key=lambda entry:entry[0].casefold())


# Centre of the original symbol and scale for this small book. Keeping them as
# <use> elements makes the profile match the aircraft in the large picture.
PROFILES = {
    'slice': (-7,-12,.19), 'quad-pack': (-36,-46,.68), 'charger':(478,171,.79),
    'plane':(1,-17,.20), 'quad-engine':(0,-5,1.24), 'taxi-hover':(0,-44,.15),
    'quad-computer':(45,-13,.74), 'satellite':(0,6,.63), 'separate':(-25,-12,.82),
    'crane':(642,270,.22), 'sample':(0,62,.46), 'courier':(0,-20,.15),
    'console':(0,2,.36), 'terminal':(342,104,.35), 'tilt':(-22,-12,.82),
    'tractor':(0,-8,1.33), 'strip':(243,145,.13)
}


def miniature(name):
    if name in PROFILES:
        x, y, scale=PROFILES[name]
        return use(name,62-x*scale,48-y*scale,scale)
    if name=='battery-cell':
        return (box(49,8,26,10,paint('edge'),3,INK,3)+box(37,16,50,71,paint('enamel'),7,INK,4)+
                join(box(44,y,36,12,TEAL if y>36 else '#afc5c5',3) for y in (24,41,58)))
    if name=='limit':
        return (dot(29,31,22,TEAL)+line('M18 24L29 41L40 24',PAPER,4)+
                join(box(62+i%3*17,15+i//3*20,14,15,TEAL,3) for i in range(6))+
                box(10,59,38,28,PLUM,5)+use('separate',32,75,.22)+
                join(box(62+i*17,66,14,15,PLUM,3) for i in range(3)))
    if name=='bank':
        return (line('M11 56H113','#807993',3,stroke_dasharray='4 7')+
                use('side-quad',62,57,.26,17)+arrow(38,36,38,8,TEAL,6,14)+
                arrow(98,59,98,40,PLUM,6,11))
    if name=='fix':
        return (dot(46,54,32,'none',TEAL,4)+dot(78,54,32,'none',PLUM,4)+
                dot(62,18,9,'none',RUST,4)+dot(62,26,6.3,GOLD,INK,2))
    if name in ('wing-up','aerofoil'):
        wing=(path('M13 54C13 40 42 38 61 44L112 65Q74 56 37 59Q13 62 13 54Z',
                   paint('enamel'),INK,3)+ellipse(33,51,7,3,EDGE))
        if name=='wing-up':
            return wing+arrow(59,42,59,8,TEAL,5,14)
        return (wing+line('M9 32Q42 20 96 40',TEAL,3.5,stroke_dasharray='7 6')+
                arrow(91,38,113,48,TEAL,4,11)+line('M9 68Q54 68 103 79',TEAL,3.5,stroke_dasharray='7 6'))
    if name=='hover':
        return (use('side-quad',62,46,.26)+arrow(62,33,62,6,TEAL,5.5,12)+
                arrow(62,60,62,87,PLUM,5.5,12))
    if name=='thrust':
        return (use('side-quad',55,53,.25,22)+arrow(61,40,75,6,TEAL,6,14)+
                arrow(52,65,52,91,PLUM,5,12))
    if name=='transition':
        return (use('separate',79,58,.7)+arrow(59,33,59,7,TEAL,5,14)+
                arrow(82,29,114,29,TEAL,5,14))
    if name=='parked':
        return (path('M8 45L86 33L115 68L33 84Z','#9fbdbf',TEAL,3)+
                use('taxi-parked',61,47,.135))
    if name=='rotor':
        return use('side-motor',62,45,.64)+join(arrow(i,45,i,78,TEAL,4.8,13) for i in (30,62,94))
    if name=='prop':
        return (use('blade',62,48,.46,-24)+use('hub',62,48,.89)+
                line(arc(62,48,34,210,286),TEAL,3.4)+arrow(65,14,86,20,TEAL,3.4,11))
    if name=='speed':
        cable=join(line(f'M11 {i}H113',c,5)for i,c in [(33,TEAL),(48,RUST),(63,INK)])
        return join([
            cable,box(26,19,71,58,EDGE,5,INK,2),box(31,24,61,48,INK,3),
            join(line(f'M{i} 26V68','#6a7190',3) for i in range(34,94,9)),
            box(45,31,34,34,PAPER,5),path('M65 33L52 49H60L57 63L73 44H65Z',RUST)
        ])
    if name=='gyro':
        return (ellipse(62,46,42,18,PAPER,PLUM,4)+
                g(ellipse(0,0,21,37,'none',TEAL,4),at(62,46,1,33))+
                line('M87 8L36 85',INK,4)+dot(62,46,11,GOLD,INK,3)+
                line(arc(62,46,36,212,260),RUST,3.4)+arrow(50,13,64,10,RUST,3,10))
    if name=='power':
        return (line(arc(62,61,40,185,355),EDGE,9)+
                line(arc(62,61,40,295,355),TIDE,9)+
                arrow(62,60,88,25,TEAL,6,14)+dot(62,60,9,GOLD,INK,3)+
                line('M23 76H101',PLUM,4))
    if name=='kwh':
        return (box(18,23,84,49,INK,9)+box(100,37,8,22,INK,2)+
                join(box(i,30,14,35,GOLD,3)for i in (25,44,63,82)))
    if name=='split':
        return (line('M62 14V38M32 66V38H92V66',TEAL,7)+dot(62,38,7,GOLD,INK,3)+
                join(box(x-18,52,36,31,INK,4)+
                     path(f'M{x+2} 54l-11 15h9l-3 12 13-17h-9Z',GOLD)for x in (32,92)))
    if name in ('out','down'):
        up=name=='down'
        return join([
            use('side-quad',62,22,.247),line('M9 82H115',EDGE,4),
            join(arrow(x,38,x,68,TEAL if up else '#aebec8',5.2,12)for x in (32,92)),
            arrow(55,71,11,71,'#aebec8' if up else TEAL,5.2,13),
            arrow(69,71,113,71,'#aebec8' if up else TEAL,5.2,13)
        ])
    if name=='pad':
        return (ellipse(62,49,51,30,TEAL)+ellipse(62,49,42,24,'none',PAPER,2.5)+
                line('M43 36L62 62L81 36',PAPER,6))
    if name=='heat':
        return join([
            box(14,16,96,65,PLUM,6),
            join(box(x,y,19,16,'#6753ae' if (x,y)!=(65,40) else '#ff952a',3) for x in (19,42,65,88)
                 for y in (20,40,60)),dot(74,48,14,'#e3674d'),dot(74,48,9,GOLD),dot(74,48,5,'#fff199')
        ])
    if name=='cloud-map':
        return join(dot(15+i*7.5,23+j*8+1.2*i-(15 if 5<=i<=8 and 1<=j<=4 else 0),2.9,
                        RUST if 5<=i<=8 and 1<=j<=4 else TEAL)
                    for j in range(7)for i in range(13))
    if name=='notices':
        return (box(8,13,46,32,TEAL,6)+box(70,13,46,32,PLUM,6)+
                line('M18 24H44M18 34H34M80 24H106M80 34H96',PAPER,4)+
                line('M31 45V66H93V45',INK,4)+
                dot(62,66,18,GOLD,INK,3)+line('M62 55V67',INK,4)+dot(62,75,2.6,INK))
    if name=='crossing':
        return (path('M24 20L88 12L112 67L34 84Z',FOG)+
                line('M13 18L111 80',TEAL,5,stroke_dasharray='7 7')+
                line('M18 80L105 16',PLUM,5)+dot(61,48,13,GOLD,INK,3))
    if name in ('through-air','over-land','against','with'):
        reverse=name=='against'
        base=use('side-quad',61,44,.233)+arrow(23,13,103,13,PLUM,4,12)
        if name=='over-land':
            return base+line('M11 82H113',EDGE,3)+join(box(x,66-h,14,h+14,TEAL,2) for x,h in ((20,4),(39,10),(58,1),(77,13),(96,6)))
        if name=='through-air':
            return base+join(line(f'M{x} 64q10 8 22 0t22 0',TEAL,4) for x in (14,66))
        return base+arrow(105 if reverse else 20,74,20 if reverse else 105,74,RUST if reverse else TEAL,5,13)
    if name in ('charge','swap-pack','share','lost'):
        def powerpack(x,y,hue,fill):
            return g(box(-34,-18,66,36,PAPER,4,hue,3)+box(32,-7,5,14,hue,1)+
                     join(box(-28+i*14,-12,11,24,hue if i<fill else FOG,2) for i in range(4)),at(x,y))
        if name=='charge':
            return g(powerpack(0,0,TEAL,3),at(62,48,1.47))
        if name=='swap-pack':
            return powerpack(49,25,TEAL,4)+powerpack(75,70,PLUM,1)+arrow(104,12,104,44,TEAL,4,11)+arrow(20,84,20,52,PLUM,4,11)
        if name=='lost':
            return powerpack(62,26,TEAL,3)+join(line(f'M{x} 81q-9 -6 0 -14t0 -14',RUST,4) for x in (42,62,82))
        return join(box(10+21*i,26,18,44,TEAL if i<4 else GOLD,3) for i in range(5))+line('M10 77v5h79v-5',PLUM,3)
    if name=='curve':
        return (box(18,16,50,60,TEAL)+box(68,50,37,26,GOLD)+line('M18 9V76H113M18 16H68V50H105',PLUM,4))
    if name in ('weight','tray','tether','dock','winch'):
        parcel=box(37,38,50,31,paint('case'),3,INK,2)+box(56,38,11,14,PAPER,1)
        if name=='weight':
            return parcel+box(22,70,80,16,TEAL,4)+dot(62,21,14,PAPER,PLUM,3)+line('M62 25l8 -9',INK,3)
        if name=='tray':
            return use('side-quad',62,25,.23)+parcel+line('M29 31V74H95V31',PLUM,6)
        if name=='dock':
            return use('side-quad',62,25,.22)+parcel+box(10,69,104,16,TEAL,3)+join(dot(x,77,4,PAPER) for x in range(20,108,14))
        if name=='winch':
            return join(dot(55,39,r,c,INK,2.5) for r,c in ((31,PLUM),(24,PAPER),(15,GOLD),(6,INK)))+line('M86 39V78q1 9 9 8l4 -9',TEAL,5)
        return use('side-quad',62,19,.21)+line('M62 27V56',PLUM,4)+g(parcel,at(0,18))
    if name in ('frame','crop'):
        return (box(10,16,104,64,FOG,6,PLUM,3)+line('M52 21l8 16 -4 6 13 7 -6 12 3 10',INK,3.5)+
                join(box(x,29,15,36,c,3) for x,c in [(16,TEAL),(93,TEAL)])+
                (line('M40 10V85H89M85 88V9H35',RUST,5) if name=='crop' else
                 line('M38 37V21H49M85 59V75H75',RUST,5)))
    if name in ('local','universal'):
        return (dot(62,48,38,PAPER,PLUM,4)+join(g(line('M0 -32v3',TEAL,3),at(62,48,1,i*30)) for i in range(12))+
                line('M62 48V23',PLUM,4)+line('M62 48L45 59' if name=='local' else 'M62 48V30',TEAL,7)+dot(62,48,5,GOLD,INK,2))
    if name=='pair':
        return box(9,12,68,67,'none',5,TEAL,4)+box(48,19,68,67,'none',5,PLUM,4)+box(50,21,25,56,GOLD)+dot(62,50,7,TEAL,PAPER,2)
    if name=='sight':
        return (join(use('side-quad',x,20,.112) for x in (28,96))+line('M28 33L62 66L96 33',TEAL,4)+
                box(34,65,56,18,PLUM,2)+dot(62,65,8,GOLD,INK,2))
    raise KeyError(name)


def thumb(name):
    bg='#f1eff8' if name in ('quad-engine','power','charger','gyro','courier','cloud-map',
                              'parked','prop','down','terminal','heat','tractor') else '#eef5f6'
    return (f'<svg viewBox="0 0 124 96" width="124" height="96" aria-hidden="true" '
            f'stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">'
            f'{box(0,0,124,96,bg,14)}{miniature(name)}</svg>')


def dictionary():
    entries = []
    for name, definition, picture, key, settings, aliases in WORDS:
        entries.append(f"""
              <li data-synonyms="{escape(aliases)}">
                <a href="#{key}" data-preset="{escape(settings)}">{thumb(picture)}
                  <span><b>{escape(name)}</b><span>{escape(definition)}</span></span>
                  <i aria-hidden="true">↗</i>
                </a>
              </li>""")
    return f"""
      <div class="tg-word-home">
        <div class="tg-wrap tg-quick-nav">
          <details id="words">
            <summary><span aria-hidden="true">A–Z</span> Picture dictionary</summary>
            <div class="tg-lex">
              <header>
                <div class="tg-lex-title">
                  <h2 id="tg-word-title" tabindex="-1">Picture dictionary</h2>
                  <button type="button" class="tg-action" data-index="close" hidden>Close <b aria-hidden="true">×</b></button>
                </div>
                <p>Choose a word to see it in the guide.</p>
                <div class="tg-filter tg-action">
                  <input type="search" aria-label="Search for a word" aria-controls="tg-entries"
                         placeholder="Try lift, GPS or stand" maxlength="80" autocomplete="off" spellcheck="false">
                  <span class="tg-found" role="status">{len(WORDS)} terms</span>
                </div>
              </header>
              <div class="tg-leaves">
                <ul id="tg-entries">{join(entries)}</ul>
                <div class="tg-empty" hidden>
                  <p>Try a shorter word or look through the pictures.</p>
                  <button type="button" data-index="clear">Show all {len(WORDS)} terms</button>
                </div>
              </div>
            </div>
          </details>
          <button class="tg-action tg-print" type="button" hidden>
            <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none"
                 stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <path d="M6 7V2h12v5M6 17H2V7h20v10h-4M6 13h12v9H6zM17 10h1"/>
            </svg>
            <span>Print this guide</span>
          </button>
        </div>
      </div>
      <dialog class="tg-wordbook" aria-labelledby="tg-word-title"></dialog>"""
