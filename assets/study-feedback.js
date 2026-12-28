/* Explain the selected answer, then offer a practical follow-up without
   navigating away. The course's original radio inputs and marking script
   continue to own the answers. No storage or network access. */
(() => {
  'use strict';
  const study=window.laeStudy;
  const {main,ready,examples,el,jump,icon,practice}=study;
  const questions=practice?.choices;
  if (!questions) return;

  function compare(item) {
    const row=el('div','apply-test');
    const prompt=el('div','apply-question',item.ask), options=el('div','apply-options');
    options.setAttribute('role','group');
    options.setAttribute('aria-label',item.ask);
    const feedback=el('div','apply-feedback');
    feedback.setAttribute('role','status');
    const actions=item.options.map((name,i)=>{
      const button=el('button','study-action',name);
      button.setAttribute('aria-pressed','false');
      button.addEventListener('click',()=>{
        const correct=i===item.right;
        actions.forEach((action,k)=>action.setAttribute('aria-pressed',String(k===i)));
        row.dataset.outcome=correct?'right':'retry';
        feedback.replaceChildren(el('strong','',correct?'Yes. ':'Think again. '),item.explain);
        feedback.hidden=false;
      });
      options.append(button);
      return button;
    });
    feedback.hidden=true;
    row.append(prompt,options,feedback);
    return row;
  }

  function tab(title,tag) {
    const panel=el('details','quiz-expansion '+tag);
    const summary=el('summary');
    summary.append(icon(tag==='quiz-notes'?'readings':'pen'),el('span','',title));
    panel.append(summary);
    return panel;
  }

  function enhance(q,info) {
    if (!q.dataset.selfcheckBound) return;
    const explanation=q.querySelector(':scope > .selfcheck-explain');
    const log=el('div','selfcheck-feedback');
    log.setAttribute('aria-live','polite');
    log.setAttribute('aria-atomic','true');
    log.hidden=true;
    explanation.before(log);
    const more=tab('Course explanation','quiz-notes');
    const copy=el('div','quiz-note-body');
    copy.append(...explanation.childNodes);
    more.append(copy);
    const follow=tab(info.label||info.apply.label,'quiz-apply');
    const tabs=[follow,more];
    explanation.append(...tabs);
    for (const panel of tabs) {
      panel.setAttribute('name','more-'+q.id);
      panel.addEventListener('toggle',()=>{
        if (!panel.open) return;
        if (panel===follow&&follow.children.length===1) {
          if (info.apply) follow.append(compare(info.apply));
          else {
            const key=info.example, cue=(study.worked||practice.examples)[key];
            if (cue) follow.append(examples.question(cue,key));
          }
        }
        window.laeFitEquations?.(panel);
      });
    }
    for (const option of q.querySelectorAll('.selfcheck-options input[type=radio]')) {
      const label=option.parentElement;
      const marker=el('span','option-letter',option.value.toUpperCase());
      marker.setAttribute('aria-hidden','true');
      label.insertBefore(marker,option.nextSibling);
    }
    q.classList.add('quiz-guided');
    const reset=q.querySelector('.selfcheck-reset');
    function clear() {
      more.open=false;follow.open=false;
      follow.querySelector('.apply-test')?.remove();
      reset.textContent='Reset';
    }
    q.addEventListener('change',event=>{
      if (event.target.matches('.selfcheck-options input[type=radio]')) clear();
    });
    q.addEventListener('click',event=>{
      if (event.target.closest('.selfcheck-reset')) {clear();return;}
      if (!event.target.closest('.selfcheck-check')) return;
      const selected=q.querySelector('.selfcheck-options input:checked');
      if (!selected||!info.why[selected.value]) return;
      const ok=q.matches('.is-correct');
      const title=ok?'Correct. ':'Check your reasoning. ';
      log.replaceChildren(el('strong','',title),info.why[selected.value]);
      reset.textContent=ok?'Reset':'Try again';
      if (log.getBoundingClientRect().bottom>innerHeight-63 && event.isTrusted) {
        const top=q.querySelector('.selfcheck-actions').getBoundingClientRect().top;
        const limit=Math.max(0,Math.min(top-98,log.getBoundingClientRect().bottom-innerHeight+100));
        if (limit) scrollBy({top:limit,behavior:'instant'});
      }
    });
    reset.addEventListener('click',event=>{
      if (event.isTrusted) {
        const start=q.querySelector('.selfcheck-options input');
        if (start.getBoundingClientRect().top<76) jump(q,false);
        start.focus({preventScroll:true});
      }
    });
  }

  // Clear only the item being retried. All other checked answers stay put,
  // including the rest of the queue if the student leaves it early.
  const ribbon=el('div','quiz-retry-status study-ui');
  const progress=el('span'), leave=el('button','study-small','Leave retry');
  const actions=el('div','quiz-retry-actions study-ui'), next=el('button','study-action');
  const note=el('span');
  progress.setAttribute('role','status');
  note.setAttribute('role','status');
  ribbon.append(icon('reset'),progress,leave);actions.append(note,next);
  let queue=[],index=0;
  function stop() {
    const q=queue[index];
    if (q) q.classList.remove('in-retry');
    ribbon.remove();actions.remove();queue=[];index=0;
  }
  function checked() {
    const total=queue.length;
    const current=queue[index];
    if (!current) return;
    const done=current.matches('.is-correct,.is-incorrect');
    const count=queue.filter(q=>q.classList.contains('is-correct')).length;
    const last=index===total-1;
    actions.hidden=!done;
    note.textContent=done?count+' of '+total+' correct on retry':'';
    next.replaceChildren(last?'Finish retry':'Next missed question',icon(last?'check':'forward'));
  }
  function open(n) {
    const q=queue[n];
    queue[index]?.classList.remove('in-retry');
    index=n;
    if (q.matches('.is-incorrect')) q.querySelector('.selfcheck-reset').click();
    q.classList.add('in-retry');
    progress.textContent='Retry '+(index+1)+' of '+queue.length;
    q.querySelector('legend').after(ribbon);
    q.append(actions);
    checked();jump(q);
  }
  function retry(list) {
    const items=list.filter(q=>q.classList.contains('is-incorrect'));
    if (!items.length) return;
    stop();queue=items;open(0);
  }
  leave.addEventListener('click',()=>{
    const q=queue[index];stop();jump(q);
  });
  next.addEventListener('click',()=>{
    if (index+1<queue.length) {open(index+1);return;}
    const q=queue[index];
    const summary=q.closest('.selfcheck').querySelector('.check-progress');
    const count=queue.filter(item=>item.matches('.is-correct')).length;
    const result=el('div','quiz-retry-end study-ui',count+' of '+queue.length+' correct on retry.');
    result.setAttribute('role','status');
    stop();summary.after(result);jump(summary);
    function clear(){result.remove();main.removeEventListener('study:filtered',clear);main.removeEventListener('study:new-attempt',clear);}
    main.addEventListener('study:filtered',clear);main.addEventListener('study:new-attempt',clear);
  });

  study.retry=retry;
  ready(()=>{
    for (const q of main.querySelectorAll('.selfcheck-q')) {
      const info=questions[q.id];
      if (info) enhance(q,info);
    }
    const rows=[];
    for (const section of main.querySelectorAll('.selfcheck')) {
      const bar=section.querySelector('.check-progress');
      if (!bar) continue;
      const button=el('button','study-small quiz-retry','Retry missed');
      const list=()=>[...section.querySelectorAll('.selfcheck-q.is-incorrect')].filter(q=>!q.hidden&&!q.classList.contains('study-filtered'));
      button.hidden=true;
      button.addEventListener('click',()=>retry(list()));
      bar.append(button);
      rows.push(()=>{button.hidden=!list().length;});
    }
    function refresh() {
      for (const update of rows) update();
      checked();
    }
    for (const name of ['click','change']) main.addEventListener(name,event=>{
      const q=event.target.closest('.selfcheck-q');
      if (!q||!event.target.closest('.selfcheck-check,.selfcheck-reset,.selfcheck-options')) return;
      if (queue.length&&q!==queue[index]) stop();
      main.dispatchEvent(new Event('study:new-attempt'));
      refresh();
    });
    main.addEventListener('study:filtered',()=>{stop();refresh();});
    refresh();
  });
})();
