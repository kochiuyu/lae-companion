/* Classroom models. Positions are in the guide's 760-unit coordinate system.
   Each step is a useful comparison, not an extra frame in the slide deck. */
(() => {
  'use strict';
  const choice = (key, name, options) => ({key, name, options});
  const slider = (key, name, max, unit) => ({key, name, max, unit});
  const stops = (key, values) => values.map(v => ({[key]:v}));
  const points = (keys, rows) => rows.map(row=>Object.fromEntries(keys.map((key,i)=>[key,row[i]])));
  const point = (x, y, key, value, label) => ({x,y,key,value,label});
  const clamp = (v,min,max) => Math.max(min, Math.min(max,v));
  const number = v => String(Math.round(100*v)/100);
  const mins = v => number(v)+' min';
  const money = v => 'HK$'+number(v);
  const res = (title, body, line, alt='') => ({title,body,line,alt});
  const models = {};

  // A fixed tray and a winch are different designs. The box and the hook
  // part only after contact. This ordinary parcel is not the clinic sample.
  models.parcel = {
    hoist:true,
    controls:[
      choice('method','Handover',['Land at a dock','Use a winch']),
      {...choice('step','Stage',['Carry','Arrive','Unload','Finish']),winch:['Carry','Lower','Release','Reel in']}
    ],
    route:points(['method','step'],[[0,0],[0,1],[0,2],[0,3],[1,0],[1,1],[1,2],[1,3]]),
    action:'Tap the aircraft to follow the box.',
    tap(s,x){return x>461?{method:1-s.method}:{step:(s.step+1)%4};},
    draw(v,{method,step}){
      const tether=method===1, docked=!tether && (step===1||step===2);
      const y=docked?289:113, released=step>=2;
      const packY=tether?[179,257,339,339][step]:released?322:y+34;
      const packX=tether||!released?217:384;
      v.on('dock',!tether);v.on('rack',!tether);v.on('reel',tether);
      v.move('ship',217,y);v.move('box',packX,packY);
      v.attrs('lead',{d:'M'+(packX+43)+' '+(packY+20)+'L466 196'});
      v.on('cord',tether);v.on('hook',tether);
      v.on('cargo',!released);v.on('out',released);
      const tip=[150,228,294,150][step];
      v.attrs('cord',{d:'M217 143V'+tip});
      v.move('hook',217,tip);
      v.attrs('wheel',{transform:'rotate('+[0,42,112,0][step]+' 604 166)'});
      const lift=[216,230,200,180][step];
      v.move('detailhook',634,lift);
      v.attrs('detailcord',{d:'M634 166V'+lift});
      v.move('grip',0,step===0?-14:0);v.on('down',!released);v.on('up',released);
      v.text('zoom',tether?'Winch':'Carrier');
      v.text('detail',(tether?['On the hook','Cable out','Hook free','Cable in']:['In the tray','Box secured','Box out','Tray empty'])[step]);
      v.text('caption',(tether?['The winch holds the cable','The aircraft stays above the site','The ground takes the weight','The hook returns without the box']:
        ['A carrier holds the parcel','The drone lands on the dock','The dock receives the box','The parcel awaits collection'])[step]);
      const descriptions=tether?[
        ['A winch carries the line','A winch is a powered reel. The line ends in a hook that holds this parcel close to the aircraft.','A second design'],
        ['The reel lets out cable','The drone hovers as the box descends. The parcel remains attached to the line throughout the descent.','Hovering uses energy'],
        ['The hook comes free','Once the parcel rests on the ground, the line goes slack and the hook can disengage. The box stays put.','The parcel stays on the ground'],
        ['The winch reels in the line','The drone recovers its hook. The customer still has to collect the parcel, even though the aircraft never landed.','Who confirms receipt?']
      ]:[
        ['The box travels in a carrier','This drone secures a parcel in a tray under its body. The box, packaging and carrier all add weight.','Follow an ordinary parcel'],
        ['The whole aircraft lands','The drone settles onto a receiving station with the parcel still attached. This design needs a place to land.','Landing space is a cost'],
        ['The station takes the box','The carrier opens and the station removes the parcel. Other designs rely on a person to collect it after landing.','Who pays for the dock?'],
        ['Arrival and collection differ','The drone can leave while the box waits at the dock. A driver may still need to collect it for the final leg.','Now try the winch']
      ];
      return res(...descriptions[step],tether?'Winch and hook, with box '+(released?'on the ground.':'attached.'):'The receiving station is '+(released?'holding the box.':'waiting for the box.'));
    }
  };

  models.evtol = {
    controls:[choice('step','Flight',['Rise','Speed up','Cruise','Land']),choice('flow','Airflow',['Hide arrows','Trace air'])],
    route:[0,1,2,3].map(step=>({step,flow:1})),
    action:'Tap a phase on the flight path.',
    tap(s,x,y){return y>=393?{step:x<187?0:x<379?1:x<596?2:3}:{flow:1-s.flow};},
    draw(v,{step,flow}){
      v.root.classList.toggle('fl-trace',!!flow);
      return [
        res('Eight rotors lift the aircraft','An eVTOL takes off and lands vertically on electric power. Here the rotors push air down. The aircraft rises when the upward force exceeds its weight.','At rest, the wing gets little airflow'),
        res('The wing takes a share','The rear propeller pushes air back. As the aircraft gathers speed, more air flows past the wing and the lift rotors can do less.','Engineers call this transition'),
        res('The wing supports the aircraft','Air moving around the wing creates a pressure difference. On this design, the lift rotors can stop while the rear propeller keeps it moving.','Forward speed keeps the air moving'),
        res('The rotors take over again','As the aircraft slows down, the wing produces less lift. The rotors support the aircraft over the pad and push air down towards the ground.','Where can the aircraft land?')
      ][step];
    }
  };

  models.aircraft = {
    controls:[choice('step','Aircraft',['Quadcopter','Survey plane','Air taxi','Helicopter'])],
    route:stops('step',[0,1,2,3]), action:'Tap the aircraft to compare the next design.',
    tap:({step})=>({step:(step+1)%4}),
    draw(v,{step}){
      return [
        res('This aircraft fits both labels','A pilot on the ground controls this drone. Four electric rotors let it rise and land vertically, so it is also an eVTOL.','A seller might pay per delivery'),
        res('A drone that needs a run-up','A remote pilot flies this survey plane. It uses electric power, but it must gather speed to take off on its wings.','The client buys a survey'),
        res('An air taxi with a pilot','The pilot sits in the cockpit. This eVTOL can take off vertically on electric power, yet it has a person on board to fly it.','The passenger buys a journey'),
        res('Vertical flight with a fuel engine','This helicopter has an on-board pilot. It can rise vertically, but its engine burns fuel. The “e” in eVTOL means electric.','The customer may buy standby cover')
      ][step];
    }
  };

  const parts = ['Battery','Flight computer','Electric motor','Propeller','Radio antenna','Payload'];
  models.payload = {
    controls:[choice('load','Delivery',['One parcel','Together','Higher cost','Two flights']),
              choice('step','Inspect',parts)],
    route:points(['load','step'],[[0,5],[1,5],[2,0],[3,5]]),
    pins:[[245,58],[488,69],[687,269],[70,224],[96,115],[277,436]].map(([x,y],i)=>point(x,y,'step',i,parts[i])),
    action:'Select a numbered part or change the load.',
    draw(v,{step,load}){
      const count=load?2:1, trips=load===3?2:1, cost=[80,80,96,160][load];
      const km=8*trips;
      const idea=[
        'The battery stores energy. A heavier load can take more energy to lift. The HK$96 example lets you try a higher flight cost.',
        'The computer uses sensor readings to adjust the motors. One flight still counts once, even if it carries two orders.',
        'The motor turns electrical energy into rotation. What cost could change if the motor has more weight to lift?',
        'The propellers push air down. Two parcels may need more lift than one. Check the load limit first.',
        'A radio link carries commands and status. Losing a connection could disrupt a delivery even if the box fits.',
        ['The box under the body holds the useful load, or payload. Send one parcel to a nearby depot for HK$80.',
         'Both parcels fit in one carrier and go to the same depot. Assume the flight still costs HK$80.',
         'Both parcels still fit. Suppose extra weight raises the flight cost to HK$96. What happens to cost per parcel?',
         'If the pair exceeds the load limit, send two separate HK$80 flights over the same 8 km route.'][load]
      ][step];
      const parcels=money(cost/count), unit=money(cost/km);
      const calc=money(cost)+' ÷ '+km+' km = '+unit+'/km';
      return {...res(parcels+' per parcel',idea,calc,parts[step]+'. '+count+(count===1?' parcel over ':' parcels over ')+trips+' flight'+(trips===1?'':'s')+'.'),
        note:money(cost)+' ÷ '+count+' = '+parcels+' each', packed:count, trips};
    }
  };

  models.wind = {
    controls:[choice('wind','Wind speed',['0 km/h','12 km/h','20 km/h','30 km/h'])],
    route:stops('wind',[0,1,2,3]),action:'Tap a speed to compare the two legs.',
    tap:({wind})=>({wind:(wind+1)%4}),
    draw(v,{wind}){
      const speed=[0,12,20,30][wind], out=360/(60-speed), back=360/(60+speed);
      const total=out+back;
      v.text('wind',wind?'Wind from B to A at '+speed+' km/h':'Still air');
      v.many('[data-gust]',el=>v.attr(el,'opacity',Number(el.dataset.gust)<2*wind+1&&wind?1:0));
      for (const [key,ground,time] of [['out',60-speed,out],['home',60+speed,back]]){
        v.text(key+'speed',ground+' km/h');v.text(key+'time',mins(time));
        v.attrs(key+'bar',{width:25*time});
      }
      v.move('outcraft',80+(590*3/out),138);v.move('homecraft',670-(590*3/back),214);
      v.text('caption',number(total)+' minutes in the air');
      return res(wind?mins(total-12)+' longer overall':'Six minutes each way',
        wind?'The headwind adds '+mins(out-6)+' on the way out. Coming back, the tailwind saves only '+mins(6-back)+'. More time goes into the slower leg.':
        'At 60 km/h through the air, the drone covers 6 km in 6 minutes in still air. Both pictures mark progress after three minutes on that leg.',
        number(out)+' + '+number(back)+' = '+mins(total),
        'Out at '+(60-speed)+' km/h, back at '+(60+speed)+' km/h. Each leg is 6 km.');
    }
  };

  const pier = ['Approach','Pad','Tow','Stand','Terminal','Charger'];
  models.vertiport = {
    controls:[choice('step','Follow the arrival',pier)],
    pins:[[77,75],[212,224],[364,255],[514,309],[516,105],[666,220]].map(([x,y],i)=>point(x,y,'step',i,pier[i])),
    route:stops('step',[0,1,2,3,4,5]), action:'Choose a place on the waterfront.',
    draw(v,{step}){
      return [
        res('The journey needs a clear approach','A vertiport is a site for vertical take-offs and landings. Buildings can restrict access even if the pier has room for a pad.','Look beyond the edge of the site'),
        res('Air spreads out over the pad','The rotors push air down and out as the aircraft hovers. The landing area needs space around it as well as room for the aircraft.','The pad is occupied'),
        res('A tug moves the aircraft','Once the rotors stop, a small ground vehicle tows the aircraft towards a parking bay. The tow itself takes time and space.','Who supplies the tug and crew?'),
        res('Free pad, busy stand','The stand is the parking space. The only stand is occupied, so another arrival would have nowhere to park after it lands.','One free pad · No free stands'),
        res('The passenger keeps travelling','Follow the marked path to the terminal. A late shuttle bus can undo the time saved in the air, even when the pad works perfectly.','When does the passenger arrive?'),
        res('The stand stays occupied','The aircraft needs electricity before its next trip. Until charging and ground work finish, this parking space is unavailable.','Which resource would you add?')
      ][step];
    }
  };

  models.capacity = {
    controls:[choice('pad','Pads',['1','2']),choice('stand','Stands',['1','2','3','4'])],
    route:points(['pad','stand'],[[0,0],[1,0],[0,1],[0,2],[1,2],[1,3]]),
    action:'Tap a pad or parking bay to change the layout.',
    tap(s,x,y){
      if(x>410||y>425) return;
      return y<223?{pad:x<204?0:1}:{stand:clamp(Math.floor((x-21)/96),0,3)};
    },
    draw(v,{pad,stand}){
      const pads=1+pad,stands=1+stand, arrivals=pads*6, parking=stands*3, cap=Math.min(arrivals,parking);
      v.many('[data-pad]',e=>v.attr(e,'opacity',e.dataset.pad<=pads?1:0));
      v.many('[data-stand]',e=>v.attr(e,'opacity',e.dataset.stand<=stands?1:0));
      v.many('[data-cap]',e=>v.attr(e,'opacity',e.dataset.mark<=(e.dataset.cap==='pad'?arrivals:parking)?1:0));
      v.text('pad',arrivals+' visits / hour');v.text('stand',parking+' visits / hour');v.text('cap',cap+' visits per hour');
      return res(parking<arrivals?'Parking fills first':parking===arrivals?'Both limits match':'Pad time runs out',
        'Each visit uses 10 minutes of pad time in total and 20 minutes of parking. '+(parking<arrivals?'Another pad would leave the parking queue unchanged.':
        parking===arrivals?'Expanding just one resource leaves the other as the limit.':'Adding another stand alone would buy no extra visits.'),
        cap+' visits = '+(cap*2)+' movements',
        'Pad capacity '+arrivals+' visits per hour. Parking capacity '+parking+'. One arrival and one departure per visit.');
    }
  };

  // The battery, charging timeline and grid example share the same baseline.
  const flightEnergy = added => 24+4*added;
  const hoverTimes = ['0 min','1 min','2 min','3 min'];
  models.turnaround = {
    controls:[choice('power','Charging',['60 kW','120 kW','240 kW']),choice('wait','Extra hover',hoverTimes)],
    route:points(['power','wait'],[[1,0],[2,0],[2,1],[2,2],[0,2]]),
    action:'Tap the charger for a different power setting.',
    tap:({power})=>({power:(power+1)%3}),
    draw(v,{power,wait}){
      const kwh=flightEnergy(wait),kw=[60,120,240][power],charge=kwh/kw*60, end=8+charge, lag=end-15;
      const gap=lag?mins(Math.abs(lag))+(lag>0?' late':' spare'):'Exact fit';
      v.text('energy',kwh+' kWh');v.text('rate',kw+' kW');v.text('time',mins(end));v.text('charging',charge);v.text('lag',gap);
      v.slot('charging',{width:charge*15});v.set('[data-ink=charging]',{x:102+charge*7.5});
      v.slot('finish',{transform:'translate('+(102+charge*15)+' 318)'});
      v.slot('border',{transform:'translate('+(charge*15-180)+' 0)'});
      v.slot('lag',{x:Math.min(267,42+end*15),width:Math.abs(lag)*15,fill:lag>0?'#a23c19':'#06665f'});
      return {...res(lag>0?'The next arrival waits':lag?'One minute to spare':'No margin for delay',
        'The aircraft used '+kwh+' kWh. Charging takes '+mins(charge)+'. The crew needs four minutes before and four after. '+(lag>0?'The stand is still busy at minute 15.':'An extra minute hovering adds 4 kWh.'),
        '4 + '+charge+' + 4 = '+mins(end),
        'The next request is at 15 minutes. '+gap+'.'),
        note:kwh+' ÷ '+kw+' × 60 = '+mins(charge)};
    }
  };
  models.chargers = {
    controls:[choice('planes','Aircraft',['One','Two']),choice('grid','Site limit',['240 kW','480 kW'])],
    route:points(['planes','grid'],[[0,0],[1,0],[1,1],[0,1]]),
    action:'Tap the lower stand to add or remove an aircraft.',
    tap:({planes,grid},x)=>x<250?{grid:1-grid}:{planes:1-planes},
    draw(v,{planes,grid}){
      const count=1+planes, kw=240*(1+grid), share=Math.min(240,kw/count);
      const duration=24/share*60;
      v.text('limit',kw+' kW');v.text('minutes',mins(duration));v.text('pack',count===1?'24 kWh':'24 kWh each');
      for(const key of ['A','B']){
        v.text(key,share+' kW');
        v.set('[data-cable='+key+']',{'stroke-width':share/15,opacity:key==='A'||planes?1:0});
      }
      v.set('[data-cable=shared]',{'stroke-width':share*count/30});
      v.set('[data-branch=B]',{opacity:planes});v.set('[data-lab-text=openB]',{opacity:1-planes});
      return res(share<240?'Two plugs share one supply':planes?'Both finish in six minutes':grid?'The plug sets the limit':'One aircraft gets 240 kW',
        'Each aircraft needs 24 kWh. '+(planes?'An equal split gives each plug '+share+' kW. '+(grid?'The larger supply restores the original charging time.':'Both are connected but each gets half the power.'):
        'This plug can deliver at most 240 kW. '+(grid?'The extra supply stays unused until a second aircraft connects.':'Now let a second operator connect at the same time.')),
        '24 ÷ '+share+' × 60 = '+mins(duration),count+' aircraft charging. Site supply '+kw+' kW. Constant rates, no losses.');
    }
  };

  models.signals = {
    controls:[choice('step','Trace a signal',['Position','Control link','Obstacle'])],
    route:stops('step',[0,1,2]),action:'Tap the satellites, controller or crane.',
    tap:(s,x,y)=>({step:y<150?0:x<355?1:2}),
    draw(v,{step}){
      return [
        res('Where is the drone?','The receiver compares the arrival times of signals from several satellites to estimate position. Tall buildings can block or reflect some signals.','The satellites send timing signals'),
        res('Can the pilot still reach it?','A separate radio link carries commands to the aircraft. Data such as position and battery level can travel back. A working receiver alone cannot guarantee this link.','Commands out · Status back'),
        res('What lies ahead?','A camera may spot a load hanging from a crane. Detecting the object, warning a pilot and responding in time are different tasks.','What evidence would a reviewer need?')
      ][step];
    }
  };

  // Shared timetable for the coordination and scarcity questions. A finishes
  // at minute 8. Touching bookings have zero overlap AND zero spare time.
  function compare(start) {
    const left=Math.max(5,start), right=Math.min(8,start+3), delta=right-left;
    return {left,right,delta,caption:delta>0?mins(delta)+' overlap':delta===0?'Just touching':mins(-delta)+' gap'};
  }

  models.utm = {
    controls:[choice('step','Follow a plan',['Share','Check','Revise','Monitor','Review']),
              choice('limit','At minute 10',['No change','New restriction'])],
    route:points(['step','limit'],[[0,0],[1,0],[2,0],[3,0],[3,1],[4,1]]),
    action:'Tap a service to follow the next message.',
    tap:({step})=>({step:(step+1)%5}),
    normalise(s,key){if(key==='limit' && s.step<3) s.step=3;},
    draw(v,{step,limit}){
      const sent=step>=1, start=step<2?6:9, period=compare(start), alert=limit&&step>=3;
      v.on('request',sent);v.move('request',101+70*(start-4),0);
      v.on('utmoverlap',sent&&period.delta>0);
      v.text('timeB',sent?start+'–'+(start+3)+' min':'Draft');
      v.on('returnA',step===1||alert);v.on('returnB',step===1||alert);
      v.on('exchange',sent);v.on('uploadB',sent);
      v.on('restriction',alert);v.on('notice',alert||step===1);
      const labels=['A shares its plan','Both ask for minutes 6 to 8','One minute between bookings',
        alert?'An alert reaches both operators':'Plans and reports can be compared',
        alert?'The record includes the alert':'The record includes the revision'];
      v.text('caption',labels[step]);
      return [
        res('What do operators share?','Unmanned aircraft system traffic management (UTM) helps operators coordinate. The clinic shares the area, height and time it intends to use through a digital service.','Clinic A requests minutes 5 to 8'),
        res('Two plans clash','The survey team uses another provider. The services compare the same patch of sky at the same height and flag two minutes that both teams want.','Clinic 5–8 · Survey 6–9'),
        res('The operator changes the time','Team B proposes minutes 9 to 12. There is a one-minute gap. The operator still needs to check restrictions, spacing and any required permission.','A gap alone gives no clearance'),
        alert?res('A new restriction arrives','A temporary restriction now covers minutes 10 to 11. The services relay a warning. The survey operator must respond, even though A has finished.','An alert does not steer the drone'):
          res('The check continues in flight','Assume all necessary approvals are in place. Services can compare reported positions with plans and send alerts. Try a new restriction at minute 10.','The operator remains responsible'),
        res('What did coordination change?',alert?'The log records both the earlier schedule change and the later warning. Count the staff time spent on exceptions before estimating savings.':
          'The record can show when the operator revised the plan. Compare the staff time spent on checking, communication and exceptions with the old process.','Review the log and the costs')
      ][step];
    }
  };

  models.traffic = {
    controls:[slider('slot','Survey starts',12,'min')],
    route:stops('slot',[6,5,8,9,1]),
    action:'Drag the purple survey booking along the scale.',
    drag:'slot',
    draw(v,{slot}){
      const {left,right,delta,caption}=compare(slot);
      v.text('clash',caption);v.text('slot',slot+'–'+(slot+3));
      v.slot('earlier',{opacity:slot>0?1:0});v.slot('later',{opacity:slot<12?1:0});
      v.set('[data-tint=clash]',{fill:delta>0?'#a23c19':delta===0?'#442267':'#006456'});
      v.slot('second',{transform:'translate('+(179+36*slot)+' 380)'});
      for(const part of ['overlap','stripe','hatch']) v.slot(part,{x:179+left*36,width:36*Math.max(0,delta)});
      v.slot('touch',{opacity:delta===0?1:0,transform:'translate('+(179+left*36)+' 0)'});
      const first=slot<5?'survey':'clinic';
      return res(delta>0?'Both want the same space':delta===0?'No time between bookings':'One route, different times',
        delta>0?'Both teams request the shared area at the same height from minute '+left+' to '+right+'. Move the survey earlier or later and watch the stripes.':
        'The '+first+' booking ends at minute '+right+'. The other starts at minute '+left+'. '+(delta===0?'A small delay could bring the plans back into conflict.':'The map has not changed. Check the required spacing and the arrival pad separately.'),
        'A 5–8 · B '+slot+'–'+(slot+3)+' · '+caption,'These are requested times in minutes.');
    }
  };

  models.message = {
    controls:[choice('step','Message',['Time only','Add zone','Add event','Full request']),
              choice('event','Receiver assumes',['Arrival','Departure'])],
    route:points(['step','event'],[[0,1],[1,0],[2,0],[3,1]]),
    action:'Tap a clock to add detail to the message.',
    tap:({step})=>({step:(step+1)%4}),
    normalise(s,key){if(key==='event'&&s.step>1) s.step=1;},
    draw(v,{step,event}){
      const hasTime=step>0, depart=event===1||step>1;
      const late=hasTime?'08:00':'16:00';
      v.text('sent',['08:00','08:00 HKT','Depart 08:00 HKT','14 May · Pier A · Depart 08:00 HKT'][step]);
      v.text('fromwhen','Depart 08:00');
      v.text('towhen',(depart?'Depart ':'Arrive ')+late);
      v.attrs('tohand',{transform:'rotate('+(hasTime?240:120)+')'});
      v.text('caption',['Two local readings, eight hours apart',depart?'Same time, same event':'Same time, different events','Which day and which pad?','The same request on both screens'][step]);
      return res([
        'A missing time zone',depart?'Now the clocks agree':'The clocks agree. The events differ.',
        'A departure, but from where?','Enough detail to compare'
      ][step],[
        'The sender meant 08:00 in Hong Kong. The receiver assumed 08:00 UTC, which means 16:00 in Hong Kong. Both screens show Hong Kong time.',
        depart?'HKT means Hong Kong time. Here the receiver guessed the right event. Switch the assumption to arrival and see what changes.':
          'The sender plans to leave at eight. The other system reserves a landing at eight. The clock alone cannot tell us which event was intended.',
        'Specifying departure removes the guess. The team still needs the date and a particular place to check what else is booked.',
        'The systems can now compare the request with the timetable. A real booking also needs an identifier and a way to record corrections.'
      ][step],['08:00 UTC = 16:00 HKT','HKT is eight hours ahead of UTC','Time + zone + event','The request still needs a decision'][step],
      'The sender intends a departure at 08:00. The receiver expects '+(depart?'departure':'arrival')+' at '+late+' local time.');
    }
  };

  models.sensors = {
    controls:[choice('step','Compare',['Thermal camera','Lidar']),slider('reveal','Photo on left',100,'%')],
    route:points(['step','reveal'],[[0,100],[0,42],[0,0],[1,40],[1,0]]),
    action:'Drag across the roof to compare the two views.',
    drag:'reveal',
    draw(v,{step,reveal}){
      const x=7.6*reveal;
      v.set('[data-slice=roof]',{x});
      v.set('[data-divider=roof]',{transform:'translate('+x+' 0)'});
      v.set('[data-grip]',{transform:'translate('+(clamp(x,36,724)-x)+' 0)'});
      v.text('sensor',reveal===100?'':step?'Lidar':'Thermal');v.text('photo',reveal?'Photo':'');
      const hidden=reveal>(step?63:68);
      v.text('key',hidden?(step?'Slide left to see the vents':'Slide left to find the warm patch'):
        step?'Gold marks the highest points':'Yellow marks a warm patch');
      if(hidden) return res('The photo records visible light','A customer wants the roof checked. Which details would justify collecting a different kind of image? Move the divider to the left.','Start with the client’s question');
      return step?res('The dots record the roof’s shape','Lidar measures how long laser pulses take to return. The gold points mark raised vents. The colour here means height.','Ask for a height survey'):
        res('One panel looks warmer','A thermal camera detects infrared radiation. A warm patch tells an inspector where to look. It cannot tell us on its own what caused the difference.','Ask for a follow-up check');
    }
  };

  models.privacy = {
    controls:[choice('view','Camera',['Wide view','Crop later','Aim closer']),
              choice('step','Inspect',['Original','Report'])],
    route:points(['view','step'],[[0,0],[1,1],[1,0],[2,0],[2,1]]),
    action:'Tap the image to switch between original and report.',
    tap:({step})=>({step:1-step}),
    draw(v,{view,step}){
      const cropped=view===2 || view===1&&step===1;
      v.on('wide',!cropped);v.on('narrow',cropped);v.on('crop',cropped);
      v.text('stage',step?'Image in the report':'Original image');
      v.text('caption',cropped?'The crack remains visible':'Two windows and a crack');
      return res(view===0?'The frame takes in two homes':view===1?(step?'A tidy report can hide a risk':'The original still has windows'):'Only the wall enters this image',
        view===0?'The client needs evidence of a crack. This wide view also records people through the windows, and the report repeats the same view.':
        view===1?(step?'The report excludes both windows. Now inspect the original. Did cropping the report also remove what the camera first recorded?':
          'The report leaves out the windows but this stored photograph still contains them. Who can see it and when will it be deleted?'):
        'A tighter field of view keeps both windows outside the original image. The crack is still visible. Check whether the remaining detail meets the client’s needs.',
        (view===2?'0':'2')+' windows recorded · '+(view===0?'2':'0')+' in report',
        (step?'Report. ':'Original image. ')+(cropped?'Crack alone.':'Crack and two windows.'));
    }
  };

  models.energy = {
    controls:[choice('boundary','Measure',['Battery','Meter','Slide example']),
              choice('hover','Extra hover',hoverTimes)],
    route:points(['boundary','hover'],[[0,0],[0,1],[0,3],[1,3],[1,0],[2,0]]),
    action:'Tap a block or a meter to compare readings.',
    tap:({boundary})=>({boundary:(boundary+1)%3}),
    normalise(s,key){if(key==='hover'&&s.boundary===2) s.boundary=0;},
    draw(v,{boundary,hover}){
      const total=flightEnergy(hover),vertical=total-12, input=total/.8;
      v.on('meter',boundary>0);v.on('blocks',!boundary);
      v.text('duration',mins(3+hover));v.text('vertical',vertical+' kWh');v.text('energy','Total '+total+' kWh');
      v.many('[data-added]',el=>v.attr(el,'opacity',el.dataset.added<=hover?1:0));
      v.text('fromGrid',boundary===2?'50 kWh':input+' kWh');
      v.text('position',boundary===2?'Grid emissions':'Into the battery');
      v.text('intoPack',boundary===2?'40 kg CO₂e':total+' kWh');
      v.text('factor',boundary===2?'0.8 kg CO₂e per kWh':'80% reaches the battery');
      v.text('loss',boundary===2?'Separate example from the slide':(input-total)+' kWh lost while charging');
      v.on('carbon',boundary===2);v.on('battery',boundary===1);
      if(boundary===2) return res('A different flight, a known meter reading',
        'Return to the slide’s own figures. The meter already includes charging losses. Multiply its 50 kWh by the grid factor of 0.8 kg of CO₂ equivalent per kWh.',
        '50 × 0.8 = 40 kg CO₂e');
      if(boundary===1) return res(input+' kWh at the meter',
        'Suppose 80% of the electricity drawn from the grid reaches the battery. Replacing '+total+' kWh takes '+input+' kWh at the meter. Use the meter reading to count grid emissions.',
        total+' ÷ 0.80 = '+input+' kWh');
      return res(!hover?'Both use 12 kWh':'Hovering adds '+(4*hover)+' kWh',
        'Power is the rate of energy use. Each column is one minute. The vertical phase uses four blocks a minute. Cruising uses one. '+(hover?'Cruising still uses 12 kWh.':'Both sets contain twelve blocks.'),
        '240 × '+(3+hover)+' ÷ 60 = '+vertical+' kWh','Total battery energy '+total+' kWh including 12 kWh in cruise.');
    }
  };

  // The last five models use exactly the same settings, drawings and
  // calculation as the guide. A short line relates each to its host lesson.
  const duration=n=>n+(n===1?' minute':' minutes');
  const cycle=(key,n)=>s=>({[key]:(s[key]+1)%n});

  models.packing={
    worked:{step:0,fee:0},
    controls:[choice('step','Box',['Slim','Padded','Wide']),choice('fee','Trip cost',['HK$80','HK$96'])],
    action:'Tap the tray to change the packaging.',
    route:points(["step","fee"],[[0,0],[1,0],[2,0],[0,1]]),tap:cycle('step',3),
    draw(v,{step,fee}){
      const total=step===1?2200:1800,split=step!==0,rate=[80,96][fee];
      const mass=step===1?'2,200 g':'1,800 g';
      v.attrs('mass',{width:271*total/2400,fill:total>2000?'#a23c19':'#06665f'});
      v.text('grams',mass);
      v.text('caption',split?'Two trips for two orders':'One trip for both orders');
      const reason=[
        'Both slim boxes fit. Two lots of 900 g come to 1,800 g, within the limit.',
        'Both fit side by side, but 800 g plus 300 g of packaging makes 1,100 g each. Together they exceed the limit by 200 g.',
        'The pair weighs only 1,800 g. Each wide box fills the whole tray, so the second needs its own flight.'
      ][step];
      const calc=split?'Two HK$'+rate+' trips cost HK$'+2*rate+'.':'Divide one HK$'+rate+' trip by two.';
      return res('HK$'+(split?rate:rate/2)+' per parcel',reason+' '+calc,
        '30 flights can carry '+(split?30:60)+' parcels',
        mass+' for the pair. '+reason+' '+calc);
    }
  };

  models.mapping={
    worked:{overlap:20},
    controls:[{...slider('overlap','Overlap',30,'m'),step:5}],drag:'overlap',
    action:'Drag frame B. The rings mark vents in both photos.',
    route:points(["overlap"],[[10],[0],[5],[20],[30]]),
    draw(v,{overlap}){
      const width=8*overlap,x=380-width,length=80-overlap;
      v.move('second',x,0);
      for(const band of ['over','stripes']) v.attrs(band,{x,width});
      let matches=0;
      v.many('[data-match]',el=>{
        const both=Number(el.dataset.match)<width;
        if(both)matches++;
        v.attr(el,'opacity',both?1:0);
      });
      v.attrs('span',{d:'M60 372H'+(x+320)+'M60 357V387M'+(x+320)+' 357V387'});
      v.move('distance',(60+x+320)/2,372);
      v.text('metres',length+' m');
      v.text('caption',overlap?overlap+' m in both photos  ·  '+(2.5*overlap)+'%':'No shared strip');
      const shared=matches===1?'One marked vent appears in both views.':matches?matches+' marked vents appear in both views.':
        'The edges touch. These photos share no visible feature.';
      const reason=overlap?'Count the shared strip once. 40 + 40 − '+overlap+' = '+length+' m. The second photo adds '+(40-overlap)+' m.':
        'Together they cover 80 m. Covering more ground can leave the computer with too few clues to align the photos.';
      return res(length+' m of pier',shared+' '+reason,
        (overlap?2.5*overlap+'% of each photo is shared':'Each photo adds 40 m'),
        'Two 40 m frames overlap by '+overlap+' m and cover '+length+' m. '+shared);
    }
  };

  models.meter={
    worked:{efficiency:0,extra:0},
    controls:[choice('efficiency','Efficiency',['80%','90%','100%']),slider('extra','Extra hover',3,'min')],
    action:'Tap the meter to change the charging efficiency.',
    route:points(["efficiency","extra"],[[0,0],[2,0],[1,0],[0,1],[0,3]]),tap:cycle('efficiency',3),
    draw(v,{efficiency,extra}){
      const pct=[80,90,100][efficiency], energy=flightEnergy(extra), grid=energy*100/pct;
      const into=650*pct/100, loss=grid-energy;
      const approx=Math.abs(grid-Math.round(grid))>1e-8;
      v.text('grid',number(grid)+' kWh');v.text('pack',energy+' kWh');
      v.text('loss',loss?number(loss)+' kWh lost':'No losses');
      v.text('caption',pct+'% stored  ·  '+(100-pct)+'% lost');
      v.on('lost',!!loss);v.attrs('into',{width:into});
      for(const name of ['waste','stripe']) v.attrs(name,{x:55+into,width:650-into});
      const tip=loss?'The difference of '+number(loss)+' kWh still counts on the bill.' :
        'Every unit paid for reaches the battery. This is an ideal comparison.';
      return res((approx?'About ':'')+number(grid)+' kWh at the meter',
        'To replace '+energy+' kWh, divide by '+(pct/100).toFixed(2)+'. '+tip+(approx?' Readings are rounded.':''),
        'At 0.8 kg/kWh, '+(approx?'about ':'')+number(grid*.8)+' kg CO₂e',
        pct+'% efficiency. '+number(grid)+' kWh drawn, '+energy+' kWh stored, '+number(loss)+' kWh lost.');
    }
  };

  models.taper={
    worked:{target:2,rate:2},
    controls:[choice('target','Target',['80%','90%','100%']),choice('rate','Supply',['60 kW','120 kW','240 kW'])],
    action:'Tap the battery to change the target. The pack starts at 20%.',
    route:points(["target","rate"],[[2,1],[0,1],[1,1],[2,2],[0,2],[2,0]]),tap:cycle('target',3),
    draw(v,{target,rate}){
      const power=[60,120,240][rate], level=80+10*target,early=60*24/power,late=4*target;
      v.text('fill','20% to '+level+'%');
      v.text('first',power+' kW'+(late?' first':' throughout'));
      v.text('second',late?'60 kW at the end':'');
      for(const name of ['last','lastline'])v.attrs(name,{width:target*64});
      v.attrs('quick',{width:20*early});
      for(const name of ['slow','slashes'])v.attrs(name,{x:60+20*early,width:late*20});
      const x=60+20*(early+late);
      v.attrs('finish',{d:'M'+x+' 290V353'});
      v.text('caption',late?early+' + '+late+' = '+(early+late)+' minutes':early+' minutes to 80%');
      const why=late?(power===60?'The supply already limits both parts to 60 kW.':
        'The battery limits the final '+late+' kWh to 60 kW. That part takes '+duration(late)+' with any of these chargers.'):
        'The target stops where the battery would start limiting a faster charger. Try charging to 100%.';
      return res(duration(early+late)+' to reach '+level+'%',
        'At '+power+' kW the first 24 kWh take '+duration(early)+'. '+why,
        (early+late>15?duration(early+late-15)+' over the 15 min limit':duration(15-early-late)+' left of 15 min'),
        'Starting at 20%. '+early+' minutes for 24 kWh at '+power+' kW. '+(late?late+' more minutes to add '+late+' kWh at 60 kW. ':'')+'Total '+duration(early+late)+'.');
    }
  };

  models.swap={
    worked:{bays:1,refill:1},
    controls:[choice('bays','Spares',['1 pack','2 packs','3 packs']),choice('refill','Refill time',['15 min','25 min'])],
    action:'Tap to change the number of spares and bays.',
    route:points(["bays","refill"],[[1,1],[0,1],[2,1],[1,0],[0,0]]),tap:cycle('bays',3),
    draw(v,{bays,refill}){
      // One ready pack per bay. An exchange makes the returned pack
      // available after that bay's refill time, even when a queue has formed.
      const n=bays+1, recovery=refill?25:15;
      const ready=Array(n).fill(0),waits=[],times=[];
      for (let i=0;i<3;i++){
        const arrival=i*10, bay=ready.indexOf(Math.min(...ready));
        const out=Math.max(arrival,ready[bay]),delay=out-arrival;
        ready[bay]=out+recovery;
        waits.push(delay); times.push(out);
        v.attrs('spare'+i,{opacity:i<n?1:.15});
        v.attrs('wait'+i,{width:10*delay});
        v.attrs('leave'+i,{cx:114+10*out});
        v.text('time'+i,out);
      }
      const total=waits.reduce((a,b)=>a+b,0);
      v.text('caption',!total?'All three leave on arrival':waits[1]?'B waits '+waits[1]+' min  ·  C waits '+waits[2]+' min':'Drone C waits '+duration(waits[2]));
      const reason=n===3?'Each drone takes a different spare. This covers the first three arrivals. A longer queue could change the result.':
        n===2?(total?'C arrives at minute 20. The pack returned by A is ready at 25. A third spare or a faster refill would remove this wait.':
        'A returns a pack at minute 0. It is ready again at minute 15, five minutes before C arrives.'):
        'A takes the only spare. B leaves at minute '+times[1]+' and starts another recharge. C leaves at '+times[2]+'. Add the two waits to find the total delay.';
      return res(total?duration(total)+' of waiting in total':'No waiting in this burst',reason,
        'At HK$12 per minute, delays cost HK$'+12*total,
        n+(n===1?' spare':' spares')+', '+duration(recovery)+' to recharge. Arrivals at 0, 10, 20. Departures at '+times.join(', ')+'. Waits in minutes '+waits.join(', ')+'.');
    }
  };

  window.laeFlightModels=Object.freeze(models);
})();
