/* Illustrated technology guide. */
(() => {
  'use strict';
  const root = document.getElementById('flight-guide');
  if (!root) return;

  const one = (host,sel) => host.querySelector(sel);
  const all = (host,sel) => Array.from(host.querySelectorAll(sel));
  const clamp = (x,a,b) => Math.max(a,Math.min(x,b));
  const ribbon = one(root,'.tg-route');
  const picker = one(ribbon,'select');
  const sections = all(root,'.tg-chapter');
  const trials = new Map(all(root,'.tg-lab').map(el=>[el.id,el]));
  const trialControls = new Map();
  const header = document.getElementById('quarto-header');
  const controls = new Map();
  const handlers = {};
  const services = window.laeGuideServices;
  const gallery = one(root, '#pictures');
  const items = all(root, '.tg-test');
  const questionFor = id => items.findIndex(item => item.id === id);
  const text = (el,value) => {if (el && el.textContent!==String(value)) el.textContent=value;};
  const attr = (el,name,value) => {if (el && el.getAttribute(name)!==String(value)) el.setAttribute(name,value);};
  const tell = (scene,title,explanation) => {
    text(one(scene,'[data-head]'),title);
    text(one(scene,'[data-note]'),explanation);
  };
  const figureWords = new WeakMap();
  const describe = (scene,words) => {
    figureWords.set(scene,words);
    attr(one(scene,'.tg-canvas'),'aria-label',words);
  };
  const readout = (scene,key,value) => {
    for (const node of all(scene,'[data-ink="'+key+'"]')) text(node,value);
  };
  const chartDescription = (el,words) => attr(one(el,'.tg-reading'),'aria-label',words);
  const minText = value => value+' min';

  /* One state per illustration. A button in the picture, the next button and
     an accessible range input all use the same update path. */
  function engage(scene) {
    const s = {}, sets = all(scene,'[data-set]'), levels = all(scene,'[data-level]');
    for (const marker of all(scene,'.tg-pin[disabled]')) marker.disabled=false;
    const switches = all(scene,'[data-toggle]'), layers = all(scene,'[data-state]');
    for (const set of sets) {
      const start = one(set,'button[aria-pressed=true]');
      if (start) s[set.dataset.set]=Number(start.dataset.value);
    }
    for (const input of levels) s[input.dataset.level]=input.valueAsNumber;
    for (const item of switches) s[item.dataset.toggle]=item.getAttribute('aria-pressed')==='true';
    const count = one(scene,'[data-count]');
    const steps = one(scene,'[data-set=step]')?.querySelectorAll('[data-value]').length || 0;
    function draw(name) {
      if (name) services?.topics[scene.id]?.normalise?.(s,name);
      for (const set of sets) {
        for (const b of all(set,'[data-value]')) {
          attr(b,'aria-pressed',s[set.dataset.set]===Number(b.dataset.value));
        }
      }
      for (const sw of switches) attr(sw,'aria-pressed',s[sw.dataset.toggle]);
      for (const bar of levels) {
        const key=bar.dataset.level, v=s[key], unit=bar.dataset.unit;
        if (bar.valueAsNumber!==v) bar.valueAsNumber=v;
        const caption=v+(unit==='°'||unit==='%'?'':' ')+unit;
        text(one(scene,'[data-read="'+key+'"]'),caption);
        attr(bar,'aria-valuetext',caption);
        for (const b of all(scene,'[data-for="'+key+'"]')) {
          attr(b,'aria-disabled',Number(b.dataset.nudge)>0?v===Number(bar.max):v===Number(bar.min));
        }
      }
      for (const el of layers) {
        el.classList.toggle('is-on',s[el.dataset.state]===Number(el.dataset.is));
      }
      if (count) text(count,(s.step+1)+' of '+steps);
      if (handlers[scene.id]) handlers[scene.id](scene,s,name);
    }
    function set(key,value) {
      s[key]=value;
      if (scene.id==='drone'&&key==='step') s.open=true;
      draw(key);
    }
    scene.addEventListener('click',e=>{
      const b=e.target.closest('button');
      if (!b||!scene.contains(b)) return;
      const {toggle,value,nudge,go}=b.dataset;
      if (toggle) set(toggle,!s[toggle]);
      if (b.dataset.place!==undefined) set('step',Number(b.dataset.place));
      if (value!==undefined) set(b.closest('[data-set]').dataset.set,Number(value));
      if (go && steps) set('step',(s.step+Number(go)+steps)%steps);
      if (nudge) {
        const bar=one(scene,'[data-level="'+b.dataset.for+'"]');
        const val=clamp(bar.valueAsNumber+Number(nudge)*Number(bar.step),Number(bar.min),Number(bar.max));
        set(bar.dataset.level,val);
      }
    });
    for (const bar of levels) {
      bar.addEventListener('input',()=>set(bar.dataset.level,bar.valueAsNumber));
      bar.addEventListener('change',()=>{
        if (s[bar.dataset.level]!==bar.valueAsNumber) set(bar.dataset.level,bar.valueAsNumber);
      });
    }
    controls.set(scene.id,{s,set,draw});
    draw();
  }

  handlers.aircraft=(scene,{step})=>{
    describe(scene,[
      'A small quadcopter with electric motors. Drone yes, eVTOL yes.',
      'A remotely piloted fixed-wing survey plane. Drone yes, eVTOL no.',
      'A passenger aircraft with a pilot, wing and lifting rotors. Drone no, eVTOL yes.',
      'A fuel-powered helicopter with a pilot. Drone no, eVTOL no.'
    ][step]);
  };
  handlers.drone=(scene,{open})=>{
    scene.classList.toggle('tg-closed',!open);
    const selected=one(scene,'.tg-pin[aria-pressed=true]')?.getAttribute('aria-label')||'';
    describe(scene,open?'Selected part '+selected+'. A removable cover reveals the battery beside the flight computer. The motors are at the ends of the arms. The sample hangs underneath.':
                       'The cover hides the flight computer and battery. The antenna, four rotors and yellow sample box remain visible.');
  };


  handlers.lift=(scene,{angle,support})=>{
    const r=angle*Math.PI/180;
    const power=support?100/Math.cos(r):100;
    const upward=power*Math.cos(r), forward=power*Math.sin(r);
    const pct=v=>v.toFixed(1).replace(/\.0$/,'')+'%';
    attr(one(scene,'[data-angle=plane]'),'transform','rotate('+angle+')');
    attr(one(scene,'[data-angle=thrust]'),'transform','rotate('+angle+') scale(1 '+(power/100)+')');
    for (const [name,number] of Object.entries({total:power, up:upward, away:forward})) {
      readout(scene,name,pct(number));
      attr(one(scene,'[data-meter="'+name+'"]'),'width',(number*1.96).toFixed(2));
    }
    const rise=+(upward*2.25).toFixed(2);
    const top=300-rise, x=99+forward*2.25;
    attr(one(scene,'[data-split=up]'),'d','M99 300V'+top);
    attr(one(scene,'[data-split=side]'),'d','M99 '+top+'H'+x);
    attr(one(scene,'[data-split=total]'),'transform','translate(99 300) rotate('+angle+') scale(1 '+power/100+')');
    attr(one(scene,'[data-split=tip]'),'cx',x);
    attr(one(scene,'[data-split=tip]'),'cy',top);
    readout(scene,'tilt',angle+'° tilt');
    chartDescription(scene,'The vertical step followed by the horizontal step reaches the tip of the thrust arrow. Up '+
      pct(upward)+', right '+pct(forward)+', total '+pct(power)+' of weight.');
    const head=!angle?'Balanced in a hover':support?'It speeds up at a steady height':'It starts to move forward and fall';
    const note=!angle?'At zero tilt, all the thrust points up. It balances the drone’s weight. The black tick on each scale marks the force needed to hold the drone up.':
      support?'To keep the upward push equal to the weight, the rotors now need '+pct(power-100)+' more thrust than in a hover. Some push still points forward.':
      'Tilting redirects some of the thrust forwards. The upward push covers only '+pct(upward)+' of the weight. The weight still pulls straight down. Try “Hold height”.';
    tell(scene,head,note);
    describe(scene,'Tilt '+angle+' degrees. As percentages of weight, thrust '+pct(power)+', upward push '+pct(upward)+', forward push '+pct(forward)+'.');
  };


  handlers.evtol=(scene,{step,flow})=>{
    scene.classList.toggle('tg-with-flow',flow);
    const detail=['Eight spinning rotors push air down.','The rear propeller starts pushing air back while the wing starts to lift.',
      'The wing carries the weight. The eight lift rotors have stopped and the rear propeller is turning.',
      'The lift rotors spin again as the air taxi slows.'][step];
    describe(scene,detail+(flow?' Dashed arrows sketch the direction in which air moves around the aircraft.':''));
  };


  // Figures for the teaching flight. The rates at the battery are fictional.
  const energyFor=extra=>12+4*extra+12;
  function shareHover(id,key,value) {
    const other=controls.get(id);
    if (other && other.s[key]!==value) other.set(key,value);
  }
  handlers.energy=(scene,{hover})=>{
    const total=energyFor(hover), vertical=total-12;
    readout(scene,'duration',minText(3+hover));
    readout(scene,'vertical',vertical+' kWh');
    readout(scene,'energy','Total '+total+' kWh');
    for (const group of all(scene,'[data-added]')) {
      attr(group,'opacity',Number(group.dataset.added)<=hover?1:0);
    }
    tell(scene,hover?'An extra '+(4*hover)+' kWh in the hover':'A tie at 12 kWh each',
      hover?'Every extra minute adds four blocks. The vertical phase now uses '+vertical+' kWh. Cruise still uses 12 kWh. At the pier, the charger will have to replace all '+total+' kWh.':
      'Each column is one minute. In the vertical phase the battery supplies four times the power for a quarter of the time. Both phases use the same energy. Try an extra minute.');
    describe(scene,'The battery is under the cabin floor. Vertical flight takes '+(3+hover)+' minutes at 240 kW, using '+vertical+' kWh. Cruise takes 12 minutes at 60 kW, using 12 kWh. Total '+total+' kWh.');
    readout(scene,'worked','240 × '+(3+hover)+' ÷ 60 = '+vertical+' kWh');
    chartDescription(scene,'In a minute the vertical phase uses four kilowatt-hours. Cruising uses one. '+
       'The two phases use '+vertical+' and 12 kilowatt-hours respectively.');
    shareHover('turnaround','wait',hover);
    shareHover('meter','extra',hover);
  };


  handlers.sensors=(scene,{step,reveal})=>{
    const x=7.6*reveal, grip=clamp(x,36,724);
    attr(one(scene,'[data-slice=roof]'),'x',x);
    attr(one(scene,'[data-divider=roof]'),'transform','translate('+x+' 0)');
    attr(one(scene,'[data-grip]'),'transform','translate('+(grip-x)+' 0)');
    const photoOnly=reveal===100;
    const detail=step?'Gold dots mark the highest points':'Yellow marks a warm patch';
    const hint=step?'The vents stand above the panels.':'A single panel on the right is warmer.';
    readout(scene,'sensor',photoOnly?'':step?'Lidar':'Thermal');
    readout(scene,'photo',reveal?'Photo':'');
    readout(scene,'key',reveal>(step?63:68)?'Slide left to see the '+(step?'vents':'warm patch'):detail);
    describe(scene,'Rooftop with solar panels. Photo covers '+reveal+'% from the left. '+
             (photoOnly?'The whole photo is visible.':step?'The rest shows a laser height scan. ':'The rest shows heat. ')+
             (reveal>(step?63:68)?'Move the divider left for the clue.':hint));
  };
  // The marked areas of the illustrations accept taps and horizontal drags.
  // Ranges and labelled buttons provide the same changes from the keyboard.
  // Leave vertical swipes and pinch zoom to the browser.
  function operatePictures() {
    function bind(id,cls,change) {
      const scene=target(id),panel=one(scene,'.tg-picture'), model=controls.get(id);
      const pad=document.createElement('span');
      pad.setAttribute('aria-hidden','true');
      pad.className='tg-swipe tg-'+cls;
      panel.append(pad);
      let start;
      const x=e=>{
        const r=panel.getBoundingClientRect();
        return 760*(e.clientX-r.left)/r.width;
      };
      const set=(key,value)=>{
        if (model.s[key]===value) return;
        const input=one(scene,'[data-level="'+key+'"]');
        if (input) {
          input.valueAsNumber=value;
          input.dispatchEvent(new Event('input',{bubbles:true}));
        } else {
          one(scene,'[data-set="'+key+'"] [data-value="'+value+'"]').click();
        }
      };
      function move(e,done) {
        if (!start||start.id!==e.pointerId||!pad.hasPointerCapture(e.pointerId)) return;
        const u=x(e);
        change(set,u,start,done);
      }
      pad.addEventListener('pointerdown',e=>{
        if (e.button!==0||!e.isPrimary) return;
        pad.setPointerCapture(e.pointerId);
        start={id:e.pointerId, x:x(e), state:{...model.s}};
      });
      pad.addEventListener('pointermove',e=>move(e,false));
      pad.addEventListener('pointerup',e=>{
        move(e,true);
        if (pad.hasPointerCapture(e.pointerId)) pad.releasePointerCapture(e.pointerId);
        start=null;
      });
      for (const event of ['pointercancel','lostpointercapture']) {
        pad.addEventListener(event,()=>{start=null;});
      }
    }
    bind('sensors','wipe',(set,x)=>set('reveal',clamp(Math.round(x/7.6),0,100)));
    bind('lift','tip',(set,x,start,done)=>{
      // Each tick is five degrees. A short tap on either side of the body
      // moves one tick; a sweep across the picture can change all six.
      const dx=x-start.x;
      let angle=start.state.angle+Math.round(dx/46)*5;
      if (done&&Math.abs(dx)<6) angle=start.state.angle+(x>222?5:-5);
      set('angle',clamp(angle,0,30));
    });
    bind('traffic','slot',(set,x,start)=>{
      const initial=179+36*start.state.slot;
      const distance=start.x-initial;
      const at=distance>=0&&distance<=108?initial+x-start.x:x-54;
      set('slot',clamp(Math.round((at-179)/36),0,12));
    });
    bind('evtol','flight',(set,x)=>set('step',x<187?0:x<379?1:x<596?2:3));
    for (const [id,topic] of Object.entries(services?.topics||{})) {
      if (topic.tap) bind(id,'touchpic',(set,x,start,done)=>{
        if (!done || Math.abs(x-start.x)>14) return;
        for (const [key,value] of Object.entries(topic.tap(start.state,x))) set(key,value);
      });
    }
    if (services?.topics.mapping) bind('mapping','map',(set,x,start,done)=>{
      const dx=x-start.x, previous=start.state.overlap;
      let value=previous-5*Math.round(dx/40);
      if (done && Math.abs(dx)<6) value=previous+(x>540-8*previous?-5:5);
      set('overlap',clamp(value,0,30));
    });
  }


  handlers.signals=(scene,{step})=>{
    describe(scene,[
      'Timing signals go from satellites to the receiver on the drone.',
      'Two arrows connect the controller and drone. Commands go out and status information comes back.',
      'The drone’s camera faces a load hanging from a crane. A warning marks a possible obstacle.'
    ][step]);
  };


  handlers.traffic=(scene,{slot,clock},key)=>{
    const end=slot+3;
    const a=clock>=5&&clock<8, b=clock>=slot&&clock<end;
    const booked=a&&b?'Both have a booking':a?'Clinic only':b?'Survey only':'Neither has a booking';
    for (const [name,lit] of [['A',a],['B',b],['together',a&&b]]) {
      attr(one(scene,'[data-window="'+name+'"]'),'opacity',lit?1:0);
    }
    readout(scene,'diary','B · '+slot+' to '+end);
    readout(scene,'booked',booked);
    readout(scene,'clock','Minute '+clock+'. '+booked+'.');
    chartDescription(scene,'A reserves minutes 5 to 8. B reserves '+slot+' to '+end+
      '. At minute '+clock+'. '+booked+'.');
    if (key==='clock') return;
    const left=Math.max(5,slot),right=Math.min(8,end),width=right-left;
    const caption=width>0?width+' min overlap':width===0?'Just touching':-width+' min gap';
    readout(scene,'clash',caption);
    readout(scene,'slot',slot+'–'+end);
    attr(one(scene,'[data-slot=earlier]'),'opacity',slot>0?1:0);
    attr(one(scene,'[data-slot=later]'),'opacity',slot<12?1:0);
    attr(one(scene,'[data-tint=clash]'),'fill',width>0?'#a23c19':width===0?'#442267':'#006456');
    attr(one(scene,'[data-slot=second]'),'transform','translate('+(179+slot*36)+' 380)');
    for (const part of ['overlap','stripe','hatch']) {
      const bar=one(scene,'[data-slot="'+part+'"]');
      attr(bar,'x',179+left*36);
      attr(bar,'width',Math.max(0,width)*36);
    }
    const marker=one(scene,'[data-slot=touch]');
    attr(marker,'opacity',width===0?1:0);
    attr(marker,'transform','translate('+(179+left*36)+' 0)');
    let title, note;
    if (width>0) {
      title=width===3?'Both teams book the same three minutes':'Both want the area from '+left+' to '+right+' min';
      note='The clinic books minute 5 to minute 8. The survey team requests '+slot+' to '+end+'. '+
        'Try moving the survey earlier or later until the striped overlap disappears.';
    } else {
      const first=slot<5?'survey':'clinic',second=slot<5?'clinic':'survey';
      title=width===0?'One booking ends as the next begins':'Same sky, different times';
      note='The '+first+' booking ends at minute '+right+'. The '+second+' booking starts at minute '+left+'. '+
        (width===0?'The bookings just touch. A real operator would need to check the required spacing.':
         'The map is unchanged. Putting the times beside it reveals the gap.');
    }
    tell(scene,title,note);
    describe(scene,'A and B cross the same patch of sky at the same height. A reserves minutes 5 to 8, B reserves '+slot+' to '+end+'. '+caption+'.');
  };


  handlers.vertiport=(scene,{step,pins})=>{
    one(scene,'.tg-pins').hidden=!pins;
    for (const b of all(scene,'[data-place]')) {
      attr(b,'aria-pressed',Number(b.dataset.place)===step);
    }
    describe(scene,[
      'An air taxi approaches the waterfront pad. It needs clear space above and around the pier.',
      'Air flows down from the hovering aircraft, then spreads out across the marked landing area.',
      'A tug moves the aircraft on its wheels from the pad towards the stand.',
      'The air taxi occupies the highlighted parking stand. The pad is empty.',
      'People take the marked path from the parked aircraft to the terminal. A shuttle connects it to the city.',
      'A cable connects the stationary aircraft to charging equipment beside the stand.'
    ][step]);
  };


  handlers.turnaround=(scene,{power,wait})=>{
    const energy=energyFor(wait), rate=[60,120,240][power];
    const charge=60*energy/rate, end=8+charge;
    const delay=end-15, gap=delay===0?'Exact fit':minText(Math.abs(delay))+(delay<0?' spare':' late');
    const coord=102+15*charge;
    const shape=id=>one(scene,'[data-slot="'+id+'"]');
    readout(scene,'energy',energy+' kWh');
    readout(scene,'rate',rate+' kW');
    readout(scene,'time',minText(end));
    readout(scene,'charging',charge);
    readout(scene,'lag',gap);
    readout(scene,'worked',energy+' ÷ '+rate+' × 60 = '+minText(charge));
    readout(scene,'sum','4 + '+charge+' + 4 = '+minText(end));
    attr(shape('charging'),'width',charge*15);
    attr(one(scene,'[data-ink=charging]'),'x',102+charge*7.5);
    attr(shape('finish'),'transform','translate('+coord+' 318)');
    attr(shape('border'),'transform','translate('+(coord-282)+' 0)');
    attr(shape('lag'),'x',Math.min(267,42+end*15));
    attr(shape('lag'),'width',Math.abs(delay)*15);
    attr(shape('lag'),'fill',delay<=0?'#006456':'#a23c19');
    const noun=delay===1?' minute':' minutes';
    const heading=delay===0?'Just in time, with no room for delay':delay<0?
      'One minute to spare':'The next aircraft waits '+delay+noun;
    const why=delay>0?'A second pad would leave the busy stand unchanged.':
      delay===0?'One more minute hovering would make the next aircraft wait.':
      'Try one more minute of hovering. Will the next flight still fit?';
    tell(scene,heading,'Replacing '+energy+' kWh takes '+charge+' minutes. Four minutes before and four after bring the total to '+end+' minutes. '+why);
    describe(scene,energy+' kWh at '+rate+' kW takes '+charge+' minutes of charging. With ground tasks the stand is occupied for '+end+' minutes. Next request at 15 minutes. '+gap+'.');
    chartDescription(scene,'From grid to charger to battery. '+energy+' divided by '+rate+
      ' gives the charging time in hours. Multiply by 60 to get '+charge+
      ' minutes. With four minutes before and after, the total is '+end+' minutes.');
    shareHover('energy','hover',wait);
    replaceEnergy();
  };


  // Every picture has a question. Only the current page holds the choices.
  function practice() {
    const quiz=one(root,'#check');
    const cards=all(quiz,'[data-test]'), links=all(quiz,'[data-question]');
    const progress=one(quiz,'[data-total]'), retry=one(quiz,'[data-retry]');
    const clear=one(quiz,'[data-clear]');
    const marks=cards.map(()=>null);
    const names=links.map(btn=>btn.getAttribute('aria-label'));
    let current=0, returning;
    function status(i) {
      const picked=marks[i];
      return picked===null?'unanswered':picked===+cards[i].dataset.right?'solved':'revisit';
    }
    function summary() {
      const states=cards.map((el,i)=>status(i));
      const good=states.filter(x=>x==='solved').length;
      const missed=states.filter(x=>x==='revisit').length;
      links.forEach((b,i)=>{
        const flag=states[i];
        b.dataset.mark=flag;
        attr(b,'aria-label',names[i]+', '+flag);
        text(one(b,'b'),flag==='solved'?'✓':flag==='revisit'?'?':'');
      });
      text(progress,good===cards.length?'All '+cards.length+' solved':good+' of '+cards.length+' solved');
      retry.hidden=missed===0;
      clear.hidden=marks.every(x=>x===null);
      text(retry,missed>1?'Revisit '+missed+' questions':'Revisit one question');
    }
    function choose(i,n) {
      marks[i]=n;
      const card=cards[i], note=one(card,'.tg-response');
      const right=status(i)==='solved';
      for (const button of all(card,'[data-pick]')) {
        attr(button,'aria-pressed',Number(button.dataset.pick)===n);
      }
      card.dataset.mark=status(i);
      const help=n===null?'':one(card,'[data-why="'+n+'"]').textContent;
      text(note,help?(right?'Correct. ':'Try again. ')+help:'');
      summary();
    }
    function show(i,focus=false) {
      current=i;
      for (let j=0;j<cards.length;j++) {
        cards[j].classList.toggle('tg-present',j===i);
        if (j===i) attr(links[j],'aria-current','step');
        else links[j].removeAttribute('aria-current');
        text(one(cards[j],'[data-next-question]'),j===cards.length-1?'First question ↺':'Next question →');
      }
      finishReview();
      if (focus) {
        if (!inRoom) {
          const url=new URL(location.href);
          url.hash=cards[i].id;
          try {history.replaceState(history.state,'',url);} catch {}
        }
        const title=one(cards[i],'h3');
        title.focus({preventScroll:true});
        if (!inRoom) {
          const narrow=innerWidth<=790;
          (narrow?cards[i]:quiz).scrollIntoView({behavior:'instant',block:'start'});
        }
      }
    }
    // A side trip from the quiz borrows the reader's diagram. Set the
    // question's assumptions together, then restore the reader's settings.
    const examples={
      ...services?.examples,
      drone:[{step:1,open:true},
        'Follow the correction from sensor to motor. Which part compares the measured tilt with the intended tilt?'],
      lift:[{angle:30,support:0},
        'Keep total thrust fixed. Compare 0° and 30°. Watch the upward and forward parts of the push.'],
      sensors:[{step:1,reveal:40},
        'Slide the divider across the vents. Switch between thermal and lidar. Which view gives a height?'],
      traffic:[{slot:8,clock:8},
        'This puzzle needs a full minute after A. Start B at minute 8 and move it later until there is a one-minute gap.'],
      evtol:[{step:2,flow:true},
        'Compare take-off with cruise. Follow the air past the wing. Which part still pushes air down when the lift rotors stop?'],
      turnaround:[{power:2,wait:2},
        'Start with 32 kWh to replace at 240 kW. Count both ground tasks. Then try one minute less hovering. Does the next flight wait?']
    };
    function finishReview() {
      if (!returning) return;
      const {bar,task,oldTask,model,prior}=returning;
      returning=null;
      bar.remove();
      text(task,oldTask);
      Object.assign(model.s,prior);
      model.draw();
    }
    function review(link) {
      const scene=target(link.hash.slice(1));
      if (!scene || inRoom || !examples[scene.id]) return;
      finishReview();
      const model=controls.get(scene.id),task=one(scene,'.tg-task');
      const [settings,tip]=examples[scene.id];
      const bar=document.createElement('div');
      bar.className='tg-action';
      const nav=document.createElement('div');
      nav.className='tg-qnav';
      const back=document.createElement('a');
      back.href='#'+cards[current].id;
      back.className='tg-return tg-primary tg-action';
      back.style.marginTop='0';
      text(back,'Return to question '+(current+1)+' ↓');
      const restart=document.createElement('button');
      restart.type='button';
      restart.className='tg-link';
      restart.dataset.replay=scene.id;
      text(restart,'Reset example');
      const hint=document.createElement('p');
      hint.className='tg-small';
      text(hint,'Returning to the question restores your earlier settings.');
      nav.append(back,restart);
      bar.append(nav,hint);
      one(scene,'.tg-work').append(bar);
      returning={bar,task,oldTask:task.textContent,model,prior:{...model.s}};
      text(task,'Question '+(current+1)+' · '+tip);
      function replay() {
        Object.assign(model.s,settings);
        model.draw();
        requestAnimationFrame(()=>{
          if (returning?.bar===bar&&!inRoom&&!inspecting) locate(scene.id,true);
        });
      }
      replay();
      restart.addEventListener('click',replay);
      back.addEventListener('click',e=>{
        if (e.metaKey||e.ctrlKey||e.altKey||e.shiftKey) return;
        e.preventDefault();
        if (location.hash!==back.hash) location.hash=back.hash;
        show(current,true);
      });
    }
    // The chapter menu and the browser's Back key can also return to the quiz.
    addEventListener('hashchange',()=>{
      if (inRoom) return;
      if (returning&&location.hash==='#check') finishReview();
      const selected=questionFor(location.hash.slice(1));
      if (selected>=0) show(selected,true);
    });
    // A URL can point directly to an unanswered question. Answers stay local.
    function reset() {
      for (let i=0;i<cards.length;i++) choose(i,null);
      show(0,true);
    }
    quiz.addEventListener('click',e=>{
      const b=e.target.closest('button,a');
      if (!b) return;
      if ('question' in b.dataset) show(Number(b.dataset.question),true);
      if ('pick' in b.dataset) {
        finishReview();
        choose(current,Number(b.dataset.pick));
      }
      if ('nextQuestion' in b.dataset) show((current+1)%cards.length,true);
      if (b===retry) {
        const first=cards.findIndex((c,j)=>status(j)==='revisit');
        if (first>=0) show(first,true);
      }
      if (b===clear) reset();
      if (b.classList.contains('tg-revisit')&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.shiftKey) review(b);
    });
    show(Math.max(0,questionFor(location.hash.slice(1)))); summary();
    return {
      get index(){return current;},
      get answered(){return marks[current]!==null;},
      get count(){return cards.length;},
      show,
      answer:n=>choose(current,n),
      reveal:()=>choose(current,Number(cards[current].dataset.right)),
      reset
    };
  }

  // Enlarge a live SVG, retaining the letter shapes, selected state and controls.
  // One copy of each control stays in the document, including in the inspector.
  function magnifier() {
    const lens=one(root,'.tg-lens');
    if (!lens || typeof lens.showModal!=='function') return;
    const paper=one(lens,'.tg-paper'),view=one(lens,'.tg-viewport');
    const inputs=one(lens,'#tg-adjust'),name=one(lens,'.tg-lens-name');
    const find=key=>one(lens,'[data-look="'+key+'"]');
    const readout=one(lens,'output'), hint=one(lens,'#tg-move');
    const caption=one(lens,'.tg-caption-live');
    const increments=[1,1.25,1.5,2,2.5,3,4];
    const returning=[];
    const pictureLabel=id=>Array.from(picker.options).find(o=>o.value===id)?.textContent;
    const icon='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" '+
      'stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7.3"/>'+
      '<path d="m15.5 15.5 6.2 6.2 M6.8 10h6.4M10 6.8v6.4"/></svg>';
    let source,level,ar,scene,initial,kind,pan,refocus;
    function feedback() {
      if (!inspecting) return;
      const topic=kind==='lab'?one(source.closest('.tg-lab'),'.tg-lab-output'):
        kind==='quiz'?one(scene,'.tg-present .tg-eyebrow'):
        kind==='closer'?one(scene,'.tg-more summary'):
        one(scene,scene.classList.contains('tg-closed')?'.tg-outer h3':'.tg-answer.is-on h3');
      const words=topic?.textContent.trim()||name.textContent;
      text(caption,kind==='quiz'?'Question '+(questions.index+1)+' of '+questions.count:
        kind==='lab'?words.split('. ')[0].replace(/\.?$/,'.'):words);
    }
    function centre() {
      const p=paper.getBoundingClientRect(),r=view.getBoundingClientRect();
      return [clamp((r.x+view.clientWidth/2-p.left)/p.width,0,1),clamp((r.y+view.clientHeight/2-p.top)/p.height,0,1)];
    }
    function layout(newLevel=level,at=centre()) {
      if (!inspecting) return;
      level=clamp(newLevel,0,increments.length-1);
      const mult=increments[level];
      const available=Math.min(view.offsetWidth-6,(view.offsetHeight-6)*ar);
      const width=Math.max(1,Math.floor(available*mult));
      paper.style.width=width+'px';
      paper.style.height=(width/ar)+'px';
      view.scrollLeft=width*at[0]-view.clientWidth/2;
      view.scrollTop=width/ar*at[1]-view.clientHeight/2;
      text(readout,Math.round(mult*100)+'%');
      attr(find('less'),'aria-disabled',level===0);
      attr(find('more'),'aria-disabled',level===increments.length-1);
      view.classList.toggle('tg-can-pan',level>0);
      text(hint,level>0?'Drag the picture or use the arrow keys.':'Use + to see a detail.');
    }
    function move(el,to) {
      const marker=document.createComment('Illustration view');
      el.before(marker);
      returning.push(()=>marker.replaceWith(el));
      to.append(el);
    }
    function start(btn,chapter,image,type) {
      if (inRoom||inspecting) return;
      initial=[scrollX,scrollY];
      inspecting=true;source=btn;kind=type;scene=chapter;
      const drawing=image.matches('svg')?image:one(image,'svg');
      const frame=drawing.viewBox.baseVal;
      ar=frame.width/frame.height;
      const title=kind==='lab'?one(source.closest('.tg-lab'),'.tg-trial-title').textContent:pictureLabel(scene.id);
      name.textContent=title;
      attr(lens,'aria-label',title+', enlarged illustration');
      chapter.append(lens);
      move(image,paper);
      const main=kind==='main', linked=kind==='closer'&&['aircraft','lift','energy','turnaround'].includes(scene.id);
      if (kind==='lab') {
        move(one(source.closest('.tg-lab'),'.tg-lab-controls'),inputs);
      } else if (main||linked) {
        const box=one(scene,'.tg-work');
        for (const el of Array.from(box.children)) {
          if (el.matches('.tg-choice,.tg-range,.tg-toggle,.tg-inspect')) move(el,inputs);
        }
      } else if (kind==='closer'&&scene.id==='traffic') {
        move(one(scene,'.tg-closer .tg-range'),inputs);
        move(one(scene,'.tg-closer .tg-clock-text'),inputs);
      }
      find('controls').hidden=!inputs.children.length;
      inputs.hidden=true;
      attr(find('controls'),'aria-expanded',false);
      document.documentElement.classList.add('tg-inspecting');
      lens.showModal();
      level=view.offsetWidth<510?3:0;
      layout(level,[.5,.5]);
      feedback();
      view.focus({preventScroll:true});
    }
    function close() {
      if (!inspecting) return;
      inspecting=false;pan=null;
      if (refocus) cancelAnimationFrame(refocus);
      lens.close();
      while (returning.length) returning.pop()();
      root.append(lens);
      document.documentElement.classList.remove('tg-inspecting');
      if (source.isConnected) source.focus({preventScroll:true});
      scrollTo({left:initial[0],top:initial[1],behavior:'instant'});
      schedule();
    }
    function openControl(el,chapter,image,type) {
      const btn=document.createElement('button');
      btn.type='button';btn.className='tg-glass tg-action';
      btn.innerHTML=icon+'<em>Enlarge</em>';
      const label=type==='lab'?one(el.closest('.tg-lab'),'.tg-trial-title').textContent:
        type==='quiz'?'question '+(+el.closest('.tg-test').dataset.test+1):
        type==='closer'?one(chapter,'summary').textContent:pictureLabel(chapter.id);
      attr(btn,'aria-label','Enlarge '+label);
      attr(btn,'title','Enlarge '+label);
      attr(btn,'aria-haspopup','dialog');
      el.append(btn);
      btn.addEventListener('click',()=>start(btn,chapter,image,type));
    }
    for (const page of sections) {
      if (page.id==='check') {
        for (const card of all(page,'.tg-test'))
          openControl(one(card,'.tg-eyebrow'),page,one(card,'.tg-canvas'),'quiz');
      } else {
        openControl(one(page,'.tg-kicker'),page,one(page,'.tg-picture'),'main');
        openControl(one(page,'.tg-closer'),page,one(page,'.tg-reading'),'closer');
        const desk=one(page,'.tg-bench');
        if (desk) openControl(desk,page,one(desk,'.tg-device'),'lab');
      }
    }
    lens.addEventListener('cancel',e=>{e.preventDefault();close();});
    lens.addEventListener('click',e=>{
      const look=e.target.closest('[data-look]')?.dataset.look;
      if (look==='exit') {close();return;}
      if (look==='less') layout(level-1);
      if (look==='more') layout(level+1);
      if (look==='fit') layout(0);
      if (look==='controls') {
        const point=centre();
        inputs.hidden=!inputs.hidden;
        attr(find('controls'),'aria-expanded',!inputs.hidden);
        layout(level,point);
      }
      queueMicrotask(feedback);
    });
    lens.addEventListener('input',()=>queueMicrotask(feedback));
    lens.addEventListener('fieldchange',feedback);
    lens.addEventListener('keydown',event=>{
      if (event.ctrlKey||event.altKey||event.metaKey||event.isComposing) return;
      const key=event.key;
      if (key==='Escape') {
        event.preventDefault();event.stopPropagation();close();return;
      }
      if (event.target.matches('input,select')) return;
      if (['+','=','-','0'].includes(key)) {
        event.preventDefault();
        layout(key==='0'?0:level+(key==='-'?-1:1));
      }
      if (key.startsWith('Arrow')) {
        const step=key==='ArrowLeft'?[-1,0]:key==='ArrowRight'?[1,0]:key==='ArrowUp'?[0,-1]:[0,1];
        event.preventDefault();view.scrollBy({left:step[0]*80,top:step[1]*80,behavior:'instant'});
      }
    });
    view.addEventListener('pointerdown',e=>{
      if (!level||e.pointerType!=='mouse'||e.button!==0||e.target.closest('button')) return;
      const r=view.getBoundingClientRect();
      if (e.clientX-r.left>=view.clientWidth||e.clientY-r.top>=view.clientHeight) return;
      pan=[e.clientX+view.scrollLeft,e.clientY+view.scrollTop];
      view.setPointerCapture(e.pointerId);
      view.classList.add('tg-moving');
    });
    view.addEventListener('pointermove',e=>{
      if (pan&&view.hasPointerCapture(e.pointerId)) {
        view.scrollLeft=pan[0]-e.clientX;view.scrollTop=pan[1]-e.clientY;
      }
    });
    view.addEventListener('lostpointercapture',()=>{pan=null;view.classList.remove('tg-moving');});
    addEventListener('resize',()=>{
      if (!inspecting) return;
      if (refocus) cancelAnimationFrame(refocus);
      refocus=requestAnimationFrame(()=>{if(inspecting)layout();});
    });
    addEventListener('beforeprint',close);
    addEventListener('hashchange',close);
    addEventListener('popstate',close);
  }

  // Each optional experiment has its own small set of controls.
  // The charging example uses the same flight as the two battery pictures.
  let replaceEnergy=()=>{};
  function laboratories() {
    const panel=id=>one(root,'#'+id);
    const print=(scope,key,value)=>text(one(scope,'[data-lab-text="'+key+'"]'),value);
    const describeDevice=(svg,caption,title,words)=>{
      attr(svg,'aria-label',title);
      text(caption,words);
      if (inspecting) svg.dispatchEvent(new Event('fieldchange',{bubbles:true}));
    };
    function options(id,update) {
      const scope=panel(id),svg=one(scope,'.tg-device'),caption=one(scope,'.tg-lab-output');
      const state={},groups=all(scope,'[data-setting]');
      function apply(values={}) {
        Object.assign(state,values);
        // A model battery must stop as soon as one cell reaches its limit.
        const max=id==='cells'&&state.start?2:4;
        if (id==='cells') state.used=Math.min(state.used,max);
        for (const group of groups) {
          const key=group.dataset.setting;
          for (const b of all(group,'button')) {
            const number=Number(b.dataset.option);
            attr(b,'aria-pressed',number===state[key]);
            if (key==='used') b.disabled=number>max;
          }
        }
        update(state,svg,caption);
      }
      for (const group of groups) {
        const key=group.dataset.setting;
        state[key]=Number(one(group,'[aria-pressed=true]').dataset.option);
        group.addEventListener('click',event=>{
          const pick=event.target.closest('button[data-option]');
          if (!pick||pick.disabled) return;
          apply({[key]:Number(pick.dataset.option)});
        });
      }
      trialControls.set(id,{state,apply});
      apply();
      return ()=>apply();
    }
    const motor=panel('motor');
    const picture=one(motor,'.tg-device'),message=one(motor,'.tg-lab-output');
    const control=one(motor,'[data-spin=six]'),stepper=one(motor,'[data-spin=one]');
    const ring=one(picture,'[data-wheel=field]'),rotor=one(picture,'[data-wheel=magnet]');
    const prop=one(picture,'[data-wheel=blade]'),poles=all(picture,'[data-pole]');
    const reduced=matchMedia('(prefers-reduced-motion:reduce)');
    const positions=['up','up and right','down and right','down','down and left','up and left'];
    let step=0,timer=0,frame=0,settle=0,rotation=0;
    const turn=(el,angle)=>attr(el,'transform','rotate('+angle+')');
    function point(degrees) {
      rotation=degrees;
      turn(rotor,degrees);turn(prop,degrees);
      for (const p of poles) attr(p,'transform','translate(0 '+p.dataset.pole+') rotate('+(-degrees)+')');
    }
    // The field can jump in steps, but the magnet must settle on the field
    // even if a slow projector or a busy tab drops the final animation frame.
    function align() {
      clearTimeout(settle);cancelAnimationFrame(frame);
      settle=0;frame=0;
      point(step*60);
    }
    function cancel() {
      clearTimeout(timer);timer=0;
      text(control,'Turn once');
      align();
    }
    function advance(remaining) {
      if (settle||frame) align();
      const angle=rotation;
      const from=performance.now();
      step++;
      const to=60*step;
      const heading=positions[step%6];
      const progress='Step '+(step%6+1)+' of 6';
      print(picture,'motion',progress);
      turn(ring,to);
      function move(time) {
        const t=clamp((time-from-85)/418,0,1);
        point(angle+(to-angle)*t*t*(3-2*t));
        if (t<1) frame=requestAnimationFrame(move);
        else align();
      }
      if (reduced.matches) point(to);
      else {
        settle=setTimeout(align,530);
        frame=requestAnimationFrame(move);
      }
      const complete=remaining===1;
      describeDevice(picture,message,'Fixed coils around a magnet. '+progress+
        '. The field points '+heading+'. The marked propeller tip follows the magnet.',
        complete?'One full turn. The marked tip is back where it started.':
        'The field points '+heading+'. The magnet turns the shaft and the propeller follows.');
      if (inRoom) motor.dispatchEvent(new Event('trialstep',{bubbles:true}));
      if (remaining>1) timer=setTimeout(()=>advance(remaining-1),690);
      else {timer=0;text(control,'Turn once');}
    }
    control.addEventListener('click',()=>{
      if (timer) {cancel();return;}
      cancel();text(control,'Pause');advance(6);
    });
    stepper.addEventListener('click',()=>{cancel();advance(0);});
    trialControls.set('motor',{
      get state(){return {position:step%6};},
      apply({position}){
        cancel();
        if (position===(step+1)%6) advance(0);
        else {
          point((position+1)*60);
          step=position-1;
          advance(0);
        }
      },cancel
    });
    motor.addEventListener('toggle',()=>{if (!motor.open) cancel();});
    reduced.addEventListener?.('change',()=>{if (reduced.matches) align();});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();});
    addEventListener('beforeprint',cancel);
    addEventListener('pagehide',cancel);

    options('wing',({speed},svg,caption)=>{
      // At fixed density, area and coefficient, relative lift is (V / Vref) squared.
      const relative=(speed/2)**2,percent=(relative*100)+'%';
      const shape=id=>one(svg,'[data-wind="'+id+'"]');
      attr(shape('rise'),'opacity',speed===2?1:0);
      attr(shape('part'),'opacity',speed===1?1:0);
      attr(shape('lines'),'opacity',speed?1:0);
      shape('lines').style.setProperty('--tg-duration',speed===2?'.87s':'1.58s');
      attr(shape('bar'),'width',688*relative);
      print(svg,'air',['Still air','Half speed','Full speed'][speed]);
      print(svg,'lift',percent);
      print(svg,'down',speed?'Air turns down':'');
      print(svg,'push',speed?'Lift':'');
      attr(one(svg,'[data-lab-text=push]'),'y',speed===1?152:78);
      describeDevice(svg,caption,speed?
        'A wing turns passing air downwards. Wing lift is '+percent+' of the value at full speed.':
        'No air flows past this fixed wing. The lift gauge reads zero.',
        ['With no air flowing past it, the wing produces no lift in this tunnel.',
         'Half speed leaves a quarter of the lift. Half as much air passes each second and its downward speed also halves.',
         'This is our reference speed. The four sections of the bar together represent 100% of the lift.'][speed]);
    });

    replaceEnergy=options('chargers',({plugs,supply},svg,caption)=>{
      const rate=Math.min(240,supply/plugs),amount=energyFor(controls.get('energy').s.hover);
      const duration=60*amount/rate;
      const both=plugs===2;
      print(svg,'limit',supply+' kW');
      print(svg,'pack',amount+' kWh'+(both?' each':''));
      print(svg,'minutes',minText(duration));
      for (const id of ['A','B']) {
        print(svg,id,rate+' kW');
        attr(one(svg,'[data-cable="'+id+'"]'),'stroke-width',rate/20);
      }
      attr(one(svg,'[data-branch=B]'),'opacity',both?1:0);
      attr(one(svg,'[data-cable=B]'),'opacity',both?1:0);
      attr(one(svg,'[data-lab-text=openB]'),'opacity',both?0:1);
      attr(one(svg,'[data-cable=shared]'),'stroke-width',plugs*rate/30);
      const effect=both?'Each aircraft gets '+rate+' kW. Both finish in '+duration+' minutes.':
        'One gets '+rate+' kW. It finishes in '+duration+' minutes.';
      const why=both?(rate===120?'Sharing the supply doubles each charging time.':
          'The site can now run both chargers at full power.'):
        (supply===480?'The charger limits the rate, so 240 kW stays unused.':
          'This uses all the power available.');
      describeDevice(svg,caption,'Site limit '+supply+' kW. Required per aircraft '+amount+
        ' kWh. '+effect,effect+' '+why);
    });

    options('balance',({strong},svg,caption)=>{
      const left=50-10*strong,right=100-left;
      for(const [name,value,x] of [['left',left,230],['right',right,530]]){
        const vector=one(svg,'[data-push="'+name+'"]');
        attr(vector,'transform','translate('+x+' 217) scale(1 '+(value/50)+')');
        print(svg,name,value+'%');
      }
      attr(one(svg,'[data-balance=result]'),'transform','translate(535 435) rotate('+(-strong*14)+')');
      const roll=strong?(strong<0?'Left rises':'Right rises'):'Stays level';
      print(svg,'roll',roll);
      const side=strong===1?'right':'left';
      describeDevice(svg,caption,'Left rotors '+left+'%. Right rotors '+right+'%. '+roll+'.',strong?
        'The '+side+' pair provides 60% of the push. That side starts to rise, even though total thrust stays the same.':
        'An even split keeps the drone level. The two turning effects cancel.');
    });

    options('position',({ranges},svg,caption)=>{
      for (const ring of all(svg,'[data-ring]')) attr(ring,'opacity',+ring.dataset.ring<=ranges?1:0);
      attr(one(svg,'[data-fix=a]'),'opacity',ranges>=2?1:0);
      attr(one(svg,'[data-fix=b]'),'opacity',ranges===2?1:0);
      print(svg,'ranges',['','One distance','Two distances','Three distances'][ranges]);
      const place=['','Anywhere on the ring','Two possible points','One matching point'][ranges];
      print(svg,'result',place);
      const message=['',
        'The receiver could be anywhere on the green circle. Every point on it is equally far from A.',
        'Two places fit. Both yellow dots lie on the circles around A and B. Which one is closer to C?',
        'Only the upper dot fits all three distances. The lower dot is too far from C.'][ranges];
      describeDevice(svg,caption,place+'. '+message,message);
    });

    options('cells',({start,used},svg,caption)=>{
      const rest=[4,4,start?2:4,4].map(amount=>amount-used);
      const smallest=Math.min(...rest);
      for (const block of all(svg,'[data-column]')) {
        const i=Number(block.dataset.column)-1;
        attr(block,'opacity',Number(block.dataset.unit)<rest[i]?1:0);
      }
      for (const warning of all(svg,'[data-limit]')) attr(warning,'opacity',rest[+warning.dataset.limit-1]===0?1:0);
      for (const cell of all(svg,'[data-cell]')) attr(cell,'stroke',rest[+cell.dataset.cell-1]?'#242039':'#a23c19');
      print(svg,'weak',start?'Cell 3 starts low':'All start full');
      print(svg,'run',smallest?smallest+(smallest===1?' step':' steps')+' left':'Stop here');
      const why=!smallest&&!start?'All four cells reach the lower limit together. This time the chain lasts four steps.':
        smallest===0?'Cell 3 has reached the lower limit. The other three still have two blocks each, but this chain has to stop.':
        start?(used?'One more step will take cell 3 to the limit. The other cells have three blocks each.':
        'Cell 3 has two blocks left. It will reach the lower limit first.'):
        'Each cell has '+smallest+(smallest===1?' block left. One more step brings':' blocks left. Another '+smallest+' steps bring')+' all four to the limit together.';
      describeDevice(svg,caption,'Charge blocks left in cells 1 to 4 respectively, '+rest.join(', ')+'. '+why,why);
    });

    options('capacity',({pads,stands},svg,caption)=>{
      const pad=6*pads,stand=3*stands,limit=Math.min(pad,stand);
      for (const el of all(svg,'[data-pad]')) attr(el,'opacity',+el.dataset.pad<=pads?1:0);
      for (const el of all(svg,'[data-stand]')) attr(el,'opacity',+el.dataset.stand<=stands?1:0);
      for (const el of all(svg,'[data-cap]')) {
        const count=el.dataset.cap==='pad'?pad:stand;
        attr(el,'opacity',+el.dataset.mark<=count?1:0);
      }
      print(svg,'pad',pad+' visits / hour');
      print(svg,'stand',stand+' visits / hour');
      print(svg,'cap',limit+' visits per hour');
      const why=pad===stand?'The two limits match at '+limit+' visits an hour. Adding either resource alone would leave the other as the limit.':
        pad<stand?'Pad time sets the limit of '+pad+' visits an hour. The extra stands would have room to spare.':
        'Parking limits this site to '+stand+' visits an hour. Extra pad time cannot create a free parking space.';
      describeDevice(svg,caption,'Pad capacity '+pad+' visits per hour. Parking capacity '+stand+' visits per hour. '+why,why);
    });

    function link(){
      if (inRoom||inspecting) return;
      const item=all(root,'.tg-lab').find(el=>el.id===location.hash.slice(1));
      if (!item) return;
      item.open=true;
      requestAnimationFrame(()=>{
        if (inRoom||inspecting||!item.open||location.hash!=='#'+item.id) return;
        item.scrollIntoView({block:'start',behavior:'instant'});
        schedule();
      });
    }
    addEventListener('hashchange',link);
    addEventListener('load',link,{once:true});
    link();
  }

  // A–Z uses the same drawing and controls as the story. Keep the reader's
  // place while looking up a definition, even after filtering the list.
  function dictionary(){
    const books=one(root,'.tg-wordbook'),block=one(root,'#words');
    const opener=one(root,'[data-index=open]'),lex=one(block,'.tg-lex');
    if (typeof books?.showModal!=='function') return;
    const exit=one(lex,'[data-index=close]'),input=one(lex,'input');
    const note=one(lex,'.tg-found'),empty=one(lex,'.tg-empty'),pages=one(lex,'.tg-leaves');
    const normal=t=>t.toLowerCase().replace(/[^a-z0-9]/g,'');
    const entries=all(lex,'li').map(el=>{
      const label=one(el,'b').textContent;
      const title=normal(label);
      return {el,title,words:[title,...(label+' '+el.dataset.synonyms).split(/\s+/).map(normal)],
              other:normal(el.textContent+el.dataset.synonyms)};
    });
    let source,scrollAt;
    function filter(){
      const words=input.value.trim().toLowerCase().split(/\s+/).map(normal).filter(Boolean);
      let count=0;
      for (const item of entries) {
        const visible=words.every(term=>term.length<3?
          item.words.some(w=>w.startsWith(term)):item.other.includes(term));
        item.el.hidden=!visible;
        if (visible) count++;
      }
      text(note,count+(count===1?' term':' terms'));
      empty.hidden=count!==0;
      pages.scrollTop=0;
    }
    function open(from){
      if (inspecting||inRoom||books.open) return;
      source=from;scrollAt=scrollY;
      block.open=false;
      books.append(lex);
      exit.hidden=false;
      document.documentElement.classList.add('tg-dictionary');
      books.showModal();
      const focus=matchMedia('(pointer:coarse)').matches?one(lex,'h2'):input;
      focus.focus({preventScroll:true});
      if (focus===input) input.select();
    }
    function close(goto,keepAddress=false){
      if (!books.open) return;
      const y=pages.scrollTop;
      books.close();
      exit.hidden=true;
      block.append(lex);
      document.documentElement.classList.remove('tg-dictionary');
      if (!keepAddress&&location.hash==='#words'&&location.protocol!=='file:') {
        const here=new URL(location.href);
        here.hash='';
        try {history.replaceState(history.state,'',here.href);} catch {}
      }
      if (!goto) {
        source?.focus({preventScroll:true});
        scrollTo({top:scrollAt,behavior:'instant'});
      }
      pages.dataset.saved=String(y);
    }
    function launch(from){
      open(from);
      pages.scrollTop=Number(pages.dataset.saved)||0;
    }
    function visit(link) {
      close(true);
      const id=link.hash.slice(1);
      const scene=target(id),lab=one(root,'#'+id+'.tg-lab');
      if (!scene&&!lab) return;
      let item=lab;
      if (scene) {
        const model=controls.get(scene.id);
        const selected=link.dataset.preset.split(' ');
        const exact=services?.topics[scene.id];
        for (const instruction of selected) {
          if (!instruction) continue;
          if (instruction==='more') {item=one(scene,'.tg-more');continue;}
          const [name,value]=instruction.split('=');
          const setting=typeof model.s[name]==='boolean'?value==='1':Number(value);
          if (exact) model.s[name]=setting;
          else model.set(name,setting);
        }
        if (exact) model.draw();
      }
      if (item) item.open=true;
      if (location.hash!=='#'+id) location.hash=id;
      requestAnimationFrame(()=>{
        if (inRoom||inspecting) return;
        if (!item) {locate(id,true);return;}
        one(item,'summary').focus({preventScroll:true});
        item.scrollIntoView({block:'start',behavior:'instant'});
        schedule();
      });
    }
    opener.hidden=false;
    opener.addEventListener('click',()=>launch(opener));
    const heading=one(block,'summary');
    heading.addEventListener('click',event=>{
      event.preventDefault();launch(heading);
    });
    exit.addEventListener('click',()=>close());
    books.addEventListener('cancel',e=>{e.preventDefault();close();});
    books.addEventListener('click',e=>{
      if(e.target===books) {
        const r=books.getBoundingClientRect();
        if (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) close();
      }
    });
    books.addEventListener('keydown',e=>{
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}
      if(e.key==='Enter'&&e.target===input) {
        e.preventDefault();
        const shown=entries.filter(row=>!row.el.hidden);
        const hit=shown.find(row=>row.title===normal(input.value))||shown[0];
        if (!hit) return;
        if (shown.length===1||hit.title===normal(input.value)) visit(one(hit.el,'a'));
        else one(hit.el,'a').focus();
      }
    });
    input.addEventListener('input',filter);
    one(lex,'[data-index=clear]').addEventListener('click',()=>{
      input.value='';filter();input.focus({preventScroll:true});
    });
    lex.addEventListener('click',event=>{
      const link=event.target.closest('a[data-preset]');
      if (!link||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey) return;
      event.preventDefault();visit(link);
    });
    function readAddress(){
      if (location.hash==='#words') launch(heading);
      else if (books.open) close(true,true);
    }
    addEventListener('hashchange',readAddress);
    addEventListener('beforeprint',()=>close(false,true));
    addEventListener('load',readAddress,{once:true});
  }

  // Expand the reference diagrams while printing and restore the reader's
  // choices immediately afterwards. Each question has its own printed answer.
  function printing(){
    let opened=[];
    const button=one(root,'.tg-print');
    if (typeof window.print==='function') {
      button.hidden=false;
      button.addEventListener('click',()=>window.print());
    }
    addEventListener('beforeprint',()=>{
      for (const box of all(root,'.tg-more:not([open])')){
        opened.push(box);box.open=true;
      }
    });
    addEventListener('afterprint',()=>{
      for (const box of opened) box.open=false;
      opened=[];schedule();
    });
  }

  /* Technical illustrations */

  /* Reading navigation */
  let active='aircraft', inRoom=false, inspecting=false, queued=false;
  const railLinks=all(ribbon,'.tg-stops a');
  const selectCurrent=(id,chapter=id)=>{
    if (picker.value!==id) picker.value=id;
    active=id==='top'||id==='pictures'?'aircraft':id;
    for (const a of railLinks) {
      if (a.hash==='#'+chapter) attr(a,'aria-current','location');
      else a.removeAttribute('aria-current');
    }
  };
  function follow() {
    queued=false;
    if (inRoom||inspecting) return;
    const top=Math.max(0,Math.round(header?.getBoundingClientRect().bottom||0));
    const style=document.documentElement.style;
    const offset=top+'px';
    if (style.getPropertyValue('--tg-top')!==offset) style.setProperty('--tg-top',offset);
    const edge=top+ribbon.offsetHeight;
    const line=edge+Math.min(innerHeight*.24,165);
    const reached=sections.filter(el=>el.getBoundingClientRect().top<=line);
    let current=reached.pop();
    // A short folded experiment can share the top of the screen with the
    // next title. Keep its parent selected while its summary is still in view.
    const previous=reached.pop();
    const folded=previous&&one(previous,'.tg-lab:not([open])');
    if (folded&&folded.getBoundingClientRect().bottom>edge+22) current=previous;
    const lab=current&&one(current,'.tg-lab[open]');
    const box=lab?.getBoundingClientRect();
    if (box&&box.top<=line&&box.bottom>line) selectCurrent(lab.id,current.id);
    else selectCurrent(current?.id||(gallery?.getBoundingClientRect().top<=line?'pictures':'top'));
  }
  function schedule(){if (!queued) {queued=true;requestAnimationFrame(follow);}}
  function target(id) {return sections.find(el=>el.id===id);}
  function locate(id,focus=false) {
    const lab=trials.get(id), scene=lab||(id==='pictures'?gallery:target(id));
    if (!scene && id!=='top') return;
    if (lab) lab.open=true;
    if (scene&&focus) {
      const title=one(scene,lab?'summary':'h2');
      if (!lab) title.tabIndex=-1;
      title.focus({preventScroll:true});
    }
    (scene||one(root,'.tg-cover')).scrollIntoView({behavior:'instant',block:'start'});
    schedule();
  }
  for (const test of trials.values()) test.addEventListener('toggle',schedule);
  picker.addEventListener('change',()=>{
    const id=picker.value;
    if (location.hash!=='#'+id) location.hash=id;
    locate(id,true);
  });
  // Quarto shifts a fragment by the site header on pages with instant
  // scrolling. Our scroll padding already includes that header. Remove
  // the second gap, leaving dictionary close-ups and quiz focus alone.
  addEventListener('hashchange',()=>{
    const id=location.hash.slice(1),scene=target(id);
    if (!scene||!header) return;
    requestAnimationFrame(()=>{
      if (inRoom||inspecting||location.hash!=='#'+id) return;
      const gap=scene.getBoundingClientRect().top-ribbon.getBoundingClientRect().bottom;
      if (gap>20&&gap<header.offsetHeight+35) locate(id);
    });
  });
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  header?.addEventListener('transitionend',schedule);
  services?.install({handlers,one,all,text,attr,describe,tell,shareHover});
  for (const el of sections) if (el.id!=='check') engage(el);
  operatePictures();
  const questions=practice();
  magnifier();
  laboratories();
  dictionary();
  root.classList.add('tg-live');
  follow();

  /* Classroom view */

  // Reuse the live section in a native modal. The hidden marker puts each
  // section back exactly where the reader left it. No duplicate inputs or IDs.
  function classroom() {
    const screen=one(root,'.tg-theatre');
    if (!screen || typeof screen.showModal!=='function') return;
    const stage=one(screen,'.tg-stage');
    const ctl=name=>one(screen,'[data-class="'+name+'"]');
    const chooser=one(screen,'.tg-exhibit select');
    const join=one(screen,'.tg-join'), address=one(join,'[data-address]');
    const stepLabel=one(screen,'[data-stage-count]'), advance=one(ctl('next'),'span');
    const slides=sections.map(el=>el.id);
    const marker=document.createComment('Reading position');
    const caption=document.createComment('Close-up position');
    const prompts={
      ...Object.fromEntries(Object.entries(services?.topics||{}).map(([id,m])=>[id,m.route])),
      aircraft:[0,1,2,3].map(step=>({step})),
      drone:[0,1,2,3,4,5].map(step=>({step,open:true})),
      lift:[{angle:0,support:0},{angle:30,support:0},{angle:30,support:1}],
      sensors:[{step:0,reveal:40},{step:0,reveal:0},{step:1,reveal:0},{step:1,reveal:40}],
      signals:[0,1,2].map(step=>({step})),
      traffic:[6,5,8,10].map(slot=>({slot})),
      evtol:[{step:0,flow:false},{step:0,flow:true},{step:1,flow:true},
             {step:2,flow:true},{step:3,flow:true}],
      energy:[0,1,2,3].map(hover=>({hover})),
      vertiport:[0,1,2,3,4,5].map(step=>({step})),
      turnaround:[{power:1,wait:0},{power:2,wait:0},{power:2,wait:1},{power:2,wait:2},{power:0,wait:2}]
    };
    // Experiments are side trips. The ordinary Page Down route is unchanged
    // unless the lecturer chooses one from the menu or presses E.
    const trialSteps={
      motor:[0,1,2,3,4,5].map(position=>({position})),
      balance:[0,-1,1].map(strong=>({strong})),
      position:[1,2,3].map(ranges=>({ranges})),
      wing:[2,1,0].map(speed=>({speed})),
      cells:[{start:1,used:0},{start:1,used:1},{start:1,used:2},{start:0,used:2},{start:0,used:4}],
      capacity:[{pads:1,stands:1},{pads:2,stands:1},{pads:2,stands:2},{pads:2,stands:3},{pads:2,stands:4}],
      chargers:[{plugs:2,supply:240},{plugs:1,supply:240},{plugs:1,supply:480},{plugs:2,supply:480}]
    };
    let trial=null, wasOpen=false, reason=false;
    let current, source, predicting=true, deeper=false, pending=0;
    const quiz=()=>current?.id==='check';
    const position=()=>slides.indexOf(current?.id);
    const model=()=>controls.get(current?.id);
    const here=()=>trial?.id||current?.id;
    const sequence=()=>trial?trialSteps[trial.id]:prompts[current?.id]||[];

    function place() {
      if (quiz()) return questions.index;
      const s=trial?trialControls.get(trial.id).state:model().s;
      return sequence().findIndex(row=>Object.entries(row).every(([key,v])=>s[key]===v));
    }
    function apply(i) {
      const row=sequence()[i];
      if (!row) return;
      if (trial) {trialControls.get(trial.id).apply(row);return;}
      // Change both settings together so choosing a preset cannot send a
      // multi-stage example back to the assumption it just resolved.
      if (services?.topics[current.id]) {
        Object.assign(model().s,row);
        model().draw();
        return;
      }
      for (const [key,v] of Object.entries(row)) model().set(key,v);
    }
    function addressBar(open) {
      if (!current) return;
      const url=new URL(location.href);
      if (open) url.searchParams.set('view','class');
      else url.searchParams.delete('view');
      url.hash=quiz()?items[questions.index].id:here();
      // Some local-file viewers do not allow history changes.
      try {history.replaceState(history.state,'',url);} catch {}
    }

    // Keep text and hit targets as large as possible on a classroom screen.
    // On a phone the stage scrolls independently of the navigation bars.
    function fit() {
      pending=0;
      if (!inRoom || !current) return;
      // A previous exercise may have a scrollbar. Its narrower content box
      // must not become the upper bound for the next exercise after fitting.
      const h=stage.clientHeight,w=screen.clientWidth;
      const narrow=w<735 || h<345 || w<h*1.01;
      screen.classList.toggle('tg-stacked',narrow);
      screen.style.setProperty('--tg-plane-height',h+'px');
      if (narrow) {
        screen.style.removeProperty('--tg-size');
        return;
      }
      const pict=one(current,trial?'.tg-device':deeper?'.tg-reading':quiz()?'.tg-present .tg-canvas':'.tg-picture .tg-canvas');
      if (pict) {
        const box=pict.viewBox.baseVal;
        const overhead=!trial&&deeper && current.id==='traffic'?Math.min(h*.29,w*.097):0;
        const usable=h-(quiz()?Math.min(h*.28,w*.135):0)-overhead;
        screen.style.setProperty('--tg-plane-width',Math.floor(usable*.92*box.width/box.height)+'px');
      }
      function fits(size) {
        screen.style.setProperty('--tg-size',size+'px');
        return current.scrollWidth<=stage.clientWidth+1 && current.scrollHeight<=h+1 &&
               stage.scrollHeight<=h+1 && stage.scrollWidth<=stage.clientWidth+1;
      }
      let bottom=12,top=Math.min(w*.0201,h*.046);
      if (fits(top)) return;
      for (let i=0;i<6;i++) {
        const half=(bottom+top)*.5;
        if (fits(half)) bottom=half;
        else top=half;
      }
      fits(bottom);
    }
    function ask() {
      const tag=one(current,'[data-prompts]');
      if (!tag) return;
      const variants=JSON.parse(tag.dataset.prompts);
      const {s}=model();
      let index=s.step||0;
      if (current.id==='lift') index=s.angle?s.support+1:0;
      if (current.id==='energy') index=s.hover>0?1:0;
      if (current.id==='drone'&&!s.open) index=6;
      text(tag,variants[index]||variants[0]);
    }
    // Readers using speech receive the same givens, without disclosing
    // the answer to a classroom question before the teacher opens it.
    function captionForPrediction(show) {
      if (!current||quiz()) return;
      const {s}=model();
      let words=figureWords.get(current);
      if (show) {
        if (services?.topics[current.id]) {
          const selected=all(current,'.tg-choice [aria-pressed=true],.tg-range [data-read]')
            .map(node=>node.textContent.trim()).join('. ');
          words=one(current,'.tg-lead').textContent+' '+selected+'.';
        }
        if (current.id==='aircraft') words=[
          'A small electric quadcopter. A pilot on the ground controls it.',
          'An electric survey plane with fixed wings and a remote pilot.',
          'A passenger aircraft with a pilot, wings and eight electric lifting rotors.',
          'A fuel-powered helicopter with a pilot on board.'
        ][s.step];
        if (current.id==='lift') words='Tilt '+s.angle+' degrees. Weight points down. '+
          (!s.angle?'The aircraft hovers.':s.support?'The aircraft holds its height.':'Total thrust is fixed.');
        if (current.id==='traffic') words='Two routes cross. A reserves minutes 5 to 8. B requests minutes '+s.slot+' to '+(s.slot+3)+'.';
        if (current.id==='evtol') words=[
          'The aircraft begins to rise. Eight rotors are turning.',
          'The air taxi accelerates. The rear propeller and eight lift rotors are turning.',
          'The air taxi is in steady cruise. The rear propeller is turning. The lift rotors are still.',
          'The aircraft slows down as it comes in to land.'
        ][s.step];
        if (current.id==='energy') words='Vertical flight lasts '+(3+s.hover)+' minutes at 240 kilowatts. Cruise lasts 12 minutes at 60 kilowatts. Each square is one kilowatt-hour.';
        if (current.id==='turnaround') words='Replace '+energyFor(s.wait)+' kilowatt-hours at '+[60,120,240][s.power]+' kilowatts. Allow four minutes before charging and four afterwards. The next request is at minute 15.';
      }
      if (words) attr(one(current,'.tg-canvas'),'aria-label',words);
    }
    function refresh() {
      if (!inRoom||!current) return;
      captionForPrediction(predicting&&!deeper&&!trial);
      if (predicting&&!quiz()&&!trial) ask();
      const i=place(), question=quiz(), total=question?questions.count:sequence().length;
      const hide=question?!questions.answered:predicting;
      screen.classList.toggle('tg-predict',!trial&&!question&&predicting&&!deeper);
      screen.classList.toggle('tg-deep',!trial&&deeper);
      screen.classList.toggle('tg-quizzing',question);
      screen.classList.toggle('tg-experiment',!!trial);
      screen.classList.toggle('tg-reason',!!trial&&reason);
      ctl('experiment').hidden=!one(current,'.tg-lab');
      attr(ctl('experiment'),'aria-pressed',!!trial);
      ctl('closer').hidden=question;
      ctl('qr').hidden='preview' in root.dataset && (question || !!services?.topics[current.id]);
      if (question && location.hash!=='#'+items[questions.index].id) addressBar(true);
      ctl('explain').hidden=question||(!trial&&(deeper||predicting));
      text(ctl('explain'),trial?(reason?'Try again':'Why?'):'Ask again');
      text(one(screen,'.tg-key-hint'),question?'A, B or C to answer · R to reveal':
        trial?'E to return · R to explain':'Page Down to continue');
      attr(ctl('closer'),'aria-pressed',!trial&&deeper);
      text(ctl('closer'),trial?'Back to trip':deeper?'Main picture':'Closer look');
      attr(ctl('back'),'aria-disabled',position()===0);
      attr(ctl('skip'),'aria-disabled',position()===slides.length-1);
      attr(ctl('prev'),'aria-disabled',position()===0&&predicting&&!deeper);
      text(stepLabel,!trial&&deeper?'Detail':i<0?'Explore':(i+1)+' / '+total);
      text(advance,trial?(reason?'Back to trip':i===total-1?'Why?':i<0?'Start steps':'Next step'):
           deeper?'Next picture':hide?'Show answer':
           i===total-1?(question?'Finish':'Next picture'):question?'Next question':i<0?'Start steps':'Next step');
      if (pending) cancelAnimationFrame(pending);
      pending=requestAnimationFrame(fit);
    }
    function focusStage() {
      const heading=one(current,trial?'.tg-trial-title':quiz()?'.tg-present h3':deeper?'.tg-close-note h2':'.tg-heading h2');
      if (heading) {
        heading.tabIndex=-1;
        heading.focus({preventScroll:true});
      }
      stage.scrollTop=0;
    }
    function zoom(show) {
      if (show===deeper || quiz()) return;
      deeper=show;
      const closeup=one(current,'.tg-closer');
      if (show) {
        closeup.before(caption);
        one(current,'.tg-art').append(closeup);
      } else caption.replaceWith(closeup);
      refresh();
    }
    function endTrial() {
      if (!trial) return;
      trialControls.get(trial.id).cancel?.();
      trial.open=wasOpen;
      trial=null;
      reason=false;
      attr(current,'aria-labelledby','tg-title-'+current.id);
      screen.classList.remove('tg-experiment','tg-reason');
    }
    function openTrial(item) {
      trial=item;
      wasOpen=trial.open;
      trial.open=true;
      reason=false;
      attr(current,'aria-labelledby','tg-trial-'+item.id);
    }
    function experiment() {
      const item=one(current,'.tg-lab');
      if (!item) return;
      if (trial) endTrial();
      else openTrial(item);
      chooser.value=here();
      addressBar(true);
      refresh();focusStage();
    }
    function loadScene(id,fromEnd=false) {
      const item=trials.get(id);
      if (item) id=item.closest('.tg-chapter').id;
      if (!slides.includes(id)) return;
      if (current && id===current.id && !!item!==!!trial) {experiment();return;}
      if (current) {
        endTrial();
        zoom(false);
        captionForPrediction(false);
        marker.replaceWith(current);
      }
      current=target(id);
      current.before(marker);
      stage.replaceChildren(current);
      if (item) openTrial(item);
      chooser.value=here();
      predicting=!quiz()&&!fromEnd;
      if (fromEnd) {
        if (quiz()) questions.show(questions.count-1);
        else apply(sequence().length-1);
      }
      addressBar(true);
      refresh();
      focusStage();
    }
    function close(replace=true) {
      if (!inRoom) return;
      if (join.open) join.close();
      if (replace) addressBar(false);
      const dest=here();
      endTrial();
      zoom(false);
      if (pending) cancelAnimationFrame(pending);
      pending=0;
      captionForPrediction(false);
      marker.replaceWith(current);
      current=null;
      inRoom=false;
      screen.close();
      document.documentElement.classList.remove('tg-locked');
      if (replace) {
        source?.focus({preventScroll:true});
        locate(dest,true);
      }
      schedule();
    }
    function start(id,b) {
      if (inRoom) return;
      source=b;
      inRoom=true;
      document.documentElement.classList.add('tg-locked');
      screen.showModal();
      loadScene(id);
      document.fonts?.ready.then(refresh);
    }
    function move(delta) {
      const next=slides[position()+delta];
      if (next) loadScene(next);
    }

    // One press first reveals the explanation. Later presses change a single
    // example, then move to the next picture. Manual exploration stays live.
    function step(delta) {
      if (!inRoom) return;
      if (trial) {
        const i=place(), next=i+delta;
        if (reason) {
          if (delta>0) {experiment();return;}
          reason=false;
        } else if (next<0) {experiment();return;}
        else if (next>=sequence().length) reason=true;
        else apply(next);
        refresh();focusStage();
        return;
      }
      if (deeper) {
        if (delta>0) move(1);
        else {zoom(false);focusStage();}
        return;
      }
      const i=place();
      if (quiz()) {
        if (delta>0&&!questions.answered) questions.reveal();
        else if (i+delta<0) loadScene(slides[position()-1],true);
        else if (i+delta>=questions.count) {close();return;}
        else questions.show(i+delta);
      } else if (delta>0) {
        if (predicting) predicting=false;
        else if (i+1<sequence().length) apply(i+1);
        else loadScene(slides[position()+1]);
      } else {
        if (predicting) {
          if (position()>0) loadScene(slides[position()-1],true);
        } else if (i>0) apply(i-1);
        else predicting=true;
      }
      refresh();
      focusStage();
    }

    function share() {
      if (ctl('qr').hidden) return;
      const option=chooser.selectedOptions[0];
      const code=atob(quiz()?option.dataset.quiz.split('.')[questions.index]:option.dataset.code);
      let d='';
      for (let i=0;i<37*37;i++) {
        if (code.charCodeAt(i>>3) & (128>>(i&7))) d+='M'+(4+i%37)+' '+(4+Math.floor(i/37))+'h1v1h-1Z';
      }
      attr(one(join,'path'),'d',d);
      const dest=quiz()?items[questions.index].id:here();
      const publicLink='https://kochiuyu.github.io/lae-companion/technology.html#'+dest;
      text(one(join,'.tg-which'),quiz()?'Picture question '+(questions.index+1):option.textContent);
      text(address,publicLink);
      address.href=publicLink;
      join.showModal();
      ctl('hide').focus({preventScroll:true});
    }
    function toggleCloser() {
      if (trial) {experiment();return;}
      if (!quiz()) {zoom(!deeper);focusStage();}
    }
    function explain() {
      if (trial) reason=!reason;
      else if (quiz()) {questions.reveal();}
      else if (!deeper) predicting=!predicting;
      refresh();
      focusStage();
    }
    const actions={leave:()=>close(),qr:share,hide:()=>join.close(),closer:toggleCloser,
      explain,experiment,back:()=>move(-1),skip:()=>move(1),next:()=>step(1),prev:()=>step(-1)};
    screen.addEventListener('click',event=>{
      if (!inRoom) return;
      const el=event.target.closest('[data-class]');
      if (el) actions[el.dataset.class]?.();
      else if (event.target.closest('button')) {
        if (trial) reason=false;
        refresh();
      }
    });
    screen.addEventListener('input',refresh);
    screen.addEventListener('trialstep',()=>{if (inRoom&&trial) refresh();});
    chooser.addEventListener('change',()=>loadScene(chooser.value));
    join.addEventListener('cancel',event=>{event.preventDefault();event.stopPropagation();join.close();});
    screen.addEventListener('cancel',event=>{event.preventDefault();if(join.open) join.close();else close();});
    // Some browsers focus the document when navigating to a URL fragment.
    // Handle the first clicker key on a direct classroom link as well.
    addEventListener('keydown',event=>{
      if (!inRoom||!screen.open||event.defaultPrevented) return;
      if (event.ctrlKey||event.metaKey||event.altKey||event.isComposing) return;
      const key=event.key.toLowerCase();
      const selected=event.target.matches?.('select,input');
      let command;
      if (join.open) {
        if (['escape','q','pagedown','pageup'].includes(key)) command=actions.hide;
      } else if (key==='escape') command=actions.leave;
      else if (key==='pagedown') command=actions.next;
      else if (key==='pageup') command=actions.prev;
      else if (selected) return;
      else if (key==='q') command=actions.qr;
      else if (key==='d') command=toggleCloser;
      else if (key==='e'&&one(current,'.tg-lab')) command=experiment;
      else if (key==='r') command=explain;
      else if (key==='arrowleft') command=actions.prev;
      else if (key==='arrowright') command=actions.next;
      else if (quiz() && ['a','b','c'].includes(key)) {
        command=()=>{questions.answer('abc'.indexOf(key));refresh();};
      }
      if (!command) return;
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) command();
    },true);
    for (const b of all(root,'[data-project]')) {
      b.hidden=false;
      b.addEventListener('click',()=>{
        const id=b.dataset.project==='current'?active:b.dataset.project;
        start(id,b);
      });
    }
    function sync() {
      const url=new URL(location.href);
      const id=url.hash.substring(1);
      const q=questionFor(id);
      const selected=q>=0?'check':slides.includes(id)||trials.has(id)?id:'aircraft';
      if (url.searchParams.get('view')==='class') {
        if (q>=0) questions.show(q);
        if (!inRoom) start(selected);
        else if (selected!==here()) loadScene(selected);
        else if (q>=0) {refresh(); focusStage();}
      } else if (inRoom) close(false);
    }
    addEventListener('hashchange',sync);
    addEventListener('popstate',sync);
    addEventListener('resize',refresh);
    addEventListener('load',()=>requestAnimationFrame(()=>{
      if (inRoom&&!join.open&&!screen.contains(document.activeElement)) focusStage();
    }),{once:true});
    addEventListener('beforeprint',()=>{if(inRoom) close();});
    sync();
  }
  classroom();
  printing();
  addEventListener('load',()=>{
    if (inRoom) return;
    const id=location.hash.slice(1);
    const q=questionFor(id);
    if (q>=0) requestAnimationFrame(()=>{if(!inRoom) questions.show(q,true);});
    else if (target(id)||id==='pictures') requestAnimationFrame(()=>locate(id));
  },{once:true});
})();
