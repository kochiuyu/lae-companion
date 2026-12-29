/* Enhance only after the presentation has built its frames from the original
   document. Each example belongs to the section that supplies its data. */
(() => {
  'use strict';
  const {main,el,link,icon,ready,modelNames,page,week,topics,choose,jump,currentId,examples}=window.laeStudy;
  const notesId=key=>key.replace(/-(?:visual|equation|table|points|activity)-\d+$/,'');
  const anchor=key=>document.getElementById(notesId(key));
  const weekNumber=Number(page.slice(-2));
  function inSection(section,item) {
    const next=section.querySelector(':scope > hr,:scope > section');
    if (next) next.before(item);else section.append(item);
  }
  function links() {
    const crumbs=main.querySelector('#site-breadcrumbs');
    const neighbours=main.querySelector('script.lae-projection + p');
    if (crumbs&&neighbours&&/^(\s*← )?Week \d+/.test(neighbours.textContent)) {
      const row=el('div','week-position');
      crumbs.before(row);neighbours.classList.add('neighbours');
      row.append(crumbs,neighbours);
    }
    const present=main.querySelector('.lesson-actions .lae-present-launch');
    present?.prepend(icon('screen'));
    const footer=el('nav','week-exit study-ui');
    footer.setAttribute('aria-label','Review Week '+weekNumber);
    const row=el('div','week-review');
    for (const [target,caption] of [['formulas','Formulas'],['tables','Tables'],['figures','Figures'],['readings','Readings']]) {
      const a=link(target+'.html?week='+weekNumber,caption);
      a.prepend(icon(target));row.append(a);
    }
    footer.append(el('div','eyebrow','Review Week '+weekNumber),row);
    const next=weekNumber<12?link(week(weekNumber+1)+'.html','Week '+(weekNumber+1)+' · '+topics[weekNumber],'cta solid'):
      link('quizzes.html','Review all weeks','cta solid');
    next.append(icon('forward'));footer.append(next);
    main.querySelector('#quarto-back-to-top')?.before(footer);
  }

  function experiment(cue,key) {
    const section=anchor(key);
    if (!section) return;
    const original=section.querySelector(':scope > figure.wdiag');
    const box=el('div','example-block study-ui');
    box.id='try-'+cue.lab;
    box.setAttribute('role','group');box.setAttribute('aria-label',cue.title);
    const top=el('div','example-top'), live=examples.lab(cue);
    const title=examples.prose(el('div','example-heading'),cue.title);
    const select=el('div','lab-choice');
    let show=()=>{};
    if (original) {
      const graph=el('button','','Live example'), still=el('button','','Original diagram');
      select.append(graph,still);
      graph.prepend(icon('lab'));still.prepend(icon('figures'));
      show=interactive=>{
        choose([graph,still],interactive?graph:still);
        box.classList.toggle('viewing-original',!interactive);
        live.hidden=!interactive;
        title.hidden=!interactive;
        original.classList.toggle('diagram-away',interactive);
      };
      graph.addEventListener('click',()=>show(true));
      still.addEventListener('click',()=>show(false));
      top.append(select);
    } else top.append(el('div','eyebrow','Live example'));
    top.append(examples.slide(key));box.append(top,title,live);
    if (original) original.before(box);else inSection(section,box);
    show(true);
    return {box,original,show};
  }

  function localQuestion(cue,key) {
    const section=anchor(key);
    if (!section) return;
    const toggle=el('details','quick-question study-ui');
    const hint=el('summary');
    hint.append(icon('pen'),el('span','','Practise'),examples.prose(el('strong'),cue.title));
    toggle.append(hint);
    toggle.addEventListener('toggle',()=>{
      if (!toggle.open) return;
      if (!toggle.querySelector('.practice-case')) {
        const card=examples.question(cue,key);card.querySelector('.example-heading').remove();
        toggle.append(card,examples.slide(key));
      }
      window.laeFitEquations?.(toggle);
    });
    inSection(section,toggle);
  }

  function practice(entries,scene) {
    const deck=el('div','practice-deck study-ui'), pick=el('select','study-field');
    const bar=el('div','exercise-picker'), nav=el('div','exercise-nav');
    const moving=el('div','exercise-work');
    const previous=el('button','exercise-back'), next=el('button','exercise-next');
    previous.append(icon('back'));next.append(icon('forward'));
    previous.setAttribute('aria-label','Previous example');next.setAttribute('aria-label','Next example');
    pick.setAttribute('aria-label','Choose a worked example');
    entries.forEach(([,cue],i)=>pick.add(new Option((i+1)+'. '+cue.title,String(i))));
    bar.append(previous,pick,next);
    const launch=el('button','study-action practice-toggle','Practice ('+entries.length+')');
    launch.prepend(icon('pen'));
    const switchBack=el('button','study-small','Back to illustration');
    const count=el('div','eyebrow'), head=el('div','example-top');
    count.setAttribute('role','status');
    head.append(count,switchBack);
    const summary=el('div','exercise-progress');
    const progress=el('span'), retry=el('button','study-small','Retry a question');
    summary.append(progress,retry);
    const step=el('button','study-action exercise-continue');
    step.append('Next example',icon('forward'));
    function feedback() {
      const results=entries.map(([key])=>window.laeStudy.numbers?.status(key));
      const correct=results.filter(item=>item==='right').length;
      const missed=results.filter(item=>item==='retry').length;
      summary.hidden=!(missed||correct);
      for (let j=0;j<entries.length;j++) {
        const flag=results[j]==='right'?'✓ ':results[j]==='retry'?'↻ ':'';
        const title=flag+(j+1)+'. '+entries[j][1].title;
        if (pick.options[j].text!==title) pick.options[j].text=title;
      }
      progress.textContent=correct+' of '+entries.length+' correct'+(missed?' · '+missed+' to revisit':'');
      retry.hidden=!missed;
      step.hidden=results[+pick.value]!=='right'||+pick.value===entries.length-1;
    }
    function move(i,edit=false) {
      show(i);
      const target=edit?moving.querySelector('.numeric-input'):pick;
      jump(deck,false);target?.focus({preventScroll:true});
      if (edit) target?.select();
    }
    step.addEventListener('click',()=>move(+pick.value+1));
    retry.addEventListener('click',()=>{
      const i=entries.findIndex(([key])=>window.laeStudy.numbers?.status(key)==='retry');
      if (i>=0) move(i,true);
    });
    main.addEventListener('study:attempt',feedback);
    deck.append(head,bar,summary,moving,nav);
    deck.hidden=true;scene.after(deck);
    const actions=main.querySelector('.lesson-actions p');
    actions.querySelector('.lae-present-launch')?.after(launch);
    launch.setAttribute('aria-expanded','false');
    function show(i,updateURL=true) {
      const using=i>=0;
      launch.setAttribute('aria-expanded',String(using));
      deck.hidden=!using;scene.hidden=using;
      if (using) {
        const [key,cue]=entries[i];
        deck.id='practise-'+key;
        count.textContent='Worked example '+(i+1)+' of '+entries.length;
        pick.value=String(i);
        previous.disabled=i===0;next.disabled=i===entries.length-1;
        moving.replaceChildren(examples.question(cue,key));
        const notes=link('#'+notesId(key),'Read this section','study-text-link');
        notes.prepend(icon('readings'));
        nav.replaceChildren(notes,step,examples.slide(key));
        feedback();
        window.laeFitEquations?.(moving);
      } else deck.removeAttribute('id');
      if (updateURL) {
        const url=new URL(location.href);
        url.hash=using?deck.id:scene.id;
        history.replaceState(history.state,'',url);
      }
    }
    function fromHash() {
      const id=currentId();
      if (id===scene.id) show(-1,false);
      if (!id.startsWith('practise-')) return;
      const i=entries.findIndex(([key])=>'practise-'+key===id);
      if (i>=0) {show(i,false);jump(deck,false);}
    }
    previous.addEventListener('click',()=>show(+pick.value-1));
    next.addEventListener('click',()=>show(+pick.value+1));
    pick.addEventListener('change',()=>show(+pick.value));
    launch.addEventListener('click',()=>{
      if (deck.hidden) {show(+pick.value);jump(deck,false);pick.focus({preventScroll:true});}
      else {show(-1);jump(scene,false);}
    });
    switchBack.addEventListener('click',()=>{show(-1);jump(scene);});
    addEventListener('hashchange',fromHash);
    fromHash();
  }

  ready(()=>{
    const cues=Object.entries(window.laeProjector?.read()||{});
    const subject=cues.find(([,cue])=>cue.scene&&!cue.inline);
    if (!examples||!subject) return;
    links();
    const scene=examples.scene(subject[1],subject[0]);
    scene.id='explore-'+subject[1].scene;
    main.querySelector('.lesson-actions').after(scene);
    const list=el('nav','example-index study-ui');
    list.setAttribute('aria-label','Interactive examples in this lesson');
    const labs=[];
    for (const [key,cue] of cues) {
      if (cue.inline && cue.scene) {
        const go=link('#explore-'+cue.scene,cue.inline);
        go.prepend(icon('route'));go.title=cue.title;
        list.append(go);
      }
      if (!cue.lab||!window.laeExperiments) continue;
      const info=experiment(cue,key);
      if (!info) continue;
      labs.push(info);
      const go=link('#'+info.box.id,modelNames[cue.lab]||cue.title);
      go.prepend(icon('lab'));go.title=cue.title;
      go.addEventListener('click',()=>info.show(true));
      list.append(go);
    }
    if (list.children.length) {
      list.prepend(el('span','study-chip','Try in the notes'));
      scene.after(list);
    }
    const worked=cues.filter(([,cue])=>cue.work).map(([key,cue])=>
      [key,cue.practiceTitle ? {...cue,title:cue.practiceTitle} : cue]);
    if (worked.length) {
      window.laeStudy.worked=Object.fromEntries(worked);
      for (const [key,cue] of worked) localQuestion(cue,key);
      practice(worked,scene);
    }
    function reveal(hash) {
      const target=document.getElementById(hash);
      if (!target) return;
      for (const {box,original,show} of labs) {
        if (target===box) show(true);
        if (original?.contains(target) && original.classList.contains('diagram-away')) {
          show(false);requestAnimationFrame(()=>jump(box,false));
        }
      }
    }
    addEventListener('hashchange',()=>reveal(currentId()));
    main.addEventListener('click',event=>{
      const a=event.target.closest('a[href]');
      if (a?.hash && a.pathname===location.pathname && !a.search) reveal(a.hash.slice(1));
    },true);
    reveal(currentId());
  });
})();
