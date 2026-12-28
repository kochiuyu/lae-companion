/* Classroom distribution. The QR symbol always points at the published
   lesson. The text link opens the same case in this copy of the course. */
(() => {
  'use strict';
  const study=window.laeStudy;
  const {el,link,week,topics,icon,groupCodes}=study;
  if (!groupCodes || typeof HTMLDialogElement==='undefined' || !HTMLDialogElement.prototype.showModal) return;
  const variants=['','-b','-c'];
  const href=(i,j)=>week(i)+'.html#challenge'+variants[j];
  function code(address) {
    const bits=atob(groupCodes[address]), edge=37, border=4;
    const at=i=>bits.charCodeAt(i>>3)&(128>>(i&7));
    const ns='http://www.w3.org/2000/svg';
    const symbol=document.createElementNS(ns,'svg');
    const paper=document.createElementNS(ns,'rect');
    const ink=document.createElementNS(ns,'path');
    symbol.setAttribute('viewBox','0 0 45 45');
    symbol.setAttribute('class','group-symbol');
    symbol.setAttribute('aria-hidden','true');
    symbol.setAttribute('shape-rendering','crispEdges');
    paper.setAttribute('width','45');
    paper.setAttribute('height','45');
    paper.setAttribute('fill','#fff');
    let path='';
    for (let y=0;y<edge;y++) {
      for(let x=0;x<edge;) {
        if (!at(y*edge+x)) {x++;continue;}
        const start=x;
        while (x<edge && at(y*edge+x)) x++;
        path+='M'+(start+border)+' '+(y+border)+'h'+(x-start)+'v1h-'+(x-start)+'z';
      }
    }
    ink.setAttribute('d',path);
    ink.setAttribute('fill','#110d19');
    symbol.append(paper,ink);
    return symbol;
  }
  study.groupBoard=(library,amount)=>{
    if (topics.some((_,i)=>variants.some((_,j)=>!groupCodes[href(i+1,j)]))) return;
    const dialog=el('dialog','group-board'), shell=el('div','group-shell');
    const bar=el('div','group-bar'), picker=el('select','group-picker');
    const close=el('button','group-close','Close');
    const title=el('div','group-title'), question=el('h2'), label=el('div','group-control');
    const cards=el('div','group-cards');
    const guide=el('div','group-guide');
    const back=el('button','group-return','Show all groups');
    const instructions=el('span','group-instructions','Scan your group’s code or select its starting value.');
    const keys=el('span','group-keys','1–3 enlarge a code');
    const local=location.protocol==='file:' || !!document.querySelector('.offline-copy');
    if (local) instructions.textContent='Scan online or select a value to open the downloaded lesson.';
    let current,source,large=-1;
    const id='lae-group-heading';
    question.id=id;
    dialog.setAttribute('aria-labelledby',id);
    title.setAttribute('aria-live','polite');
    picker.setAttribute('aria-label','Choose a week to project');
    for (const [i,name] of topics.entries()) picker.add(new Option('Week '+(i+1)+' · '+name,i+1));
    close.autofocus=true;
    close.setAttribute('aria-label','Close classroom view');
    close.addEventListener('click',()=>dialog.close());
    bar.append(picker,close);
    title.append(question,label);
    back.prepend(icon('back'));
    guide.append(instructions,keys,back);
    shell.append(bar,title,cards,guide);
    const room=study.createLessonRoom?.(shell,dialog);
    function together(value) {
      if (!room||room.mode.hidden) return;
      if (large>=0) magnify(-1,false);
      room.toggle(value);
      room.mode.focus({preventScroll:true});
    }
    if (room) {
      close.before(room.mode);
      room.mode.addEventListener('click',()=>together(!room.active()));
    }
    dialog.append(shell);
    function url(value) {
      if (location.protocol==='file:') return;
      const dest=new URL(location.href);
      if (value) dest.searchParams.set('board',value);
      else dest.searchParams.delete('board');
      // Never include a student's typed search in the classroom address.
      if (value) dest.searchParams.delete('topic');
      if (dest.href!==location.href) {
        try { history.replaceState(history.state,'',dest); } catch {}
      }
    }
    const compact=matchMedia('(max-width:980px) and (min-aspect-ratio:11/10), (max-width:350px)');
    function pickerLabels() {
      for (const [i,opt] of Array.from(picker.options).entries()) {
        const prefix='Week '+(i+1);
        const label=compact.matches&&(large>=0||innerWidth<=350)?prefix:prefix+' · '+topics[i];
        if (opt.text!==label) opt.text=label;
      }
    }
    compact.addEventListener('change',pickerLabels);
    const cardButtons=()=>Array.from(cards.querySelectorAll('.group-zoom'));
    function magnify(next,focus=true) {
      const previous=large;
      large=next;pickerLabels();
      dialog.toggleAttribute('data-expanded',large>=0);
      for (const [i,b] of cardButtons().entries()) {
        const zoom=i===large;
        b.closest('.group-card').hidden=large>=0&&!zoom;
        b.setAttribute('aria-pressed',String(zoom));
        b.title=zoom?'Show all groups':'Enlarge this code';
        b.setAttribute('aria-label',b.title+' · Group '+String.fromCharCode(65+i));
      }
      back.hidden=large<0;
      keys.hidden=large>=0;
      if (focus) {
        const node=cardButtons()[large<0?previous:large];
        node?.focus({preventScroll:true});
        if (large<0) node?.scrollIntoView({block:'nearest',behavior:'instant'});
      }
      if (large>=0) dialog.scrollTop=0;
    }
    function display(i) {
      current=i;
      picker.value=String(i);
      const meta=library[week(i)].challenge;
      room?.reset(meta);
      question.textContent=meta.title;
      label.textContent=meta.control;
      cards.replaceChildren();
      for (const [j,value] of meta.inputs.entries()) {
        const address=href(i,j),name='Group '+String.fromCharCode(65+j),text=amount(meta,value);
        const tile=el('div','group-card');
        const expand=el('button','group-zoom'), heading=el('span','group-name',name);
        const open=link(address,text,'group-value');
        open.setAttribute('aria-label','Open Week '+i+', '+name+', '+meta.control+', '+text);
        open.append(icon('forward'));
        heading.append(icon('zoom'));
        expand.append(heading,code(address));
        expand.addEventListener('click',()=>magnify(large===j?-1:j));
        tile.append(expand,open);cards.append(tile);
      }
      magnify(-1,false);dialog.scrollTop=0;
      url(i);
    }
    back.addEventListener('click',()=>magnify(-1));
    dialog.addEventListener('cancel',e=>{
      if (room?.active()) { e.preventDefault();together(false); }
      else if (large>=0) { e.preventDefault();magnify(-1); }
    });
    // An address ending in #examples can move focus back to the document
    // after showModal. Keep the first clicker press inside the open board.
    const restoreFocus=()=>requestAnimationFrame(()=>{
      if (dialog.open&&!dialog.contains(document.activeElement)) close.focus({preventScroll:true});
    });
    window.addEventListener('pageshow',restoreFocus);
    document.addEventListener('keydown',e=>{
      if (!dialog.open||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.isComposing||e.target===picker||e.repeat) return;
      if (room&&e.key.toLowerCase()==='w') {
        e.preventDefault();together(!room.active());
      } else if(room?.key(e.key)) {
        e.preventDefault();
      } else if (/^[1-3]$/.test(e.key)) {
        if(room?.active())together(false);
        e.preventDefault();magnify(Number(e.key)-1);
      } else if (e.key==='0'&&large>=0) {
        e.preventDefault();magnify(-1);
      } else if (['PageDown','PageUp'].includes(e.key)) {
        e.preventDefault();
        const n=current+(e.key==='PageDown'?1:-1);
        if (n>=1&&n<=topics.length) {display(n);close.focus({preventScroll:true});}
      }
    });
    // Moving focus during change interrupts the arrow keys on a native select.
    picker.addEventListener('change',()=>display(+picker.value));
    dialog.addEventListener('close',()=>{
      if (dialog.open) return;
      if(room?.active())room.toggle(false);
      url(null);
      const dest=document.querySelector('.group-launch[data-week="'+current+'"]')||source;
      if (dest?.isConnected) {
        dest.focus({preventScroll:true});
        if (source!==dest) dest.closest('.case-tile').scrollIntoView({behavior:'instant',block:'center'});
      }
      cards.replaceChildren();
      dialog.remove();
    });
    return (i,b)=>{
      if (dialog.open) return;
      source=b;
      document.body.append(dialog);
      display(i);
      dialog.showModal();
      restoreFocus();
    };
  };
})();
