/* Student calculations. Values live only in this page. Nothing is submitted.
   Keys are the same lesson identifiers as the worked examples. */
(() => {
  'use strict';
  const study=window.laeStudy;
  const {el,main}=study;
  const data=JSON.parse(document.getElementById('practice-data')?.textContent||'{}');
  study.practice=data;
  const checks=data.calculations||{};
  const answers=new Map();
  const places=task=>(String(task.value).split('.')[1]||'').length;
  const amounts={'HK$':1,'HK$ thousand':1e3,'HK$ million':1e6};
  const scaled=unit=>amounts[unit]||0;
  const round=(n,d)=>Math.sign(n)*Math.round((Math.abs(n)+Number.EPSILON*Math.max(1,Math.abs(n)))*10**d)/10**d;
  const equal=(a,b)=>Math.abs(a-b)<1e-9;
  function format(task) {
    const n=Number(task.value), d=places(task);
    const output=Math.abs(n).toLocaleString('en-HK',{maximumFractionDigits:d,minimumFractionDigits:d});
    const sign=n<0?'−':'';
    if (scaled(task.unit)) return sign+'HK$'+output+task.unit.slice(3);
    if (task.unit==='%') return sign+output+'%';
    if (task.unit==='ratio') return sign+output;
    const unit=Math.abs(n)===1?task.unit.replace(/s$/,''):task.unit;
    return sign+output+' '+unit;
  }
  function precision(task) {
    if (!task.round) return '';
    const digits=places(task);
    return digits?'Round to '+digits+' decimal place'+(digits===1?'':'s')+'.':'Round to the nearest whole number.';
  }

  // A numerical entry is never evaluated as code. Keep the distinction between
  // a percent and a ratio, and between quoted prices and HK$ millions.
  function parse(raw,unit) {
    const fail=message=>({error:message});
    let s=String(raw).replace(/(\d)([¼½¾⅓⅔])/g,'$1 $2').normalize('NFKC').trim()
      .replace(/[−﹣–]/g,'-').replace(/[⁄∕]/g,'/').replace(/\s+/g,' ').toLowerCase();
    if (!s) return fail('Enter a number first. You can also ask for a hint.');
    if (s.length>72) return fail('Enter just the final number.');
    const money=scaled(unit);
    let sign=1, signed=false, factor=1;
    const takeSign=()=>{
      if (!/^[+-]/.test(s)) return true;
      if (signed) return false;
      signed=true;
      sign=s.startsWith('-')?-1:1;
      s=s.slice(1).trim();
      return true;
    };
    if (/^\(.+\)$/.test(s)) {sign=-1;signed=true;s=s.slice(1,-1).trim();}
    const signError='Use one sign only, before the number.';
    if (!takeSign()) return fail(signError);
    const currency=s.match(/^(?:hk\s*\$|hkd|\$)\s*/);
    if (currency) {
      if (!money) return fail('This answer is measured in '+unit+'. Leave out the currency sign.');
      s=s.slice(currency[0].length);
      if (!takeSign()) return fail(signError);
    }
    if (money) {
      const suffix=s.match(/(?:million|thousand|mn|m|k)$/);
      if (suffix) {
        factor=(/^(?:k|thousand)$/.test(suffix[0])?1e3:1e6)/money;
        s=s.slice(0,-suffix[0].length).trim();
      } else if (currency&&money!==1) factor=1/money;
    } else if (unit==='%') {
      s=s.replace(/\s*(?:%|percent|per cent)$/,'').trim();
    } else {
      const name=unit.toLowerCase().replace(/₂/g,'2');
      if (s.endsWith(name)) s=s.slice(0,-name.length).trim();
      else if (name.endsWith('s')&&s.endsWith(name.slice(0,-1))) s=s.slice(0,1-name.length).trim();
    }
    if (s.endsWith('%')) return fail(unit==='ratio'?'Give the ratio as a number without a percent sign.':'Check the unit. This field expects '+unit+'.');
    let value;
    const fraction=s.match(/^(?:(\d+) )?(\d+)\s*\/\s*(\d+)$/);
    if (fraction) {
      if (+fraction[3]===0) return fail('A fraction needs a non-zero denominator.');
      value=Number(fraction[1]||0)+Number(fraction[2])/Number(fraction[3]);
    } else {
      if (!/^(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,3}(?: \d{3})+)(?:\.\d*)?$|^\.\d+$/.test(s)) {
        return fail(s.includes(',')?'Use a decimal point and groups of three after each comma.':'Enter a number or a simple fraction, without a calculation.');
      }
      value=Number(s.replace(/[ ,]/g,''));
    }
    const n=sign*value*factor;
    if (!Number.isFinite(n)||Math.abs(n)>Number.MAX_SAFE_INTEGER) return fail('Check the number of digits and the unit.');
    return {n,explicit:!!currency||factor!==1};
  }

  function grade(task,raw) {
    const {unit,hint,mistakes={}}=task, expected=Number(task.value);
    const parsed=parse(raw,unit);
    if (parsed.error) return {kind:'invalid',message:parsed.error};
    const n=parsed.n;
    const matches=x=>task.round?equal(round(x,places(task)),expected):equal(x,expected);
    if (matches(n)) return {kind:'right',message:'Correct. '+format(task)+'.'};
    const wrong=msg=>({kind:'retry',message:msg});
    const scale=scaled(unit);
    if (!parsed.explicit&&scale>1&&matches(n/scale)) {
      return wrong('That works in whole HK dollars. Enter the amount in '+unit+' or put HK$ before the full amount.');
    }
    if (parsed.explicit&&scale>1&&matches(n*scale)) {
      return wrong('A currency sign alone means whole dollars. Enter just the number in '+unit+' or add the scale after it.');
    }
    for (const [value,text] of Object.entries(mistakes)) {
      if (equal(n,Number(value))) return wrong(text);
    }
    if (n&&matches(-n)) return wrong('The size is right. Check the sign and which way the change runs.');
    if (unit==='%'&&matches(n*100)) return wrong('You have the fraction. Multiply by 100 to express it as a percentage.');
    if (unit==='ratio'&&matches(n/100)) return wrong('Give the ratio itself. A percentage would multiply it by 100.');
    if (task.round && places(task)>0 && Math.abs(expected-n)<1) return wrong('Keep the full figures until the final step. '+precision(task));
    if (/^(?:tickets|trips|movements|flights|passengers|sales|passenger trips)$/.test(unit)&&Number.isInteger(expected)&&!Number.isInteger(n)&&!task.signed)
      return wrong('Use a whole number of '+unit+'. '+hint);
    return wrong('Try again. '+hint);
  }

  let serial=0;
  const notify=(node)=>{
    if (!node.isConnected || node.hidden) return;
    requestAnimationFrame(()=>{
      if (!node.isConnected || node.hidden) return;
      const r=node.getBoundingClientRect();
      const bottom=window.visualViewport?visualViewport.height+visualViewport.offsetTop:innerHeight;
      if (r.bottom>bottom-12 && r.top<bottom+360) window.scrollBy({top:r.bottom-bottom+18,behavior:'instant'});
    });
  };

  // Also used by the three-step weekly challenges. The parent owns the
  // record, so moving back and forth within a lesson never discards a draft.
  function field(task,record={},onChange=()=>{}) {
    const id='numeric-'+(++serial);
    const box=el('div','numeric-check study-ui');
    const title=el('label','numeric-title',task.prompt);
    title.htmlFor=id;
    const fmt=el('span','numeric-format',precision(task));
    fmt.id=id+'-format';fmt.hidden=!fmt.textContent;
    const error=el('div','numeric-feedback');
    error.setAttribute('role','status');error.setAttribute('aria-atomic','true');
    error.id=id+'-answer';
    const help=el('div','numeric-hint',task.hint);
    help.id=id+'-help';
    const row=el('div','numeric-row'), group=el('div','numeric-entry');
    const input=el('input','numeric-input');
    Object.assign(input,{id,type:'text',inputMode:'decimal',autocomplete:'off',maxLength:72,
      spellcheck:false,placeholder:'Your answer',enterKeyHint:'done'});
    input.setAttribute('autocapitalize','off');
    const unit=el('span','numeric-unit',task.unit);
    unit.id=id+'-unit';
    input.setAttribute('aria-describedby',[unit.id,fmt.id,error.id].join(' '));
    const sign=el('button','numeric-sign','±');
    sign.setAttribute('aria-label','Change sign');sign.title='Change sign';
    const check=el('button','study-action solid numeric-submit','Check');
    const ask=el('button','study-small numeric-ask','Hint');
    ask.setAttribute('aria-controls',help.id);
    group.append(sign,input,unit);
    row.append(group,check,ask);
    box.append(title,fmt,row,error,help);
    function paint() {
      if (input.value!==(record.raw||'')) input.value=record.raw||'';
      const result=record.result;
      const kind=result?.kind||'';
      box.dataset.result=kind;
      if (kind==='invalid') input.setAttribute('aria-invalid','true');
      else input.removeAttribute('aria-invalid');
      // The retry queue follows the last mark. A hint can replace the same
      // words on screen, but opening it should not erase the student's mark.
      let message=result?.message||'';
      if (record.help && task.hint && message.endsWith(task.hint)) {
        message=message.slice(0,-task.hint.length).trim();
      }
      if (error.textContent!==message) error.textContent=message;
      error.hidden=!message;
      help.hidden=!record.help;
      ask.textContent=record.help?'Hide hint':'Hint';
      ask.setAttribute('aria-expanded',String(!help.hidden));
    }
    function update(event) {
      paint();onChange(event,record);
    }
    function edit() {
      record.raw=input.value;record.result=null;
      update('edit');
    }
    function test() {
      record.raw=input.value;
      record.result=grade(task,record.raw);
      if (record.result.kind==='invalid') input.focus({preventScroll:true});
      else if (document.activeElement===input && matchMedia('(pointer:coarse)').matches) input.blur();
      if (record.result.message.endsWith(task.hint)||record.result.kind==='right') record.help=false;
      update('check');notify(error);
    }
    input.addEventListener('keydown',e=>{
      if (e.key==='Enter'&&!e.isComposing) {e.preventDefault();test();}
    });
    input.addEventListener('input',edit);
    sign.addEventListener('click',()=>{
      const s=input.value.trim();
      input.value=/^[-−–]/.test(s)?s.slice(1):'-'+s.replace(/^\+/,'');
      edit();input.focus({preventScroll:true});input.setSelectionRange(input.value.length,input.value.length);
    });
    check.addEventListener('click',test);
    ask.addEventListener('click',()=>{
      record.help=!record.help;
      update('hint');if (record.help) notify(help);
    });
    paint();
    return {box,paint,input};
  }

  // Allow the inline question and the same question in the week picker to
  // share state. Keep no references to questions that have left the page.
  const views=new WeakMap();
  function bind(root,key,reveal,answer,toggle) {
    const task=checks[key];
    if (!task) return false;
    const record=answers.get(key)||{};
    answers.set(key,record);
    if (task.note) answer.prepend(el('div','numeric-note',task.note));
    const view=field(task,record,changed);
    const setVisible=()=>{
      if (answer.hidden===!!record.shown || !reveal.hasAttribute('aria-expanded')) toggle(!!record.shown);
    };
    function changed(action) {
      for (const node of main.querySelectorAll('.numeric-check')) {
        const other=views.get(node);
        if (other?.key===key&&node!==view.box) other.sync();
      }
      if (action==='check'||action==='edit') main.dispatchEvent(new CustomEvent('study:attempt',{detail:{key}}));
    }
    const sync=()=>{view.paint();setVisible();};
    views.set(view.box,{key,sync});
    reveal.className='study-small numeric-working';
    reveal.setAttribute('aria-controls',answer.id=view.input.id+'-steps');
    reveal.addEventListener('click',()=>{
      record.shown=!record.shown;
      setVisible();changed('reveal');
      if (record.shown) notify(answer);
    });
    root.append(view.box,reveal,answer);
    sync();
    return true;
  }
  const status=key=>answers.get(key)?.result?.kind||'';
  const prompt=key=>checks[key]?.ask;
  study.numbers={parse,grade,format,precision,field,bind,status,prompt};
})();
