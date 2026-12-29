/* A reading view for the exact same examples as the presentation. */
(() => {
  'use strict';
  const {el,link,page,icon,choose}=window.laeStudy;
  const slide=(key,text='Open slide',name=page)=>{
    const a=link(name+'.html?present=1&teach=1&slide='+encodeURIComponent(key),text,'example-slide');
    a.prepend(icon('screen'));
    return a;
  };

  // Resolve the few contextual links that occur in practice prompts when
  // they stand on their own. Everything else stays as plain text.
  function prose(target,value) {
    const plain=String(value)
      .replace(' See [1] and [2].','').replace(' See [1].','')
      .replace(' Check the [1] for planning examples.','')
      .replace('using [1]','using generalized cost')
      .replace('[1] adds','Generalized cost adds').replace('[1] compares','Price elasticity compares')
      .replace('[1] measures','Own-price elasticity measures')
      .replace('the [1] forecast','the sales forecast').replace('the [1] for exclusions','the policy for exclusions');
    for (const bit of plain.split(/(\*[^*]+\*|\x60[^\x60]+\x60)/g)) {
      if (/^\*.+\*$/.test(bit)) target.append(el('strong','',bit.slice(1,-1)));
      else if (/^\x60.+\x60$/.test(bit)) target.append(prose(el('span','study-arithmetic'),bit.slice(1,-1)));
      else target.append(bit);
    }
    return target;
  }
  const line=(value,cls)=>prose(el('div',cls),value);

  function scene(cue,key,name=page) {
    const box=el('div','study-scene study-ui');
    const steps=cue.scene==='pitch'?cue.segments.map((name,i)=>[name,cue.table[i+1][1],cue.table[i+1][0]]):cue.path;
    const deck=el('div','scene-content');
    const heading=el('div','example-top');
    heading.append(el('div','eyebrow',cue.inline?'Work it out':'Step through the example'),slide(key,'Open slide',name));
    const caption=prose(el('div','example-heading'),cue.title);
    box.append(heading,caption);
    if (cue.lead) box.append(line(cue.lead,'example-lead'));
    const drawing=window.laeScene?.(cue.scene,steps,el);
    if (drawing) deck.append(drawing.node);
    const choices=el('div','scene-steps'), text=el('div','scene-detail'), next=el('button','scene-next');
    choices.setAttribute('role','group');choices.setAttribute('aria-label',cue.title);
    choices.style.setProperty('--total',steps.length);
    text.setAttribute('aria-live','polite');text.setAttribute('aria-atomic','true');
    const stepText=el('div','scene-copy');
    stepText.append(text,next);
    // A short transfer question follows the last step. Use the slide's
    // own debrief so that a reader and a class see the same argument.
    let review;
    if (cue.inline && (cue.check||cue.work)) {
      review=el('details','scene-reason');
      review.append(el('summary','','Check your answer'));
      if (cue.work) {
        const [given,calculation,result]=cue.work;
        review.append(line(given),formula(calculation),line(result));
        review.addEventListener('toggle',()=>{if(review.open) window.laeFitEquations?.(review);});
      } else review.append(rows(cue.check));
    }
    let pos=0;
    const buttons=steps.map(([title],i)=>{
      const b=el('button','',title);
      b.prepend(el('span','',String(i+1)));
      b.addEventListener('click',()=>show(i));choices.append(b);
      return b;
    });
    function show(i) {
      pos=i;
      choose(buttons,buttons[i]);drawing?.update(i);
      text.replaceChildren();
      prose(text,steps[i][1]);
      const again=i===steps.length-1;
      if (review) {
        if (!again) review.open=false;
        review.hidden=!again;
      }
      next.replaceChildren(again?'Restart':'Next',icon(again?'reset':'forward'));
      next.setAttribute('aria-label',again?'Restart this example':'Next step, '+steps[i+1][0]);
    }
    next.addEventListener('click',()=>show((pos+1)%steps.length));
    choices.addEventListener('keydown',event=>{
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      event.preventDefault();
      const i=buttons.indexOf(event.target);
      show(event.key==='Home'?0:event.key==='End'?buttons.length-1:
        (i+buttons.length+(event.key==='ArrowRight'?1:-1))%buttons.length);
      buttons[pos].focus();
    });
    deck.append(choices,stepText);box.append(deck);
    if (review) deck.append(review);
    show(0);
    return box;
  }

  let labId=0;
  function lab(cue,askFirst=false) {
    const area=el('div','study-lab study-ui');
    const state={};
    const tip=el('span','','Compare keeps the first case fixed.');
    const explain=el('button','study-small case-toggle','Explain both results');
    const notes=el('div','case-notes');
    notes.id='case-notes-'+(++labId);
    explain.setAttribute('aria-controls',notes.id);
    function caseNotes(show) {
      notes.hidden=!show;
      explain.setAttribute('aria-expanded',String(show));
      explain.textContent=show?'Hide explanations':'Explain both results';
    }
    explain.addEventListener('click',()=>{
      caseNotes(notes.hidden);
      if (!notes.hidden) notes.scrollIntoView({block:'nearest',behavior:'instant'});
    });
    function describe(fixed,input,data) {
      if (fixed) notes.replaceChildren();
      const column=el('div');
      column.append(el('strong','',(fixed?'Start':'Try')+' · '+input));
      if (data.work) column.append(el('span','case-math',data.work));
      column.append(el('b','',data.value+' '+data.label),el('span','',data.detail));
      if (!fixed&&notes.children.length>1) notes.lastElementChild.replaceWith(column);
      else notes.append(column);
    }
    // Reuse every calculator, including its cases, units and diagrams. Give
    // each instance its own state and avoid binding classroom shortcuts.
    let model;
    function labels() {
      if (!model) return;
      const asking=model.hasAttribute('data-asking'), comparing=model.hasAttribute('data-comparing');
      tip.hidden=comparing;
      explain.hidden=!comparing;
      if (!comparing) {caseNotes(false);notes.replaceChildren();}
      const predict=model.querySelector('.lae-reveal');
      predict.textContent=asking?'Show result':'Predict first';
      predict.title=asking?'See the result for these settings':'Hide the result and try a prediction';
      const compare=model.querySelector('.lae-compare');
      compare.textContent=comparing?'End comparison':'Compare';
      compare.title=comparing?'Return to the current case':'Keep this case and change the other one';
    }
    function create() {
      for (const key of Object.keys(state)) delete state[key];
      model=window.laeExperiments(cue.lab,state,el,()=>{},cue.ask,true,labels,describe);
      for (const b of model.querySelectorAll('[aria-keyshortcuts]')) {
        b.removeAttribute('aria-keyshortcuts');
        b.removeAttribute('title');
      }
      if (!askFirst && model.hasAttribute('data-asking')) model.querySelector('.lae-reveal').click();
      labels();
      return model;
    }
    const reset=el('button','lab-reset study-small','Reset');
    reset.prepend(icon('reset'));
    reset.addEventListener('click',()=>{
      const old=model;
      old.replaceWith(create());
    });
    const footer=el('div','lab-tip');
    footer.append(tip,explain,reset);
    area.append(create(),footer,notes);
    // Switching between the chart, prediction and comparison can change
    // their height substantially. Keep the newly selected result in sight.
    area.addEventListener('click',event=>{
      if (!event.isTrusted||!event.target.closest('.lae-modes button,.lab-reset,.lae-preset')) return;
      requestAnimationFrame(()=>{
        const result=model.querySelector(':scope > :is(.lae-result,.lae-prediction,.lae-comparison):not([hidden])');
        if (!result?.getClientRects().length||!notes.hidden) return;
        const top=(document.querySelector('#quarto-header')?.offsetHeight||0)+12;
        const rect=result.getBoundingClientRect(), bottom=footer.getBoundingClientRect().bottom;
        const room=innerHeight-top-12, start=model.getBoundingClientRect().top;
        if (rect.top>=top&&bottom<=innerHeight-12) return;
        // On a very short screen, keep the results and the main controls
        // together, without displacing a finger that is dragging the slider.
        const target=bottom-start<=room?start:Math.max(rect.top,bottom-room-46);
        window.scrollBy({top:target-top,behavior:'instant'});
      });
    },true);
    return area;
  }

  // On the review page a quiz may be the first use of a maths font.
  // Measure again when the real glyphs replace the browser's fallback.
  document.fonts?.addEventListener('loadingdone', () => {
    for (const item of document.querySelectorAll('main .practice-case')) {
      if (item.getClientRects().length) window.laeFitEquations?.(item);
    }
  });

  function formula(tex) {
    const math=el('span','math display'), box=el('div','practice-math');
    box.append(math);
    if (window.katex) window.katex.render(tex,math,{displayMode:true,throwOnError:false,trust:false});
    else math.textContent=tex;
    return box;
  }

  function rows(pairs) {
    const list=el('dl','practice-rows');
    for (const [name,body] of pairs) {
      list.append(prose(el('dt'),name),prose(el('dd'),body));
    }
    return list;
  }

  function table(data) {
    const area=el('div','practice-grid');
    const t=el('table','practice-table');
    const head=t.createTHead().insertRow(), body=t.createTBody();
    t.setAttribute('role','table');
    head.setAttribute('role','row');
    body.setAttribute('role','rowgroup');
    t.tHead.setAttribute('role','rowgroup');
    for (const value of data[0]) {
      const th=prose(el('th'),value);th.scope='col';th.setAttribute('role','columnheader');head.append(th);
    }
    for (const values of data.slice(1)) {
      const row=body.insertRow();
      row.setAttribute('role','row');
      for (const [i,value] of values.entries()) {
        const cell=el(i?'td':'th');
        cell.append(prose(el('span'),value));
        cell.setAttribute('role',i?'cell':'rowheader');
        if (i) cell.dataset.column=head.cells[i]?.textContent||'';
        if (!i) cell.scope='row';
        row.append(cell);
      }
    }
    area.append(t);return area;
  }

  function chart(bars) {
    const box=el('div','practice-bars');
    const peak=Math.max(...bars.map(row=>Number(row[1])),1);
    for (const [name,value,reading] of bars) {
      const bar=el('div','practice-bar'), line=el('span'), fill=el('i');
      fill.style.width=Number(value)*100/peak+'%';line.setAttribute('aria-hidden','true');
      line.append(fill);
      bar.append(prose(el('span'),name),line,prose(el('b'),reading));
      box.append(bar);
    }
    return box;
  }

  function question(cue,key) {
    const root=el('div','practice-case study-ui');
    root.append(line(cue.practiceTitle||cue.title,'example-heading'));
    if (cue.lead) root.append(line(cue.lead,'example-lead'));
    if (cue.equation) root.append(formula(cue.equation));
    if (cue.bars) root.append(chart(cue.bars));
    if (cue.table) root.append(table(cue.table));
    if (cue.rows||cue.path&&!cue.inline) root.append(rows(cue.rows||cue.path));
    if (cue.breakdown) {
      const [head,...parts]=cue.breakdown;
      root.append(table([head,...parts.map(([title,x,y])=>[title,x,y,Number((x+y).toFixed(4))])]));
    }
    const prompt=window.laeStudy.numbers?.prompt(key)||cue.close;
    if (prompt) root.append(line(prompt,'practice-prompt'));
    const reveal=el('button','study-action solid'), answer=el('div','practice-answer');
    if (cue.work) {
      const [reason,sum,decision]=cue.work;
      answer.append(line(reason),formula(sum),line(decision));
    } else if (cue.check) answer.append(rows(cue.check));
    else return root;
    if (cue.account) {
      const [head,...parts]=cue.account;
      answer.append(table([head,...parts.map(([title,x,y])=>[title,x,y,Number((x+y).toFixed(4))])]));
    }
    function toggle(show) {
      answer.hidden=!show;reveal.setAttribute('aria-expanded',String(show));
      reveal.textContent=(show?'Hide ':'Show ')+(cue.work?'working':'explanation');
      if (show) window.laeFitEquations?.(answer);
    }
    if (cue.work && key && window.laeStudy.numbers?.bind(root,key,reveal,answer,toggle)) return root;
    reveal.addEventListener('click',()=>toggle(answer.hidden));
    toggle(false);
    root.append(reveal,answer);
    return root;
  }
  window.laeStudy.examples={slide,scene,lab,question,prose};
  // Place each comparison at the point in the reading where the class
  // needs it. The original paragraphs remain available for print and notes.
  if (page==='howto' || window.laeStudy.group==='week') window.laeStudy.ready(()=>{
    const cues=window.laeProjector?.read()||{};
    for (const [key,cue] of Object.entries(cues)) {
      if (!cue.inline || !cue.scene) continue;
      const section=document.getElementById(key.replace(/-visual-\d+$/,''));
      if (!section) continue;
      const box=scene(cue,key);
      box.id='explore-'+cue.scene;
      box.classList.add('inline-scene');
      const first=section.querySelector(':scope > p, :scope > h3 + ul, :scope > h2 + ul');
      const anchor=first||section.querySelector(':scope > h2, :scope > h3');
      anchor?.after(box);
    }
  });
})();
