/* The projector can pose the whole problem before anyone joins on a phone.
   Use the student's model for every prompt, result and comparison. Never put a
   revealed state in a link, in storage or on the QR screen. */
(() => {
  'use strict';
  const study=window.laeStudy;
  const {el,icon,caseModel,formatCase}=study;
  if (!caseModel) return;
  // Enough information to solve on paper. The two short teaching cues appear
  // only on a reveal. The final takeaway is shared with the weekly exercise.
  const cues={
    wait:[
      'The train costs HK$100 and takes 48 minutes. Air costs HK$175 and takes 20 minutes plus the wait. Time is worth HK$5 a minute.',
      'Count the wait as part of the air trip. Subtract that whole trip from 48 minutes.',
      'Add the value of the minutes saved to the train fare. That is the most the traveller would pay for air.'],
    shares:[
      'Three firms share the route. Firm C has 10% and B takes what A and C leave. The other route scores 4,600 on the HHI.',
      'Subtract both known shares from 100%. When A gains a point, B loses one.',
      'Square each percentage, then add all three squares. A and B are closest in size in Group B’s case.'],
    seats:[
      'A four-seat flight covers 10 km. It costs HK$1,200 to operate. Each ticket sells for HK$400.',
      'All four seats travel 10 km. Divide HK$1,200 by 40 available seat-km, even when some seats fly empty.',
      'Divide ticket revenue by 40 available seat-km. Each extra HK$400 ticket adds HK$10 per seat-km.'],
    discount:[
      'Today 60 passengers pay HK$500 each. The proposed fare is HK$400 for everyone. Only 80 seats are available.',
      'Today’s sales bring in HK$30,000. At HK$400, 75 tickets bring in exactly that amount.',
      'Count the smaller of buyers and seats. With 90 buyers, ten people still cannot board.'],
    rooftop:[
      'There are 80 slots and 80 requests. Each movement earns HK$250 and costs HK$50 to handle. The fixed bill is HK$12,000 a day.',
      'Subtract closed slots from the original 80. Even strong demand cannot replace a lost slot.',
      'Each paid movement leaves HK$200 for the fixed bill. Divide HK$12,000 by that amount.'],
    contract:[
      'Pay per use brings HK$500 per mission. The other offer pays HK$120,000 a month, less HK$20,000, plus HK$100 per mission.',
      'Multiply the number of missions by HK$500. With no flights there is no usage revenue.',
      'Start with HK$100,000 after the deduction. Then add HK$100 for each mission flown.'],
    readiness:[
      'An eight-month lead costs HK$8m and earns HK$2m per month of early sales. Clearance delays only our launch. Ignore discounting.',
      'Subtract the delay from eight months. The competitor’s launch date stays fixed.',
      'Multiply the remaining months by HK$2m. The HK$8m cost comes into the decision next.'],
    bids:[
      'One aircraft can take one job. The early job earns HK$2,000 and costs HK$1,200 plus a HK$400 slot fee. The later job is quoted net.',
      'Set the fee aside for now. The early flight leaves HK$800 before paying for the slot.',
      'Subtract the later job’s net contribution from HK$800. Paying any more would make the later job better.'],
    expansion:[
      'Of 10,000 trips, 10% qualify. Only some choose air. Each sale adds HK$200. Raising capacity from 200 to 220 costs HK$2,000 daily.',
      'First find the 1,000 eligible travellers. Apply each group’s air share to them.',
      'Count sales with 220 seats, then subtract sales with 200 seats. Empty seats earn nothing.'],
    emissions:[
      'The old fleet flew 60 times daily at 40 kg CO₂e per flight. A new flight uses 50 kWh at 0.4 kg CO₂e per kWh. Count electricity only.',
      'Multiply the electricity per flight by the grid factor. Flight frequency does not affect this answer.',
      'Multiply 20 kg per flight by daily flights. The old fleet emitted 2,400 kg a day.'],
    pitch:[
      'Each of 100 jobs needs one flight, pays HK$700 and costs HK$200. The team can fly 10 times an hour. It aims to earn HK$5,000 after HK$40,000 in daily fixed costs.',
      'Multiply available hours by ten, then cap the total at 100 requests.',
      'Each completed job leaves HK$500. Subtract the HK$40,000 daily bill from the total.'],
    lease:[
      'An aircraft costs HK$10m today. Its owner collects HK$2m net rent and the resale price in one year. The required return is 10%.',
      'Both receipts arrive at the same time. Add the rent and resale price before discounting.',
      'Divide the year-end cash by 1.10. Compare this present value with the HK$10m paid today.']
  };
  function illustrate(model,v) {
    const art=el('div','room-art');
    // These are the same illustrations as the student view, with no answers.
    // For contracts show only mission counts. Comparing payment bars would
    // already tell the class which contract wins in the final question.
    if (model.art[0]==='contract') {
      const row=el('div','room-missions');
      for(let j=0;j<6;j++)row.append(el('span',j*50<v?'room-block filled':'room-block'));
      art.append(row,el('span','room-scale','50 missions per block'));
    } else {
      art.append(study.caseArt(model,[false,false]));
    }
    art.setAttribute('aria-hidden','true');
    return art;
  }
  study.createLessonRoom=(shell,dialog)=>{
    const panel=el('div','room-panel'), deck=el('div','room-page');
    const nav=el('div','room-navigation'), status=el('div','room-progress');
    const prev=el('button','room-prev','Back'), next=el('button','room-next');
    const mode=el('button','group-mode','Work together');
    panel.id='lae-room';
    mode.setAttribute('aria-controls',panel.id);
    mode.setAttribute('aria-keyshortcuts','W');
    mode.title='Work through the problem on screen (W)';
    prev.prepend(icon('back'));
    prev.setAttribute('aria-keyshortcuts','ArrowLeft PageUp');
    prev.setAttribute('aria-label','Go back one step');
    next.setAttribute('aria-keyshortcuts','ArrowRight PageDown');
    deck.setAttribute('aria-live','polite');
    deck.setAttribute('aria-atomic','true');
    panel.hidden=true;
    nav.append(prev,status,next);panel.append(deck,nav);shell.append(panel);
    let frame=0,meta,models;
    const active=()=>!panel.hidden;
    function output(model,k) {
      if (k===2) return model.decision.result;
      const {value,unit}=model.steps[k];
      return formatCase(unit,Number(value));
    }
    function render() {
      const k=Math.floor(frame/2), show=!!(frame%2), model=models[0];
      const step=k<2?meta.columns[k]:'Decision';
      const prompt=k<2?model.steps[k].prompt:model.decision.prompt;
      const head=el('div','room-head');
      const title=el('h2','room-question',prompt);
      title.id='lae-room-title';
      const context=el('div','room-context',cues[meta.model][0]);
      head.append(title,context);
      const cases=el('div','room-cases');
      const variable=el('div','room-variable',meta.control);
      cases.setAttribute('role','list');
      cases.setAttribute('aria-label',meta.control);
      for(const [i,m] of models.entries()) {
        const tile=el('div','room-tile');
        tile.setAttribute('role','listitem');
        const name=el('span','room-team','Group '+String.fromCharCode(65+i));
        const input=el('strong','room-input',formatCase(meta.unit,meta.inputs[i]));
        const key=el('div','room-key');key.append(name,input);tile.append(key);
        if(frame===0&&study.caseArt)tile.append(illustrate(m,meta.inputs[i]));
        if(k) {
          const history=el('div','room-history');
          for(let j=0;j<k;j++){
            const line=el('div','room-row');
            line.append(el('span','room-label',meta.columns[j]),el('strong','room-number',output(m,j)));
            history.append(line);
          }
          tile.append(history);
        }
        if(show) {
          const answer=el('strong','room-result',output(m,k));
          answer.setAttribute('aria-label',step+' · '+answer.textContent);
          tile.append(answer);
        }
        cases.append(tile);
      }
      panel.dataset.frame=frame;
      panel.toggleAttribute('data-reveal',show);
      const nodes=[head,variable,cases];
      if(show)nodes.push(el('div','room-why',k===2?meta.conclusion:cues[meta.model][k+1]));
      deck.replaceChildren(...nodes);
      status.replaceChildren(el('span','room-count',(k+1)+' / 3'),el('span','room-step-name',step));
      prev.disabled=frame===0;
      const action=frame===5?'Start again':show?(k===0?'Next question':'Decision'):k===2?'Show decisions':'Show answers';
      next.replaceChildren(action,icon(frame===5?'reset':'forward'));
      dialog.scrollTop=0;
    }
    function change(n) {
      if(n===frame||n<0||n>5)return;
      const hadFocus=document.activeElement===prev;
      frame=n;render();
      if(hadFocus&&prev.disabled) next.focus({preventScroll:true});
    }
    prev.addEventListener('click',()=>change(frame-1));
    next.addEventListener('click',()=>change(frame===5?0:frame+1));
    function reset(item) {
      meta=item;frame=0;
      mode.hidden=!cues[meta.model];
      models=mode.hidden?null:meta.inputs.map(v=>caseModel(meta,v));
      if(active())render();
    }
    function toggle(enable) {
      if(enable&&!models)return;
      dialog.toggleAttribute('data-together',enable);
      dialog.setAttribute('aria-labelledby',enable?'lae-room-title':'lae-group-heading');
      panel.hidden=!enable;
      mode.textContent=enable?'QR codes':'Work together';
      mode.title=enable?'Return to the group codes (W)':'Work through the problem on screen (W)';
      if(enable) {
        frame-=frame%2;
        render();
      } else {
        deck.replaceChildren();
        dialog.scrollTop=0;
      }
    }
    function key(k) {
      if(!active())return false;
      if(k==='ArrowRight'||k==='PageDown'){change(frame+1);return true;}
      if(k==='ArrowLeft'||k==='PageUp'){change(frame-1);return true;}
      return false;
    }
    return {mode,active,toggle,reset,key};
  };
})();
