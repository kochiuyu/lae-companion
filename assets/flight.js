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
  function sharePanel(item) {
    const host=el('div','fl-extra fl-join');
    host.hidden=true;host.id='fl-join';
    const bits=atob(item.code),on=i=>bits.charCodeAt(i>>3)&(128>>(i&7));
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
    copy.append(el('strong','fl-brow',weekName+' · '+item.label),el('div','fl-sub','Try it on your phone'),
      el('p','',item.ask),el('p','fl-small','Scan to open a fresh copy of the online question. No sign-in is needed. Each person controls their own diagram.'),
      link(publicLink(item),'Open the online question ↗','fl-link',true));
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
        const field=el('input');field.type='range';field.min=0;field.max=max;field.step=1;
        attr(field,'aria-label',name);
        const onInput=()=>update({[key]:field.valueAsNumber},key);
        const minus=click('','−',()=>{field.stepDown();onInput();},'Decrease '+name.toLowerCase());
        const plus=click('','+',()=>{field.stepUp();onInput();},'Increase '+name.toLowerCase());
        field.addEventListener('input',onInput);
        track.append(minus,field,plus,amount);group.append(caption,track);
        sync.push(state=>{
          const value=state[key],out=value+(unit==='%'?'':' ')+unit;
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
    const model=models[key],state={...model.route[0]};
    let turn=0,mode='see',extra='',resizeId=0;
    const screen=el('dialog','fl-screen');
    screen.setAttribute('aria-labelledby','fl-title');
    screen.dataset.topic=key;
    const origin=document.activeElement;
    const bar=el('div','fl-bar');
    const back=click('fl-back',teacher?'← Back to slide':'← Back to lesson',dismiss);
    back.title='Return without advancing (Esc)';
    const name=el('div','fl-week',weekName+' · '+item.label);
    const reset=click('fl-restart','Reset',()=>{showExtra('');visit(0);});
    const share=click('fl-qr','QR',()=>showExtra(extra==='share'?'':'share'));
    const sources=click('fl-sources','Sources',()=>showExtra(extra==='info'?'':'info'));
    share.title='Show the student QR code (Q)';attr(share,'aria-keyshortcuts','Q');
    attr(share,'aria-controls','fl-join');attr(share,'aria-expanded','false');
    attr(sources,'aria-controls','fl-info');attr(sources,'aria-expanded','false');
    bar.append(back,name,reset,sources,share);
    const heading=el('div','fl-title',item.question);heading.id='fl-title';
    attr(heading,'role','heading');attr(heading,'aria-level','2');
    const main=el('div','fl-main'),board=el('div','fl-board');
    const well=el('div','fl-well'),frame=el('div','fl-frame');
    // All markup comes from the trusted, static course build. Keep the
    // necessary definitions inside the visible SVG for offline viewers.
    frame.innerHTML=item.svg.replace(/^(<svg[^>]*>)/,'$1'+symbols);
    const svg=one(frame,'svg'),v=diagram(svg);
    const syncPins=usePicture(frame,svg,model,state,update);
    well.append(frame);
    const fields=el('div','fl-fields'),syncControls=controls(model,fields,update);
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
    const qr=sharePanel(item),info=references(item);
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
    screen.append(bar,heading,main,qr,info,nav);
    session={screen,origin,teacher,resize:queueLayout};
    const modelView=()=>({
      see:['What changes?',teacher?'Ask the class':'Try a question'],
      ask:[teacher?'Ask the class':'Your turn','Show answer'],
      discuss:['Why it matters','Back to the example']
    })[mode];
    function update(values,setting){
      Object.assign(state,values);
      model.normalise?.(state,setting);
      turn=fixStep(model,state,turn);
      mode='see';
      paint();
    }
    function visit(i){
      turn=i;mode='see';Object.assign(state,model.route[i]);paint();
    }
    function step(delta){
      if(extra){showExtra('');return;}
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
      screen.dataset.phase=mode;
      screen.dataset.turn=turn;
      syncControls(state);syncPins();v.apply(state);
      const r=model.draw(v,state);
      if(model.hoist){
        svg.classList.toggle('fl-hoist',!!state.method&&state.step<3);
        text(hint,state.method?['Drag the parcel down or select Lower.','Lower the parcel until it rests on the ground.','Pull the hook back up or select Reel in.','The hook is back. Select Carry to try again.'][state.step]:model.action);
      }
      attr(svg,'aria-label',r.title+'. '+r.body+' '+r.line+'. '+r.alt);
      const [tag,label]=modelView();
      text(brow,tag);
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
      text(next,extra?'Back to diagram':mode==='ask'?'Show answer':last?(mode==='discuss'?'Finish':'Discuss →'):'Next →');
      text(help,extra?'Esc or Page Down to return to the diagram':'Page Down to continue · Q to share · Esc to return');
      trail.hidden=!!extra;prev.hidden=!!extra;
      nav.classList.toggle('fl-side-nav',!!extra);
    }
    function showExtra(name){
      const previous=extra;
      extra=name;
      main.hidden=!!extra;qr.hidden=extra!=='share';info.hidden=extra!=='info';
      attr(share,'aria-expanded',extra==='share');attr(sources,'aria-expanded',extra==='info');
      text(share,extra==='share'?'Hide QR':'QR');
      text(sources,extra==='info'?'Close':'Sources');
      navState();queueLayout();
      if(name||previous)focus((name||previous)==='share'?share:sources);
    }
    function layout(){
      resizeId=0;
      if(session?.screen!==screen||!screen.open)return;
      const shown=extra==='share'?qr:extra==='info'?info:main;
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
      const minHeight=()=>Math.min(screen.clientHeight*.29,well.clientWidth*.53);
      for(let pass=0;pass<12;pass++){
        screen.style.setProperty('--fl-scale',scale);
        if(!extra)place();
        const bad=shown.scrollHeight>shown.clientHeight+2||shown.scrollWidth>shown.clientWidth+2||
          bar.scrollWidth>bar.clientWidth+1||nav.scrollWidth>nav.clientWidth+1||
          !extra&&(panel.scrollHeight>panel.clientHeight+2||panel.scrollWidth>panel.clientWidth+2||
            fields.scrollWidth>fields.clientWidth+1||well.clientHeight<minHeight()||
            all(fields,'.fl-choices button').some(b=>b.scrollWidth>b.clientWidth+2)||
            (!line.hidden&&line.scrollWidth>line.clientWidth+2));
        if(!bad)break;
        scale*=.955;
      }
    }
    function queueLayout(){
      if(!resizeId)resizeId=requestAnimationFrame(layout);
    }
    function leave(){
      if(extra)showExtra('');
      else dismiss();
    }
    screen.addEventListener('cancel',e=>{
      if(e.cancelable){e.preventDefault();leave();}else dismiss();
    });
    screen.addEventListener('close',()=>{if(session?.screen===screen)dismiss();});
    screen.addEventListener('keydown',e=>{
      if(e.metaKey||e.altKey||e.ctrlKey||e.defaultPrevented)return;
      const k=e.key.toLowerCase();
      if(k==='escape'||k==='h'||k==='q'){
        e.preventDefault();e.stopPropagation();
        if(e.repeat)return;
        if(k==='q')showExtra(extra==='share'?'':'share');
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
      trigger.append(el('span','fl-long','Explore technology'),el('span','fl-short','Tech'),el('kbd','','H'));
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
