/* Shared, framework-free reading controls. No user or quiz data leaves the page. */
(() => {
  'use strict';
  const {page, study:group} = document.documentElement.dataset;
  const main = document.querySelector('main#quarto-document-content');
  if (!main || !group) return;
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className=cls;
    if (text!=null) n.textContent=text;
    if (tag==='button') n.type='button';
    return n;
  };
  const link = (href, text, cls='') => {
    const a = el('a',cls,text);
    a.setAttribute('href',href);
    return a;
  };
  const icons = {
    technology:'M10 10 6 6m8 4 4-4M10 14l-4 4m8-4 4 4M9 12a3 3 0 106 0 3 3 0 10-6 0M2 5a3 3 0 106 0 3 3 0 10-6 0m14 0a3 3 0 106 0 3 3 0 10-6 0M2 19a3 3 0 106 0 3 3 0 10-6 0m14 0a3 3 0 106 0 3 3 0 10-6 0',
    formulas:'M11 4H3l6 8-6 8h8m3-10h7m-7 5h7',
    tables:'M4 3h16a1 1 0 011 1v16a1 1 0 01-1 1H4a1 1 0 01-1-1V4a1 1 0 011-1ZM3 8h18M3 14h18M9 8v13',
    figures:'M4 3v17h17M8 16v-4m5 4V8m5 8v-5M8 8l5-5 5 3 3-3',
    readings:'M12 6C9 3 4 3 2 4v15c2-1 7-1 10 2 3-3 8-3 10-2V4c-2-1-7-1-10 2Zm0 0v15',
    quizzes:'m3 6 1.8 1.9L8.5 4M12 6h9M3 13l1.8 1.8 3.7-4M12 13h9M4.8 20h.1M12 20h9',
    lab:'M3 6h4m4 0h10M3 18h10m4 0h4M9 4a2 2 0 100 4 2 2 0 100-4M15 16a2 2 0 100 4 2 2 0 100-4M3 12h11m4 0h3M16 10a2 2 0 100 4 2 2 0 100-4',
    screen:'M3 4h18v13H3zM12 17v4m-4 0h8M10 8l5 2.5L10 13z',
    route:'M3 19h13a4 4 0 0 0 0-8H9a3 3 0 1 1 0-6h11m-3-3 3 3-3 3M5 19a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
    back:'M20 12H4m7-7-7 7 7 7', forward:'M4 12h16m-7-7 7 7-7 7',
    check:'m4 12 5 5L20 6', reset:'M3 10A9 9 0 112 14M3 4v6h6',
    challenge:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0ZM17 7l-3.1 6.9L7 17l3.1-6.9zM12 12h.01',
    up:'M5 15l7-7 7 7',
    bookmark:'M6 4h12v17l-6-4-6 4z',
    list:'M4 5h.01M9 5h12M4 12h.01M9 12h12M4 19h.01M9 19h12',
    play:'M8 5v14l11-7z',
    zoom:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
    clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2',
    pen:'M4 15 16 3l5 5L9 20l-6 1zM13 6l5 5M4 15l5 5'
  };
  const icon = key => {
    const ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg');
    for (const [k,v] of Object.entries({class:'study-icon',viewBox:'0 0 24 24',width:22,height:22,
      fill:'none',stroke:'currentColor','stroke-width':1.9,'aria-hidden':'true','stroke-linecap':'round','stroke-linejoin':'round'})) svg.setAttribute(k,v);
    const shape=document.createElementNS(ns,'path');
    shape.setAttribute('d',icons[key]);svg.append(shape);
    return svg;
  };
  const ready = fn => {
    if (document.readyState==='complete') fn();
    else document.addEventListener('DOMContentLoaded',fn,{once:true});
  };
  const data = () => JSON.parse(document.getElementById('study-data')?.textContent||'{}');
  const route = ['howto','primer','overview','business-overview','regulators','faq','key-figures','videos'];
  const titles = ['How to use this site','What is LAE?','Course overview','How does LAE work?',
    'Who decides what?','Common questions','Key numbers','LAE 101 videos'];
  const topics = ['Introduction','Markets','Costs','Demand','Infrastructure','Partnerships',
    'Policy','Airspace','Market sizing','Sustainability','Capstone','Frontiers'];
  const week = number => 'week-'+String(number).padStart(2,'0');
  const label = node => (node?.textContent||'').trim().replace(/\s+/g,' ');
  const currentId = () => {
    try {return decodeURIComponent(location.hash.slice(1));} catch {return '';}
  };
  const jump = (node,focus=true) => {
    if (!node) return;
    if (focus) {
      if (!node.matches('a,button,select,input,summary,[tabindex]')) node.tabIndex=-1;
      node.focus({preventScroll:true});
    }
    node.scrollIntoView({block:'start',behavior:'instant'});
  };
  // Only explicit ticks on the Orient checklist are remembered. File previews
  // and privacy modes that disallow storage still get an in-memory checklist.
  const saveKey='lae.companion.orient.v1';
  let memory=new Set(), privateList=false;
  function checklist() {
    if (privateList) return new Set(memory);
    try {
      const entries = JSON.parse(localStorage.getItem(saveKey)||'[]');
      if (Array.isArray(entries)) memory = new Set(entries);
    } catch { privateList=true; }
    return new Set(memory);
  }
  const store = list => {
    memory=new Set(list);
    try {
      if (list.size) localStorage.setItem(saveKey,JSON.stringify([...list]));
      else localStorage.removeItem(saveKey);
      privateList=false;
      return true;
    } catch {privateList=true;return false;}
  };
  function choose(buttons, active) {
    for (const b of buttons) b.setAttribute('aria-pressed',String(b===active));
  }
  // Browsers sometimes rebuild the previous page instead of keeping its DOM.
  // On a result click only, keep the selected search with this history entry.
  // No keystroke log, server lookup, quiz answers or cross-page storage.
  function returnToSearch(region,field,save=()=>({}),restore=()=>{}) {
    const previous=history.state?.studyReturn;
    const forget=()=>{
      if (!history.state?.studyReturn) return;
      const state={...history.state};
      delete state.studyReturn;
      try {history.replaceState(state,'');} catch {}
    };
    region.addEventListener('click',event=>{
      const a=event.target.closest('a[href]');
      if (!a||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.altKey||
          event.shiftKey||a.target==='_blank'||a.origin!==location.origin||a.pathname===location.pathname) return;
      const extra=save();
      if (!field.value&&!extra.kind) return;
      const studyReturn={page,term:field.value.slice(0,160),href:a.href,top:a.getBoundingClientRect().top,...extra};
      try {history.replaceState({...history.state,studyReturn},'');} catch {}
    });
    if (previous?.page===page&&typeof previous.term==='string') {
      field.value=previous.term;
      restore(previous);
    }
    addEventListener('pageshow',event=>{
      forget();
      if (event.persisted||previous?.page!==page||!previous.href) return;
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        const target=[...region.querySelectorAll('a[href]')].find(a=>a.href===previous.href&&a.getClientRects().length);
        if (!target||!Number.isFinite(previous.top)) return;
        const offset=Math.max(88,Math.min(previous.top,innerHeight-target.offsetHeight-16));
        target.focus({preventScroll:true});
        window.scrollBy({top:target.getBoundingClientRect().top-offset,behavior:'instant'});
      }));
    });
  }
  // The same topic can appear as a formula, an acronym or a question.
  // Keep the original words in the page and normalise only the search index.
  const normal=value=>value.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'')
    .replace(/[^\p{L}\p{N}]+/gu,' ').trim()
    .replace(/\bbreak even\b/g,'breakeven')
    .replace(/\bkilomet(?:er|re)s?\b/g,'km')
    .replace(/\b(utili|optimi|generali|decentrali|annuali)s/g,'$1z')
    .replace(/\btravell?er/g,'traveler')
    .replace(/\btaxis\b/g,'taxi')
    .replace(/\b(drone|slot|flight|seat|fee|price|passenger|emission|fare|route|ticket|market|cost|lease|profit|airport|vertiport|mission|charge|trip|site|operator)s\b/g,'$1');
  const concepts=[
    [/\b(?:cask|cost per available seat km)\b/,'CASK cost per available seat kilometre'],
    [/\b(?:npv|net present value)\b/,'NPV net present value discounting'],
    [/\b(?:vot|value of time)\b/,'VOT value of time'],
    [/\b(?:hhi|herfindahl|market concentration)\b/,'HHI Herfindahl Hirschman index market concentration competition'],
    [/\b(?:co2e?|carbon|emission)\b/,'carbon emissions CO2 CO2e'],
    [/\b(?:charging|electricity|kwh)\b/,'energy'],
    [/\b(?:capex|capital expenditure)\b/,'CAPEX capital expenditure'],
    [/\b(?:opex|operating expenditure)\b/,'OPEX operating expenditure'],
    [/\b(?:utm|uas traffic management|unmanned traffic management)\b/,'UTM UAS unmanned aircraft traffic management'],
    [/\b(?:air taxi|airtaxi)\b/,'air taxi airtaxi']
  ];
  function searchIndex(text) {
    const words=normal(text);
    return [words,...concepts.filter(([pattern])=>pattern.test(words))
      .map(([,aliases])=>normal(aliases))].join(' ');
  }
  // Pass the reader's own words to the existing site search, without
  // creating a URL, storing the term or loading a second search index.
  function courseSearch(input) {
    const button=el('button','study-small search-course','Search all pages');
    button.setAttribute('aria-haspopup','dialog');
    button.addEventListener('click',()=>{
      const value=input.value.trim();
      if (!value||typeof window.quartoOpenSearch!=='function') return;
      window.quartoOpenSearch();
      requestAnimationFrame(()=>{
        const field=document.querySelector('.aa-Form .aa-Input');
        if (!field) return;
        const overlay=field.closest('.aa-DetachedOverlay');
        if (overlay) {
          const panel=field.closest('.aa-DetachedContainer');
          panel?.setAttribute('role','dialog');
          panel?.setAttribute('aria-label','Search all pages');
          const closed=new MutationObserver(()=>{
            if (overlay.isConnected) return;
            closed.disconnect();
            if (document.activeElement===document.body&&button.isConnected)
              button.focus({preventScroll:true});
          });
          closed.observe(overlay.parentElement,{childList:true});
        }
        field.value=value;
        field.dispatchEvent(new Event('input',{bubbles:true}));
        field.focus();
      });
    });
    return button;
  }
  window.laeStudy={el,link,main,icon,page,group,route,titles,topics,week,label,ready,data,
    currentId,jump,choose,checklist,store,saveKey,returnToSearch,normal,searchIndex,courseSearch};
  window.laeStudy.modelNames={
    wait:'Waiting time',ticket:'Ticket margin',seats:'Load factor',market:'Market shares',rent:'Rent per flight',
    cask:'Cost per seat-km',load:'Breakeven',weather:'Grounded days',price:'Fare & revenue',bottleneck:'Capacity',
    taxi:'Taxi or air',discount:'Discounts',accept:'Acceptance',shock:'Cancellations',site:'Site costs',
    downtime:'Downtime',peak:'Peak pricing',topology:'Site map',contract:'Contract terms',stage:'Value of a study',
    lead:'Head start',trial:'Redesign risk',delay:'Delay',bid:'Slot bids',coordination:'Coordination',
    discountRate:'Discount rate',demand:'Demand cap',monte:'Simulated losses',quiet:'Quieter aircraft',
    carbon:'Electricity mix',priority:'Priority slots',capstone:'Shorter day',connections:'Site links',
    lease:'Unpaid rent',exam:'Noise charge'
  };
  ready(()=>{
    main.querySelectorAll('a[data-icon]').forEach(a=>a.prepend(icon(a.dataset.icon)));
    const items = document.querySelectorAll('#quarto-header .navbar-nav > .nav-item > a');
    const active = {orient:'Orient',week:'Teach',review:'Review',technology:'Review',home:'Home'}[group];
    for (const item of items) if (label(item)===active) item.classList.add('is-current');
    const up=main.querySelector('#quarto-back-to-top');
    if (up) {up.title='Back to top';up.setAttribute('aria-label',up.title);}
  });
})();

