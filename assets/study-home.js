/* Homepage. The 5 + 8 + 15 example is the same clinic trip as Orient. */
(() => {
  'use strict';
  const {main,el,link,data,week,ready,icon,route,titles,topics,choose,checklist,saveKey} = window.laeStudy;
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
      const labs=el('div','week-try'), links=el('nav');
      links.setAttribute('aria-label','Interactive examples in Week '+(i+1));
      for (const [id,title] of examples) {
        const item=link(url+'#try-'+id,names[id]||title);
        item.prepend(icon('lab'));item.title=title;links.append(item);
      }
      labs.append(el('b','','Try in the notes'),links);
      panel.replaceChildren(tag,el('h3','',question),actions,labs);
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
    const list=data().catalogue;
    if (!list?.length) return;
    const namesByKind={lab:'Live example',work:'Worked question',scene:'Walkthrough'};
    const plural={lab:'Live examples',work:'Worked questions',scene:'Walkthroughs'};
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
      const label=n?'Week '+n:'Orient', topic=n?topics[n-1]:'Clinic delivery';
      const model=kind==='lab'?names[id.slice(4)]||'':'';
      return {label,topic,title,kind,href:lesson+'.html#'+id,
        headline:normal(model+' '+title),
        terms:searchIndex([title,model,topic,text,namesByKind[kind],subjects[id]].join(' '))};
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
    for (const value of ['CASK','Air taxi','Carbon']) {
      const button=el('button','',value);intro.append(button);
      button.addEventListener('click',()=>{entry.value=value;entry.focus({preventScroll:true});change();});
    }
    const results=el('div','topic-results'),more=el('button','study-small');
    results.id='matching-examples';
    for (const control of [entry,filter,more]) control.setAttribute('aria-controls',results.id);
    const footer=el('div','found-info');
    const broader=courseSearch(entry);
    footer.append(intro,count,reset,broader);
    form.append(label,filter);
    tools.append(form,footer,results,more);
    review.querySelector('.review-links').before(tools);
    const go=link('#examples','Find an example','study-text-link jump-examples');
    go.prepend(icon('search'));
    go.addEventListener('click',()=>requestAnimationFrame(()=>entry.focus({preventScroll:true})));
    main.querySelector('#find-your-week .home-title').append(go);
    const params=new URL(location.href).searchParams;
    entry.value=(params.get('topic')||'').slice(0,140);
    if (Object.hasOwn(namesByKind,params.get('activity'))) filter.value=params.get('activity');
    let matches=[];
    function paint(move=false) {
      const first=results.children.length;
      for (const item of matches.slice(first,first+6)) {
        const a=link(item.href,'','topic-result');
        const kind=el('span','found-kind',namesByKind[item.kind]);
        const badge=icon(item.kind==='lab'?'lab':item.kind==='scene'?'route':'pen');
        kind.prepend(badge);
        a.dataset.type=item.kind;
        a.append(kind,el('strong','',item.title),el('span','found-week',item.label+' · '+item.topic),icon('forward'));
        results.append(a);
      }
      const remaining=matches.length-results.children.length;
      results.hidden=!matches.length;more.hidden=!remaining;
      more.textContent='Show '+Math.min(remaining,6)+' more';
      if (move) results.children[first]?.focus();
    }
    function search() {
      const query=normal(entry.value);
      const active=!!(entry.value.trim()||filter.value);
      const week=query.match(/\b(?:week|wk|w)\s*0*(\d+)\b/);
      const terms=query.replace(/\b(?:week|wk|w)\s*0*(\d+)\b/,'').split(/\s+/).filter(Boolean);
      matches=active&&!!(query||filter.value)?examples.filter(item=>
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
      if (url.searchParams.has('topic')||url.searchParams.has('activity')) {
        url.searchParams.delete('topic');url.searchParams.delete('activity');
        history.replaceState(history.state,'',url);
      }
      search();
    }
    function clear() {entry.value='';filter.value='';change();entry.focus({preventScroll:true});}
    reset.addEventListener('click',clear);
    entry.addEventListener('input',change);
    filter.addEventListener('change',change);
    more.addEventListener('click',()=>paint(true));
    entry.addEventListener('keydown',e=>{
      if (e.key==='Enter'&&matches.length) {e.preventDefault();results.firstElementChild?.focus();}
      if (e.key==='Escape'&&!reset.hidden) {e.preventDefault();clear();}
    });
    search();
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
  ready(()=>{delivery();finder();catalogue();progress();});
  window.addEventListener('pageshow',progress);
  window.addEventListener('storage',e=>{if(!e.key||e.key===saveKey)progress();});
})();
