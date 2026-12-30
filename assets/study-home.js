/* Homepage. The 5 + 8 + 15 example is the same clinic trip as Orient. */
(() => {
  'use strict';
  const {main,el,link,data,week,ready,icon,route,titles,topics,choose,checklist,saveKey} = window.laeStudy;
  function harbour() {
    const art=main.querySelector('#hk-sunset');
    if (!art || !art.animate) return;
    const preference=matchMedia('(prefers-reduced-motion:reduce)');
    const toggle=el('button','harbour-toggle');
    toggle.setAttribute('aria-controls',art.id);
    art.closest('.harbour').append(toggle);
    let paused=preference.matches, inView=true;
    const animations=[];
    function loop(target, seconds, frames, options={}) {
      const node=typeof target==='string'?art.querySelector('#hk-'+target):target;
      const effect=node.animate(frames,{duration:seconds*1000,iterations:Infinity,...options});
      animations.push(effect);
    }
    // Sample a smooth path through the timed waypoints. Level off at a
    // change of direction, so the skids cannot go through the roof.
    function flightPath(points) {
      const last=points.length-1, frames=[];
      const slopes=points.map((p,i)=>{
        const a=points[i===0?last-1:i-1], b=points[i===last?1:i+1];
        return p.map((v,k)=>{
          const left=(v-a[k])/(p[0]-a[0]+(i===0?1:0));
          const right=(b[k]-v)/(b[0]-p[0]+(i===last?1:0));
          return left*right>0 ? 2*left*right/(left+right) : 0;
        });
      });
      for (let i=0;i<last;i++) {
        const a=points[i], b=points[i+1], span=b[0]-a[0];
        for (let j=0;j<8;j++) {
          const t=j/8, u=1-t;
          const [,x,y,k,r]=a.map((v,n)=>v*u*u*(1+2*t)+b[n]*t*t*(1+2*u)+
            span*u*t*(u*slopes[i][n]-t*slopes[i+1][n]));
          frames.push({offset:a[0]+span*t,transform:'translate('+x+'px,'+y+'px) scale('+k+') rotate('+r+'deg)'});
        }
      }
      return [...frames,{...frames[0],offset:1}];
    }
    function animateHarbour() {
      // The pad is at (835,526). At touchdown the skids and the sample are
      // both 72 units below the aircraft centre. Carry the box only inbound.
      const trip=32;
      const course=[
        [0,374,123,1.06,3], [.08,481,100,1.05,4], [.16,600,88,1,3],
        [.23,705,106,.98,4], [.29,783,154,.95,3], [.34,820,218,.93,1],
        [.39,835,309,.96,0], [.45,835,417,.99,0], [.475,835,444,1,0],
        [.5,835,454,1,0], [.54,835,454,1,0], [.555,835,442,1,0],
        [.59,833,366,.96,0], [.64,809,230,.89,-3], [.69,751,129,.81,-5],
        [.74,640,78,.69,-6], [.8,406,77,.55,-7], [.86,79,125,.4,-6],
        [.899,-112,171,.35,-1], [.93,-23,192,.49,2], [.96,161,171,.84,4],
        [.985,293,141,1,4],[1,374,123,1.06,3]
      ];
      loop('flight',trip,flightPath(course));
      const opacity=points=>points.map(([offset,value])=>({offset,opacity:value}));
      loop('cargo',trip,opacity([[0,1],[.52,1],[.521,0],[.9,0],[.901,1],[1,1]]));
      loop('received',trip,opacity([[0,0],[.519,0],[.52,1],[.625,1],[.648,0],[1,0]]));
      // The sample disappears into the receiving hatch as the drone climbs.
      loop('received',trip,[
        {offset:0,transform:'none'},{offset:.617,transform:'none'},
        {offset:.65,transform:'translateY(72px) scaleY(0)'},{offset:1,transform:'translateY(72px) scaleY(0)'}
      ]);
      loop('shadow',trip,opacity([[0,0],[.345,0],[.46,.35],[.5,.6],[.54,.6],[.635,0],[1,0]]));
      for (const [i,blade] of [...art.querySelectorAll('.hk-blade')].entries()) {
        loop(blade,.23,[{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],
          {direction:i===0||i===3?'normal':'reverse',delay:-i*.06});
      }
      // Start mid-crossing. The next ferry appears from behind the roof.
      loop('ferry',53,[
        {offset:0,transform:'translate(462px,526px)'},
        {offset:.48,transform:'translate(-282px,526px)'},
        {offset:.481,transform:'translate(1266.45px,526px)'},
        {offset:1,transform:'translate(462px,526px)'}
      ]);
      loop('ferry',53,opacity([[0,1],[.47,1],[.48,0],[.61,0],[.73,1],[1,1]]));
      const sway={direction:'alternate',easing:'ease-in-out'};
      loop('bob',2.1,{transform:['translateY(-2px) rotate(-.65deg)','translateY(1px) rotate(.65deg)']},sway);
      loop('junk',35,{transform:['translate(614px,448px)','translate(234px,449px)']},sway);
      loop('cirrus',38,{transform:['translateX(-24px)','translateX(57px)']},sway);
      loop('swifts',18,{transform:['translate(-15px,4px)','translate(66px,-14px)']},sway);
      loop('wheel',110,{transform:['rotate(0deg)','rotate(360deg)']});
      loop('quay',3.6,{opacity:[.52,1]},sway);
      loop('beacons',2.1,{opacity:[.2,1]},sway);
      loop('pad',1.6,{opacity:[.52,1]},sway);
      loop('glints',2.7,{opacity:[1,.46],transform:['translate(-6px,0)','translate(7px,2px)']},sway);
      loop('ripples',1.9,{opacity:[.47,1],transform:['translate(10px,1px)','translate(-9px,-1px)']},sway);
    }
    function sync() {
      const run=!paused && inView && !document.hidden;
      if (run && !animations.length) animateHarbour();
      for (const motion of animations) {
        if (run && motion.playState!=='running') motion.play();
        if (!run && motion.playState==='running') motion.pause();
      }
      toggle.toggleAttribute('data-paused',paused);
      toggle.title=paused?'Play animation':'Pause animation';
      toggle.setAttribute('aria-label',toggle.title);
    }
    toggle.addEventListener('click',()=>{paused=!paused;sync();});
    preference.addEventListener('change',()=>{if (preference.matches) {paused=true;sync();}});
    document.addEventListener('visibilitychange',sync);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync();}).observe(art);
    }
    sync();
  }
  function delivery() {
    const board=main.querySelector('.race-board'), input=board.querySelector('input');
    const air=board.querySelector('.air span:last-child'), output=board.querySelector('output');
    const total=board.querySelector('#air-time'), text=board.querySelector('#race-answer');
    const tracks=board.querySelector('.tracks'), play=board.querySelector('button');
    const motion=matchMedia('(prefers-reduced-motion:reduce)');
    let run=null;
    const minutes=n=>n+(n===1?' minute':' minutes');
    function update() {
      if (run) cancelAnimationFrame(run);
      for (const bar of tracks.querySelectorAll('.track')) bar.style.removeProperty('--covered');
      run=null;
      text.setAttribute('aria-live','polite');
      const van=Number(input.value), airTime=13+van, difference=Math.abs(25-airTime);
      input.setAttribute('aria-valuetext',minutes(van));
      output.textContent=van+' min';
      total.textContent=airTime+' min';
      air.style.width=(100*van/35)+'%';air.textContent=van;
      tracks.setAttribute('aria-label','Road courier, 25 minutes. Drone service, 5 minutes for collection plus 8 in the air and '+minutes(van)+' in the van. Total, '+minutes(airTime)+'.');
      text.dataset.winner=airTime<25?'air':airTime>25?'road':'tie';
      text.textContent=airTime===25?'Both take 25 minutes.':(airTime<25?'The drone service':'The courier')+' wins by '+minutes(difference)+'.';
      play.lastChild.textContent=motion.matches?(van===11?' Try 15 min':' Try 11 min'):' Race both';
    }
    function race() {
      if (run) {update();return;}
      if (motion.matches) {
        input.value=+input.value===11?15:11;
        update();return;
      }
      const limit=Math.max(25,13+Number(input.value));
      const bars=tracks.querySelectorAll('.track');
      play.lastChild.textContent=' Finish';
      const start=performance.now();
      const frame=t=>{
        const time=Math.max(0,(t-start)/96);
        for (const bar of bars) bar.style.setProperty('--covered',1-time/35);
        text.textContent='Minute '+Math.min(limit,Math.floor(time))+' of '+limit;
        if (time<limit) run=requestAnimationFrame(frame);
        else update();
      };
      // Keep screen readers from announcing every frame.
      text.setAttribute('aria-live','off');
      run=requestAnimationFrame(frame);
    }
    input.addEventListener('input',update);
    play.addEventListener('click',race);
    motion.addEventListener('change',update);
    window.addEventListener('pageshow',update);
    update();board.querySelector('.race-control').hidden=false;play.hidden=false;
  }
  const names=window.laeStudy.modelNames;
  // Topic drawings also mark the matching challenge in the week picker.
  // Each is a decorative miniature, never the only label for a choice.
  const pictures=[
    ['M6 33v-16q0-8 8-8h16q8 0 8 8v16q0 6-6 6H12q-6 0-6-6Z','M11 16h22v11H11Z','M15 39l-7 8m22-8 7 8M10 44h25M14 33h.1M29 33h.1','M39 15l7 6 8-8-5 11 5 6-2 1-7-4-4 4-2-2 3-5-4-7z'],
    ['M26 7a20 20 0 1 0 20 20H26Z','M31 3a19 19 0 0 1 19 19H31Z','M26 27 9 37','M26 27H46a20 20 0 0 1-27 18Z'],
    ['M6 20q0-6 5-6h8q5 0 5 6v19H6ZM32 20q0-6 5-6h8q5 0 5 6v19H32Z','M7 32h16v6H7ZM33 32h16v6H33Z','M4 27v10q0 5 6 5h9q7 0 7-5V27m4 0v10q0 5 6 5h9q7 0 7-5V27M10 42v4m10-4v4m16-4v4m10-4v4','M11 11V6h8v5Zm26 0V6h8v5Z'],
    ['M4 30 29 5h20v20L24 50Z','M26 18a4 4 0 1 0 .01 0M29 30a4 4 0 1 0 .01 0','M33 21 21 35','M41 10a3 3 0 1 0 .01 0'],
    ['M8 24h40v23H8Z','M5 18h46v6H5ZM15 30h7v6h-7Zm19 0h7v6h-7Z','M5 47h46M25 18V8m6 10V8m-6 5h6','M18 5h20v14H18Z'],
    ['M10 6h28l8 8v33H10Z','M38 6v10h8M17 23h20M17 30h12M17 16h12','M29 41l15-15 5 5-15 15-8 2Z','M15 36h6v5h-6Z'],
    ['M6 11h44v36H6Z','M6 11h44v10H6Z','M16 6v10M40 6v10M13 28h5m6 0h5m6 0h5M13 37h5m6 0h5','M36 34h7v7h-7Z'],
    ['M8 27h12l12-15h13l-5-5 12 5-12 6 5-6H32L20 27H8Z','M8 27h12l12 15h13l-5-5 12 5-12 5 5-5H32L20 27H8Z','M8 27h12','M8 21a6 6 0 1 0 .01 0'],
    ['M5 8h46l-6 10H11Z','M13 23h30l-6 10H19Z','M21 38h14l-7 11Z','M21 38h14l-7 11Z'],
    ['M11 41C-1 19 21 8 46 6c0 24-9 42-35 35Z','M29 12l-13 16h9l-4 9 15-15h-9Z','M6 47l11-11M36 39q10-2 13-10','M44 40v8m-4-4h8'],
    ['M28 8a20 20 0 1 0 .01 0Z','M28 8a20 20 0 0 1 17 30L28 28Z','M28 15v13l11 5M13 28h2m13 13v2M21 4h14','M28 25a3 3 0 1 0 .01 0'],
    ['M5 23h21v24H5Z','M5 31h21M5 39h21M32 47V16h16v31Z','M4 47h48M11 16 26 5h20m-5-4 5 4-5 4','M32 25h16v7H32Z']
  ];
  function thumb(i) {
    const ns='http://www.w3.org/2000/svg';
    const art=document.createElementNS(ns,'svg');
    for(const [key,value]of Object.entries({class:'case-thumb',viewBox:'0 0 56 54',width:56,height:54,'aria-hidden':'true',
      stroke:'#35204f','stroke-width':2.35,'stroke-linejoin':'round','stroke-linecap':'round'}))art.setAttribute(key,value);
    const fills=['#fff','#91dfcc','none','#ffc671'];
    for(const j of [0,1,3,2]){
      const shape=document.createElementNS(ns,'path');
      shape.setAttribute('d',pictures[i][j]);
      shape.setAttribute('fill',fills[j]);art.append(shape);
    }
    return art;
  }
  let project;
  function startingValue(meta,value) {
    const u=meta.unit;
    return u==='HK$ million'?'HK$'+value+'m':u==='HK$'?'HK$'+value:u==='%'?value+'%':
      value+' '+(value===1?u.replace(/s$/,''):u);
  }
  function caseChoices(i,item,meta) {
    const tile=el('div','topic-result case-tile');
    tile.dataset.type='challenge';
    const title=el('div','case-tile-title');
    const tag=el('span','found-week',item.label+' · '+item.topic);
    title.append(thumb(i),tag,el('strong','',item.title));
    const group=el('div','case-options');
    group.setAttribute('role','group');
    group.setAttribute('aria-label',item.label+', '+meta.control);
    const label=el('span','case-options-label',meta.control);
    for (const [j,value] of meta.inputs.entries()) {
      const amount=startingValue(meta,value);
      const a=link(item.href+['','-b','-c'][j],amount);
      a.setAttribute('aria-label',item.label+', '+meta.control+', '+amount);
      group.append(a);
    }
    const tools=el('div','case-tools');
    tools.append(label);
    if (project) {
      const b=el('button','group-launch','QR codes');
      b.dataset.week=i+1;
      b.setAttribute('aria-label','Project QR codes for Week '+(i+1));
      b.setAttribute('aria-haspopup','dialog');
      b.prepend(icon('screen'));
      b.addEventListener('click',()=>project(i+1,b));
      tools.append(b);
    }
    tile.append(title,tools,group);
    return tile;
  }
  function finder() {
    const weeks=data(), area=main.querySelector('.week-browser');
    const nav=area.querySelector('.week-list'), list=[...nav.querySelectorAll('a')];
    const panel=el('div','week-panel study-ui');
    panel.id='selected-week';
    panel.setAttribute('aria-live','polite');
    const label=el('label','','Choose a week'), picker=el('select','study-field');
    label.append(picker);
    const buttons=[];
    function display(i) {
      const key=week(i+1), {question,examples}=weeks[key], url=key+'.html';
      choose(buttons,buttons[i]);picker.value=String(i);
      const tag=el('div','eyebrow','Week '+(i+1)+' · '+topics[i]);
      const actions=el('div','course-links');
      actions.append(link(url,'Read Week '+(i+1)+' →','cta'),link(url+'?present=1','Slides'),link(url+'#self-check','Self-check'));
      const challenge=link(url+'#challenge','','home-challenge');
      const intro=el('span','home-case-name');
      intro.append(el('small','','Weekly challenge'),el('strong','',weeks[key].challenge.title));
      challenge.append(thumb(i),intro,icon('forward'));
      const labs=el('div','week-try'), links=el('nav');
      links.setAttribute('aria-label','Interactive examples in Week '+(i+1));
      for (const [id,title] of examples) {
        const item=link(url+'#try-'+id,names[id]||title);
        item.prepend(icon('lab'));item.title=title;links.append(item);
      }
      labs.append(el('b','','Try in the notes'),links);
      panel.replaceChildren(tag,el('h3','',question),actions,challenge,labs);
    }
    function change(i) {
      display(i);
      const url=new URL(location.href);
      url.searchParams.set('week',i+1);
      // Do not jump the student around while they compare the topics.
      history.replaceState(history.state,'',url);
    }
    list.forEach((a,i)=>{
      const btn=el('button');
      btn.append(...[...a.childNodes].map(n=>n.cloneNode(true)));
      btn.setAttribute('aria-label','Week '+(i+1)+' · '+topics[i]);
      btn.setAttribute('aria-controls',panel.id);
      btn.addEventListener('click',()=>change(i));
      buttons.push(btn);
      picker.add(new Option('Week '+(i+1)+' · '+topics[i],String(i)));
    });
    const current=Number(new URLSearchParams(location.search).get('week'))-1;
    display(weeks[week(current+1)]?current:0);
    picker.addEventListener('change',()=>change(+picker.value));
    area.setAttribute('data-enhanced','');
    nav.append(...buttons);area.append(label,panel);
  }
  // Search the lesson prompts and topic names. A reader can arrive without
  // knowing which week covers the idea. A typed query stays in this tab.
  function catalogue() {
    const library=data(),list=library.catalogue;
    if (!list?.length) return;
    const namesByKind={technology:'Technology',lab:'Live example',work:'Worked question',scene:'Walkthrough',diagram:'Interactive diagram',challenge:'Challenge'};
    const plural={technology:'Technology guide',lab:'Live examples',work:'Worked questions',scene:'Walkthroughs',diagram:'Interactive diagrams',challenge:'Weekly challenges'};
    const {normal,searchIndex,courseSearch}=window.laeStudy;
    // Short prompts leave out the subject. Keep these labels tied to the
    // actual example, so a search never tags a whole week indiscriminately.
    const subjects={
      'explore-clinic':'Orient drone delivery medical sample handover last mile van courier',
      'explore-mission':'airport passenger air taxi door to door service',
      'explore-access':'market structure competition entry site control',
      'explore-seat':'revenue management seat allocation discount',
      'explore-funnel':'potential demand market sizing',
      'explore-pad':'vertiport charging capacity turnaround',
      'explore-partners':'drone inspection contract platform integrator',
      'explore-trial':'regulatory testing pilot programme',
      'explore-corridor':'airspace coordination capacity',
      'explore-market':'demand funnel capacity',
      'explore-neighbours':'noise privacy environment access externalities',
      'explore-pitch':'presentation team project',
      'explore-pairs':'network connections routes',
      'explore-cutoff':'clinic sample courier drone time lab deadline cut off handover reliability',
      'explore-viability':'passenger time savings operating profit investment present value NPV',
      'explore-matches':'competition concentration HHI Herfindahl Hirschman index market share probability',
      'explore-contribution':'breakeven break even volume fixed cost variable contribution margin rent',
      'explore-buyers':'WTP willingness to pay demand curve customers sold out seats capacity revenue',
      'explore-cash-gap':'working capital site cash flow liquidity shortfall ramp up fees bills timing',
      'explore-option':'study value information real options staging cancellation flexibility contracts',
      'explore-requests':'trial cancellations missing flights weather selection bias denominator reliability',
      'explore-delay-cost':'queue waiting time congestion externality marginal social cost delay fee',
      'explore-fare-transfer':'welfare social value distribution fare transfer residents externalities',
      'explore-annual-carbon':'carbon emission intensity electricity charging CO2e climate activity flights',
      'explore-timetable':'capacity slots flight time timetable sold demand morning charter rebooking break even',
      'explore-day-to-value':'required return cash flow investment concession discount rate NPV decision',
      'try-wait':'value of time generalized cost',
      'try-ticket':'ticket price partner payments operating margin profit',
      'try-seats':'empty seat occupancy',
      'try-market':'competition market concentration HHI',
      'try-rent':'rooftop fixed cost utilization',
      'try-cask':'aircraft utilization operating cost',
      'try-load':'breakeven volume load factor',
      'try-weather':'weather risk availability payment',
      'try-price':'price pricing revenue demand curve',
      'try-bottleneck':'capacity constraint demand supply',
      'try-taxi':'air taxi value of time generalized cost',
      'try-discount':'price elasticity of demand',
      'try-accept':'public acceptance willingness to fly',
      'try-shock':'disruption cancellation risk',
      'try-site':'vertiport infrastructure breakeven',
      'try-downtime':'return on investment reliability',
      'try-peak':'peak pricing congestion',
      'try-topology':'network design vertiport location',
      'try-contract':'availability payment performance deductions',
      'try-stage':'decision tree value of information',
      'try-lead':'early market access readiness',
      'try-trial':'regulatory testing redesign',
      'try-delay':'congestion external cost',
      'try-bid':'slot allocation auction',
      'try-coordination':'shared coordination fixed cost',
      'try-discountRate':'NPV cash flow timeline',
      'try-demand':'capacity utilization demand funnel',
      'try-monte':'Monte Carlo simulation probability downside risk',
      'try-quiet':'noise pollution payback',
      'try-carbon':'carbon emissions grid electricity energy charging',
      'try-priority':'opportunity cost public service displacement',
      'try-capstone':'capacity breakeven weather',
      'try-connections':'network route pairs',
      'try-lease':'leasing risk default',
      'try-exam':'noise externality breakeven',
      'practise-limit-pricing':'competition market entry',
      'practise-worked-illustration-capacity-vs-price-war-visual-1':'price competition',
      'practise-a-simple-daily-economic-cost-approximation':'CAPEX OPEX aircraft residual value',
      'practise-daily-infrastructure-cost-economic-sketch':'CAPEX vertiport residual value',
      'practise-worked-illustration-funding-the-ramp-up-visual-1':'CAPEX OPEX infrastructure funding',
      'practise-funding-a-public-service-commitment':'opportunity cost displacement'
    };
    const examples=list.map(([lesson,kind,id,title,text])=>{
      const n=Number(lesson.slice(-2));
      const label=n?'Week '+n:kind==='technology'?'Review':'Orient';
      const topic=n?topics[n-1]:kind==='technology'?'Visual guide':'Clinic delivery';
      const model=kind==='lab'?names[id.slice(4)]||'':'';
      return {label,topic,title,kind,lesson,href:lesson+'.html#'+id,
        headline:normal(model+' '+title),
        terms:searchIndex([title,model,topic,text,namesByKind[kind],plural[kind],subjects[id]].join(' '))};
    });
    const review=main.querySelector('#review'), tools=el('div','home-examples study-ui');
    tools.setAttribute('role','search');
    tools.id='examples';tools.setAttribute('aria-label','Find an example');
    const form=el('div','study-search'), label=el('label'), entry=el('input','study-field');
    entry.type='search';entry.autocomplete='off';entry.id='example-term';entry.maxLength=140;
    entry.setAttribute('aria-label','Search '+examples.length+' examples by topic or week');
    entry.placeholder='Search '+examples.length+' examples';
    const filter=el('select','study-field');
    filter.setAttribute('aria-label','Type of example');
    filter.add(new Option('All types',''));
    for (const [key,title] of Object.entries(plural)) filter.add(new Option(title,key));
    label.append(icon('search'),entry);
    const reset=el('button','study-small','Clear'), count=el('span','found-number');
    count.setAttribute('role','status');
    const intro=el('div','example-prompts');
    intro.append(el('span','','Try'));
    for (const value of ['CASK','Air taxi','Carbon','Diagrams','Technology','Challenges']) {
      const button=el('button','',value);intro.append(button);
      button.addEventListener('click',()=>{
        const kind={Challenges:'challenge',Diagrams:'diagram',Technology:'technology'}[value];
        if (kind) {entry.value='';filter.value=kind;filter.focus({preventScroll:true});}
        else {entry.value=value;entry.focus({preventScroll:true});}
        change();
      });
    }
    const results=el('div','topic-results'),more=el('button','study-small');
    results.id='matching-examples';
    for (const control of [entry,filter,more]) control.setAttribute('aria-controls',results.id);
    const footer=el('div','found-info');
    const broader=courseSearch(entry);
    footer.append(intro,count,reset,broader);
    form.append(label,filter);
    const brief=el('div','challenge-brief');
    brief.append(icon('challenge'),el('span','','Pick a starting value. Work out two numbers, make a decision, then compare all three cases.'));
    tools.append(form,footer,brief,results,more);
    review.querySelector('.review-links').before(tools);
    const go=link('#examples','Find an example','study-text-link jump-examples');
    go.prepend(icon('search'));
    go.addEventListener('click',()=>requestAnimationFrame(()=>entry.focus({preventScroll:true})));
    main.querySelector('#find-your-week .home-title').append(go);
    const params=new URL(location.href).searchParams;
    entry.value=(params.get('topic')||'').slice(0,140);
    if (Object.hasOwn(namesByKind,params.get('activity'))) filter.value=params.get('activity');
    project=window.laeStudy.groupBoard?.(library,startingValue);
    const requested=project && /^(?:[1-9]|1[0-2])$/.test(params.get('board'))?Number(params.get('board')):0;
    if (requested) {entry.value='';filter.value='challenge';}
    let matches=[], directory=false;
    function paint(move=false) {
      const first=results.children.length;
      const batch=directory?12:6;
      results.classList.toggle('case-directory',directory);
      brief.hidden=!directory||!matches.length;
      for (const item of matches.slice(first,first+batch)) {
        if (directory) {
          results.append(caseChoices(+item.lesson.slice(-2)-1,item,library[item.lesson].challenge));
          continue;
        }
        const a=link(item.href,'','topic-result');
        const kind=el('span','found-kind',namesByKind[item.kind]);
        const badge=icon(({lab:'lab',scene:'route',diagram:'figures',challenge:'challenge',technology:'technology'})[item.kind]||'pen');
        kind.prepend(badge);
        a.dataset.type=item.kind;
        a.append(kind,el('strong','',item.title),el('span','found-week',item.label+' · '+item.topic),icon('forward'));
        results.append(a);
      }
      const remaining=matches.length-results.children.length;
      results.hidden=!matches.length;more.hidden=!remaining;
      more.textContent='Show '+Math.min(remaining,batch)+' more';
      if (move) results.children[first]?.focus();
    }
    function search() {
      const query=normal(entry.value).replace(/\bchallenges?\s+0*(\d+)\b/g,'challenge week $1');
      const active=!!(entry.value.trim()||filter.value);
      // Typing “weekly challenges” should open the same three links per
      // week as the shortcut. Keep the reader's chosen type filter intact.
      directory=filter.value==='challenge'||(!filter.value&&/\bchallenges?\b/.test(query));
      const week=query.match(/\b(?:week|wk|w)\s*0*(\d+)\b/);
      const terms=query.replace(/\b(?:week|wk|w)\s*0*(\d+)\b/,'').split(/\s+/).filter(Boolean);
      matches=active&&!!(query||filter.value)?examples.filter(item=>
        (!directory||item.kind==='challenge')&&
        (!filter.value||item.kind===filter.value)&&(!week||item.label==='Week '+week[1])&&
        terms.every(t=>item.terms.includes(t))):[];
      const score=item=>terms.reduce((sum,t)=>sum+(item.headline.includes(t)?2:0),0)+
        (terms.length&&item.kind==='lab'?1:0);
      matches.sort((a,b)=>score(b)-score(a));
      const elsewhere=!!terms.length&&typeof window.quartoOpenSearch==='function';
      broader.hidden=!elsewhere;
      count.textContent=!active?'':matches.length?(matches.length+' '+(matches.length===1?'match':'matches')):
        filter.value?'No matches of this type. Try all types.':elsewhere?'No matching examples.':'No matches. Try another term.';
      count.classList.toggle('no-matches',active&&!matches.length);
      intro.hidden=active;reset.hidden=!active;
      results.replaceChildren();paint();
    }
    function change() {
      const url=new URL(location.href);
      url.searchParams.delete('topic');url.searchParams.delete('activity');
      if (['challenge','diagram','technology'].includes(filter.value)) {url.searchParams.set('activity',filter.value);url.hash='examples';}
      if (url.href!==location.href) history.replaceState(history.state,'',url);
      search();
    }
    function clear() {entry.value='';filter.value='';change();entry.focus({preventScroll:true});}
    reset.addEventListener('click',clear);
    entry.addEventListener('input',change);
    filter.addEventListener('change',change);
    more.addEventListener('click',()=>paint(true));
    entry.addEventListener('keydown',e=>{
      if (e.key==='Enter'&&matches.length) {e.preventDefault();results.querySelector('a')?.focus();}
      if (e.key==='Escape'&&!reset.hidden) {e.preventDefault();clear();}
    });
    search();
    if (requested) project(requested);
    window.laeStudy.returnToSearch(results,entry,
      ()=>({kind:filter.value,items:results.childElementCount}),
      saved=>{
        if (Object.hasOwn(namesByKind,saved.kind)) filter.value=saved.kind;
        search();
        const until=Math.min(matches.length,saved.items);
        while (results.childElementCount<until) paint();
      });
  }
  function progress() {
    const saved=checklist();
    const items=[...main.querySelectorAll('.first-pages li')];
    items.forEach((li,i)=>{
      const checked=saved.has(route[i]);
      li.classList.toggle('is-done',checked);
      li.firstElementChild.setAttribute('aria-label',titles[i]+(checked?', completed':''));
    });
    const i=route.findIndex(key=>!saved.has(key));
    const start=main.querySelector('#begin-orient');
    start.firstChild.textContent=i<0?'Revisit Orient ':saved.size?'Resume Orient ':'Start Orient ';
    start.href=(route[i]||route[0])+'.html';
  }
  ready(()=>{delivery();finder();catalogue();progress();harbour();});
  window.addEventListener('pageshow',progress);
  window.addEventListener('storage',e=>{if(!e.key||e.key===saveKey)progress();});
})();
