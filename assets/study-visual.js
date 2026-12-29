/* The same SVG model runs in the notes, figure library and teaching deck.
   Only the live settings are shared, in this document. No progress is saved. */
(() => {
  'use strict';
  if (!window.laeStudy || !window.laeInk) return;
  const {el,link,main,icon,page,ready,currentId,jump}=window.laeStudy;
  const {models}=window.laeInk;
  const index=JSON.parse(document.getElementById('diagram-index').textContent);
  const bySlide=new Map(index.map(item=>[item.slide,item]));
  const initial=new URLSearchParams(location.search);
  const week=item=>item.page==='howto'?'Orient':'Week '+Number(item.page.slice(-2));
  const keyOf=item=>'diagram-'+item.id;
  const partner=item=>index.find(d=>d.page===item.page && d.id!==item.id);
  const equal=(a,b)=>a.every((v,i)=>v===b[i]);
  const settings=new Map(),readers=new Map();
  const button=(cls,name,label)=>{
    const node=el('button',cls,name);
    if (label) node.setAttribute('aria-label',label);
    return node;
  };
  const project=item=>{
    const a=link(item.page+'.html?present=1&teach=1&slide='+item.slide+'&diagram='+item.id,
      'Project','example-slide vx-project');
    a.prepend(icon('screen'));
    a.setAttribute('aria-label','Project interactive diagram · '+item.title);
    return a;
  };
  const stepValue=(spec,v)=>Math.min(spec.max,Math.max(spec.min,
    spec.min+spec.step*Math.round((v-spec.min)/spec.step)));
  const startValues=model=>model.controls.map(c=>c.start);

  // Keep the SVG itself stable while replacing its children. Pointer capture
  // belongs to that stable element, so dragging past the grip keeps working.
  function bindDrawing(svg,model,get,change) {
    let drag;
    function point(e,inverse) {
      const cursor=svg.createSVGPoint();
      cursor.x=e.clientX;cursor.y=e.clientY;
      return cursor.matrixTransform(inverse);
    }
    function move(e) {
      if (!drag||drag.pointer!==e.pointerId) return;
      const d=drag.area,i=+d.drive,axis=d.axis,values=get().slice();
      // A finger often lands on a diagram while scrolling through a lesson.
      // Wait for a tap or a gesture along the active axis before editing.
      if (drag.ignore) return;
      if (drag.pending) {
        const dx=Math.abs(e.clientX-drag.x),dy=Math.abs(e.clientY-drag.y);
        if (Math.max(dx,dy)>7) {
          if (axis==='tap'||(axis==='x'&&dy>dx)||(axis==='y'&&dx>dy)) {
            drag.ignore=true;
            return;
          }
          drag.pending=false;
        } else if (e.type!=='pointerup') return;
      }
      if (axis==='tap') {
        if (e.type==='pointerup') {
          values[i]=+d.value;
          change(values);
        }
        return;
      }
      const p=point(e,drag.inverse);
      function apply(n,a,b,x) {
        const spec=model.controls[n];
        values[n]=stepValue(spec,spec.min+(spec.max-spec.min)*(x-a)/(b-a));
      }
      if (axis==='diagonal') {
        // Moving the diagonal split of the HHI grid changes both axes.
        const dx=p.x-drag.p.x,dy=p.y-drag.p.y;
        const pos=Math.abs(dy)>Math.abs(dx)?p.y-d.origin+(+d.a):p.x;
        apply(i,+d.a,+d.b,pos);
      } else {
        apply(i,+d.a,+d.b,axis==='y'?p.y:p.x);
        if (axis==='xy') apply(+d.second,+d.c,+d.d,p.y);
      }
      change(values);
    }
    svg.addEventListener('pointerdown',e=>{
      if (drag||e.button!==0||!e.isPrimary) return;
      const area=e.target.closest('[data-drive]')?.dataset;
      if (!area) return;
      e.preventDefault();
      // A new explanation can resize the panel mid-gesture. A stationary
      // finger must still denote the same data point when released.
      const inverse=svg.getScreenCTM().inverse();
      drag={area,pointer:e.pointerId,inverse,p:point(e,inverse),x:e.clientX,y:e.clientY,
        pending:e.pointerType==='touch'||area.axis==='tap'};
      svg.setPointerCapture(e.pointerId);
      if (area.axis!=='tap') svg.classList.add('vx-grabbing');
      if (!drag.pending) move(e);
    });
    svg.addEventListener('pointermove',move);
    function release(e) {
      if (e.pointerId!==drag?.pointer) return;
      if (e.type==='pointerup') move(e);
      drag=null;svg.classList.remove('vx-grabbing');
      if (svg.hasPointerCapture(e.pointerId)) svg.releasePointerCapture(e.pointerId);
    }
    for (const type of ['pointercancel','pointerup','lostpointercapture']) svg.addEventListener(type,release);
  }

  // The visible native sliders, +/- keys and SVG targets all change the same
  // quantities. A page reader need not interpret coordinates or recognise colour.
  function field(spec,i,get,change) {
    const node=el('div','vx-field');
    const row=el('div','vx-caption'),name=el('span','',spec.name),value=el('span','vx-reading');
    row.append(name,value);
    const tools=el('div','vx-adjust');
    const range=el('input','vx-range');
    Object.assign(range,{type:'range',min:spec.min,max:spec.max,step:spec.step,value:spec.start});
    range.setAttribute('aria-label',spec.name);
    const binary=spec.max-spec.min===spec.step;
    const minus=button('vx-nudge','−',binary?spec.format(spec.min):'Decrease '+spec.name.toLowerCase());
    const plus=button('vx-nudge','+',binary?spec.format(spec.max):'Increase '+spec.name.toLowerCase());
    function set(v) {
      const next=get().slice();
      next[i]=stepValue(spec,v);change(next);
    }
    minus.addEventListener('click',()=>set(get()[i]-spec.step));
    plus.addEventListener('click',()=>set(get()[i]+spec.step));
    range.addEventListener('input',()=>set(+range.value));
    tools.append(minus,range,plus);
    node.append(row,tools);
    function update(v) {
      value.textContent=spec.format(v);
      range.value=v;
      range.setAttribute('aria-valuetext',spec.format(v));
      // Keep focus on a stepper at a limit. Clamping makes further presses inert.
      minus.setAttribute('aria-disabled',String(v===spec.min));
      plus.setAttribute('aria-disabled',String(v===spec.max));
    }
    return {node,range,update};
  }

  function mount(item,presenting=false) {
    const model=models.get(item.id);
    const root=el('div','vx-core');
    root.dataset.model=item.id;
    root.setAttribute('role','group');
    root.setAttribute('aria-label',item.title);
    const board=el('div','vx-board'),panel=el('div','vx-panel');
    const photo=el('div','vx-canvas');
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('class','vx-picture');svg.setAttribute('viewBox','0 0 480 306');
    svg.setAttribute('role','img');svg.setAttribute('focusable','false');
    photo.append(svg);
    const fields=el('div','vx-fields'),context=el('div','vx-context',model.context);
    const task=el('div','vx-stage'),stage=el('strong','vx-brow'),prompt=el('div','vx-prompt');
    const comparing=model.controls[model.contrast[0]];
    const changeFrom=comparing.format(model.answer[model.contrast[0]]);
    const changeTo=comparing.format(model.contrast[1]);
    const result=el('div','vx-outcome'),value=el('div','vx-value'),work=el('div','vx-math');
    const read=el('div','vx-meaning'),actions=el('div','vx-actions');
    const hint=button('vx-action vx-hint','Hint'),solve=button('vx-action vx-solve','Show answer'),reset=button('vx-action vx-reset','Reset');
    reset.title='Restore the starting values';
    task.append(stage,prompt);result.append(value,work,read);
    result.setAttribute('role','status');result.setAttribute('aria-atomic','true');
    actions.append(hint,solve,reset);board.append(photo,fields);
    panel.append(context,task,result,actions);
    root.append(board,panel);
    let values=(settings.get(item.id)||startValues(model)).slice();
    let mode=presenting?-1:0,backup=null;
    const get=()=>values;
    function change(next) {
      if (mode>=2 && !equal(next,values)) {mode=0;backup=null;}
      if (equal(next,values)) return;
      values=next;
      paint();
    }
    function changeMode(next) {
      // A comparison varies just one assumption. Keep the learner's
      // own settings available until they explicitly move a control.
      if (mode>=2 && next<2 && backup) {values=backup;backup=null;}
      if (next>=2) {
        if (mode<2) backup=values.slice();
        values=model.answer.slice();
        if (next===3) values[model.contrast[0]]=model.contrast[1];
      }
      mode=next;
      paint();
    }
    const controls=model.controls.map((spec,i)=>field(spec,i,get,change));
    fields.append(...controls.map(c=>c.node));
    bindDrawing(svg,model,get,change);
    hint.addEventListener('click',()=>changeMode(mode===3?2:mode===2?3:mode===1?0:1));
    solve.addEventListener('click',()=>changeMode(mode>=2||mode===-1?0:2));
    reset.addEventListener('click',()=>{
      values=startValues(model);backup=null;mode=presenting?-1:0;
      paint();
    });
    let lastAnnouncement='';
    function paint(){
      const drawing=model.draw(values);
      settings.set(item.id,values.slice());
      controls.forEach((c,i)=>c.update(values[i]));
      svg.innerHTML=drawing.art;
      const describe=controls.map(c=>c.range.getAttribute('aria-label')+' '+c.range.getAttribute('aria-valuetext')).join(', ');
      svg.setAttribute('aria-label',item.title+' '+describe+'. '+(mode===-1?'Predict the result.':drawing.meaning));
      const success=equal(values,model.answer);
      root.dataset.phase=String(mode);
      root.dataset.met=String(success && mode!==-1);
      stage.textContent=mode===-1?'Predict':mode===3?'Compare · '+changeFrom+' → '+changeTo:
        mode===2?'Worked answer':mode===1?'Hint':success?'Target reached':'Try it';
      prompt.textContent=mode===1?model.hint:mode===3?model.contrast[2]:mode===2?model.finding:model.task;
      hint.textContent=mode===3?'Answer':mode===2?'Compare':mode===1?'Task':'Hint';
      hint.setAttribute('aria-pressed',String(mode===1||mode===3));
      solve.textContent=mode===-1?'Show result':mode>=2?'My settings':'Show answer';
      result.hidden=mode===-1;
      if (!result.hidden) {
        value.textContent=drawing.value;
        work.textContent=drawing.work;
        read.textContent=mode===3?model.explain:mode===2||success?model.insight:drawing.meaning;
        const announcement=stage.textContent+': '+value.textContent;
        if (lastAnnouncement!==announcement) {
          result.setAttribute('aria-label',announcement);
          lastAnnouncement=announcement;
        }
      }
      if (presenting) {
        const keys=screen?.querySelector('.vx-keys');
        if (keys) {
          const next=['show the result','give a hint','show the answer','change one assumption','return to the slide'][mode+1];
          keys.textContent='Page Down to '+next+'     ·     Page Up to go back     ·     Q to share     ·     Esc to leave';
        }
        resizeScreen();
      }
      else fitLine(work);
    }
    paint();
    function sync(){
      const next=settings.get(item.id);
      if (next&&!equal(values,next)) {values=next.slice();mode=0;backup=null;paint();}
    }
    return {root,sync,range:controls[0].range,work,
      step:dir=>{
        if (dir>0&&mode===3) return false;
        changeMode(Math.max(-1,mode+dir));
        return true;
      }};
  }

  function fitLine(work) {
    if (!work?.clientWidth) return;
    work.style.removeProperty('font-size');
    if (work.scrollWidth>work.clientWidth) {
      const size=parseFloat(getComputedStyle(work).fontSize);
      work.style.fontSize=(Math.floor(size*(work.clientWidth-3)/work.scrollWidth*10)/10)+'px';
    }
  }

  function reader(item) {
    const model=models.get(item.id);
    const content=el('div','vx-content');
    const head=el('div','vx-head'),question=el('div','vx-title',item.title);
    question.setAttribute('role','heading');question.setAttribute('aria-level','4');
    const heading=el('div','vx-heading');
    heading.append(el('div','vx-kicker',week(item)+' · Classroom example'),question);
    head.append(heading,project(item));
    const explore=mount(item);
    readers.set(item.id,explore);
    const foot=el('div','vx-foot');
    const more=el('details','vx-extension'),ask=el('summary','','Try a new question');
    const second=el('details','vx-second');
    second.append(el('summary','','Check your reasoning'),el('div','',model.check));
    more.append(ask,el('div','',model.extend),second);
    const related=page==='figures'?link(item.page+'.html#'+keyOf(item),'Read this section'):
      link('figures.html#'+keyOf(item),'All 26 diagrams');
    related.append(icon('forward'));
    const explain=el('details','vx-explain');
    const reason=el('details','vx-response');
    reason.append(el('summary','',model.ask),el('div','',model.response));
    explain.append(el('summary','','Read the diagram'),el('div','',model.read),reason);
    foot.append(explain,more,related);
    const other=partner(item);
    const connection=el('div','vx-connection');
    const step=link('#'+keyOf(other),other.label,'vx-pair');
    step.append(icon('forward'));
    connection.append(el('span','',model.link),step);
    content.append(head,explore.root,foot,connection);
    // Size the changing calculation after the hidden panel becomes visible.
    if (window.ResizeObserver) {
      let previousWidth;
      const ro=new ResizeObserver(([entry])=>{
        const width=entry.contentRect.width;
        if (width===previousWidth) return;
        previousWidth=width;
        if (width) requestAnimationFrame(()=>fitLine(explore.work));
      });
      ro.observe(content);
    }
    return content;
  }

  // Inline experiments replace only the screen copy of a static figure. The
  // source caption and diagram are available via the toggle, fragment and print.
  const revealers=new Map();
  function addLesson(item) {
    const source=document.getElementById(item.target);
    if (!source || !models.has(item.id)) return;
    const isFigure=source.matches('figure.wdiag');
    const host=el('div','vx-host study-ui');host.id=keyOf(item);
    const top=el('div','vx-top');
    const live=button('vx-tab',isFigure?'Interactive diagram':'Try it yourself · '+item.label);
    live.prepend(icon('lab'));
    const still=isFigure?button('vx-tab','Original diagram'):null;
    const content=reader(item);content.id='view-'+keyOf(item);
    live.setAttribute('aria-controls',content.id);
    top.append(live);
    if (still) {
      still.prepend(icon('figures'));still.setAttribute('aria-controls',item.target);
      top.append(still);
    } else {
      host.classList.add('vx-follow');
      live.append(el('span','vx-plus','+'));
    }
    host.append(top,content);
    if (isFigure) source.before(host);else source.after(host);
    function show(open) {
      if (isFigure) {
        live.setAttribute('aria-pressed',String(open));
        still.setAttribute('aria-pressed',String(!open));
        source.classList.toggle('vx-away',open);
      } else {
        live.setAttribute('aria-expanded',String(open));
        live.querySelector('.vx-plus').textContent=open?'−':'+';
      }
      content.hidden=!open;
      host.classList.toggle('vx-closed',!open);
      if (open) fitLine(readers.get(item.id).work);
    }
    live.addEventListener('click',()=>show(isFigure||content.hidden));
    still?.addEventListener('click',()=>show(false));
    if (isFigure) revealers.set(item.target,()=>{show(false);return source;});
    revealers.set(keyOf(item),()=>{show(true);return host;});
    show(isFigure&&currentId()!==item.target||currentId()===keyOf(item));
    const nav=main.querySelector('.example-index');
    if (nav) {
      const a=link('#'+host.id,item.label,'vx-link');
      a.prepend(icon('figures'));a.title=item.title;
      a.addEventListener('click',()=>show(true));
      nav.append(a);
    }
  }

  // A small, independent collection. Do not interfere with the original
  // figure browser, its week filters, lightbox, keyboard shortcuts or printing.
  function library() {
    const shell=el('div','vx-host vx-library study-ui');
    shell.id='interactive';
    const top=el('div','vx-top'),open=button('vx-tab','Interactive diagrams · '+index.length);
    open.prepend(icon('figures'));
    const sign=el('span','vx-plus');open.append(sign);
    open.setAttribute('aria-controls','vx-library-body');
    top.append(open);
    for (const d of index) {
      const target=el('span','vx-bookmark');
      target.id=keyOf(d);target.setAttribute('aria-hidden','true');
      shell.append(target);
    }
    const drawer=el('div','vx-library-body'),controls=el('div','vx-chooser');
    drawer.id='vx-library-body';
    const prev=button('vx-action','←','Previous interactive diagram');
    const next=button('vx-action','→','Next interactive diagram');
    const pick=el('select','vx-select');
    pick.setAttribute('aria-label','Choose an interactive diagram');
    index.forEach((d,i)=>pick.add(new Option((i+1)+' · '+week(d)+' · '+d.label,d.id)));
    controls.append(prev,pick,next);
    const pageView=el('div','vx-selected');
    drawer.append(controls,pageView);shell.append(top,drawer);
    const title=main.querySelector('#title-block-header');
    if (title) title.after(shell);else main.prepend(shell);
    const start=index.find(d=>Number(d.page.slice(-2))===Number(initial.get('week')))||index[0];
    let active=start;
    const shelf=new Map();
    function setOpen(yes) {
      drawer.hidden=!yes;open.setAttribute('aria-expanded',String(yes));
      sign.textContent=yes?'−':'+';
      shell.classList.toggle('vx-closed',!yes);
    }
    function select(d,save=false) {
      active=d;pick.value=d.id;
      if (!shelf.has(d)) shelf.set(d,reader(d));
      pageView.replaceChildren(shelf.get(d));
      prev.disabled=d===index[0];next.disabled=d===index.at(-1);
      setOpen(true);
      fitLine(readers.get(d.id).work);
      if (save) {
        const url=new URL(location.href);
        url.hash=keyOf(d);history.replaceState(history.state,'',url);
      }
      return shell;
    }
    for (const d of index) revealers.set(keyOf(d),()=>select(d));
    revealers.set(shell.id,()=>select(start));
    setOpen(false);
    open.addEventListener('click',()=>{
      if (drawer.hidden) {select(active,true);return;}
      setOpen(false);
      const url=new URL(location.href);url.hash='';history.replaceState(history.state,'',url);
    });
    pick.addEventListener('change',()=>select(index[pick.selectedIndex],true));
    const turn=(n)=>{select(index[pick.selectedIndex+n],true);};
    prev.addEventListener('click',()=>turn(-1));
    next.addEventListener('click',()=>turn(1));
  }

  // A modal layer above the current slide retains its step, reveal, notes,
  // screen mode and slide number. Page Down predicts, reveals and explains.
  let current, trigger, deck, screen, experiment;
  let pending=0;
  function layout() {
    pending=0;
    if (!screen?.open||!experiment) return;
    if (experiment.root.hidden) {
      screen.style.setProperty('--vx-scale','1');
      return;
    }
    const group=experiment.root,work=experiment.work;
    const panel=group.querySelector('.vx-panel');
    const board=group.querySelector('.vx-board');
    // Scale only when text needs more headroom. Use the largest fitting
    // size, including the two-line titles and longest worked explanation.
    const fits=scale=>{
      screen.style.setProperty('--vx-scale',String(scale));
      fitLine(work);
      return panel.scrollHeight<=panel.clientHeight+1 && panel.scrollWidth<=panel.clientWidth+1 &&
        board.scrollHeight<=board.clientHeight+1 && screen.scrollHeight<=screen.clientHeight+1 &&
        group.scrollWidth<=group.clientWidth+1;
    };
    if (fits(1)) return;
    let lo=.48,hi=1;
    for (let i=0;i<7;i++) {
      const test=(lo+hi)/2;if (fits(test)) lo=test;else hi=test;
    }
    fits(lo);
  }
  function resizeScreen() {
    if (!pending && screen?.open) pending=requestAnimationFrame(layout);
  }
  addEventListener('resize',resizeScreen);

  function closeScreen() {
    if (!screen) return;
    cancelAnimationFrame(pending);pending=0;
    screen.close();screen.remove();screen=null;experiment=null;
    const url=new URL(location.href);url.searchParams.delete('diagram');
    history.replaceState(history.state,'',url);
    if (trigger?.isConnected && deck?.open) {
      const back=trigger.getClientRects().length?trigger:deck.querySelector('[data-notes]');
      back?.focus({preventScroll:true});
    }
    if (current) readers.get(current.id)?.sync();
  }

  // The fixed, public lesson URL opens a fresh, unsolved exercise. No
  // clicks, answers or student identifiers enter the QR or leave the page.
  function joinPanel(item) {
    const model=models.get(item.id);
    const url='https://kochiuyu.github.io/lae-companion/'+item.page+'.html#'+keyOf(item);
    const panel=el('section','vx-join');
    panel.id='vx-join';
    panel.hidden=true;
    panel.setAttribute('aria-label','Open the exercise on another device');
    const square=el('div','vx-symbol'),code=atob(item.code);
    const on=i=>code.charCodeAt(i>>3)&(128>>(i&7));
    // One path, one subpath per run of dark modules. Include the full
    // four-module quiet zone around the 37 by 37 grid.
    let path='';
    for(let y=0;y<37;y++){
      for(let x=0;x<37;x++){
        if(!on(37*y+x)) continue;
        const start=x;
        while(x+1<37&&on(37*y+x+1)) x++;
        const count=x-start+1;
        path+='M'+(4+start)+' '+(4+y)+'h'+count+'v1h-'+count+'z';
      }
    }
    square.innerHTML='<svg viewBox="0 0 45 45" class="vx-qr-art" shape-rendering="crispEdges" '+
      'role="img" aria-label="QR code for the online exercise"><rect width="45" height="45" fill="white"/>'+
      '<path d="'+path+'" fill="#241835"/></svg>';
    const copy=el('div','vx-invite');
    const a=link(url,'Open the online exercise','vx-join-link');
    a.target='_blank';a.rel='noopener noreferrer';
    copy.append(el('strong','vx-join-label','Scan to try it · '+week(item)),
      el('div','vx-challenge',model.task),el('div','vx-guide',model.read),
      el('div','vx-start','Each device starts with the original numbers. The online exercise needs internet access.'),a);
    panel.append(square,copy);
    return panel;
  }

  function launch(key) {
    if (!key||!current||current.id!==key||!deck?.open||screen) return;
    const item=current;
    screen=el('dialog','vx-screen study-ui');
    screen.setAttribute('aria-labelledby','vx-screen-title');
    const bar=el('div','vx-bar'),title=el('div','vx-screen-title',item.title);
    title.id='vx-screen-title';
    const back=button('vx-back','Back to slide');
    back.prepend(icon('back'));back.addEventListener('click',closeScreen);
    const qr=button('vx-share','QR','Show or hide the student QR code');
    qr.title='Share this exercise with the class (Q)';
    qr.setAttribute('aria-keyshortcuts','Q');
    qr.setAttribute('aria-expanded','false');
    qr.setAttribute('aria-controls','vx-join');
    bar.append(el('span','vx-week',week(item)+' · Example'),title,qr,back);
    experiment=mount(item,true);
    const keys=el('div','vx-keys','Drag or use the controls     ·     Page Down to show the result     ·     Q to share     ·     Esc to leave');
    const join=joinPanel(item);
    const help=el('div','vx-keys vx-help','Press Q or Page Down to return to the diagram');
    help.hidden=true;
    screen.append(bar,experiment.root,join,keys,help);
    function share(visible) {
      experiment.root.hidden=visible;keys.hidden=visible;
      join.hidden=!visible;help.hidden=!visible;
      qr.setAttribute('aria-expanded',String(visible));
      qr.textContent=visible?'Hide QR':'QR';
      qr.focus({preventScroll:true});
      layout();
    }
    qr.addEventListener('click',()=>share(join.hidden));
    document.body.append(screen);
    function dismiss() {
      if (!join.hidden) share(false);else closeScreen();
    }
    screen.addEventListener('cancel',event=>{
      event.preventDefault();
      if (event.cancelable) dismiss();else closeScreen();
    });
    screen.addEventListener('keydown',event=>{
      if (event.defaultPrevented||event.ctrlKey||event.altKey||event.metaKey) return;
      // A direct link opens two stacked dialogs in one action. A native
      // Escape can dismiss both at once, especially after hiding the QR.
      // Handle the key before the browser acts on the stack.
      if (event.key==='Escape') {
        event.preventDefault();if (!event.repeat) dismiss();return;
      }
      const key=event.key,slider=event.target.matches('input[type=range]');
      if (key.toLowerCase()==='q' || !join.hidden && ['PageDown','PageUp','ArrowRight','ArrowLeft'].includes(key)) {
        event.preventDefault();if (!event.repeat) share(join.hidden);return;
      }
      if (key.toLowerCase()==='v') {
        event.preventDefault();if (!event.repeat) closeScreen();return;
      }
      if (slider&&!['PageDown','PageUp'].includes(key)) return;
      if (['PageDown','PageUp','ArrowLeft','ArrowRight'].includes(key)) {
        event.preventDefault();
        if (!event.repeat&&!experiment.step(['PageDown','ArrowRight'].includes(key)?1:-1)) closeScreen();
      }
    });
    screen.showModal();back.focus({preventScroll:true});
    const url=new URL(location.href);url.searchParams.set('diagram',item.id);
    history.replaceState(history.state,'',url);
    layout();
    document.fonts?.ready.then(resizeScreen);
  }
  // A student can work without presenter notes. In class the teacher gets
  // a spare question and the two related experiments in the existing Notes.
  function addPrompts(dialog,id) {
    if (!current && id!=='title' && id!=='summary') return;
    const notes=dialog.querySelector('.lae-notes-body');
    const chooser=dialog.querySelector('#lae-slide-choice');
    const panel=el('div','vx-coach');
    panel.append(el('strong','',current?'Discuss the diagram':'Interactive diagrams'));
    if (current) {
      const model=models.get(current.id);
      panel.append(el('p','',model.ask));
      const compare=el('details','vx-coach-key');
      compare.append(el('summary','','Discuss the answer'),el('p','',model.response),
        el('strong','','Compare the outcomes'),el('p','',model.finding+' '+model.explain));
      panel.append(compare);
    } else {
      panel.append(el('p','','Choose Explore or press V on slides marked (V). Press Q to let students scan the exercise. Ask for a prediction before revealing the result.'));
    }
    for (const d of current?[current]:index) {
      const opt=Array.from(chooser.options).find(o=>o.dataset.slide===d.slide);
      if (!opt) continue;
      const play=button('vx-teach',current?'Explore now':'Slide '+opt.textContent.split('.')[0]+' · '+d.label);
      play.prepend(icon('lab'));
      play.title=d.title;
      play.addEventListener('click',()=>{
        if (d!==current) {
          chooser.value=opt.value;
          chooser.dispatchEvent(new Event('change',{bubbles:true}));
        }
        launch(d.id);
      });
      panel.append(play);
    }
    notes.prepend(panel);
  }
  function prepare(dialog,id) {
    if (!trigger) {
      deck=dialog;trigger=button('vx-launch','Explore');
      for (const opt of dialog.querySelectorAll('#lae-slide-choice option')) {
        if (bySlide.has(opt.dataset.slide)) opt.textContent+=' (V)';
      }
      trigger.prepend(icon('lab'));trigger.append(el('kbd','','V'));
      trigger.setAttribute('aria-keyshortcuts','V');trigger.setAttribute('aria-haspopup','dialog');
      trigger.setAttribute('data-vx','');
      dialog.querySelector('[data-check]').after(trigger);
      trigger.addEventListener('click',()=>launch(current?.id));
      dialog.addEventListener('keydown',event=>{
        if (event.key==='Escape'&&event.repeat) {event.preventDefault();return;}
        if (!current||event.key.toLowerCase()!=='v'||event.metaKey||event.altKey||event.ctrlKey||
          event.target.closest('input,textarea,select,[contenteditable=true]')) return;
        event.preventDefault();if (!event.repeat) launch(current.id);
      });
      dialog.addEventListener('close',closeScreen);
    }
    current=bySlide.get(id);
    addPrompts(dialog,id);
    trigger.hidden=!current;
    dialog.querySelector('[data-zoom]').textContent=current?'Original':'Diagram';
    if (current) {
      trigger.title='Explore the diagram (V) · '+current.label;
      trigger.setAttribute('aria-label','Explore interactive diagram · '+current.label);
    }
  }

  if (page!=='figures') window.laeVisuals={prepare,launch};
  ready(()=>{
    if (page==='figures') library();else index.forEach(addLesson);
    const locate=(scroll=true)=>{
      if (deck?.open) return;
      const block=revealers.get(currentId())?.();
      if (block && scroll) requestAnimationFrame(()=>jump(block,false));
    };
    locate(false);
    addEventListener('hashchange',()=>locate());
    addEventListener('load',()=>locate(),{once:true});
    document.addEventListener('click',event=>{
      const a=event.target.closest('a[href^="#"]');
      if (!a||event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey) return;
      const id=a.hash.slice(1);
      if (revealers.has(id)) {
        revealers.get(id)();
        if (currentId()===id) locate();
      }
    });
    if (initial.get('present')==='1') launch(initial.get('diagram'));
  });
})();

