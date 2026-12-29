/* Review in place. Keep the original reading, fragment links and print layout.
   Screen filters and recall prompts never change a mark or an answer key. */
(() => {
  'use strict';
  const {main,el,link,page,icon,label,ready,topics,currentId,jump,data,examples}=window.laeStudy;
  const library={
    formulas:['Formulas','formula','Search formulas or examples','Try an example here, then open its slide or read the full explanation.'],
    tables:['Tables','table','Search tables and headings','Hide a column and recall each entry before you reveal it.'],
    figures:['Figures','figure','Search diagrams and captions','Open a diagram to enlarge it. Follow a practice link to test the idea in the notes.'],
    technology:['Technology'],
    readings:['Readings','reading','Search titles, authors or topics','Find the main and supplementary readings for each lesson.'],
    quizzes:['Self-check','question','Search question text','Check one answer at a time. Your answers stay on this page and are never submitted.']
  };
  const [,noun,placeholder,guide]=library[page];
  const content=data();
  const numberText=n=>n+' '+noun+(n===1?'':'s');
  const all=(scope,selector)=>Array.from(scope.querySelectorAll(selector));
  const filtered=(node,hide)=>node?.classList.toggle('study-filtered',hide);
  const {normal,searchIndex,courseSearch}=window.laeStudy;
  const heading=element=>label(element.querySelector('h2,h3,legend'));
  const weekNumber=section=>Number(section.id.slice(-2));
  const kindName=id=>id.endsWith('-main')?'main':'supplementary';

  function buildFormula(item,section) {
    const a=item.querySelector('a.lae-try');
    if (!a||!examples) return '';
    const key=new URL(a.href).searchParams.get('slide');
    const cue=content[section.id+'/'+key];
    if (!cue || (cue.lab&&!window.laeExperiments)) return '';
    const name=label(a), row=a.parentElement, paragraph=row.closest('p');
    const open=el('button','study-action solid try-here study-ui');
    const box=el('div','formula-practice study-ui');
    const scene=!!cue.scene && !cue.inline;
    box.hidden=true;box.id='example-'+item.id;
    box.setAttribute('role','group');box.setAttribute('aria-label',name);
    open.setAttribute('aria-controls',box.id);
    const update=()=>{
      open.setAttribute('aria-expanded',String(!box.hidden));
      open.replaceChildren(icon(box.hidden?(cue.lab?'lab':scene?'route':'pen'):'back'),
        box.hidden?'Try here':'Close example');
    };
    update();
    const exampleName=el('span','try-name study-ui',name);
    row.prepend(exampleName,open);
    a.title=name;
    a.setAttribute('aria-label','Open slide for '+name);
    a.replaceChildren(icon('screen'),'Open slide');
    const note=row.querySelector('.lae-formula-note');
    note?.prepend(icon('readings'));
    paragraph.after(box);
    open.addEventListener('click',()=>{
      if (!box.firstChild) {
        if (cue.lab) {
          box.append(examples.prose(el('div','example-heading'),cue.title),examples.lab(cue,true));
        } else if (scene) {
          const path=examples.scene(cue,key,section.id);
          path.querySelector('.example-slide')?.remove();
          box.append(path);
        } else box.append(examples.question(cue,section.id+'/'+key));
      }
      box.hidden=!box.hidden;
      update();
      if (!box.hidden) {
        window.laeFitEquations?.(box);
        if (box.getBoundingClientRect().bottom>innerHeight-8) jump(paragraph,false);
      }
    });
    return name+' '+cue.title;
  }

  function addLink(row,section) {
    const a=row?.querySelector('a[href*="'+section.id+'.html#"]');
    if (!a) return '';
    const action=content[section.id+'/'+a.hash.slice(1)];
    if (!action) return '';
    const [hash,title]=action, live=hash.startsWith('try-'), walk=hash.startsWith('explore-');
    const next=link(section.id+'.html#'+hash,'','review-related study-ui');
    next.append(icon(walk?'route':live?'lab':'pen'),el('span','',walk?'Work it out':live?'Live example':'Practise'),title,icon('forward'));
    row.after(next);
    return title;
  }

  // Only create recall controls in a table once the reader picks a column.
  // The original cells stay available to printing and retain links and maths.
  function recall(item) {
    const table=item.querySelector('table'), head=table?.tHead?.rows[0];
    if (!head||head.cells.length<2||table.querySelector('[rowspan]')) return;
    // A full-width group label is context for the rows below it, not an
    // answer. Leave it in view, including in the Week 1 payment breakdown.
    const rows=Array.from(table.tBodies[0]?.rows||[]).filter(r=>
      r.cells.length===head.cells.length&&!r.querySelector('[colspan]'));
    if (!rows.length) return;
    const shell=el('div','recall study-ui'), title=el('label','','Recall');
    const pick=el('select','study-field'), allButton=el('button','study-small','Reveal all');
    title.prepend(icon('pen'));title.append(pick);shell.append(title,allButton);
    allButton.hidden=true;
    pick.setAttribute('aria-label','Hide a column in '+heading(item));
    pick.add(new Option('Hide a column',''));
    const names=Array.from(head.cells,(th,i)=>{
      const copy=th.cloneNode(true);
      for (const math of all(copy,'.katex-mathml')) math.remove();
      return label(copy)||(i?'Column '+(i+1):'Row label');
    });
    names.forEach((name,i)=>pick.add(new Option(name,String(i))));
    const stage=table.closest('.table-scroll')||table;
    stage.before(shell);
    function clear() {
      for (const node of all(table,'.recall-cover')) node.remove();
      for (const cell of all(table,'.recall-cell')) {
        const answer=cell.querySelector('.recall-content');
        if (answer) answer.replaceWith(...answer.childNodes);
        cell.classList.remove('recall-cell','recall-open');
      }
      allButton.hidden=true;
    }
    function reset() {
      clear();pick.value='';
      window.laeFitEquations?.(table);
    }
    pick.addEventListener('change',()=>{
      clear();
      if (pick.value==='') return;
      const i=Number(pick.value);
      allButton.hidden=false;
      rows.forEach((row,index)=>{
        const cell=row.cells[i];
        if (!label(cell)) return;
        const answer=el('div','recall-content'), b=el('button','recall-cover study-ui','Reveal');
        const rowLabel=i&&table.classList.contains('study-compact')?label(row.cells[0]):'';
        const name=names[i]+', '+(rowLabel||'row '+(index+1));
        answer.id='entry-'+item.id+'-'+index;
        b.setAttribute('aria-controls',answer.id);
        b.setAttribute('aria-expanded','false');
        b.setAttribute('aria-label','Reveal '+name);
        answer.append(...cell.childNodes);
        cell.classList.add('recall-cell');
        cell.append(b,answer);
        b.addEventListener('click',()=>{
          const show=cell.classList.toggle('recall-open');
          b.setAttribute('aria-expanded',String(show));
          b.textContent=show?'Hide':'Reveal';
          b.setAttribute('aria-label',b.textContent+' '+name);
          if (show) window.laeFitEquations?.(answer);
        });
      });
    });
    allButton.addEventListener('click',()=>{reset();pick.focus({preventScroll:true});});
  }

  function entries(section) {
    const items=[], groups=[], details=section.querySelector('details.fig-week-details');
    const item=(nodes,words,kind='')=>items.push({nodes,words:searchIndex(words),kind,visible:true});
    if (page==='formulas'||page==='tables') {
      for (const block of all(section,':scope > section.level3')) {
        const words=label(block);
        const title=page==='formulas'?buildFormula(block,section):
          addLink(block.querySelector('a[href*="'+section.id+'.html#"]')?.closest('p'),section);
        if (page==='tables') recall(block);
        item([block],words+' '+title);
      }
    } else if (page==='figures') {
      for (const caption of all(section,'p.fig-title')) {
        const notes=caption.nextElementSibling, diagram=notes?.nextElementSibling;
        if (!notes||!diagram) continue;
        const title=addLink(notes,section);
        const tags=[caption,notes,diagram];
        if (title) tags.push(notes.nextElementSibling);
        diagram.after(notes);
        if (title) notes.after(tags[3]);
        item(tags,label(caption)+' '+label(diagram)+' '+title);
      }
    } else if (page==='readings') {
      for (const block of all(section,':scope > section.level3')) {
        const kind=kindName(block.id);
        for (const list of all(block,':scope > ul')) {
          const before=list.previousElementSibling;
          const tag=before?.matches('p')?before:null;
          const names=[list];
          if (tag) names.push(tag);
          groups.push({nodes:names,parent:list});
          for (const li of all(list,':scope > li')) {
            const source=Array.from(li.querySelectorAll('a[href^="http"]'),a=>a.hostname).join(' ');
            item([li],[kind,label(tag),label(li),source].join(' '),kind);
          }
        }
        groups.push({nodes:[block],parent:block});
      }
    } else {
      // Answers and explanations must never be searchable clues.
      for (const q of all(section,'.selfcheck-q')) item([q],label(q.querySelector('legend')));
    }
    return {section,items,groups,details,wasOpen:details?.open};
  }

  function weekTools(row) {
    const {section,details,items}=row;
    const n=weekNumber(section);
    const line=section.querySelector(':scope > h2 + p');
    const info=el('div','review-tools study-ui'), count=el('span','study-chip');
    const full=link(section.id+'.html','Week '+n+' notes','study-text-link');
    full.prepend(icon('readings'));
    info.append(count,full);row.count=count;
    if (page==='quizzes') {
      const challenge=link(section.id+'.html#challenge','Weekly challenge','study-text-link');
      challenge.prepend(icon('challenge'));
      info.append(challenge);
    }
    if (line?.querySelector('a[href*="week-"]')) {
      const other=line.querySelector('a[href*="#"]');
      if (other) info.append(link(other.getAttribute('href'),page==='quizzes'?'Check in the notes':'Reading list','study-text-link'));
      line.classList.add('print-reference');
      line.before(info);
    } else section.querySelector('h2').after(info);
    if (details) {
      const picker=el('select','study-field diagram-picker');
      picker.setAttribute('aria-label','Find a diagram in Week '+n);
      picker.addEventListener('change',()=>{
        const choice=items.find(entry=>entry.nodes[0].id===picker.value)?.nodes[0];
        if (!choice) return;
        details.open=true;
        location.hash=choice.id;
        jump(choice);
      });
      info.append(picker);
      row.picker=picker;
      row.sum=details.querySelector('summary');
    }
  }

  function tools(rows) {
    const nav=el('nav','review-pages study-ui');
    nav.setAttribute('aria-label','Review library');
    const tabs=Object.entries(library).map(([name,[title]])=>{
      const a=link(name+'.html',title);
      if (name===page) a.setAttribute('aria-current','page');
      a.prepend(icon(name));nav.append(a);
      return [name,a];
    });
    const toolbar=el('div','study-search review-search study-ui');
    toolbar.setAttribute('role','search');toolbar.setAttribute('aria-label',library[page][0]);
    toolbar.id='find-'+page;
    const search=el('input','study-field'), wrap=el('label'), weeks=el('select','study-field week-filter');
    const category=el('select','study-field group-filter');
    const clear=el('button','study-small clear-review','Clear filters');
    const count=el('span','review-count'), result=el('div','review-result study-ui');
    const matches=el('div','review-empty study-ui'), again=el('button','study-action','Show all '+noun+'s');
    search.type='search';search.placeholder=placeholder;search.autocomplete='off';
    search.setAttribute('aria-label',placeholder);
    search.maxLength=160;search.setAttribute('enterkeyhint','search');
    weeks.setAttribute('aria-label','Filter by week');
    weeks.add(new Option('All weeks',''));
    for (const {section} of rows) {
      const n=weekNumber(section);
      weeks.add(new Option('Week '+n+' · '+topics[n-1],String(n)));
    }
    category.setAttribute('aria-label','Reading list');
    category.add(new Option('Both lists',''));category.add(new Option('Main','main'));
    category.add(new Option('Supplementary','supplementary'));
    wrap.append(icon('search'),search);toolbar.append(wrap,weeks);
    if (page==='readings') toolbar.append(category);
    count.setAttribute('role','status');count.setAttribute('aria-atomic','true');
    result.append(count,clear);clear.hidden=true;
    const broader=courseSearch(search);
    matches.append(el('strong','','No matches here'),el('div','','Try a shorter phrase or choose another week.'),again,broader);
    const title=main.querySelector('#title-block-header');
    title.querySelector('p.subtitle')?.classList.add('print-reference');
    title.append(el('p','subtitle study-ui',guide));
    const marker=main.querySelector('p.hub-card-title');
    for (const n of [marker,marker?.nextElementSibling,marker?.previousElementSibling]) {
      if (n?.matches('p,ul')) n.classList.add('print-reference');
    }
    rows[0].section.before(nav,toolbar,result,matches);
    return {weeks,category,search,tabs,count,result,matches,clear,again,broader};
  }

  // A single reader uses the original, zoomable diagrams. The list remains
  // available on request and in print. No duplicated SVGs or fragment IDs.
  function figureReader(rows,strip,count) {
    const allItems=rows.flatMap(row=>row.items.map(item=>({row,item})));
    const shell=el('div','figure-reader study-ui');
    const prev=el('button'), next=el('button'), pick=el('select','study-field');
    const toggle=el('button','study-small reading-mode');
    shell.setAttribute('role','group');shell.setAttribute('aria-label','Browse figures');
    prev.setAttribute('aria-label','Previous diagram');next.setAttribute('aria-label','Next diagram');
    pick.setAttribute('aria-label','Choose a diagram');
    prev.append(icon('back'));next.append(icon('forward'));
    shell.append(prev,pick,next);strip.after(shell);strip.append(toggle);
    const viewer=document.getElementById('fig-lightbox');
    const nav=el('div','gallery-controls'), position=el('span');
    const back=prev.cloneNode(true), forward=next.cloneNode(true);
    position.setAttribute('role','status');
    nav.append(back,position,forward);
    viewer?.querySelector('.fig-lightbox-zoom')?.before(nav);
    const title=entry=>entry.item.nodes[0];
    let gallery=true, pos=0, pool=[], selected=null, status='';
    function paint(changeURL=false) {
      shell.hidden=!gallery||!pool.length;
      nav.hidden=!gallery||pool.length<2;
      toggle.hidden=!pool.length;
      toggle.replaceChildren(icon(gallery?'list':'figures'),gallery?'List view':'One at a time');
      main.classList.toggle('reading-figures',gallery);
      selected=pool[pos];
      for (const row of rows) {
        const show=selected?.row===row;
        row.section.classList.toggle('other-diagrams',gallery&&!show);
        if (show) row.details.open=true;
      }
      for (const entry of allItems) {
        for (const n of entry.item.nodes) n.classList.toggle('other-diagrams',gallery&&entry!==selected);
      }
      count.textContent=status;
      if (!selected) return;
      if (gallery) {
        prev.disabled=pos===0;next.disabled=pos===pool.length-1;
        back.disabled=prev.disabled;forward.disabled=next.disabled;
        position.textContent=(pos+1)+' / '+pool.length;
        pick.value=String(pos);
        count.textContent='Figure '+(pos+1)+' of '+pool.length+' · Week '+weekNumber(selected.row.section);
        if (changeURL) {
          const url=new URL(location.href);url.hash=title(selected).id;
          history.replaceState(history.state,'',url);
        }
      }
      main.dispatchEvent(new Event('study:section'));
    }
    function update() {
      status=count.textContent;
      pool=allItems.filter(entry=>entry.item.visible);
      pos=Math.max(0,pool.indexOf(selected));
      const options=pool.map((entry,i)=>new Option(
        (i+1)+'. '+label(title(entry))+' · W'+weekNumber(entry.row.section),String(i)));
      pick.replaceChildren(...options);paint();
    }
    function select(target) {
      const index=pool.findIndex(({item,row})=>row.section===target||
        item.nodes.some(node=>node.contains(target)));
      if (index<0) return;
      pos=index;paint();
    }
    const move=step=>{
      pos=Math.max(0,Math.min(pool.length-1,pos+step));paint(true);
      if (document.activeElement===document.body) pick.focus({preventScroll:true});
    };
    const inDialog=(step,source)=>{
      if (!gallery||!pool[pos+step]) return;
      move(step);
      selected.item.nodes[2].querySelector('.fig-enlarge-hint')?.click();
      if (source&&!source.disabled) source.focus({preventScroll:true});
    };
    back.addEventListener('click',()=>inDialog(-1,back));
    forward.addEventListener('click',()=>inDialog(1,forward));
    viewer?.addEventListener('keydown',event=>{
      if (nav.hidden||event.altKey||event.ctrlKey||event.metaKey||
          !['ArrowLeft','ArrowRight'].includes(event.key)) return;
      if (viewer.querySelector('.fig-lightbox-viewport[data-zooming]')) return;
      event.preventDefault();inDialog(event.key==='ArrowLeft'?-1:1);
    });
    viewer?.addEventListener('close',()=>{
      if (gallery&&selected) selected.item.nodes[2].querySelector('.fig-enlarge-hint')?.focus({preventScroll:true});
    });
    prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
    pick.addEventListener('change',()=>{pos=+pick.value;paint(true);});
    toggle.addEventListener('click',()=>{gallery=!gallery;paint();});
    main.addEventListener('keydown',e=>{
      if (!gallery||!['ArrowLeft','ArrowRight'].includes(e.key)||e.metaKey||e.altKey||e.ctrlKey) return;
      if (!e.target.closest('figure.wdiag,.figure-reader button')) return;
      e.preventDefault();const inFigure=e.target.closest('figure.wdiag');
      move(e.key==='ArrowRight'?1:-1);
      if (inFigure) selected.item.nodes[2].querySelector('.fig-enlarge-hint')?.focus({preventScroll:true});
    });
    return {update,select,bar:()=>gallery?shell:null};
  }

  // Quarto's scroll tracker assumes every heading has a height. Track the
  // visible headings here so filtered-out weeks never light up on scroll.
  function trackSections(rows) {
    const toc=document.getElementById('TOC');
    if (!toc) return;
    const sections=rows.map(row=>row.section);
    const last=main.querySelector('#where-else-to-look');
    if (last) sections.push(last);
    const entries=sections.map(section=>[section,document.getElementById('toc-'+section.id)]).filter(([,a])=>a);
    if (!entries.length) return;
    toc.classList.add('review-tracked');
    let queued=false,previous;
    function mark() {
      queued=false;
      const visible=entries.filter(([s])=>s.getClientRects().length);
      const at=visible.filter(([section])=>section.getBoundingClientRect().top<innerHeight*.34);
      const active=(at.at(-1)||visible[0])?.[1];
      if (previous===active) return;
      previous?.removeAttribute('aria-current');
      active?.setAttribute('aria-current','location');
      previous=active;
    }
    function refresh() {
      if (!queued) {queued=true;requestAnimationFrame(mark);}
    }
    main.addEventListener('study:filtered',refresh);
    main.addEventListener('study:section',refresh);
    addEventListener('scroll',refresh,{passive:true});addEventListener('resize',refresh,{passive:true});
    if (window.ResizeObserver) new ResizeObserver(refresh).observe(main);
    refresh();
  }

  function quizReview(rows,strip) {
    // A retry only uses mistakes within the current filter.
    const summary=el('button','study-small check-again');
    strip.append(summary);
    let errors=[];
    function refresh() {
      const visible=rows.flatMap(row=>row.items).filter(i=>i.visible).map(i=>i.nodes[0]);
      errors=visible.filter(q=>q.classList.contains('is-incorrect'));
      summary.hidden=!errors.length;
      summary.textContent='Retry '+errors.length+(errors.length===1?' missed question':' missed questions');
    }
    summary.addEventListener('click',()=>{
      if (window.laeStudy.retry) window.laeStudy.retry(errors);
      else jump(errors[0]);
    });
    for (const name of ['change','click']) main.addEventListener(name,event=>{
      if (event.target.closest('.selfcheck-q')) refresh();
    });
    main.addEventListener('study:filtered',refresh);
  }

  ready(()=>{
    const rows=all(main,':scope > section.level2[id^="week-"]').map(entries);
    if (!rows.length||rows.some(row=>!row.items.length)) return;
    const {weeks,category,search,tabs,count,result,matches,clear,again,broader}=tools(rows);
    for (const row of rows) weekTools(row);
    const gallery=page==='figures'?figureReader(rows,result,count):null;
    if (gallery) {
      // The screen can show a single diagram. The handout should include the
      // complete index even in browsers that skip closed details in print.
      let folded;
      addEventListener('beforeprint',()=>{
        if (folded) return;
        folded=rows.map(row=>row.details).filter(item=>item&&!item.open);
        for (const item of folded) item.open=true;
      });
      addEventListener('afterprint',()=>{
        for (const item of folded||[]) item.open=false;
        folded=null;
      });
    }
    trackSections(rows);
    if (page==='quizzes') quizReview(rows,result);

    const params=new URLSearchParams(location.search);
    const requested=Number(params.get('week'));
    if (requested>=1&&requested<=12&&Number.isInteger(requested)) weeks.value=String(requested);
    if (params.get('topic')) search.value=params.get('topic').slice(0,160);
    if (page==='readings'&&['main','supplementary'].includes(params.get('list'))) category.value=params.get('list');

    let lastSearch=false;
    function filter(sync=true) {
      const terms=normal(search.value).split(/\s+/).filter(Boolean);
      const active=!!weeks.value||!!category.value||!!terms.length;
      const targets=[];
      let found=0, total=0, sections=0;
      for (const row of rows) {
        const {section,items,groups,details}=row;
        const same=!weeks.value||+weeks.value===weekNumber(section);
        const wasHidden=section.classList.contains('study-filtered');
        let here=0;
        for (const item of items) {
          const show=same&&(!category.value||item.kind===category.value)&&terms.every(word=>item.words.includes(word));
          if (show&&!item.visible&&page==='formulas') targets.push(item.nodes[0]);
          if (item.visible!==show) {
            for (const node of item.nodes) filtered(node,!show);
            item.visible=show;
          }
          if (show) here++;
        }
        filtered(section,!here);
        for (const group of groups) {
          const visible=items.some(i=>i.visible&&group.parent.contains(i.nodes[0]));
          for (const tag of group.nodes) filtered(tag,!visible);
        }
        if (here) sections++;
        found+=here;total+=items.length;
        row.count.textContent=numberText(here);
        if (details) {
          if (active&&!lastSearch) row.wasOpen=details.open;
          if (active) details.open=!!here;
          if (!active&&lastSearch) details.open=row.wasOpen;
          row.sum.textContent='Week '+weekNumber(section)+' diagrams';
          row.picker.replaceChildren(new Option('Jump to a diagram',''));
          for (const entry of items) if (entry.visible) {
            const node=entry.nodes[0];
            row.picker.add(new Option(label(node),node.id));
          }
        }
        if (wasHidden&&here&&page==='tables') targets.push(section);
      }
      lastSearch=active;
      for (const [name,a] of tabs) a.setAttribute('href',name+'.html'+(weeks.value&&name!=='technology'?'?week='+weeks.value:''));
      count.textContent=(active?found+' of '+numberText(total):numberText(total))+
        (weeks.value?' · Week '+weeks.value:sections?' across '+sections+(sections===1?' week':' weeks'):'');
      matches.hidden=!!found;
      broader.hidden=!terms.length||typeof window.quartoOpenSearch!=='function';
      clear.hidden=!active;
      gallery?.update();
      main.dispatchEvent(new Event('study:filtered'));
      if (targets.length) requestAnimationFrame(()=>targets.forEach(node=>window.laeFitEquations?.(node)));
      if (sync) {
        const url=new URL(location.href);
        if (weeks.value) url.searchParams.set('week',weeks.value);else url.searchParams.delete('week');
        if (category.value) url.searchParams.set('list',category.value);else url.searchParams.delete('list');
        // Keep text typed by the student out of the address and referral links.
        url.searchParams.delete('topic');
        url.hash='';
        if (url.href!==location.href) history.replaceState(history.state,'',url);
      }
    }

    function reset() {
      weeks.value='';search.value='';category.value='';
      filter();
      search.focus({preventScroll:true});
    }
    for (const b of [clear,again]) b.addEventListener('click',reset);
    weeks.addEventListener('change',()=>filter());
    category.addEventListener('change',()=>filter());
    search.addEventListener('input',()=>filter());
    search.addEventListener('keydown',event=>{
      if (event.key!=='Enter') return;
      const first=rows.flatMap(row=>row.items).find(item=>item.visible);
      if (first) {event.preventDefault();jump(gallery?.bar()||first.nodes[0]);}
    });
    window.laeStudy.returnToSearch(main,search);
    filter(false);

    function expose(target) {
      if (!target||!main.contains(target)) return;
      const section=target.closest('section.level2[id^="week-"]');
      if (!section) return;
      if (target.closest('.study-filtered')) {
        if (weeks.value) weeks.value=String(weekNumber(section));
        search.value='';category.value='';
        filter(false);
        const url=new URL(location.href);
        if (weeks.value) url.searchParams.set('week',weeks.value);
        url.searchParams.delete('topic');url.searchParams.delete('list');
        history.replaceState(history.state,'',url);
      }
      const details=section.querySelector('details.fig-week-details');
      if (details) details.open=true;
      gallery?.select(target);
      return true;
    }
    const locate=()=>{
      const target=document.getElementById(currentId());
      if (expose(target)) requestAnimationFrame(()=>jump(gallery?.bar()||target,false));
    };
    document.addEventListener('click',event=>{
      const a=event.target.closest('a[href^="#"],#TOC a[data-scroll-target]');
      if (!a||event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey) return;
      let key;
      try {key=decodeURIComponent(a.hash.slice(1));} catch {return;}
      const target=document.getElementById(key);
      if (expose(target)&&a.closest('#TOC,#mobile-on-this-page')) {
        event.preventDefault();
        event.stopPropagation();
        const menu=a.closest('details');
        if (menu) menu.open=false;
        const dest=new URL(location.href);
        dest.hash=key;
        history.replaceState(history.state,'',dest);
        jump(gallery?.bar()||target);
      }
    },true);
    expose(document.getElementById(currentId()));
    addEventListener('load',locate,{once:true});
    addEventListener('hashchange',locate);
  });
})();
