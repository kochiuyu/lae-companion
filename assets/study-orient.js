/* Eight pre-class readings. No automatic marking, sign-in or forced order. */
(() => {
  'use strict';
  const {main,el,link,icon,ready,route,titles,topics,week,page,choose,label,jump,
    currentId,checklist,store,saveKey}=window.laeStudy;
  const index=route.indexOf(page);
  const afterTitle=()=>main.querySelector('.orient-actions')||main.querySelector('#mobile-on-this-page')||main.querySelector('#title-block-header');

  function progress() {
    const end=index===route.length-1;
    const lessons=[...main.querySelectorAll('#lessons > ol > li')];
    const header=el('details','orient-route study-ui');
    const summary=el('summary'), dots=el('span','orient-dots'), status=el('span','route-status');
    const heading=el('b','','Orient · '+(index+1)+' of '+route.length);
    dots.setAttribute('aria-hidden','true');
    summary.append(heading,dots,status);
    const nav=el('nav','orient-tasks'), tip=el('span');
    nav.setAttribute('aria-label','Before Week 1');
    const items=route.map((name,i)=>{
      const goto=link(name+'.html',titles[i]);
      if (i===index) goto.setAttribute('aria-current','page');
      const dot=el('i'), iText=el('span','',String(i+1));
      goto.prepend(iText);nav.append(goto);dots.append(dot);
      if (i===index) dot.classList.add('here');
      return {goto,iText,dot};
    });
    const control=el('div','orient-local'), reset=el('button','study-small','Clear ticks');
    const undo=el('button','study-small','Undo');
    undo.hidden=true;
    control.append(tip,reset,undo);header.append(summary,nav,control);
    main.querySelector('#title-block-header').before(header);

    const footer=el('nav','study-ui route-exit');
    footer.setAttribute('aria-label','Continue through Orient');
    const back=index?link(route[index-1]+'.html','Previous'):link('index.html#orient','All pages');
    back.prepend(icon('back'));
    const check=el('button','study-action');
    const next=end?link('week-01.html','Week 1','cta solid'):link(route[index+1]+'.html',titles[index+1],'cta solid');
    next.append(icon('forward'));footer.append(back,check,next);
    main.querySelector('#quarto-back-to-top')?.before(footer);

    let filmCount, go;
    const ticks=[];
    const watchedKey=i=>'watched-'+(i+1);
    if (lessons.length) {
      const control=el('div','film-progress study-ui');
      filmCount=el('strong');filmCount.setAttribute('role','status');
      go=el('button','study-small','Next unwatched');
      go.addEventListener('click',()=>jump(lessons[ticks.findIndex(t=>!t.checked)]));
      control.append(filmCount,go);
      main.querySelector('#lessons > ol').before(control);
      for (const [i,item] of lessons.entries()) {
        const mark=el('label','watched study-ui','Watched'), box=el('input');
        box.type='checkbox';box.setAttribute('aria-label','Watched Lesson '+(i+1)+', '+label(item.querySelector('strong')));
        mark.prepend(box);item.append(mark);ticks.push(box);
        box.addEventListener('change',()=>{
          const saved=checklist();
          if (box.checked) saved.add(watchedKey(i));else saved.delete(watchedKey(i));
          if (ticks.every(t=>t.checked)) saved.add(page);else saved.delete(page);
          save(saved);
        });
      }
    }
    let previous=null, available=true;
    function save(saved) {
      available=store(saved);
      render(saved);
    }
    function render(saved=checklist()) {
      const done=route.filter(n=>saved.has(n)).length;
      status.textContent=done===route.length?'All complete':done?done+' done':'All pages';
      items.forEach(({goto,iText,dot},i)=>{
        const yes=saved.has(route[i]);
        goto.classList.toggle('done',yes);dot.classList.toggle('done',yes);
        iText.textContent=yes?'✓':String(i+1);
        goto.setAttribute('aria-label',(i+1)+'. '+titles[i]+(yes?', completed':''));
      });
      tip.textContent=available?'Your ticks stay in this browser.':'Your ticks will clear when you leave this page.';
      reset.hidden=!saved.size;undo.hidden=!previous;
      if (end) {
        const count=ticks.filter((t,i)=>t.checked=saved.has(watchedKey(i))).length;
        if (filmCount) filmCount.textContent=count+' of '+lessons.length+' watched';
        if (go) go.hidden=count===ticks.length;
        check.textContent=count===ticks.length?'All videos watched':'Review video list';
        check.onclick=()=>jump(main.querySelector('#lessons'));
      } else {
        check.textContent=saved.has(page)?'✓ Page complete':'Mark complete';
        check.setAttribute('aria-pressed',String(saved.has(page)));
        check.title='Keep a tick for this page in this browser';
      }
    }
    if (!end) check.addEventListener('click',()=>{
      const saved=checklist();
      if (saved.has(page)) saved.delete(page);else saved.add(page);
      previous=null;save(saved);
    });
    reset.addEventListener('click',()=>{previous=checklist();save(new Set());undo.focus();});
    undo.addEventListener('click',()=>{const restored=previous;previous=null;save(restored);reset.focus();});
    addEventListener('storage',e=>{if (!e.key||e.key===saveKey) {previous=null;render();}});
    addEventListener('pageshow',()=>render());
    render();
  }

  // A short decision for each guide. These are explanations, separate from
  // the fifty graded-in-the-page questions in the weekly lessons.
  const scenarios={
    primer:{
      tag:'Clinic delivery',title:'What would the hospital pay for?',
      choices:[
        ['A fast aircraft','An eight-minute flight can still miss the deadline. Add collection, handover and the drive to the lab.'],
        ['A timely result','The lab needs the sample on time and in usable condition. Compare the complete journey with a courier.'],
        ['A busy landing pad','A pad is an input. Another flight at the same time can mean a longer queue.']
      ],hint:'Choose one part of the service to see what it tells the buyer.'
    },
    'business-overview':{
      tag:'Follow the payment',title:'No flights today. Who still gets paid?',
      choices:[
        ['Per delivery','The hospital owes nothing for deliveries today. If rent and lease payments are fixed, the operator still owes its suppliers.'],
        ['Readiness fee','Suppose the crew was ready and no call came. The hospital pays for availability, so the operator still receives the agreed fee.'],
        ['Mixed contract','A base fee pays for readiness. The per-delivery part falls to zero. The contract shares the risk of a quiet day.']
      ],hint:'Assume the operator was ready, but no samples needed delivery. Pick a contract.'
    },
    regulators:{
      tag:'Find a starting point',title:'Who handles each question?',
      choices:[
        ['Strategy','The Working Group coordinates government strategy. Read the Hong Kong table below for its remit.'],
        ['Trials','The Transport and Logistics Bureau (TLB) runs trial programmes. Check the specific programme and date.'],
        ['Aircraft','The Civil Aviation Department (CAD) regulates small unmanned aircraft. Check the relevant instrument and its scope.'],
        ['Spectrum','The Office of the Communications Authority (OFCA) handles the specified spectrum licence. Check the relevant terms.']
      ],hint:'Choose the topic, then check the responsibilities and limits in the table below.'
    },
    'key-figures':{
      tag:'Read the unit',title:'Do two counts of 38 mean 76 flights?',
      choices:[
        ['First Sandbox batch','38 counts projects in the first batch. The number of applicants is a different measure.'],
        ['Sandbox X','38 counts selected modules across four groups in a separate programme. It tells us which modules were selected.'],
        ['Flight records','Neither count tells us how many flights took place. A project may fly many times or have no flights yet. Look for dated activity records.']
      ],hint:'Compare the two programmes, then choose the evidence that would answer the question.'
    }
  };

  function preview() {
    if (page==='howto') {
      const key='define-a-complete-lae-service';
      const cue=window.laeProjector?.read()?.[key];
      if (!cue || !window.laeStudy.examples) return;
      const scene=window.laeStudy.examples.scene(cue,key);
      scene.id='explore-clinic';
      afterTitle().after(scene);
      const next=Object.values(window.laeProjector.read()).find(c=>c.inline && c.scene);
      if (next) {
        const a=link('#explore-'+next.scene,next.title,'study-small');
        a.prepend(icon('route'));
        scene.append(a);
      }
      return;
    }
    if (page==='overview') {
      const map=el('div','study-ui study-prompt');
      const objective=el('div','orient-result'), switches=el('div','orient-switches');
      const phases=[
        [1,3,'Who benefits from the trip? Identify the alternatives and price one completed mission.'],
        [4,10,'Who will buy it, how many trips can the service deliver and what will neighbours experience?'],
        [11,12,'Make an investment recommendation. Explain what evidence would change your decision.']
      ];
      const pick=i=>{
        choose([...switches.children],switches.children[i]);
        const [first,last,question]=phases[i], jumps=el('nav');
        for (let n=first;n<=last;n++) jumps.append(link(week(n)+'.html',n+' · '+topics[n]));
        jumps.append(link('#harbour-air','Meet Harbour Air Mobility'));
        objective.replaceChildren(el('span','',question),jumps);
      };
      phases.forEach(([first,last],i)=>{
        const b=el('button','','Weeks '+first+'–'+last);
        b.addEventListener('click',()=>pick(i));switches.append(b);
      });
      objective.setAttribute('aria-live','polite');
      pick(0);
      map.append(el('div','eyebrow','Course map'),el('strong','orient-question','How would you decide whether to launch?'),switches,objective);
      afterTitle().after(map);
      return;
    }
    const decision=scenarios[page];
    if (!decision) return;
    const box=el('div','study-ui study-prompt');
    const heading=el('div','eyebrow',decision.tag);
    const actions=el('div','orient-switches'), explanation=el('div','orient-result',decision.hint);
    explanation.setAttribute('role','status');
    for (const [choice,detail] of decision.choices) {
      const b=el('button','',choice);
      b.setAttribute('aria-pressed','false');
      b.addEventListener('click',()=>{
        choose([...actions.children],b);
        explanation.replaceChildren(el('span','',detail));
      });
      actions.append(b);
    }
    box.append(heading,el('strong','orient-question',decision.title),actions,explanation);
    afterTitle().after(box);
  }

  function faq() {
    const questions=[...main.querySelectorAll(':scope>section.level2')];
    const box=el('div','study-ui study-search'), entry=el('label'), input=el('input','study-field');
    entry.append(icon('search'),input);
    input.type='search';input.autocomplete='off';input.placeholder='Search all ten answers';
    input.setAttribute('aria-label','Find a question or answer');
    const count=el('span'), reset=el('button','study-small','Clear');
    count.setAttribute('role','status');box.append(entry,count,reset);
    const items=questions.map(q=>[q,label(q).toLocaleLowerCase()]);
    function filter() {
      const words=input.value.trim().toLocaleLowerCase().split(/\s+/);
      let n=0;
      for (const [q,text] of items) {
        const match=words.every(w=>text.includes(w));
        if (match) n++;
        q.classList.toggle('study-filtered',!match);
      }
      count.textContent=n?n+' of '+items.length:'No matches. Try another term.';
      reset.hidden=!input.value;
    }
    function clear() {input.value='';filter();}
    input.addEventListener('input',filter);
    reset.addEventListener('click',()=>{clear();input.focus();});
    function open(id) {
      const hidden=document.getElementById(id)?.closest('.study-filtered');
      if (hidden) {clear();jump(hidden);}
    }
    document.addEventListener('click',event=>{
      const a=event.target.closest('#TOC a,#mobile-on-this-page a');
      if (a) open(a.hash.slice(1));
    },true);
    addEventListener('hashchange',()=>open(currentId()));
    questions[0].before(box);filter();
  }

  ready(()=>{progress();preview();if (page==='faq') faq();});
})();