/* Tools shared by the lessons, reading guide and review library. */
(() => {
  'use strict';
  const {main,group,page,ready,el,link,icon,label,jump,currentId}=window.laeStudy;
  if (group==='home'||group==='technology') return;

  function setupTables() {
    for (const table of main.querySelectorAll('.table-scroll>table')) {
      const headers=Array.from(table.tHead?.rows[0]?.cells||[]);
      const rows=Array.from(table.tBodies[0]?.rows||[]);
      const wrap=table.parentElement;
      const heading=label(table.closest('section')?.querySelector('h2,h3,h4'));
      // An empty top-left cell introduces row headings. Preserve the whole
      // column label, including simple equalities, when stacking on phones.
      // Keep matrices with multi-level headers or typeset subscripts intact.
      const titles=headers.map(h=>{
        if (!h.querySelector('.math')) return label(h);
        const title=h.cloneNode(true);
        for (const node of title.querySelectorAll('.math')) {
          const value=label(node.querySelector('annotation')||node).replace(/\\[()]/g,'');
          if (!/^[A-Za-z]\s*=\s*\d+(?:\.\d+)?$/.test(value)) return null;
          node.replaceWith(value);
        }
        return label(title);
      });
      if (headers.length>=3 && titles.every((t,i)=>t!==null&&(t||i===0)&&t.length<96) && !table.querySelector('[rowspan],[colspan]') &&
          rows.length && rows.every(r=>r.cells.length===titles.length)) {
        table.classList.add('study-table');
        if (!titles[0]&&titles.length===3) table.classList.add('study-pair');
        // A short comparison needs both numbers in sight at once. Leave
        // long definitions, derivations and multi-line formulae stacked.
        if (titles.length===3 && titles[0] && titles.every(t=>t.length<=26)
            && !table.querySelector('.math') && rows.every(r=>
              [...r.cells].slice(1).every(c=>label(c).length<=12))) {
          table.classList.add('study-compact');
        }
        if (titles.join('|')==='Charters|AM|PM|Day')
          table.classList.add('study-compact','study-window');
        table.setAttribute('role','table');
        table.querySelectorAll('tbody,thead').forEach(n=>n.setAttribute('role','rowgroup'));
        for (const h of headers) {h.scope='col';h.setAttribute('role','columnheader');}
        for (const row of table.rows) row.setAttribute('role','row');
        for (const row of rows) {
          [...row.cells].forEach((cell,i)=>{
            cell.setAttribute('role',cell.tagName==='TH'||(!i&&(!titles[0]||table.classList.contains('study-compact')))?'rowheader':'cell');
            cell.setAttribute('data-column',titles[i]);
          });
        }
      }
      const fit=()=>{
        const wide=wrap.scrollWidth>wrap.clientWidth+2;
        if (wide===wrap.hasAttribute('tabindex')) return;
        if (wide) {
          wrap.tabIndex=0;wrap.setAttribute('role','region');
          wrap.setAttribute('aria-label',(heading||'Table')+'. Scroll horizontally for all columns.');
          wrap.classList.add('table-wide');
        } else {
          for (const att of ['tabindex','role','aria-label']) wrap.removeAttribute(att);
          wrap.classList.remove('table-wide');
        }
      };
      if (window.ResizeObserver) {
        const watch=new ResizeObserver(fit);watch.observe(table);watch.observe(wrap);
      } else fit();
    }
  }

  // The existing self-check handles marking and resets. Observe it only after
  // the page has responded to an action. Nothing here persists or submits.
  function tracker() {
    for (const section of main.querySelectorAll('.selfcheck')) {
      const questions=[...section.querySelectorAll('.selfcheck-q')];
      if (!questions.length) continue;
      const strip=el('div','check-progress study-ui'), message=el('span');
      const meter=el('progress'), find=el('button','study-small');
      meter.setAttribute('aria-label','Questions checked');
      message.setAttribute('role','status');
      strip.append(meter,message,find);questions[0].before(strip);
      const visible=()=>questions.filter(q=>!q.hidden&&!q.classList.contains('study-filtered'));
      const done=q=>q.matches('.is-correct,.is-incorrect');
      let dest;
      function update() {
        const items=visible(), n=items.filter(done).length, missed=items.filter(q=>q.matches('.is-incorrect'));
        meter.max=items.length||1;
        meter.value=n;
        message.textContent=n+' of '+items.length+' checked'+(missed.length?' · '+missed.length+' to revisit':'');
        dest=items.find(q=>!done(q))||missed[0];
        find.hidden=!dest;
        find.textContent=n===items.length?'Review a question':'Next unchecked';
      }
      find.addEventListener('click',()=>jump(dest));
      function mark(event) {
        const q=event.target.closest('.selfcheck-q');
        if (!q) return;
        update();
        const action=q.querySelector('.selfcheck-next');
        if (action) action.hidden=!done(q);
        if (done(q)&&!action) {
          const next=el('button','study-small selfcheck-next study-ui','Next question →');
          q.append(next);
          next.addEventListener('click',()=>{
            const items=visible(), i=items.indexOf(q);
            const target=items[i+1]||items.find(item=>!done(item))||strip;
            jump(target);
          });
        }
        const more=q.querySelector('.selfcheck-next');
        if (more) more.textContent=visible().at(-1)===q?'See progress ↑':'Next question →';
      }
      section.addEventListener('click',mark);
      section.addEventListener('change',mark);
      main.addEventListener('study:filtered',()=>{
        update();
        const items=visible();
        for (const q of items) {
          const more=q.querySelector('.selfcheck-next');
          if (more) more.textContent=items.at(-1)===q?'See progress ↑':'Next question →';
        }
      });
      update();
    }
  }

  function outline() {
    const rail=el('div','read-line study-ui');
    document.querySelector('#quarto-header')?.append(rail);
    const menu=el('button','read-menu study-ui',group==='review'||page==='faq'?'Find':'Sections');
    menu.prepend(icon(group==='review'||page==='faq'?'search':'list'));
    const tools=document.querySelector('#quarto-header .quarto-navbar-tools');
    const top=el('button','read-top study-ui','↑');
    top.setAttribute('aria-label','Back to top');
    top.addEventListener('click',()=>{
      const title=main.querySelector('h1');
      if (title) {title.tabIndex=-1;title.focus({preventScroll:true});}
      window.scrollTo({top:0,behavior:'instant'});
    });
    const details=()=>document.getElementById('mobile-on-this-page');
    const compact=matchMedia('(max-width:991.98px)');
    const toggle=()=>{
      const height=document.documentElement.scrollHeight-innerHeight;
      rail.style.transform='scaleX('+(height>0?Math.max(0,Math.min(1,scrollY/height)):0)+')';
      const show=scrollY>innerHeight*.92 && (compact.matches||group==='review'||page==='faq');
      menu.hidden=!show;
      top.hidden=scrollY<400;
    };
    let scheduled=false;
    function frame() {
      if (scheduled) return;
      scheduled=true;requestAnimationFrame(()=>{scheduled=false;toggle();});
    }
    menu.hidden=true;top.hidden=true;
    if (tools) tools.append(menu,top);else main.append(menu);
    menu.addEventListener('click',()=>{
      const search=main.querySelector('.study-search input');
      if (search) {
        jump(search.closest('.study-search'),false);
        search.focus({preventScroll:true});
      } else {
        const nav=details();
        if (nav) {nav.open=true;jump(nav.querySelector('summary'));}
        else jump(main);
      }
    });
    addEventListener('scroll',frame,{passive:true});addEventListener('resize',frame,{passive:true});
    if (window.ResizeObserver) new ResizeObserver(frame).observe(main);
    toggle();
  }

  // Normal fragment links and the site's search both land on the original
  // headings. Let new, initially collapsed panels expose the target first.
  function align() {
    if (new URLSearchParams(location.search).get('present')==='1') return;
    const id=currentId();
    if (!id || !id.startsWith('try-')&&!id.startsWith('practise-')&&!id.startsWith('explore-')) return;
    const target=document.getElementById(id);
    if (target) requestAnimationFrame(()=>jump(target,false));
  }
  function diagrams() {
    const dialog=document.getElementById('fig-lightbox');
    const pane=dialog?.querySelector('.fig-lightbox-viewport');
    const head=dialog?.querySelector('.fig-lightbox-title');
    if (!pane||!head) return;
    // Keep the existing wheel, pinch, keyboard zoom and modal focus handling.
    // There is one keyboard stop per diagram, on its labelled enlarge button.
    for (const figure of main.querySelectorAll('figure.wdiag.fig-enlargeable')) {
      const control=figure.querySelector('button.fig-enlarge-hint');
      if (!control) continue;
      const name=label(figure.querySelector('.wdiag-cap strong,svg title'))||'diagram';
      figure.removeAttribute('role');
      figure.removeAttribute('tabindex');
      figure.removeAttribute('aria-label');
      control.replaceChildren(icon('zoom'),'Enlarge diagram');
      control.setAttribute('aria-label','Enlarge '+name);
      control.setAttribute('aria-haspopup','dialog');
    }
    new MutationObserver(()=>{
      const graphic=pane.querySelector(':scope > svg');
      const reader=!!graphic&&!document.querySelector('dialog.lae-presentation[open]');
      dialog.classList.toggle('reading-lightbox',reader);
      if (!reader) return;
      const {width,height}=graphic.viewBox.baseVal;
      if (width&&height) pane.style.setProperty('--illustration-ratio',String(width/height));
      head.title=label(head);
      const title=label(graphic.querySelector('title'));
      const short=label(head).split(/\s+—\s+/)[0];
      if (head.title.length>95) head.textContent=short.length<100?short:title||short;
    }).observe(pane,{childList:true});
  }
  ready(()=>{setupTables();tracker();outline();diagrams();});
  addEventListener('load',align,{once:true});
  addEventListener('hashchange',align);
})();
