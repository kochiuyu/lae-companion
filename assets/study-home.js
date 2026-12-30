/* Homepage. The 5 + 8 + 15 example is the same clinic trip as Orient. */
(() => {
  'use strict';
  const {main,el,link,data,week,ready,icon,route,titles,topics,choose,checklist,saveKey} = window.laeStudy;
  function harbour() {
    const art=main.querySelector('#hk-sunset');
    if (!art || !art.animate) return;
    const preference=matchMedia('(prefers-reduced-motion:reduce)');
    const directory='https://kochiuyu.github.io/harbour-dispatch/dist/simulations/';
    const scenes=[
      {id:'medical',label:'Delivery',title:'Medical delivery',sky:'sunset',seconds:32,draw:medical,
        path:'time-critical-delivery',map:true,
        question:'If the van takes too long, is the flight worth paying for?',
        desc:'A drone carries a medical sample across Victoria Harbour to a rooftop pad. A van waits to take it to the lab.',
        icon:'M4 8 12 4l8 4v11l-8 4-8-4ZM4 8l8 4 8-4M12 12v11M8 6l8 4M15 16l3-1m-1.5-1v3'},
      {id:'fire',label:'Fire drill',title:'High-rise fire drill',sky:'day',seconds:16,draw:fire,
        path:'harbour-fire-rescue',
        question:'How much should a city spend to keep a rescue drone on standby?',
        desc:'In a simulated training exercise a drone sprays water at a burning window. The flames die down as the window cools.',
        icon:'M12 22C4 22 2 14 7 8q0 3 2 4C8 7 14 6 12 2c6 3 10 11 7 16-1 2-4 4-7 4ZM10 21q-3-4 3-8 4 6 0 9'},
      {id:'show',label:'Light show',title:'Victoria Harbour light show',sky:'night',seconds:20,draw:show,
        path:'harbour-light-show',
        question:'Is a clearer view worth the cost of delaying the show by 15 minutes?',
        desc:'At night, 186 points of light form a bauhinia, then a traditional sailing junk above the harbour.',
        icon:'M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9ZM18 2q0 4 4 4-4 0-4 4 0-4-4-4 4 0 4-4ZM19 16v5m-2.5-2.5h5'},
      {id:'rescue',label:'Rescue',title:'Lion Rock rescue',sky:'day',seconds:18,draw:rescue,
        path:'mountain-rescue',
        question:'Would you pay for another search drone or a second ground team?',
        desc:'A scout drone locates a hiker on Lion Rock. A ground team follows the trail to reach them.',
        icon:'M2 20 10 5l8 15H2Zm12-8 3-5 6 13h-5M6 13l4-1 3 2 1-1'},
      {id:'taxi',label:'Air taxi',title:'Airport air taxi',sky:'day',seconds:18,draw:taxi,
        path:'harbour-air-taxi',
        question:'Would a lower fare fill enough seats to earn more profit?',
        desc:'A passenger air taxi lands on a rooftop pad, pauses, then rises vertically before flying away.',
        icon:'M10 11 3 8v3l6 4 1 2h4l1-2 6-4V8l-7 3c0-8-4-8-4 0ZM4 9V5m16 4V5M1 5h6m10 0h6M9 21l3-1 3 1m-3-1v-3'},
      {id:'space',label:'Airspace',title:'Shared airspace',sky:'sunset',seconds:18,draw:space,
        path:'shared-corridors',map:true,
        question:'Two flights need the same crossing. Who should wait, and who bears the cost?',
        desc:'An inspection drone waits at a crossing while a medical delivery passes. It moves on when the route clears.',
        icon:'M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 3-2m6-8q1-2 3-2h3m-3-3 3 3-3 3'}
    ];
    const byID=id=>art.querySelector('#hk-'+id);
    const toggle=el('button','harbour-toggle');
    toggle.setAttribute('aria-controls',art.id);
    art.closest('.harbour').append(toggle);
    const dock=el('section','mission-dock study-ui');
    dock.setAttribute('aria-label','Harbour Dispatch missions');
    const picker=el('div','mission-picker');
    picker.setAttribute('role','group');
    picker.setAttribute('aria-label','Choose a skyline mission');
    const bar=el('span','mission-progress');
    const auto=el('button','mission-auto','Auto tour');
    auto.title='Show each mission in turn. Picking a mission keeps it on screen.';
    const details=el('div','mission-details');
    const name=el('strong','mission-name');
    const question=el('span','mission-question');
    const action=link('#','','mission-link');
    action.target='_blank';
    action.rel='noopener';
    details.append(name,question,action);
    dock.append(picker,auto,details);
    main.querySelector('.home-body').prepend(dock);
    const requested=new URL(location.href).searchParams.get('mission');
    const first=scenes.findIndex(item=>item.id===requested);
    let current=-1, paused=preference.matches, inView=true;
    let touring=!paused && first===-1, timer=null;
    const animations=[];
    const buttons=scenes.map((item,i)=>{
      const b=el('button','mission-choice',item.label);
      b.dataset.mission=item.id;
      b.setAttribute('aria-controls',art.id);
      b.title=item.title;
      const image=icon('play');
      image.firstElementChild.setAttribute('d',item.icon);
      b.prepend(image);
      b.addEventListener('click',()=>chooseScene(i));
      b.addEventListener('keydown',e=>{
        const next={ArrowLeft:(i+scenes.length-1)%scenes.length,ArrowRight:(i+1)%scenes.length,Home:0,End:scenes.length-1}[e.key];
        if (next===undefined || e.altKey || e.ctrlKey || e.metaKey) return;
        e.preventDefault();
        chooseScene(next);
        buttons[next].focus({preventScroll:true});
      });
      picker.append(b);
      return b;
    });

    // All motion, including the tour indicator, shares the same pause policy.
    function loop(target,seconds,frames,options={}) {
      const node=typeof target==='string'?byID(target):target;
      const effect=node.animate(frames,{duration:seconds*1000,iterations:Infinity,...options});
      animations.push(effect);
      if (paused || document.hidden || !inView) {effect.pause();effect.currentTime=0;}
      return effect;
    }
    function sync() {
      const run=!paused && inView && !document.hidden;
      for (const motion of animations) {
        if (run && motion.playState==='paused') motion.play();
        if (!run && motion.playState==='running') motion.pause();
      }
      // Never switch destinations while someone is about to follow the link.
      if (timer) {
        const hold=action.matches(':focus,:hover,:active');
        if (run && !hold && timer.playState==='paused') timer.play();
        if ((!run || hold) && timer.playState==='running') timer.pause();
      }
      toggle.toggleAttribute('data-paused',paused);
      toggle.title=paused?'Play animation':'Pause animation';
      toggle.setAttribute('aria-label',toggle.title);
      auto.setAttribute('aria-pressed',String(touring));
    }
    function cancelTour() {
      if (timer) {timer.onfinish=null;timer.cancel();timer=null;}
      bar.remove();
    }
    function chooseScene(i) {
      touring=false;
      render(i);
    }
    function render(i) {
      cancelTour();
      for (const motion of animations.splice(0)) motion.cancel();
      current=i;
      const item=scenes[i], group=byID(item.id);
      art.dataset.scene=item.id;
      art.dataset.sky=item.sky;
      toggle.classList.toggle('mission-low',item.id!=='medical' && item.id!=='taxi');
      const visible=(id,yes)=>byID(id).setAttribute('display',yes?'inline':'none');
      scenes.forEach((s,j)=>{
        visible(s.id,i===j);
        buttons[j].setAttribute('aria-pressed',String(i===j));
      });
      for (const sky of ['day','night']) {
        visible(sky,item.sky===sky);
        visible(sky+'-wash',item.sky===sky);
      }
      visible('roof',i===0||item.id==='taxi');
      visible('van',i===0);
      visible('central',item.id!=='rescue');
      visible('central-light',item.id!=='rescue');
      visible('haze',item.sky==='sunset');
      visible('swifts',item.sky!=='night');
      byID('title').textContent=item.title;
      byID('desc').textContent=item.desc;
      name.textContent=item.title;
      question.textContent=item.question;
      action.href=directory+item.path+'/index.html';
      const label=item.map?'Explore map':'Play simulation';
      action.replaceChildren(document.createTextNode(label+' '),el('span','','↗'));
      action.setAttribute('aria-label',label+' for '+item.title+' (opens in a new tab)');
      background(item);
      item.draw({art,group,loop});
      if (touring) {
        buttons[i].append(bar);
        timer=bar.animate({transform:['scaleX(0)','scaleX(1)']},{duration:item.seconds*1000,fill:'forwards'});
        timer.onfinish=()=>{if(touring && current===i)render((i+1)%scenes.length);};
      }
      sync();
    }
    toggle.addEventListener('click',()=>{paused=!paused;sync();});
    auto.addEventListener('click',()=>{
      touring=!touring;
      if (touring) {paused=false;render(current);}
      else {cancelTour();sync();}
    });
    for (const event of ['focus','blur','pointerenter','pointerleave']) action.addEventListener(event,sync);
    preference.addEventListener('change',()=>{
      if (preference.matches) {paused=true;touring=false;cancelTour();sync();}
    });
    document.addEventListener('visibilitychange',sync);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync();}).observe(art);
    }
    const opacity=points=>points.map(([offset,value])=>({offset,opacity:value}));
    render(Math.max(first,0));

    function spinScout(loop) {
      for (const [i,blade] of [...art.querySelectorAll('.scout-blade')].entries()) {
        loop(blade,.23,[{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],
          {direction:i===0||i===3?'normal':'reverse',delay:-i*.06});
      }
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

    function spinCourier(loop) {
      for (const [i,blade] of [...art.querySelectorAll('.hk-blade')].entries()) {
        loop(blade,.23,[{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],
          {direction:i===0||i===3?'normal':'reverse',delay:-i*.06});
      }
    }

    function medical({loop}) {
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
      loop('cargo',trip,opacity([[0,1],[.52,1],[.521,0],[.9,0],[.901,1],[1,1]]));
      loop('received',trip,opacity([[0,0],[.519,0],[.52,1],[.625,1],[.648,0],[1,0]]));
      // The sample disappears into the receiving hatch as the drone climbs.
      loop('received',trip,[
        {offset:0,transform:'none'},{offset:.617,transform:'none'},
        {offset:.65,transform:'translateY(72px) scaleY(0)'},{offset:1,transform:'translateY(72px) scaleY(0)'}
      ]);
      loop('shadow',trip,opacity([[0,0],[.345,0],[.46,.35],[.5,.6],[.54,.6],[.635,0],[1,0]]));
      spinCourier(loop);
    }

    function background(item) {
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
      if (item.sky!=='night') loop(item.sky==='day'?'clouds':'cirrus',38,{transform:['translateX(-24px)','translateX(57px)']},sway);
      if (item.sky!=='night') loop('swifts',18,{transform:['translate(-15px,4px)','translate(66px,-14px)']},sway);
      loop('wheel',110,{transform:['rotate(0deg)','rotate(360deg)']});
      loop('quay',3.6,{opacity:[.52,1]},sway);
      loop('beacons',2.1,{opacity:[.2,1]},sway);
      if (item.id==='medical'||item.id==='taxi') loop('pad',1.6,{opacity:[.52,1]},sway);
      loop('glints',2.7,{opacity:[1,.46],transform:['translate(-6px,0)','translate(7px,2px)']},sway);
      loop('ripples',1.9,{opacity:[.47,1],transform:['translate(10px,1px)','translate(-9px,-1px)']},sway);
    }

    function fire({art,group,loop}) {
      const drill=16;
      const sway={direction:'alternate',easing:'ease-in-out'};
      for (const [i,rotor] of [...group.querySelectorAll('.hk-fire-rotor')].entries()) {
        loop(rotor,.25,{transform:['rotate(0deg)','rotate(360deg)']},
          {direction:i===0||i===3?'normal':'reverse',delay:-i*.04});
      }
      loop('fire-hover',4,{transform:['translate(-6px,-5px)','translate(8px,7px)']},sway);
      loop('fire-aim',2,{transform:['rotate(-1.4deg)','rotate(1.4deg)']},sway);
      loop('fire-streaks',.5,{strokeDashoffset:['0','-82']});
      loop('fire-splash',.5,{transform:['scale(.68)','scale(1.23)'],opacity:[1,.1]});
      loop('fire-flare',1,{transform:['scale(1,.92) skewX(-3deg)','scale(.96,1.03) skewX(2deg)']},sway);
      loop('fire-plume',4,{transform:['skewX(0deg)','skewX(9deg)']},sway);
      // Lower the flames first. The smoke and spray clear before the next drill.
      loop('fire-burn',drill,[
        {offset:0,opacity:1,transform:'scale(1)'},
        {offset:.2,opacity:1,transform:'scale(1)'},
        {offset:.44,opacity:.85,transform:'scale(.8,.56)'},
        {offset:.62,opacity:0,transform:'scale(.37,.09)'},
        {offset:.84,opacity:0,transform:'scale(.37,.09)'},
        {offset:1,opacity:1,transform:'scale(1)'}
      ]);
      const fade=stops=>stops.map(([offset,opacity])=>({offset,opacity}));
      loop('fire-haze',drill,fade([[0,1],[.28,.9],[.69,0],[.86,0],[1,1]]));
      loop('fire-cooled',drill,fade([[0,0],[.42,0],[.66,.74],[.8,.74],[.91,0],[1,0]]));
      loop('fire-jet',drill,fade([[0,1],[.62,1],[.68,0],[.935,0],[.965,1],[1,1]]));
    }

    function show({art,group,loop}) {
      // One curved petal, its filament and the five lights at its heart.
      // Rotate the group five times around a single central drone.
      const petal=[
        [-12,-16],[-21,-24],[-28,-33],[-34,-44],[-38,-55],[-41,-67],[-41,-79],[-40,-91],
        [-36,-102],[-30,-112],[-22,-121],[-13,-129],[-2,-134],[9,-138],[21,-140],[33,-141],
        [45,-141],[37,-131],[33,-118],[33,-105],[35,-91],[37,-78],[35,-65],[27,-54],
        [16,-47],[9,-39],[3,-30],[-3,-21],[-14,-33],[-20,-48],[-21,-63],[-15,-78],
        [0,-83],[10,-91],[6,-103],[-6,-103],[-10,-91]
      ];
      // One destination [x,y,colour] per drone. The matching was calculated
      // once by minimising total squared travel. Sharing the same easing
      // preserves spacing between neighbours throughout the change of scene.
      const junk=[
        [495,148,1],[460,156,0],[462,143,0],[466,129,0],[470,116,0],[420,105,0],[422,91,0],
        [411,83,0],[425,79,0],[489,80,0],[497,69,0],[507,59,0],[518,50,0],[529,43,0],
        [541,36,0],[554,31,0],[564,30,0],[561,44,0],[557,57,0],[555,71,0],[553,84,0],
        [552,98,0],[553,112,0],[554,126,0],[533,107,1],[543,144,1],[527,145,1],[511,147,1],
        [479,149,1],[490,112,1],[475,103,0],[504,110,1],[519,109,1],[538,75,1],[525,78,1],
        [512,80,1],[481,91,0],[565,165,0],[560,153,0],[556,139,0],[606,139,0],[612,127,0],
        [620,116,0],[630,106,0],[641,99,0],[653,93,0],[666,89,0],[664,102,0],[663,116,0],
        [663,129,0],[674,168,0],[683,178,0],[712,189,2],[703,201,2],[695,194,2],[691,214,2],
        [672,181,0],[679,199,2],[662,202,2],[645,185,0],[632,188,0],[620,166,1],[602,179,0],
        [569,191,0],[571,178,0],[601,165,0],[602,152,0],[628,138,1],[635,165,1],[650,164,1],
        [658,183,0],[668,156,0],[665,143,0],[643,136,1],[555,190,0],[578,190,0],[605,192,0],
        [618,190,0],[628,208,2],[645,206,2],[680,226,2],[669,239,2],[713,278,3],[729,281,3],
        [744,288,3],[698,282,3],[685,292,3],[671,300,3],[655,301,3],[640,296,3],[550,297,3],
        [625,288,3],[594,278,3],[578,281,3],[564,288,3],[535,302,3],[557,258,2],[540,258,2],
        [574,258,2],[560,215,2],[543,216,2],[542,189,0],[577,214,2],[594,213,2],[611,211,2],
        [626,258,2],[609,258,2],[592,258,2],[610,281,3],[643,258,2],[657,252,2],[528,189,0],
        [526,216,2],[509,217,2],[523,258,2],[506,258,2],[519,300,3],[504,293,3],[489,286,3],
        [474,279,3],[430,295,3],[415,301,3],[399,301,3],[384,296,3],[369,289,3],[354,282,3],
        [323,281,3],[309,290,3],[338,278,3],[387,255,2],[374,244,2],[361,233,2],[348,222,2],
        [390,210,2],[424,213,2],[441,214,2],[458,215,2],[475,216,2],[500,187,0],[492,217,2],
        [489,258,2],[472,258,2],[455,258,2],[438,258,2],[421,258,2],[403,258,2],[444,286,3],
        [458,279,3],[487,186,0],[459,184,0],[440,187,0],[412,187,0],[407,212,2],[373,208,2],
        [356,205,2],[335,211,2],[339,203,2],[322,200,2],[341,184,0],[343,170,0],[347,156,0],
        [352,143,0],[359,130,0],[367,118,0],[387,98,0],[376,108,0],[398,90,0],[392,126,1],
        [405,124,1],[420,120,0],[421,134,0],[423,148,0],[411,157,1],[427,162,0],[459,170,0],
        [473,185,0],[433,175,0],[427,187,0],[398,186,0],[384,186,0],[397,157,1],[382,157,1],
        [368,157,1],[355,185,0],[370,185,0],[514,188,0]
      ];
      const colours=['#ff476d','#ff9954','#ffda71','#42edff'];
      const fleet=group.querySelector('#hk-show-fleet');
      const seconds=20;
      const pose=(x,y,fill)=>({transform:'translate('+x+'px,'+y+'px)',fill});
      for (const [i,[x,y,colour]] of junk.entries()) {
        const p=i%petal.length;
        const angle=Math.floor(i/petal.length)*2*Math.PI/5;
        const [u,v]=i===junk.length-1?[0,0]:petal[p];
        const a=Math.round(521+u*Math.cos(angle)-v*Math.sin(angle));
        const b=Math.round(166+u*Math.sin(angle)+v*Math.cos(angle));
        const bloom=pose(a,b,!(u||v)||p>=32?'#ffda71':p>=28?'#fff4de':'#ff529f');
        const sail=pose(x,y,colours[colour]);
        let lamp=fleet.children[i];
        if (!lamp) {
          lamp=document.createElementNS(art.namespaceURI,'use');
          lamp.setAttribute('href','#hk-show-bulb');
          lamp.setAttribute('transform','translate('+a+' '+b+')');
          lamp.setAttribute('fill',bloom.fill);
          fleet.append(lamp);
        }
        // Each shape holds for six seconds. A soft crest of light moves
        // across the petals and down the sails during the two holds.
        const brush=.065+(a-390)/2700;
        const sheen=.535+(b-25)/2750;
        loop(lamp,seconds,[
          {offset:0,...bloom},
          {offset:brush-.04,...bloom},
          {offset:brush,...bloom,fill:'#fff2e6'},
          {offset:brush+.04,...bloom},
          {offset:.23,...bloom,easing:'ease-in-out'},
          {offset:.43,...sail},
          {offset:sheen-.04,...sail},
          {offset:sheen,...sail,fill:'#fff3d1'},
          {offset:sheen+.04,...sail},
          {offset:.73,...sail,easing:'ease-in-out'},
          {offset:.93,...bloom},
          {offset:1,...bloom}
        ]);
      }
      const sway={direction:'alternate',easing:'ease-in-out'};
      loop(fleet,5,{transform:['translate(0,2px)','translate(5px,-3px)']},sway);
      loop('show-glow',5,{opacity:[.64,1]},sway);
      loop('show-water',seconds,[
        {offset:0,stroke:'#ff80c6'},{offset:.23,stroke:'#ff80c6'},
        {offset:.43,stroke:'#ffba71'},{offset:.73,stroke:'#ffba71'},
        {offset:.93,stroke:'#ff80c6'},{offset:1,stroke:'#ff80c6'}
      ]);
      loop('show-water',2.5,{transform:['translate(-6px,0)','translate(7px,2px)'],opacity:[.44,.77]},sway);
      loop('show-wake',2,{transform:['translate(8px,2px)','translate(-8px,0)'],opacity:[.24,.58]},sway);
    }

    function rescue({loop}) {
      spinScout(loop);
      const sway={direction:'alternate',easing:'ease-in-out'};
      loop('rescue-flight',9,{transform:['translate(474px,124px)','translate(446px,100px)']},sway);
      loop('rescue-beam',18,[
        {offset:0,transform:'rotate(-63deg)'},{offset:.12,transform:'rotate(-63deg)',easing:'ease-in-out'},
        {offset:.34,transform:'rotate(12deg)',easing:'ease-in-out'},
        {offset:.61,transform:'rotate(-61deg)'},{offset:1,transform:'rotate(-63deg)'}
      ]);
      for(const id of ['rescue-lock','rescue-ping']) {
        loop(id,18,[{offset:0,opacity:1},{offset:.11,opacity:1},{offset:.15,opacity:0},
          {offset:.59,opacity:0},{offset:.62,opacity:1},{offset:1,opacity:1}]);
      }
      loop('rescue-wave',.6,{transform:['rotate(-42deg)','rotate(8deg)']},sway);
      loop('rescue-team',18,[
        {offset:0,transform:'translate(575px,449px)'},{offset:.3,transform:'translate(640px,434px)'},
        {offset:.52,transform:'translate(722px,411px)'},{offset:.67,transform:'translate(771px,390px)'},
        {offset:.72,transform:'translate(762px,376px)'},{offset:.81,transform:'translate(709px,368px)'},
        {offset:.88,transform:'translate(693px,367px)'},{offset:.96,transform:'translate(575px,449px)'},
        {offset:1,transform:'translate(575px,449px)'}
      ]);
      loop('rescue-team',18,[{offset:0,opacity:1},{offset:.81,opacity:1},{offset:.88,opacity:0},
        {offset:.96,opacity:0},{offset:1,opacity:1}]);
      loop('rescue-step',.3,{transform:['translateY(-2px)','translateY(1px)']},sway);
    }

    function taxi({art,group,loop}) {
      // Approach, settle, lift vertically, then accelerate out over the bay.
      // The wheels are 64 units below the origin. At 75% scale they touch y=526.
      const trip=18, route=[];
      function point(offset,x,y,size,pitch) {
        route.push({offset,transform:'translate('+x+'px,'+y+'px) scale('+size+') rotate('+pitch+'deg)'});
      }
      let start=[0,484,145,1.11,1.5];
      point(...start);
      function curve(end,cx,cy,dx,dy) {
        for (let step=1;step<=16;step++) {
          const t=step/16, u=1-t, ease=t*t*(3-2*t);
          const arc=(index,a,b)=>u*u*u*start[index]+3*u*t*(u*a+t*b)+t*t*t*end[index];
          point(step===16?end[0]:start[0]*u+end[0]*t,arc(1,cx,dx),arc(2,cy,dy),
            start[3]+ease*(end[3]-start[3]),start[4]+ease*(end[4]-start[4]));
        }
        start=end;
      }
      curve([.17,710,180,.97,3],571,145,648,152);
      curve([.26,800,292,.81,-2],743,195,786,243);
      curve([.36,823,445,.75,0],816,346,823,412);
      curve([.41,823,478,.75,0],823,461,823,478);
      start=[.5,823,478,.75,0];
      point(...start);
      curve([.61,823,289,.77,-2],823,478,823,389);
      curve([.74,1000,121,.7,-5],823,171,879,121);
      curve([.81,1300,100,.55,-2],1065,121,1189,108);
      // Reset beyond the edges, including on ultra-wide displays.
      start=[.811,-234,107,.73,0];
      point(...start);
      curve([1,484,145,1.11,1.5],204,112,386,145);
      loop('taxi-route',trip,route);
      loop('taxi-route',trip,[{offset:0,opacity:1},{offset:.76,opacity:1},
        {offset:.81,opacity:0},{offset:.811,opacity:0},{offset:.82,opacity:1},{offset:1,opacity:1}]);
      loop('taxi-shadow',trip,[{offset:0,opacity:0},{offset:.26,opacity:0},
        {offset:.41,opacity:1},{offset:.5,opacity:1},{offset:.61,opacity:0},{offset:1,opacity:0}]);
      for (const [i,blade] of [...group.querySelectorAll('.hk-taxi-blade')].entries()) {
        loop(blade,.225,{transform:['rotate(0deg)','rotate(360deg)']},
          {direction:i===0||i===3?'normal':'reverse',delay:-i*.051});
      }
    }

    function space({loop}) {
      spinScout(loop);
      spinCourier(loop);
      // Two operators need one crossing. The inspection flight waits until the
      // other vehicle has passed the marked area before it enters the corridor.
      const fly=(id,points,right)=>loop(id,18,points.map(([offset,x,opacity=1])=>{
        const y=206+(x-616)*(right?1:-1)*118/324;
        return {offset,opacity,transform:'translate('+x+'px,'+y+'px) scale('+(right ? .72 : .8)+')'};
      }));
      fly('space-first',[[0,352],[.08,352],[.20,460],[.42,862],[.47,940],
        [.52,940],[.56,940,0],[.86,352,0],[.93,352],[1,352]],true);
      fly('space-second',[[0,881],[.08,881],[.18,820],[.47,820],[.52,805],
        [.76,380],[.84,292],[.86,292],[.9,292,0],[.94,881,0],[1,881]],false);
      loop('space-zone',18,[
        {offset:0,stroke:'#ffd072',fill:'#f28a45'},
        {offset:.425,stroke:'#ffd072',fill:'#f28a45'},
        {offset:.46,stroke:'#7fffe2',fill:'#26d8ca'},
        {offset:.86,stroke:'#7fffe2',fill:'#26d8ca'},
        {offset:.93,stroke:'#ffd072',fill:'#f28a45'},
        {offset:1,stroke:'#ffd072',fill:'#f28a45'}
      ]);
      loop('space-hand',4,{transform:['rotate(0deg)','rotate(360deg)']});
      loop('space-hold',18,[{offset:0,opacity:1},{offset:.42,opacity:1},
        {offset:.44,opacity:0},{offset:.95,opacity:0},{offset:1,opacity:1}]);
      loop('space-go',18,[{offset:0,opacity:0},{offset:.44,opacity:0},{offset:.46,opacity:1},
        {offset:.56,opacity:1},{offset:.61,opacity:0},{offset:1,opacity:0}]);
    }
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
