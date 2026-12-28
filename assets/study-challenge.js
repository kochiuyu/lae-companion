/* One short, optional decision per lesson. The three settings share the
   same economic story and have separate, in-memory scratch work. */
(() => {
  'use strict';
  const study=window.laeStudy;
  const {main,ready,el,link,icon,jump,currentId,caseArt,caseModel,formatCase,practice,numbers}=study;
  const meta=practice?.challenge;
  if (!meta) return;
  const models=meta.inputs.map(v=>caseModel(meta,v));
  const legend=i=>formatCase(meta.unit,meta.inputs[i]);
  const state=()=>({step:0,work:[{},{}],pick:-1,reveal:false});
  const records=models.map(state);
  const earned=rec=>rec.result?.kind==='right'||!!rec.use;
  const complete=(s,m)=>s.work.every(earned)&&(s.reveal||s.pick===m.decision.answer);
  const totals=()=>records.filter((r,i)=>complete(r,models[i])).length;
  const address=i=>i?'challenge-'+(i===1?'b':'c'):'challenge';
  const heading=el('summary','challenge-banner');
  const wrap=el('details','study-challenge study-ui');
  wrap.id='challenge';
  const caption=el('span','challenge-caption');
  const status=el('span','challenge-count');
  const arrow=el('span','challenge-enter');
  caption.append(el('span','challenge-overline','Weekly challenge'),el('span','challenge-name',meta.title));
  heading.append(icon('challenge'),caption,status,arrow);
  const body=el('div','challenge-body');
  const lead=el('div','challenge-intro',models[0].intro);
  const control=el('div','challenge-controls'), settings=el('div','challenge-settings');
  settings.setAttribute('role','group');settings.setAttribute('aria-label',meta.control);
  const name=el('div','challenge-control-name',meta.control);
  control.append(name,settings);
  const board=el('div','challenge-board'), art=el('div','challenge-art'), notes=el('dl','challenge-facts');
  board.append(art,notes);
  const steps=el('div','challenge-steps');
  steps.setAttribute('role','group');steps.setAttribute('aria-label','Challenge steps');
  const task=el('div','challenge-task');
  const footer=el('div','challenge-footer');
  const back=link('#'+meta.section,'Read this section','study-text-link');back.prepend(icon('readings'));
  const reset=el('button','study-small challenge-reset','Start this case again');
  footer.append(el('span','','Illustrative figures'),back,reset);
  body.append(control,lead,board,steps,task,footer);
  wrap.append(heading,body);
  let pos=0, active=false, pastProgress='';
  function title() {
    const finished=totals();
    status.textContent=finished?finished+' of 3 complete':'';
    status.hidden=!finished;
    arrow.replaceChildren(wrap.open?'Close':active?'Resume':'Start',icon(wrap.open?'up':'forward'));
  }
  function writeAddress(hash) {
    const url=new URL(location.href);
    url.hash=hash;
    if (url.href===location.href) return;
    try {history.replaceState(history.state,'',url);}catch(e) {
      // Some file viewers limit changes to the local file address.
      if (e.name!=='SecurityError') throw e;
    }
  }
  function focusIfNeeded(node,focus=false) {
    if (focus) {
      if (!node.hasAttribute('tabindex')) node.tabIndex=-1;
      node.focus({preventScroll:true});
    }
    const r=node.getBoundingClientRect();
    if (r.top<78||r.bottom>innerHeight-38) jump(node,false);
  }
  const settingsButtons=meta.inputs.map((value,i)=>{
    const button=el('button','challenge-set');
    button.setAttribute('aria-label',meta.control+', '+legend(i));
    button.addEventListener('click',()=>{
      if (pos!==i) load(i,true);
    });
    settings.append(button);
    return button;
  });
  const stepButtons=[...meta.columns,'Decision'].map((label,i)=>{
    const btn=el('button','challenge-step');
    const count=el('span','step-order'), caption=el('span','step-detail');
    btn.append(count,caption);
    steps.append(btn);
    btn.addEventListener('click',()=>{
      if (i!==records[pos].step) go(i,true);
    });
    return {btn,count,caption,label};
  });

  function progress() {
    const model=models[pos],s=records[pos];
    const reached=s.work.map(earned);
    const mark=pos+'/'+reached.join(',')+'/'+s.work.map(entry=>!!entry.use).join(',')+'/'+s.step+'/'+s.pick+'/'+s.reveal;
    if (pastProgress===mark) return;
    pastProgress=mark;
    title();
    settingsButtons.forEach((btn,i)=>{
      btn.setAttribute('aria-pressed',String(i===pos));
      const entry=records[i],solved=complete(entry,models[i]);
      const guided=solved&&(entry.reveal||entry.work.some(step=>step.use));
      btn.setAttribute('aria-label',meta.control+', '+legend(i)+(guided?', completed with working':solved?', complete':''));
      btn.title=guided?'Completed with working':solved?'Completed':'';
      btn.replaceChildren(legend(i));
      if (solved) btn.prepend(icon(guided?'readings':'check'));
    });
    for(const [i,{btn,count,caption,label}] of stepButtons.entries()){
      btn.disabled=!reached.slice(0,i).every(Boolean);
      const solved=i===2?complete(s,model):reached[i];
      const guided=solved&&(i===2?s.reveal:s.work[i].use);
      if (i===s.step) btn.setAttribute('aria-current','step');else btn.removeAttribute('aria-current');
      btn.classList.toggle('step-done',solved&&!guided);
      btn.classList.toggle('step-guided',!!guided);
      btn.title=guided?'Used the explanation':solved?'Correct':'';
      count.replaceChildren(solved?icon(guided?'readings':'check'):String(i+1));
      const value=solved&&i!==2?numbers.format(model.steps[i]):'';
      caption.replaceChildren(label);
      if (value&&s.step!==i) {
        const compact=model.steps[i].unit==='HK$ million'?formatCase('HK$ million',+model.steps[i].value):value;
        caption.append(el('strong','step-value',compact));
      }
      btn.setAttribute('aria-label','Step '+(i+1)+', '+label+(value?', '+value:'')+(guided?', used the explanation':solved?', correct':''));
    }
    art.replaceChildren(caseArt(model,reached));
  }

  function calculate(i) {
    const r=records[pos], record=r.work[i], item=models[pos].steps[i];
    const result=el('div','case-working',item.working);
    result.id='case-work-'+i;
    const reveal=el('button','study-small case-reveal');
    reveal.setAttribute('aria-controls',result.id);
    const advance=el('button','study-action solid case-advance');
    const line=el('div','case-buttons');
    function update(event) {
      if (event==='edit'||event==='check') record.use=false;
      if (event==='edit'&&r.reveal) r.reveal=false;
      if (event==='edit'&&r.pick!==-1) r.pick=-1;
      result.hidden=!record.shown;
      result.textContent=(record.use?'You used this result. ':'')+item.working;
      reveal.textContent=record.shown?'Hide working':'Show working';
      reveal.setAttribute('aria-expanded',String(!!record.shown));
      advance.hidden=!record.shown&&!earned(record);
      advance.replaceChildren(earned(record)?(i===0?'Next step':'Make a decision'):'Use this result',icon('forward'));
      progress();
      if ((event==='reveal'||event==='check')&&!advance.hidden) {
        requestAnimationFrame(()=>{
          if(!line.isConnected) return;
          const r=line.getBoundingClientRect();
          if(r.bottom>innerHeight-64&&r.top<innerHeight+140) scrollBy({top:r.bottom-innerHeight+78,behavior:'instant'});
        });
      }
    }
    const field=numbers.field(item,record,update);
    reveal.addEventListener('click',()=>{record.shown=!record.shown;update('reveal');});
    advance.addEventListener('click',()=>{
      if(!earned(record)) record.use=true;
      go(i+1,true);
    });
    line.append(reveal,advance);
    task.replaceChildren(field.box,result,line);
    update();
  }

  function comparison() {
    const details=el('details','case-comparison');
    const heading=el('summary','','Compare all three cases');
    const grid=el('div','case-grid');
    const names=[meta.control,...meta.columns,'Result'];
    const legendRow=el('div','case-col-head');
    legendRow.setAttribute('aria-hidden','true');
    for(const label of names) legendRow.append(el('span','',label));
    grid.append(legendRow);
    models.forEach((model,i)=>{
      const row=el('div','case-grid-row');
      if(i===pos) row.setAttribute('aria-current','true');
      const values=[legend(i), ...model.steps.map(entry=>numbers.format(entry)),model.decision.result];
      for(const [j,value] of values.entries()){
        const cell=el('div');
        cell.append(el('span','case-col',names[j]+' '),el('span','case-value',value));
        row.append(cell);
      }
      grid.append(row);
    });
    const onward=el('div','case-onward');
    const all=link('index.html?activity=challenge#examples','All challenges','study-text-link');
    const check=link('#self-check','Weekly self-check','study-text-link');
    all.prepend(icon('challenge'));check.append(icon('forward'));onward.append(all,check);
    details.append(heading,grid,el('div','case-conclusion',meta.conclusion),onward);
    return details;
  }

  function decision() {
    const current=records[pos], model=models[pos], question=model.decision;
    const title=el('div','case-question',question.prompt);
    const choices=el('div','case-actions');
    choices.setAttribute('role','group');choices.setAttribute('aria-label',question.prompt);
    const answer=el('div','case-decision');
    answer.setAttribute('role','status');
    const reveal=el('button','study-small case-reveal','Explain the decision');
    const compare=comparison(), next=el('button','study-action solid case-next');
    const line=el('div','case-buttons');
    const buttons=question.options.map((option,i)=>{
      const b=el('button','decision-option');
      b.addEventListener('click',()=>{
        current.pick=i;current.reveal=false;update(true);
      });
      choices.append(b);return b;
    });
    function update(align=false) {
      const chosen=current.pick,finished=complete(current,model);
      for (const [i,btn] of buttons.entries()) {
        const selected=chosen===i, show=finished&&i===question.answer;
        btn.setAttribute('aria-pressed',String(selected));
        btn.dataset.result=show?'right':selected?'retry':'';
        btn.replaceChildren(question.options[i]);
        if (show) btn.prepend(icon('check'));
      }
      answer.hidden=chosen<0&&!current.reveal;
      answer.dataset.result=finished?'right':'retry';
      answer.replaceChildren(el('strong','',finished?(current.reveal?'Decision. ':'Correct. '):'Try again. '),
        finished?question.reason:question.review);
      reveal.hidden=finished;compare.hidden=!finished;next.hidden=!finished;
      next.replaceChildren(totals()===models.length?'See the comparison':'Try another case',icon('forward'));
      if (!finished) compare.open=false;
      progress();
      if (align) {
        requestAnimationFrame(()=>{
          if (!answer.isConnected) return;
          const rect=line.getBoundingClientRect();
          if (rect.bottom>innerHeight-55 && rect.top<innerHeight+230)
            scrollBy({top:rect.bottom-innerHeight+78,behavior:'instant'});
        });
      }
    }
    reveal.addEventListener('click',()=>{current.reveal=true;current.pick=-1;update(true);});
    next.addEventListener('click',()=>{
      for(let j=1;j<models.length;j++) {
        const index=(j+pos)%models.length;
        if (!complete(records[index],models[index])) {load(index,true);focusIfNeeded(control,true);return;}
      }
      compare.open=true;focusIfNeeded(compare,true);
    });
    line.append(reveal,next);
    task.replaceChildren(title,choices,answer,compare,line);
    update();
  }
  function go(n,move=false) {
    records[pos].step=n;
    if (n===2) decision();else calculate(n);
    progress();
    if (move) {
      const section=task.querySelector('.numeric-title,.case-question');
      section.tabIndex=-1;section.focus({preventScroll:true});
      const top=steps.getBoundingClientRect().top;
      if (top<84||task.getBoundingClientRect().bottom>innerHeight-62) {
        const art=board.getBoundingClientRect().top;
        const enough=task.getBoundingClientRect().bottom-art<innerHeight-150;
        jump(enough?board:steps,false);
      }
    }
  }
  function load(i,sync) {
    pos=i;
    const model=models[i];
    notes.replaceChildren();
    for (const [name,value] of model.facts) {
      const row=el('div');
      row.append(el('dt','',name),el('dd','',value));notes.append(row);
    }
    pastProgress='';
    go(records[pos].step);
    if (sync) writeAddress(address(i));
  }

  ready(()=>{
    const anchor=main.querySelector('.example-index')||main.querySelector('.practice-deck');
    if (!anchor) return;
    anchor.after(wrap);
    const launch=link('#challenge','Challenge','challenge-link');
    launch.prepend(icon('challenge'));
    main.querySelector('.lesson-actions .practice-toggle')?.after(launch);
    launch.setAttribute('aria-controls',wrap.id);
    function open(i,focus=false) {
      if (i!==pos) load(i,false);
      wrap.open=true;
      requestAnimationFrame(()=>{
        jump(wrap,false);
        if (focus) heading.focus({preventScroll:true});
      });
    }
    function fromHash() {
      const index=models.findIndex((_,i)=>address(i)===currentId());
      if (index>=0) open(index);
    }
    launch.addEventListener('click',e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      open(pos,true);writeAddress(address(pos));
    });
    wrap.addEventListener('toggle',()=>{
      if (wrap.open) {
        active=true;
        writeAddress(address(pos));
      } else if(models.some((_,i)=>address(i)===currentId())) writeAddress('');
      launch.setAttribute('aria-expanded',String(wrap.open));
      title();
    });
    reset.addEventListener('click',()=>{
      records[pos]=state();load(pos,true);
      focusIfNeeded(control,true);
    });
    launch.setAttribute('aria-expanded','false');
    load(0,false);
    addEventListener('hashchange',fromHash);
    fromHash();
  });
})();
