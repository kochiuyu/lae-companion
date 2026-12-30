/* Optional classroom technology. A sibling dialog leaves the underlying
   slide, answer reveal, notes, clicker position and active inputs untouched. */
(() => {
  'use strict';
  const block = document.getElementById('flight-index');
  if (!block || !window.laeFlightModels) return;
  const {items,symbols} = JSON.parse(block.textContent);
  const models=window.laeFlightModels;
  const onSlide=new Map(items.map(item=>[item.slide,item]));
  const initial=new URLSearchParams(location.search);
  const el=(tag,cls,value)=>{
    const node=document.createElement(tag);
    if(cls)node.className=cls;
    if(value!=null)node.textContent=value;
    return node;
  };
  const one=(host,sel)=>host.querySelector(sel);
  const all=(host,sel)=>Array.from(host.querySelectorAll(sel));
  const attr=(node,key,value)=>{
    if(node.getAttribute(key)!==String(value))node.setAttribute(key,value);
  };
  const text=(node,value)=>{if(node.textContent!==String(value))node.textContent=value;};
  const week=item=>item.page==='howto'?'Orient':'Week '+Number(item.page.slice(-2));
  const weekName=week(items[0]);
  const click=(cls,title,action,label)=>{
    const b=el('button',cls,title);b.type='button';
    if(label)b.setAttribute('aria-label',label);
    b.addEventListener('click',action);
    return b;
  };
  const link=(url,label,cls='',newTab=false)=>{
    const a=el('a',cls,label);a.href=url;
    if(newTab){a.target='_blank';a.rel='noopener noreferrer';}
    return a;
  };
  const focus=n=>n?.focus({preventScroll:true});
  const htmlName=item=>item.page+'.html';
  const publicLink=item=>'https://kochiuyu.github.io/lae-companion/'+htmlName(item)+'?tech='+item.id;
  const markURL=key=>{
    const u=new URL(location.href);
    if(key)u.searchParams.set('tech',key);else u.searchParams.delete('tech');
    // Some file viewers allow the activity but disallow changing the address.
    try {history.replaceState(history.state,'',u);}catch(e){if(location.protocol!=='file:')throw e;}
  };
  const keys=['ArrowRight','ArrowLeft','PageDown','PageUp'];
  let deck,active,trigger,session;
// Load the guide's local renderer once, on demand. The deck and its diagram
// are usable throughout loading, offline and without WebGL.
const source=document.currentScript?.src||document.baseURI;
const library=new URL('study-technology.js?v=91dbcc628ad0',source);
const pref=matchMedia('(prefers-reduced-motion:reduce)');
let stageRequest,sharedRenderer,quiet=pref.matches,broken=false;
let selectedView='3d';
const clamp=(n,low,high)=>Math.max(low,Math.min(high,n));
const watchMotion=()=>{quiet=pref.matches;session?.stage?.motion()};
pref.addEventListener?.('change',watchMotion);
function requestStage(){
  if(!stageRequest)stageRequest=new Promise((resolve,reject)=>{
    if(broken){reject();return}
    const file=document.createElement('script');
    file.src=library.href;
    file.onload=()=>{if(window.laeStageFactory)resolve(window.laeStageFactory);else {stageRequest=null;reject()}};
    file.onerror=()=>{stageRequest=null;reject()};
    document.head.append(file)
  });
  return stageRequest;
}
function renderer(){
  if(broken)throw Error('WebGL inactive');
  if(!sharedRenderer){
    const T=window.THREE,canvas=document.createElement('canvas');
    const settings={alpha:true,antialias:true,powerPreference:'default'};
    const context=canvas.getContext('webgl2',settings)||canvas.getContext('webgl',settings);
    if(!context){broken=true;throw Error('WebGL unavailable')}
    sharedRenderer=new T.WebGLRenderer({...settings,canvas,context});
    sharedRenderer.setClearColor(0,0);sharedRenderer.outputColorSpace=T.SRGBColorSpace;
    sharedRenderer.debug.onShaderError=()=>{throw Error('Model shader unavailable')};
    canvas.addEventListener('webglcontextlost',()=>{broken=true;session?.stage?.fallback()})
  }
  return sharedRenderer
}
const make=(tag,cls,parent,label)=>{const n=el(tag,cls,label);parent.append(n);return n};
function button(parent,title,handler,unused,label){
  const node=click('',label,handler,title);node.title=title;parent.append(node);return node
}
const help3d={
  drone:'Select a numbered part. Drag the background to rotate.',
  lift:'Drag the mint handle to tilt the drone.',
  sensors:'Drag the divider to compare the scan with the photo.',
  vertiport:'Choose a numbered location. Drag to turn the model.',
  traffic:'Drag booking B. Move the clock to see which routes are active.',
  capacity:'Tap to cycle through stand counts. Choose the number of pads below.',
  mapping:'Drag the handle on frame B to change the overlap.',
  parcel:'Choose a handover method. Tap the drone to advance.',
  evtol:'Tap the aircraft to change phase. Drag to rotate.'
};
function markers(v,pins,labels,set){
  const {id,data,box}=v,s=data.s,watches=[];
  const sync=()=>watches.forEach(fn=>fn());
    const modes={
    lift:['angle',30,5,'Tilt the drone'],
    sensors:['reveal',100,1,'Move the scan divider'],
    traffic:['slot',12,1,'Move booking B'],
    mapping:['overlap',30,5,'Move photo B'],
    parcel:['step',3,1,'Lower the parcel or retract the hook']
  };
  const spec=modes[id];
  if(!pins.length&&!spec){v.sync=sync;return}
  const marks=make('div','mt-marks',v.box);
  let buttons=[],hold=null;
  if(pins.length){
    buttons=pins.map((name,j)=>{
      const btn=button(marks,(j+1)+' · '+name,()=>set('step',j),null,String(j+1));
      btn.classList.add('mt-marker');
      watches.push(()=>attr(btn,'aria-pressed',s.step===j));
      return btn
    })
  }else{
    const [key,max,step,caption]=spec,vertical=id==='parcel';
    const grip=make('div','mt-handle'+(vertical?' mt-vertical':''),marks);
    buttons=[grip];grip.tabIndex=0;
    grip.title=caption+(vertical?' · Drag up or down':' · Drag left or right');
    attr(grip,'role','slider');attr(grip,'aria-label',caption);
    attr(grip,'aria-orientation',vertical?'vertical':'horizontal');
    attr(grip,'aria-valuemin',0);attr(grip,'aria-valuemax',max);
    watches.push(()=>{
      attr(grip,'aria-valuenow',s[key]);
      attr(grip,'aria-valuetext',labels[key](s[key]));
    });
    const adjust=val=>set(key,clamp(step*Math.round(val/step),0,max));
    grip.addEventListener('keydown',e=>{
      const next={ArrowLeft:s[key]-step,ArrowDown:s[key]-step,ArrowRight:s[key]+step,ArrowUp:s[key]+step,Home:0,End:max}[e.key];
      if(next===undefined)return;
      e.stopPropagation();e.preventDefault();adjust(next)
    });
    let span=1;
    v.direction=(points,width,height)=>{
      const delta=points.length===3?(points[2].x-points[1].x):0;
      const floor=.32*width;
      span=vertical?Math.max(55,height*.23):Math.abs(delta)>floor?delta:(Math.sign(delta)||(id==='mapping'?-1:1))*floor;
    };
    grip.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      e.stopPropagation();
      const r=v.canvas.getBoundingClientRect();
      hold={pointer:e.pointerId,x:e.clientX,y:e.clientY,initial:s[key],length:span*(vertical?r.height/v.canvas.clientHeight:r.width/v.canvas.clientWidth)};
      grip.setPointerCapture(e.pointerId);grip.classList.add('mt-moving')
    });
    function drag(e,last){
      if(!hold||hold.pointer!==e.pointerId)return;
      const distance=vertical?e.clientY-hold.y:e.clientX-hold.x;
      if(Math.abs(distance)>3)hold.moved=true;
      if(hold.moved){
        // At the release stage the parcel stays down. Pull up to rewind the cable.
        if(vertical){
          if(hold.initial===2&&distance<-hold.length*.27)adjust(3);
          else if(hold.initial===3&&distance>hold.length*.2)adjust(2);
          else if(hold.initial<2)adjust(Math.min(2,hold.initial+distance/hold.length*2))
        }else adjust(hold.initial+distance/hold.length*max)
      }else if(last)adjust(s[key]<max?s[key]+step:0)
    }
    grip.addEventListener('pointermove',e=>drag(e,false));
    grip.addEventListener('pointerup',e=>drag(e,true));
    for(const type of ['pointercancel','lostpointercapture'])grip.addEventListener(type,()=>{hold=null;grip.classList.remove('mt-moving')});
  }
  v.sync=sync;
  // Attach the buttons to projected model positions. A short leader keeps a
  // fingertip clear of the actual part, even with the camera close to edge-on.
  v.overlay=(w,h)=>{
    const points=(v.coords||[]).map(p=>({x:(p.x+1)*w*.5,y:(1-p.y)*h*.5}));
    marks.hidden=!points.length;
    if(!points.length)return;
    if(spec)v.direction(points,w,h);
    const ctx=v.ctx,radius=(buttons[0].offsetWidth||32)/2;
    const edge=radius+5, bottom=h-edge-Math.min(42,h*.13);
    const clampPoint=(x,y)=>({x:clamp(x,edge,w-edge),y:clamp(y,edge,bottom)});
    const used=[],gap=radius*2+5;
    ctx.save();ctx.scale(v.canvas.width/w,v.canvas.height/h);
    for(const [i,b] of buttons.entries()){
      const p=points[i];if(!p)continue;
      const out=p.x<0||p.x>w||p.y<0||p.y>h;
      b.hidden=out&&!hold&&!spec;
      if(b.hidden)continue;
      let x=p.x,y=p.y;
      if(spec){
        if(id==='lift')y+=radius*1.7;
        if(id==='sensors')y-=radius*1.6;
        if(id==='traffic')y+=radius*1.3;
        if(id==='mapping')x+=radius*.93;
        if(id==='parcel')x+=radius*2.25
      }else{
        const a=Math.atan2(y-h*.49,x-w*.5);
        const distance=Math.max(radius*1.43,h*.103);
        x+=distance*Math.cos(a);y+=distance*Math.sin(a);
      }
      let c=clampPoint(x,y);
      const collides=q=>used.some(t=>Math.hypot(q.x-t.x,q.y-t.y)<gap);
      if(collides(c)){
        search:for(let j=1;j<=6;j++)for(let a=0;a<16;a++){
          const pos=clampPoint(x+j*gap*.54*Math.cos(a*.3927),y+j*gap*.54*Math.sin(a*.3927));
          if(!collides(pos)){c=pos;break search}
        }
      }
      used.push(c);
      b.style.transform='translate3d('+Math.round(c.x-radius)+'px,'+Math.round(c.y-radius)+'px,0)';
      if(Math.hypot(c.x-p.x,c.y-p.y)>radius+1){
        ctx.beginPath();ctx.moveTo(c.x,c.y);ctx.lineTo(p.x,p.y);
        ctx.lineWidth=3;ctx.strokeStyle='#041930b8';ctx.stroke();
        ctx.lineWidth=1.35;ctx.strokeStyle='#a8fff1';ctx.stroke();
        ctx.beginPath();ctx.arc(p.x,p.y,2.55,0,Math.PI*2);ctx.fillStyle='#84ffee';ctx.fill()
      }
    }
    ctx.restore()
  }

}
function bindCamera(v,mark,tap,motion){
  function rotate(v,x,y){v.dx+=x;v.dy=clamp(v.dy+y,-1.2,1.32);mark()}
  function zoom(v,by){v.zoom=clamp(v.zoom*by,.72,2.15);mark()}
  function home(v){v.dx=v.dy=0;v.zoom=1;mark()}
  function pause(){quiet=!quiet;motion()}
    function orbit(v){
    let start=null;
    const pad=v.canvas;
    pad.tabIndex=0;
    attr(pad,'role','group');
    attr(pad,'aria-label','Rotate the 3D model with the arrow keys. Use plus and minus to zoom and 0 to reset.');
    pad.addEventListener('keydown',e=>{
      if(e.ctrlKey||e.metaKey||e.altKey||pad.closest('.tg-can-pan'))return;
      const move={ArrowLeft:[-.19,0],ArrowRight:[.19,0],ArrowUp:[0,.14],ArrowDown:[0,-.14]}[e.key];
      if(move)rotate(v,...move);
      else if(['+','='].includes(e.key))zoom(v,1.18);
      else if(e.key==='-')zoom(v,1/1.18);
      else if(e.key==='0'||e.key==='Home')home(v);
      else if(e.key===' ')pause();
      else return;
      e.preventDefault();e.stopPropagation()
    });
    pad.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||pad.closest('.tg-can-pan'))return;
      e.stopPropagation();
      pad.setPointerCapture(e.pointerId);
      start={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0};
      pad.classList.add('mt-grabbed')
    });
    pad.addEventListener('pointermove',e=>{
      if(!start||e.pointerId!==start.id)return;
      const dx=e.clientX-start.x,dy=e.clientY-start.y;
      start.x=e.clientX;start.y=e.clientY;start.moved+=Math.abs(dx)+Math.abs(dy);
      const unit=4.7/Math.max(280,pad.clientWidth);
      if(start.moved>4)rotate(v,-dx*unit,dy*unit);
    });
    pad.addEventListener('pointerup',e=>{
      if(start&&start.id===e.pointerId&&start.moved<5){
        tap(v);

      }
    });
    pad.addEventListener('lostpointercapture',()=>{start=null;pad.classList.remove('mt-grabbed')});
  }

  orbit(v)
}
function makeModel({screen,well,frame,svg,board,model,item,update,hint,place,flag}){
  const area=el('div','fl-scene'),toolbar=el('div','fl-viewbar'),modes=el('div','fl-modes'),camera=el('div','fl-camera');
  const solid=button(modes,'Interactive 3D model (3)',()=>switchMode('3d'),null,'3D');
  const flat=button(modes,'Original diagram (2)',()=>switchMode('diagram'),null,'Diagram');
  const lift=item.id==='evtol'?button(modes,'Compare a tilting quadcopter (L)',()=>flag(!current.lift),null,'Lift & tilt'):null;
  attr(solid,'aria-keyshortcuts','3');attr(flat,'aria-keyshortcuts','2');
  if(lift)attr(lift,'aria-keyshortcuts','L');
  const shell=item.id==='payload'||item.id==='vertiport'?button(modes,item.id==='payload'?'Look inside the drone':'Show location pins',()=>{
    if(item.id==='payload')inside=!inside;else showPins=!showPins;
    sync(current)
  },null,item.id==='payload'?'Inside':'Pins'):null;
  toolbar.append(modes,camera);
  board.prepend(toolbar);
  well.append(area);area.hidden=true;
  let inside=true,showPins=true,ready=false,disposed=false,failed=false;
  let v=null,scene=null,factory=null,nowID='',pending=0,dirty=true,current={};
  const minus=button(camera,'Zoom out',()=>zoom(1/1.18),null,'−');
  const plus=button(camera,'Zoom in',()=>zoom(1.18),null,'+');
  const home=button(camera,'Reset camera',()=>reset(),null,'↺');
  const stop=button(camera,'Pause animation',()=>{quiet=!quiet;motion()},null,'Ⅱ');
  function zoom(scale){if(v){v.zoom=clamp(v.zoom*scale,.72,2.15);mark()}}
  function reset(){if(v){v.zoom=1;v.dx=v.dy=0;mark()}}
  function motion(){
    stop.title=quiet?'Play animation':'Pause animation';
    attr(stop,'aria-label',stop.title);text(stop,quiet?'▶':'Ⅱ');
    if(v)v.last=0;
    mark()
  }
  function plan(){if(!pending&&!disposed&&ready&&!area.hidden&&!current.extra&&!document.hidden)pending=requestAnimationFrame(render)}
  function mark(){dirty=true;plan()}
  function cleanup(){
    cancelAnimationFrame(pending);pending=0;scene?.dispose();scene=null;
    sharedRenderer?.renderLists?.dispose();nowID='';v=null;area.replaceChildren()
  }
  function fallback(){
    if(disposed||failed)return;
    failed=true;ready=false;cleanup();toolbar.hidden=true;frame.hidden=false;area.hidden=true;
    screen.classList.remove('fl-solid');
    if(current.lift)flag(false);
    else {text(hint,current.hint||model.action);place()}
  }
  function render(now){
    pending=0;
    if(disposed||!ready||area.hidden||current.extra||!v||document.hidden)return;
    if(!quiet)plan();
    if(!dirty&&(quiet||now-v.last<31))return;
    const w=area.clientWidth,h=area.clientHeight;
    if(!w||!h)return;
    try{
      const gl=renderer(),scale=Math.min(devicePixelRatio||1,2,Math.sqrt(890000/(w*h)));
      const W=Math.ceil(w*scale),H=Math.ceil(h*scale);
      if(v.canvas.width!==W||v.canvas.height!==H){v.canvas.width=W;v.canvas.height=H}
      if(gl.domElement.width!==W||gl.domElement.height!==H)gl.setSize(W,H,false);
      const delta=quiet||!v.last?0:clamp((now-v.last)/1000,0,.06);
      v.t+=delta;v.last=now;
      const line=scene.draw(gl,v,v.data.s,w/h,v.t,delta,quiet);
      if(!v||failed)return;
      v.ctx.clearRect(0,0,W,H);v.ctx.drawImage(gl.domElement,0,0);
      v.overlay?.(w,h);text(v.caption,line||'');
      area.classList.add('fl-rendered');dirty=false
    }catch(error){console.warn('Using slide diagram',error);fallback()}
  }
  function switchMode(to){
    selectedView=to;
    if(current.lift)flag(false);else sync(current)
  }
  function tap(){
    const id=v.id,s=v.data.s;
    if(id==='drone'){inside=true;edit('step',(s.step+1)%6);return}
    if(id==='vertiport'){edit('step',(s.step+1)%6);return}
    if(id==='signals'){edit('step',(s.step+1)%3);return}
    if(id==='evtol'||id==='aircraft'||id==='parcel'){edit('step',(s.step+1)%4);return}
    if(id==='sensors'){edit('step',1-s.step);return}
    if(id==='capacity'){edit('stand',(s.stand+1)%4);return}
    if(id==='chargers'){edit('planes',1-s.planes);return}
    if(id==='lift'||id==='traffic'||id==='mapping')return;
    if(model.tap){const change=model.tap(current.s);if(change)update(change,Object.keys(change)[0])}
  }
  function edit(k,value){
    if(current.lift)current.edit(k,value);
    else update({[k]:value},k)
  }
  function create(id){
    cleanup();
    scene=factory(id);nowID=id;
    const pad=make('canvas','fl-orbit',area);
    const caption=make('span','fl-reading',area);
    v={id,box:area,ch:screen,canvas:pad,caption,ctx:pad.getContext('2d'),data:{s:{}},zoom:1,dx:0,dy:0,last:0,t:0};
    const pins=id==='drone'?['Battery','Flight computer','Electric motor','Propeller','Radio antenna','Payload']:
      id==='vertiport'?['Approach','Pad','Tow','Stand','Terminal','Charger']:[];
    const labels={angle:a=>a+'°',reveal:a=>a+'% photo',slot:a=>a+' min',overlap:a=>a+' m',step:a=>['Carry','Lower','Release','Reel in'][a]};
    markers(v,pins,labels,edit);
    bindCamera(v,mark,tap,motion);
    area.classList.remove('fl-rendered')
  }
  function sync(next){
    current=next;if(disposed||failed)return;
    const {lift:other,s,extra}=current;
    const emissions=item.id==='energy'&&s?.boundary===2;
    const active=ready&&!emissions&&(other||selectedView==='3d');
    attr(solid,'aria-pressed',active&&!other);attr(flat,'aria-pressed',!active);
    if(lift)attr(lift,'aria-pressed',!!other);
    if(shell){
      shell.hidden=!active;
      attr(shell,'aria-pressed',item.id==='payload'?inside:showPins)
    }
    solid.disabled=!!emissions||!ready;
    solid.title=emissions?'The emissions calculation uses the diagram':'Interactive 3D model (3)';
    if(lift)lift.disabled=!ready;
    camera.hidden=!active;
    frame.hidden=active;area.hidden=!active;
    screen.classList.toggle('fl-solid',active);
    screen.classList.toggle('tg-predict',!other&&current.mode==='ask');
    if(!active){
      if(v)v.last=0;
      text(hint,emissions?'Slide calculation · Choose Battery or Meter for 3D.':current.hint||model.action);
      place();return
    }
    const id=other?'lift':item.id==='energy'&&s.boundary===1?'meter':item.guide;
    try{
      if(nowID!==id)create(id);
      const opts={...s};
      if(id==='meter'&&item.id==='energy'){opts.extra=s.hover;opts.efficiency=0}
      if(id==='drone')opts.open=inside;
      if(id==='vertiport')opts.pins=showPins;
      Object.assign(v.data.s,opts);v.sync?.();
      if(extra)v.last=0;
      const gesture=id==='parcel'&&s.method?'Drag down to release the parcel. Pull up to reel in the hook.':id==='vertiport'&&!showPins?'Turn on Pins or choose a location below.':id==='drone'&&!inside?'Turn on Inside to inspect the drone.':help3d[id]||'Drag to rotate. Use the controls below to compare.';
      text(hint,gesture);
      attr(v.canvas,'aria-label',(other?'Quadcopter tilt':item.label)+'. '+gesture+' Arrow keys rotate. + and − zoom. 0 resets the camera.');
      mark();place()
    }catch(error){console.warn('Using slide diagram',error);fallback()}
  }
  function allowKey(key){
    if(failed||!ready||current.extra)return false;
    if(key==='3'&&!solid.disabled)solid.click();
    else if(key==='2'&&!solid.disabled)flat.click();
    else if(key==='l'&&lift)lift.click();
    else return false;
    return true
  }
  const watch=window.ResizeObserver?new ResizeObserver(mark):null;watch?.observe(area);
  const resume=()=>{if(v)v.last=0;mark()};
  document.addEventListener('visibilitychange',resume);
  motion();
  requestStage().then(makeStage=>{
    if(disposed)return;
    renderer();factory=makeStage;ready=true;sync(current)
  }).catch(fallback);
  return {sync,motion,fallback,allowKey,reset(){inside=true;showPins=true;reset()},
    dispose(){disposed=true;watch?.disconnect();document.removeEventListener('visibilitychange',resume);cleanup()}}
}

  function diagram(svg) {
    const set=(sel,attrs)=>{
      const element=one(svg,sel);
      for(const [k,v] of Object.entries(attrs))attr(element,k,v);
    };
    const attrs=(key,attrs)=>set('[data-fl="'+key+'"]',attrs);
    const many=(sel,fn)=>all(svg,sel).forEach(fn);
    return {
      root:svg, attr, set, attrs, many,
      on:(key,on)=>attrs(key,{opacity:on?1:0}),
      move:(key,x,y)=>attrs(key,{transform:'translate('+x+' '+y+')'}),
      text:(key,val)=>many('[data-fl-text="'+key+'"],[data-ink="'+key+'"],[data-lab-text="'+key+'"]',node=>text(node,val)),
      slot:(name,attrs)=>set('[data-slot="'+name+'"]',attrs),
      apply(state){
        many('[data-state]',layer=>{
          layer.classList.toggle('is-on',state[layer.dataset.state]===Number(layer.dataset.is));
        });
      }
    };
  }

  // The target is fixed for the course. No answers, inputs, telemetry or
  // presenter parameters are shared. The diagram itself also works offline.
  function sharePanel(item,section='') {
    const details=section==='detail',quiz=section==='practice';
    const {picture}=item;
    const data=quiz?picture.quiz:details?picture:item;
    const label=quiz?'Picture question '+picture.number:details?'Picture '+picture.number:item.label;
    const prompt=quiz?data.question:details?data.title:item.ask;
    const url=details||quiz?'https://kochiuyu.github.io/lae-companion/technology.html#'+(quiz?data.target:item.guide):publicLink(item);
    const host=el('div','fl-extra fl-join');
    host.hidden=true;host.id='fl-join';
    const bits=atob(data.code),on=i=>bits.charCodeAt(i>>3)&(128>>(i&7));
    let path='';
    for(let y=0;y<37;y++)for(let x=0;x<37;x++){
      if(!on(y*37+x))continue;
      const start=x;
      while(x<36&&on(y*37+x+1))x++;
      const width=x+1-start;
      path+='M'+(start+4)+' '+(y+4)+'h'+width+'v1h-'+width+'z';
    }
    const symbol=el('div','fl-code');
    symbol.innerHTML='<svg role="img" aria-label="QR code for this online question" viewBox="0 0 45 45" shape-rendering="crispEdges"><rect width="45" height="45" fill="white"/><path d="'+path+'" fill="#201631"/></svg>';
    const copy=el('div','fl-copy');
    copy.append(el('strong','fl-brow',weekName+' · '+label),el('div','fl-sub','Try it on your phone'),
      el('p','',prompt),el('p','fl-small',quiz?'Scan to try this question privately. Everyone starts with the choices unmarked.':
        details?'Scan to explore the picture and its explanation in the guide.':'Scan to open a fresh copy of the online question. No sign-in is needed. Each person controls their own example.'),
      link(url,details?'Open the guide picture ↗':'Open the online question ↗','fl-link',true));
    host.append(symbol,copy);
    return host;
  }
  function references(item){
    const section=el('div','fl-extra fl-info');
    section.hidden=true;section.id='fl-info';
    const left=el('div','fl-copy'),right=el('div','fl-copy');
    left.append(el('strong','fl-brow','Teaching example'),el('div','fl-sub','What to assume'),
      el('p','',item.limit),el('p','fl-small','The diagrams and numbers are illustrative. They do not give flight or regulatory advice.'));
    const links=el('ul','');
    for(const [name,url] of item.sources){
      const li=el('li');li.append(link(url,name,'',true));links.append(li);
    }
    right.append(el('strong','fl-brow','Further reading'),el('div','fl-sub','Check the sources'),links,
      link('technology.html#'+item.guide,'Related picture in the guide ↗','fl-link',true));
    section.append(left,right);
    return section;
  }
  // These two views belong to the open example. There is no extra slide
  // or advance step. Their separate SVG definitions also work from disk.
  function supplements(picture,show){
    const {quiz,number}=picture;
    function layout(name,art){
      const host=el('div','fl-extra fl-sheet fl-'+name);
      host.id='fl-'+name;host.hidden=true;
      const drawing=el('div','fl-art');
      // Each drawing references only its own definitions, even while a
      // parent or a sibling illustration is hidden.
      drawing.innerHTML=art.replace(/^(<svg[^>]*>)/,'$1'+symbols)
        .replace(/(\bid="|\bhref="#|url\(#)(tg-[\w-]+)/g,'$1fl-'+name+'-$2');
      const copy=el('div','fl-copy');
      host.append(drawing,copy);
      return {host,copy};
    }
    const detail=layout('detail',picture.svg),practice=layout('practice',quiz.svg);
    detail.copy.append(el('div','fl-brow','Picture '+number+' · Close-up'),
      el('div','fl-sub',picture.label),el('p','fl-explain',picture.body),
      click('fl-try','Try the picture question →',()=>show('practice')));
    const group=el('div','fl-answers');
    attr(group,'role','group');attr(group,'aria-labelledby','fl-title');
    const feedback=el('div','fl-feedback');attr(feedback,'role','status');attr(feedback,'aria-atomic','true');
    const choices=quiz.options.map((option,i)=>{
      const button=click('fl-pick','',()=>choose(i));
      button.append(el('span','fl-letter','ABC'[i]),el('span','',option));
      attr(button,'aria-keyshortcuts','ABC'[i]);
      group.append(button);return button;
    });
    function choose(index){
      choices.forEach((button,i)=>{
        const selected=index===i;
        attr(button,'aria-pressed',selected);
        button.classList.toggle('is-right',selected&&i===quiz.correct);
        button.classList.toggle('is-wrong',selected&&i!==quiz.correct);
      });
      const right=index===quiz.correct;
      feedback.dataset.result=index<0?'none':right?'right':'wrong';
      text(feedback,index<0?'Choose A, B or C.':(right?'Correct. ':'Try again. ')+quiz.feedback[index]);
      if(index>=0){focus(choices[index]);session?.resize();}
    }
    const clear=click('fl-clear','Clear answer',()=>{choose(-1);focus(choices[0]);session?.resize();});
    const heading=el('div','fl-practice-name');
    heading.append(el('div','fl-brow','Picture question '+number),clear);
    practice.copy.append(heading,group,feedback);
    choose(-1);
    return {detail:detail.host,practice:practice.host,choose};
  }

  function fixStep(model,state,routeIndex){
    const matches = step=>Object.keys(step).every(k=>step[k]===state[k]);
    if(matches(model.route[routeIndex]))return routeIndex;
    const exact=model.route.findIndex(matches);
    if(exact>=0)return exact;
    // Free exploration can go beyond the suggested examples. Keep the
    // current position so the next click resumes the guided comparison.
    return routeIndex;
  }
  function controls(model,root,update) {
    const sync=[];
    model.controls.forEach(control=>{
      const {key,name,options,max,unit}=control;
      const group=el('div','fl-set');
      attr(group,'role','group');attr(group,'aria-label',name);
      group.dataset.key=key;
      const caption=el('span','fl-name',name);
      if(options){
        const choices=el('div','fl-choices');
        choices.style.setProperty('--count',options.length);
        choices.dataset.count=options.length;
        const buttons=options.map((name,i)=>{
          const button=click('',name,()=>update({[key]:i},key));
          button.dataset.flValue=i;
          choices.append(button);
          return button;
        });
        sync.push(state=>buttons.forEach((button,i)=>{
          attr(button,'aria-pressed',i===state[key]);
          if(control.winch)text(button,(state.method?control.winch:options)[i]);
        }));
        group.append(caption,choices);
      }else{
        const amount=el('b','fl-number');
        const track=el('div','fl-track');
        const field=el('input');field.type='range';field.min=0;field.max=max;field.step=control.step||1;
        attr(field,'aria-label',name);
        const onInput=()=>update({[key]:field.valueAsNumber},key);
        const minus=click('','−',()=>{field.stepDown();onInput();},'Decrease '+name.toLowerCase());
        const plus=click('','+',()=>{field.stepUp();onInput();},'Increase '+name.toLowerCase());
        field.addEventListener('input',onInput);
        track.append(minus,field,plus,amount);group.append(caption,track);
        sync.push(state=>{
          const value=state[key],out=value+(unit==='%'||unit==='°'?'':' ')+unit;
          if(field.valueAsNumber!==value)field.value=value;
          text(amount,out);attr(field,'aria-valuetext',out);
          attr(minus,'aria-disabled',value===0);attr(plus,'aria-disabled',value===max);
        });
      }
      root.append(group);
    });
    return state=>sync.forEach(fn=>fn(state));
  }

  function usePicture(frame,svg,model,state,update){
    const pins=[];
    for(const pin of model.pins||[]){
      const {x,y,key,value,label}=pin;
      const mark=click('fl-pin',value+1,()=>update({[key]:value},key),(value+1)+'. '+label);
      mark.style.left=(x/7.6)+'%';mark.style.top=(y/5)+'%';mark.title=label;
      frame.append(mark);pins.push([mark,key,value]);
    }
    if(model.hoist){
      // A gesture selects one of the same physical states as the four
      // buttons. The box stays on the ground while the hook is reeled in.
      let drag=null,moved=false;
      const move=e=>{
        if(!drag||drag.id!==e.pointerId||!svg.hasPointerCapture(e.pointerId))return;
        const delta=e.clientY-drag.start;
        if(Math.abs(delta)<5&&!moved)return;
        moved=true;
        const dy=delta*svg.viewBox.baseVal.height/svg.getBoundingClientRect().height;
        const position=(drag.step===0?179:257)+dy;
        const step=drag.step>=2?(dy< -36?3:2):position>=306?2:position>=220?1:0;
        if(state.step!==step)update({step},'step');
      };
      svg.addEventListener('pointerdown',e=>{
        moved=false;
        if(e.button!==0||!e.isPrimary||!state.method||state.step===3)return;
        const rect=svg.getBoundingClientRect();
        if((e.clientX-rect.left)*760/rect.width>461)return;
        drag={start:e.clientY,step:state.step,id:e.pointerId};
        svg.setPointerCapture(e.pointerId);
      });
      svg.addEventListener('pointermove',move);
      svg.addEventListener('pointerup',e=>{
        if(drag?.id!==e.pointerId)return;
        move(e);drag=null;
        if(svg.hasPointerCapture(e.pointerId))svg.releasePointerCapture(e.pointerId);
      });
      for(const name of ['pointercancel','lostpointercapture'])svg.addEventListener(name,()=>{drag=null;});
      svg.addEventListener('click',e=>{if(moved){moved=false;e.stopImmediatePropagation();}},true);
    }
    if(model.tap){
      svg.classList.add('fl-tappable');
      svg.addEventListener('click',e=>{
        const r=svg.getBoundingClientRect();
        const change=model.tap(state,(e.clientX-r.left)*760/r.width,(e.clientY-r.top)*svg.viewBox.baseVal.height/r.height);
        if(change)update(change,Object.keys(change)[0]);
      });
    }
    if(model.drag){
      svg.classList.add('fl-drag');
      let drag;
      const coord=e=>{
        const rect=svg.getBoundingClientRect();
        return 760*(e.clientX-rect.left)/rect.width;
      };
      const move=e=>{
        if(!drag||drag.id!==e.pointerId||!svg.hasPointerCapture(e.pointerId))return;
        const x=coord(e);
        if(model.drag==='overlap'){
          // Each small step moves the second camera footprint by five metres.
          const delta=x-drag.x;
          const tap=e.type==='pointerup'&&Math.abs(delta)<6;
          const change=tap?(x>540-8*drag.start?-5:5):-5*Math.round(delta/40);
          const overlap=Math.min(30,Math.max(0,drag.start+change));
          if(state.overlap!==overlap)update({overlap},'overlap');
          return;
        }
        const value=model.drag==='slot'?(x-179-drag.offset)/36:x/7.6;
        const result=Math.min(model.drag==='slot'?12:100,Math.max(0,Math.round(value)));
        if(state[model.drag]!==result)update({[model.drag]:result},model.drag);
      };
      svg.addEventListener('pointerdown',e=>{
        if(e.button!==0||!e.isPrimary)return;
        const x=coord(e), r=svg.getBoundingClientRect();
        const y=(e.clientY-r.top)*svg.viewBox.baseVal.height/r.height;
        if(model.drag==='slot'&&(y<260||x<140))return;
        svg.setPointerCapture(e.pointerId);
        if(model.drag==='overlap'){
          drag={id:e.pointerId,x,start:state.overlap};
          return;
        }
        const distance=x-(179+36*state.slot);
        drag={id:e.pointerId,offset:distance>=0&&distance<=108?distance:54};
        move(e);
      });
      svg.addEventListener('pointermove',move);
      svg.addEventListener('pointerup',e=>{
        move(e);
        if(svg.hasPointerCapture(e.pointerId))svg.releasePointerCapture(e.pointerId);
        drag=null;
      });
      for(const name of ['pointercancel','lostpointercapture'])svg.addEventListener(name,()=>{drag=null;});
    }
    return ()=>pins.forEach(([mark,key,value])=>attr(mark,'aria-pressed',state[key]===value));
  }

  function dismiss(){
    if(!session)return;
    const {screen,origin,teacher}=session;
    session.stage?.dispose();
    session=null;
    if(screen.open)screen.close();
    screen.remove();
    markURL(null);
    if(teacher&&!deck?.open)return;
    const anchor=origin?.isConnected&&origin!==document.body&&origin.getClientRects().length?origin:null;
    if(anchor)focus(anchor);
    else if(teacher)focus(one(deck,'.lae-slide'));
    else focus(one(document,'.lae-present-launch'));
  }

  function launch(key){
    if(!key||session)return;
    const teacher=!!deck?.open;
    const item=teacher?active:items.find(it=>it.id===key);
    if(!item||item.id!==key||!models[key]||one(document,'dialog.vx-screen[open]'))return;
    const model=models[key],state={...model.route[0]},displayed={...state};
    let turn=0,mode='see',extra='',underQR='',resizeId=0;
    const tools=item.picture?supplements(item.picture,showExtra):null;
    const screen=el('dialog','fl-screen');
    screen.setAttribute('aria-labelledby','fl-title');
    screen.dataset.topic=key;screen.dataset.view='diagram';
    const origin=document.activeElement;
    const bar=el('div','fl-bar');
    const back=click('fl-back',teacher?'← Back to slide':'← Back to lesson',dismiss);
    back.title='Return without advancing (Esc)';
    const name=el('div','fl-week',weekName+' · '+item.label);
    const reset=click('fl-restart','Reset',()=>resetLesson());
    const share=click('fl-qr','QR',toggleQR);
    const sources=click('fl-sources','Sources',()=>showExtra(extra==='info'?'':'info'));
    share.title='Show the student QR code (Q)';attr(share,'aria-keyshortcuts','Q');
    attr(share,'aria-controls','fl-join');attr(share,'aria-expanded','false');
    attr(sources,'aria-controls','fl-info');attr(sources,'aria-expanded','false');
    const tabs={info:sources,share};
    bar.append(back,name,reset);
    if(tools){
      screen.classList.add('fl-extended');
      const short=(button,small)=>{
        const label=button.textContent;
        button.replaceChildren(el('span','fl-wide',label),el('span','fl-mini',small));
        // Only the visible label is read out, including on small screens.
      };
      short(back,teacher?'← Slide':'← Back');
      short(sources,'Info');
      for(const [kind,title,small,letter] of [['detail','Close-up','Detail','D'],['practice','Practice','Quiz','P']]){
        const b=click('fl-tools fl-open-'+kind,title,()=>showExtra(extra===kind?'':kind));
        short(b,small);
        b.title=title+' ('+letter+')';
        attr(b,'aria-keyshortcuts',letter);attr(b,'aria-controls','fl-'+kind);attr(b,'aria-expanded','false');
        bar.append(b);tabs[kind]=b;
      }
    }
    bar.append(sources,share);
    const heading=el('div','fl-title',item.question);heading.id='fl-title';
    attr(heading,'role','heading');attr(heading,'aria-level','2');
    const main=el('div','fl-main'),board=el('div','fl-board');
    const well=el('div','fl-well'),frame=el('div','fl-frame');
    // All markup comes from the trusted, static course build. Keep the
    // necessary definitions inside the visible SVG for offline viewers.
    frame.innerHTML=item.svg.replace(/^(<svg[^>]*>)/,'$1'+symbols);
    const svg=one(frame,'svg'),v=diagram(svg);
    const syncPins=usePicture(frame,svg,model,displayed,update);
    well.append(frame);
    const inputs=key==='traffic'?{controls:[...model.controls,{key:'clock',name:'Clock',unit:'min',max:15}]}:model;
    if(key==='traffic')state.clock=displayed.clock=6;
    const fields=el('div','fl-fields'),syncControls=controls(inputs,fields,update);
    const hint=el('div','fl-hint',model.action);
    board.append(well,hint,fields);
    const panel=el('div','fl-panel');
    const live=el('div','fl-live');attr(live,'role','status');attr(live,'aria-atomic','true');
    const brow=el('div','fl-brow'),title=el('div','fl-sub');
    const body=el('p','fl-body'),line=el('div','fl-line'),note=el('div','fl-note');
    const packages=el('div','fl-consignment');
    live.append(brow,title,body,packages,note,line);
    const question=click('fl-question','',()=>{mode=mode==='see'?'ask':mode==='ask'?'discuss':'see';paint();});
    panel.append(live,question);
    main.append(board,panel);
    let qr=sharePanel(item);
    const info=references(item);
    const nav=el('div','fl-nav');
    const prev=click('fl-prev','← Previous',()=>step(-1));
    const trail=el('div','fl-trail'),count=el('div','fl-count');
    const dots=el('div','fl-dots');
    const stops=model.route.map((_,i)=>{
      const item=click('','',()=>visit(i),'Comparison '+(i+1));dots.append(item);
      return item;
    });
    trail.append(dots,count);
    const help=el('div','fl-help','Page Down to continue · Q to share · Esc to return');
    const next=click('fl-next','Next →',()=>step(1));
    nav.append(prev,trail,help,next);
    screen.append(bar,heading,main,qr,info);
    if(tools)screen.append(tools.detail,tools.practice);
    screen.append(nav);
    // The quadcopter comparison shares the air taxi's slide. The lesson's
    // step, answer and settings stay intact while the comparison is open.
    let lifting=false,tiltStep=0;
    const tilt={angle:0,support:0},cases=[[0,0],[25,0],[25,1]];
    const force=el('div','fl-fields'),explain=el('div','fl-panel fl-tilt');
    const questionLift=el('div','fl-sub'),answerLift=el('p','fl-body'),figures=el('div','fl-line');
    const returnLift=click('fl-question','Return to the air taxi',()=>showLift(false));
    explain.append(el('div','fl-brow','Quadcopter · Lift and tilt'),questionLift,answerLift,figures,returnLift);
    force.hidden=explain.hidden=true;
    let setLift;
    if(key==='evtol'){
      board.append(force);main.append(explain);
      setLift=controls({controls:[{key:'angle',name:'Tilt',unit:'°',max:30,step:5},{key:'support',name:'Thrust',options:['Fixed thrust','Hold height']}]},force,
        vals=>{Object.assign(tilt,vals);tiltStep=tilt.support?2:tilt.angle?1:0;paint()})
    }
    let lastHint=model.action;
    const stage=makeModel({screen,well,frame,svg,board,model,item,update,hint,place:queueLayout,flag:showLift});
    function showLift(on){
      lifting=on;
      if(on)screen.classList.add('fl-comparison');else screen.classList.remove('fl-comparison');
      panel.hidden=fields.hidden=on;explain.hidden=force.hidden=!on;
      paint()
    }
    function tiltCase(index){
      tiltStep=index;[tilt.angle,tilt.support]=cases[index];paint()
    }
    function liftText(){
      setLift(tilt);
      const a=tilt.angle*Math.PI/180;
      const total=tilt.support?100/Math.cos(a):100;
      const fmt=n=>Number(n.toFixed(1))+'%';
      text(questionLift,!tilt.angle?'First, hover in place':tilt.support?'Hold the same height':'Part of the push now points forward');
      text(answerLift,!tilt.angle?'The upward push balances the drone’s weight. Tilt the drone to see how much of that push still points up.':
        tilt.support?'The motors must produce '+fmt(total-100)+' more thrust to keep the upward force equal to the weight. This can increase energy use.':
        'With the same thrust, the drone starts to move forward and lose height. Choose Hold height to see what the motors must do.');
      text(figures,'Thrust '+fmt(total)+' · Up '+fmt(total*Math.cos(a))+' · Forward '+fmt(total*Math.sin(a))+' of weight');
    }
    function reflect(){
      stage.sync({lift:lifting,s:lifting?tilt:displayed,mode,extra,hint:lastHint,
        edit(k,val){tilt[k]=val;tiltStep=tilt.support?2:tilt.angle?1:0;paint()}});
    }
    function resetLesson(){
      showExtra('');tools?.choose(-1);stage.reset();
      if(key==='traffic')state.clock=6;
      if(lifting)tiltCase(0);else visit(0)
    }

    session={screen,origin,teacher,stage,resize:queueLayout};
    const modelView=()=>({
      see:['What changes?',teacher?'Ask the class':'Try a question'],
      ask:[teacher?'Ask the class':'Your turn','Show answer'],
      discuss:['Why it matters','Back to the example']
    })[mode];
    function update(values,setting){
      // A control change starts from the diagram the class is looking at.
      Object.assign(state,displayed,values);
      model.normalise?.(state,setting);
      turn=fixStep(model,state,turn);
      mode='see';
      paint();
    }
    function visit(i){
      turn=i;mode='see';Object.assign(state,model.route[i]);paint();
    }
    function step(delta){
      if(extra){leave();return;}
      if(lifting){
        if(tiltStep+delta>=cases.length||tiltStep+delta<0)showLift(false);
        else tiltCase(tiltStep+delta);
        return
      }
      if(delta<0){
        if(mode==='discuss')mode='ask';
        else if(mode==='ask')mode='see';
        else if(turn>0){visit(turn-1);return;}
      }else{
        if(mode==='discuss'){
          if(turn<model.route.length-1){visit(turn+1);return;}
          dismiss();return;
        }
        if(mode==='ask')mode='discuss';
        else if(turn<model.route.length-1){visit(turn+1);return;}
        else mode='ask';
      }
      paint();
    }

    function paint(){
      if(lifting){
        screen.dataset.phase='see';
        text(heading,'Why does a tilting drone need more thrust?');
        liftText();reflect();navState();queueLayout();return
      }
      text(heading,item.question);
      screen.dataset.phase=mode;
      screen.dataset.turn=turn;
      // The worked question may use different inputs. Draw its own case
      // without moving the teacher’s place or losing the student's settings.
      const worked=mode==='discuss'&&model.worked;
      Object.assign(displayed,worked||state);
      syncControls(displayed);syncPins();v.apply(displayed);
      const r=model.draw(v,displayed);
      text(hint,model.action);
      if(model.worked)text(hint,worked?'The diagram now uses the figures in the answer.':model.action);
      if(model.hoist){
        svg.classList.toggle('fl-hoist',!!state.method&&state.step<3);
        text(hint,state.method?['Drag the parcel down or select Lower.','Lower the parcel until it rests on the ground.','Pull the hook back up or select Reel in.','The hook is back. Select Carry to try again.'][state.step]:model.action);
      }
      lastHint=hint.textContent;
      reflect();
      attr(svg,'aria-label',[r.title,r.body,r.line,r.alt].filter(Boolean).map(s=>/[.!?]$/.test(s)?s:s+'.').join(' '));
      const [tag,label]=modelView();
      text(brow,worked?'Worked answer':tag);
      text(title,mode==='see'?r.title:item.ask);
      text(body,mode==='see'?r.body:mode==='ask'?item.probe:item.answer);
      const shownLine=mode==='see'?r.line:mode==='discuss'?item.result||'':'';
      line.hidden=!shownLine;
      text(line,shownLine);
      const numeric=/\d.*(?:=|÷|×)/.test(shownLine);
      line.classList.toggle('fl-formula',numeric);
      note.hidden=mode!=='see'||!r.note;
      text(note,r.note||'');
      packages.hidden=mode!=='see'||!r.packed;
      if(!packages.hidden){
        packages.replaceChildren();
        for(let j=0;j<r.trips;j++){
          const trip=el('span','fl-trip');
          const boxes=r.packed/r.trips;
          for(let i=0;i<boxes;i++){
            const parcel=el('i');attr(parcel,'aria-hidden','true');trip.append(parcel);
          }
          trip.append(el('span','',boxes+' '+(boxes===1?'parcel':'parcels')+' · 8 km'));
          packages.append(trip);
        }
      }
      text(question,label);
      text(count,(turn+1)+' of '+model.route.length);
      stops.forEach((node,i)=>{
        if(i===turn)node.setAttribute('aria-current','step');
        else node.removeAttribute('aria-current');
      });
      navState();
      queueLayout();
    }
    function navState(){
      const last=turn===model.route.length-1;
      attr(prev,'aria-disabled',!extra&&mode==='see'&&turn===0);
      const backTo=extra==='share'&&underQR?(underQR==='detail'?'close-up':'practice'):lifting?'lift & tilt':screen.classList.contains('fl-solid')?'3D':'diagram';
      text(next,extra?'Back to '+backTo:mode==='ask'?'Show answer':last?(mode==='discuss'?'Finish':'Discuss →'):'Next →');
      text(help,extra==='practice'?'A, B or C to answer · Q to share · Esc to return':
        extra==='detail'?'P for practice · Q to share · Esc to return':
        extra?'Esc or Page Down to return to the '+backTo:
        tools?'D for close-up · P for practice · Q to share · Esc to return':'Page Down to continue · Q to share · Esc to return');
      trail.hidden=!!extra;prev.hidden=!!extra;
      if(lifting&&!extra){
        text(next,tiltStep===2?'Air taxi →':'Next →');
        text(prev,tiltStep===0?'← Air taxi':'← Previous');
        text(help,'Page Down to compare · Esc to return');
        attr(prev,'aria-disabled',false);trail.hidden=true;
      }else{
        text(prev,'← Previous');
      }
      nav.classList.toggle('fl-side-nav',!!extra);
    }
    function toggleQR(){
      if(extra==='share'){leave();return;}
      underQR=extra==='detail'||extra==='practice'?extra:'';
      const fresh=lifting?sharePanel({guide:'lift',picture:{number:3,title:'How much thrust keeps a tilting drone at the same height?',code:'/n/qi/wQqKGQbrzHrrt1MKWV26nJlK7BeBVNB/qqqq/gGuMmAL5VP+Pkq/wCQ5qHCv5XcLFOCRUsrB/vmJh+xIAt3zP3Zjve8zJKAIR3r65JVQmusmydf2tyPXoa7pUu7hKgHIQj+WSo530bUQJzZlg+hr6rzgJpKIET5u8jvUp7O6dENv8Ae3q8Y/i/M6rwV53ZGbqkhT+916t0ta6mbQ4TBFI9PR/rdS4vgA=='}},'detail'):sharePanel(item,underQR);
      qr.replaceWith(fresh);qr=fresh;
      showExtra('share');
    }
    function currentPanel(){
      return extra==='share'?qr:extra==='info'?info:extra?tools[extra]:main;
    }
    function showExtra(name){
      const previous=extra;
      extra=name;
      screen.dataset.view=name||'diagram';
      const visible=currentPanel();
      for(const el of [main,info,qr,tools?.detail,tools?.practice])if(el)el.hidden=el!==visible;
      for(const [kind,button] of Object.entries(tabs))attr(button,'aria-expanded',extra===kind);
      text(heading,extra==='detail'?item.picture.title:extra==='practice'?item.picture.quiz.question:item.question);
      text(share,extra==='share'&&!tools?'Hide QR':'QR');
      attr(share,'aria-label',extra==='share'?'Hide QR code':'Show student QR code');
      share.title=(extra==='share'?'Hide':'Show')+' the student QR code (Q)';
      if(!tools)text(sources,extra==='info'?'Close':'Sources');
      if(lifting&&!extra)text(heading,'Why does a tilting drone need more thrust?');
      reflect();navState();queueLayout();
      if(name||previous)focus(tabs[name||previous]);
    }
    function layout(){
      resizeId=0;
      if(session?.screen!==screen||!screen.open)return;
      const shown=currentPanel();
      let scale=1;
      // Keep the SVG at its natural aspect ratio. Fit the controls and the
      // prose independently of the drawing, including in portrait layouts.
      const place=()=>{
        const height=well.clientHeight,width=well.clientWidth;
        if(!height||!width)return;
        const h=svg.viewBox.baseVal.height,ratio=760/h;
        const w=Math.min(width,height*ratio);
        frame.style.width=w+'px';frame.style.height=(w/ratio)+'px';
      };
      const minHeight=()=>Math.min(screen.clientHeight*.28,well.clientWidth*.49);
      for(let pass=0;pass<12;pass++){
        screen.style.setProperty('--fl-scale',scale);
        if(!extra&&!frame.hidden)place();
        const bad=shown.scrollHeight>shown.clientHeight+2||shown.scrollWidth>shown.clientWidth+2||
          bar.scrollWidth>bar.clientWidth+1||nav.scrollWidth>nav.clientWidth+1||
          (extra==='detail'||extra==='practice')&&(
            one(shown,'.fl-art').clientHeight<Math.min(screen.clientHeight*.26,one(shown,'.fl-art').clientWidth*.43)||
            all(shown,'.fl-copy,.fl-pick').some(n=>n.scrollHeight>n.clientHeight+2||n.scrollWidth>n.clientWidth+2))||
          !extra&&((lifting?explain:panel).scrollHeight>(lifting?explain:panel).clientHeight+2||
            (lifting?explain:panel).scrollWidth>(lifting?explain:panel).clientWidth+2||
            (lifting?force:fields).scrollWidth>(lifting?force:fields).clientWidth+1||
            board.scrollWidth>board.clientWidth+2||well.clientHeight<minHeight()||
            all(lifting?force:fields,'.fl-choices button').some(b=>b.scrollWidth>b.clientWidth+2)||
            (!line.hidden&&line.scrollWidth>line.clientWidth+2));
        if(!bad)break;
        scale*=.955;
      }
    }
    function queueLayout(){
      if(!resizeId)resizeId=requestAnimationFrame(layout);
    }
    function leave(){
      if(extra)showExtra(extra==='share'?underQR:'');
      else if(lifting)showLift(false);
      else dismiss();
    }
    screen.addEventListener('cancel',e=>{
      if(e.cancelable){e.preventDefault();leave();}else dismiss();
    });
    screen.addEventListener('close',()=>{if(session?.screen===screen)dismiss();});
    screen.addEventListener('keydown',e=>{
      if(e.metaKey||e.altKey||e.ctrlKey||e.defaultPrevented)return;
      const k=e.key.toLowerCase();
      if(!e.repeat&&stage.allowKey(k)){e.stopPropagation();e.preventDefault();return}
      if(tools&&(k==='d'||k==='p'||extra==='practice'&&['a','b','c'].includes(k))){
        e.preventDefault();e.stopPropagation();
        if(e.repeat)return;
        if(k==='d'||k==='p'){
          const kind=k==='d'?'detail':'practice';
          showExtra(extra===kind?'':kind);
        }else tools.choose('abc'.indexOf(k));
        return;
      }
      if(k==='escape'||k==='h'||k==='q'){
        e.preventDefault();e.stopPropagation();
        if(e.repeat)return;
        if(k==='q')toggleQR();
        else leave();
        return;
      }
      if(e.target.matches('input[type=range]')&&k.startsWith('arrow'))return;
      if(keys.includes(e.key)||k===' '&&!e.target.closest('button,a,input')){
        e.preventDefault();
        if(!e.repeat)step(k==='arrowleft'||k==='pageup'?-1:1);
      }
    });
    document.body.append(screen);
    screen.showModal();focus(back);
    markURL(key);paint();layout();
    document.fonts?.ready.then(queueLayout);
  }

  function prompts(dialog,id){
    if(!active&&id!=='title'&&id!=='summary')return;
    const notes=one(dialog,'.lae-notes-body');
    const chooser=one(dialog,'#lae-slide-choice');
    const card=el('div','fl-notes');
    card.append(el('strong','',active?active.question:'Explore the technology'));
    if(active){
      const fold=el('details','');
      fold.append(el('summary','','Answer and assumptions'),el('p','',active.answer),el('p','',active.limit));
      card.append(el('p','',active.teach),el('p','',active.ask),el('p','',active.probe),fold);
      card.append(el('p','','H opens the activity. Choose 3D or Diagram to compare the same inputs. Drag the model to rotate it. Esc returns to this slide.'+(active.id==='evtol'?' Choose Lift & tilt to explore the quadcopter.':'')));
      if(active.picture)card.append(el('p','','Picture '+active.picture.number+' · Open with H. D gives a close-up. P asks a separate picture question. A, B or C selects an answer. Q shares the current activity.'));
    }else{
      card.append(el('p','','Choose a question, or press H on a slide marked (H). Page Down steps through the comparison. Q shares a copy. Esc returns to the slide.'));
    }
    for(const item of active?[active]:items){
      const option=Array.from(chooser.options).find(opt=>opt.dataset.slide===item.slide);
      if(!option)continue;
      const b=click('',active?'Explore the technology':'Slide '+option.textContent.split('.')[0]+' · '+item.label,()=>{
        if(active!==item){
          chooser.value=option.value;
          chooser.dispatchEvent(new Event('change',{bubbles:true}));
        }
        launch(item.id);
      });
      b.title=item.question;card.append(b);
    }
    if(active)card.append(link('technology.html#'+active.guide,'Read the related explanation ↗','',true));
    notes.prepend(card);
  }
  function prepare(dialog,id){
    if(!trigger){
      deck=dialog;
      trigger=click('fl-launch','',()=>launch(active?.id));
      trigger.dataset.flight='';
      trigger.append(el('span','fl-long','Explore 3D'),el('span','fl-short','3D'),el('kbd','','H'));
      attr(trigger,'aria-keyshortcuts','H');attr(trigger,'aria-haspopup','dialog');
      one(dialog,'[data-check]').after(trigger);
      for(const opt of all(deck,'#lae-slide-choice option')){
        if(onSlide.has(opt.dataset.slide))opt.textContent+=' (H)';
      }
      dialog.addEventListener('keydown',e=>{
        if(e.key==='Escape'&&e.repeat){e.preventDefault();return;}
        if(!active||e.defaultPrevented||e.key.toLowerCase()!=='h'||e.ctrlKey||e.metaKey||e.altKey||
          e.target.closest('textarea,input,select,summary,[contenteditable=true]'))return;
        e.preventDefault();if(!e.repeat)launch(active.id);
      });
      dialog.addEventListener('close',()=>{if(session?.teacher)dismiss();});
    }
    active=onSlide.get(id);
    trigger.hidden=!active;
    if(active){
      trigger.title='Explore the technology (H) · '+active.question;
      attr(trigger,'aria-label','Explore the technology · '+active.label);
    }
    prompts(dialog,id);
  }

  window.laeFlight={prepare,launch};
  addEventListener('resize',()=>session?.resize());
  addEventListener('beforeprint',dismiss);
  function deepLink(){
    const id=initial.get('tech');
    if(!id||initial.get('diagram')||session)return;
    if(initial.get('present')!=='1'||deck?.open)launch(id);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>queueMicrotask(deepLink),{once:true});
  else if(document.readyState==='interactive')document.addEventListener('DOMContentLoaded',()=>queueMicrotask(deepLink),{once:true});
  else deepLink();
})();
