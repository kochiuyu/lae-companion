/* Illustrative airport case. Both views use the same inputs, with no
   storage, remote dependencies or changes to assessment state. */
(() => {
  'use strict';
  const {el,ready,main,icon}=window.laeStudy;
  const workshops=main.querySelectorAll('.air-chapter,.air-workshop');
  if (!workshops.length) return;
  const base={fixed:40000, flight:100, fare:200, seats:4, flights:100, load:3, distance:20};
  const {fixed,flight,fare,seats,flights,load,distance}=base;
  const margin=fare*load-flight, capacity=flights*seats;
  const daily=fixed+flight*flights, profit=flights*margin-fixed;
  const number=n=>n.toLocaleString('en-US',{maximumFractionDigits:2});
  const money=n=>(n<0?'−':'')+'HK$'+number(Math.abs(n));
  const ink='#321d4d',green='#007468',rust='#a54218',gold='#f9b644',lilac='#dfd5ef';
  const rect=(x,y,w,h,c,r=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
  const line=(x1,y1,x2,y2,c,w=2,dash='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}"/>`;
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const txt=(x,y,text,anchor='start',color=ink,size=16)=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-size="${size}" font-weight="670">${text}</text>`;
  const plot=(points,c,w=3)=>`<polyline points="${points.join(' ')}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" fill="none"/>`;
  const bars=(pairs,max)=>pairs.map(([title,n,label,color],i)=>{
    const y=22+i*(pairs.length>2?51:74);
    return txt(8,y,title)+txt(352,y,label,'end',color)+rect(8,y+9,344,13,'#e3e6ed')+rect(8,y+9,n/max*344,13,color);
  }).join('');
  function setup(article) {
    const chapter=Number(article.dataset.chapter);
    const {range:[lo,hi,step],start,stops,unit,control}=JSON.parse(article.querySelector('.air-demo').dataset.settings);
    const lab=chapter>100, numberInCourse=chapter%100;
    const setting=x=>unit==='HK$'?money(x):!unit?String(x):x+(unit==='%'?'':' ')+(x===1?({flights:'flight',days:'day',seats:'seat'}[unit]||unit):unit);
    // The distances along both axes are in the units printed on each plot.
    function graph(x,fn,min,max,left,right,xLabel,lines=[],yValue=money) {
      const px=v=>28+(v-lo)/(hi-lo)*304, py=v=>119-(v-min)/(max-min)*89;
      const points=[];
      for(let v=lo;v<=hi;v+=step)points.push([px(v),py(fn(v))]);
      const x0=px(x),y0=py(fn(x)), labelX=Math.min(292,Math.max(68,x0));
      let content=line(28,119,332,119,'#9fa9bd')+line(28,23,28,119,'#9fa9bd');
      for(const [v,t,c]of lines){
        const rightSide=x0<188;
        const labelY=py(v)>97?py(v)-8:py(v)+(rightSide?16:-6);
        content+=line(28,py(v),332,py(v),c,1.6,'5 4')+txt(rightSide?332:28,labelY,t,rightSide?'end':'start',c,14);
      }
      return content+plot(points,green,3.5)+line(x0,119,x0,y0,ink,1.6,'3 4')+
        dot(x0,y0,8,'white')+dot(x0,y0,5,ink)+rect(labelX-59,y0-25,118,22,ink,6)+
        txt(labelX,y0-9,yValue(fn(x)),'middle','white',15)+txt(28,143,left,'middle')+txt(332,143,right,'middle')+txt(180,143,xLabel,'middle',green,15);
    }
    // Use one scale for all three loads. A change of sales should move
    // the profit line, never move the break-even line under the cursor.
    function resultsByLoad(count, sold) {
      const x=k=>28+(k-60)*6, y=v=>80-0.00185*v;
      const net=(n,k)=>(fare*n-flight)*k-fixed;
      let marks=line(28,122,268,122,'#9fa9bd')+line(28,24,28,122,'#9fa9bd');
      marks+=line(28,80,268,80,rust,1.7,'4 3')+txt(276,85,'HK$0','start',rust,14);
      for(const n of [2,3,4]){
        const c=sold===n?green:'#9286a8', end=y(net(n,100));
        marks+=line(28,y(net(n,60)),268,end,c,sold===n?3.8:1.8);
        marks+=txt(276,end+5,n+' sold','start',sold===n?green:'#665979',14);
      }
      const a=x(count),b=y(net(sold,count));
      return marks+line(a,122,a,b,ink,1.6,'3 4')+dot(a,b,7,'white')+dot(a,b,4.7,ink)+
        rect(21,2,135,24,ink,6)+txt(88.5,19,money(net(sold,count)),'middle','white',16)+
        txt(28,146,'60','middle')+txt(268,146,'100','middle')+txt(148,146,'Flights per day','middle',green,15);
    }
    function cabin(x) {
      const shell='<path d="M18 81 Q32 15 99 15 H293 Q346 16 346 76 Q346 137 293 137 H99 Q32 137 18 81Z" stroke="'+ink+'" stroke-width="3" fill="white"/><path d="M34 75 Q43 40 84 31 V120 Q45 110 34 75" fill="'+ink+'"/>';
      let chairs='';
      for(let i=0;i<4;i++){
        const cx=151+119*(i%2),cy=47+58*Math.floor(i/2), on=i<x;
        chairs+=rect(cx-47,cy-23,94,46,on?green:lilac,12)+rect(cx+31,cy-17,7,34,on?'#b8f2e1':'#9e8fb7')+
          txt(cx-5,cy+5,on?'Sold':'Empty','middle',on?'white':ink,15);
      }
      return shell+chairs;
    }
    function clock(x) {
      let chart='';
      for(let i=0;i<14;i++){
        const a=9+i%7*50,b=i<7?10:63;
        chart+=rect(a,b,42,43,i<x?i<7?ink:green:lilac,7)+txt(a+21,b+27,i+1,'middle',i<x?'white':ink);
      }
      return chart+txt(9,136,'Days 1–7 pay the fee')+txt(349,136,'8–14 add profit','end',green);
    }
    function morning(x) {
      let windows='';
      for(let i=0;i<20;i++) {
        const col=i%10*34+10,row=29+Math.floor(i/10)*29;
        windows+=rect(col,row,27,23,i<x?'#c1e4dc':ink)+rect(col,86+Math.floor(i/10)*29,27,23,i<x?green:'#e3e6ed');
      }
      return txt(10,19,(20-x)+' still early')+txt(344,19,x+' moved later','end',green)+windows;
    }
    function routes(x) {
      const ttl=txt(12,26,'Airport')+txt(348,26,'Central','end')+txt(180,149,'Third site','middle',green);
      return line(47,46,315,46,ink,8-x*.2)+line(47,46,180,119,green,5)+line(315,46,180,119,green,5)+
        dot(47,46,10,ink)+dot(315,46,10,ink)+dot(180,119,10,green)+rect(117,30,126,30,'white',7)+
        txt(180,51,(100-x)+' retained','middle')+rect(134,68,92,29,green,7)+txt(180,88,'20 new','middle','white')+ttl;
    }
    const models={
      103(sold) {
        const seat = (x,y,bought)=>rect(x-33,y-22,64,44,bought?green:lilac,11)+
          rect(x+18,y-15,6,30,bought?'#b7f1df':'#b1a2c9',2)+
          txt(x-5,y+5,bought?'Sold':'Open','middle',bought?'white':ink,14);
        let view='<path d="M11 78 Q34 10 118 10 H306 Q350 10 350 78 Q350 146 306 146 H118 Q34 146 11 78Z" fill="white" stroke="'+ink+'" stroke-width="3"/>'+
          '<path d="M26 78Q38 44 78 35V121Q38 110 26 78" fill="'+ink+'"/>';
        [[126,48],[126,108],[214,48],[214,108],[300,78]].forEach(([x,y],i)=>view+=seat(x,y,i<sold));
        return [view,'HK$20','Cost per available seat-km','HK$800 ÷ (5 seats × 8 km)',
          sold?sold*8+' passenger-km. Each costs '+money(800/(sold*8))+'.':'Zero passenger-km. There is no cost per passenger to report.'];
      },
      105(turn) {
        const intervals=Array.from({length:6},(_,i)=>i*Math.max(turn,10)), end=intervals.map(x=>x+turn);
        const px=t=>26+t*3.3;
        let view=txt(26,14,'0 min','start',ink,13)+txt(px(60),14,'60','middle',rust,13)+txt(px(96),14,'96','end',ink,13);
        intervals.forEach((t,i)=>{
          const y=20+i*19;
          view+=txt(9,y+12,i+1,'middle',ink,13);
          if(t>i*10)view+=rect(px(i*10),y,(t-i*10)*3.3,14,gold,2);
          view+='<g class="air-departure" style="--tick:'+i+'">'+rect(px(t),y,3.3*turn,14,green,3)+'</g>';
        });
        const departed=end.filter(t=>t<=60).length,wait=intervals[5]-50;
        view+=line(px(60),17,px(60),135,rust,2,'3 2')+rect(26,141,14,11,gold,2)+txt(47,151,'Waiting','start',ink,14)+
          rect(159,141,14,11,green,2)+txt(180,151,'In the bay','start',ink,14);
        return [view,departed+' of 6','Flights out by minute 60',departed*4+' passengers depart within the hour.',
          'The last group waits '+wait+' min before preparation. Its flight leaves at minute '+end[5]+'.'];
      },
      106(count) {
        const options=[['Own',40000+100*count,green],['Lease',30000+220*count,ink],['Partner',8000+520*count,rust]];
        const [label,cost]=options.reduce((a,b)=>a[1]<b[1]?a:b);
        return [bars(options.map(([s,x,c])=>[s,x,money(x),c]),60000),money(600*count-cost),'Daily result · '+label,
          money(600*count)+' fares − '+money(cost)+' cost',cost>600*count?'Even the cheapest deal loses money.':label+' has the lowest cost at this volume.'];
      },
      108(harm) {
        const first=harm>600?'Delivery':harm===600?'Either':'Passengers';
        const s1=harm>=600?'Delivery':'Passengers',s2=harm>=600?'Passengers':'Delivery';
        const slot=(t,s,x,c)=>rect(x,35,148,67,c,10)+txt(x+74,22,t,'middle',ink,17)+txt(x+74,74,s,'middle','white',18);
        const view=slot('8 am',s1,14,green)+slot('8.10 am',s2,198,ink)+line(166,68,193,68,ink,2)+
          line(184,61,193,68,ink,2)+line(184,75,193,68,ink,2)+txt(180,135,harm===600?'Either order costs HK$600':'Swap the order and lose '+money(Math.abs(harm-600))+' more','middle',ink,16);
        return [view,first,'Who goes first?',money(harm)+' if goods wait · HK$600 if people wait',
          harm===600?'Both sequences cost the same. Apply the tie rule.':'Let the flight with the higher delay cost go first.'];
      },
      110(sold) {
        const emissions=(k)=>number(k/sold)+' kg';
        return [bars([['0.8 grid',40/sold,emissions(40),ink],['0.2 grid',10/sold,emissions(10),green],['Ground',6,'6 kg',rust]],40),
          emissions(10),'CO₂e per person · 0.2 grid','50 kWh × 0.2 kg/kWh ÷ '+sold,
          (sold>1?'Only the lower-emission grid beats the ground trip.':'The ground trip uses the least per person.')+' Charging only for the flight.'];
      },
      1(wait) {
        const air=20+wait,minutes=50-air,ceiling=100+5*minutes,adv=ceiling-fare;
        const view=bars([['Train',50,'50 min',ink],['Shuttle',air,air+' min',green]],50)+
          rect(8+344*20/50,105,344*wait/50,13,gold)+txt(8,145,'Air includes '+wait+' min waiting','start',ink,15);
        return [view,money(ceiling),'Maximum air fare',minutes+' min saved × HK$5 + HK$100 rail fare',
          adv===0?'The trips tie. The time saved exactly covers the premium.':(adv>0?'Air':'Rail')+' costs '+money(Math.abs(adv))+' less once time is included.'];
      },
      2(share) {
        const hhi=v=>v*v+(70-v)**2+30**2;
        return [graph(share,hhi,3150,5800,'0%','70%','Harbour share',[],number),number(hhi(share)),'Concentration index (HHI)',
          share+'² + '+(70-share)+'² + 30²',share===0?'Before entry the two operators split the market 70 to 30.':share===35?'The top two firms now tie at 35%. This is the lowest HHI here.':
          share<35?'Harbour takes sales from the bigger rival. The shares become more even as it grows to 35%.':share===70?'All of the original leader’s sales now belong to Harbour. The 70/30 split is back.':'Harbour has become the largest operator. Another transfer raises concentration.'];
      },
      3(occupied) {
        const count=flights*occupied, sales=count*fare;
        return [cabin(occupied),money(daily/(capacity*distance)),'Cost per available seat-km',
          money(daily)+' ÷ '+number(capacity*distance)+' seat-km',count?money(daily/count)+' per paying passenger. '+money(sales-daily)+' daily result.':
          'All four seats are offered. With zero sales, cost per passenger is undefined. The day loses '+money(daily)+'.'];
      },
      4(price) {
        const buyers=p=>300+2*(fare-p),sold=p=>Math.min(capacity,buyers(p)),revenue=p=>sold(p)*p;
        const chart=requests?graph(price,buyers,180,510,'100','250','Fare (HK$)',[[400,'400 seats',rust]],v=>v+' requests'):
          graph(price,revenue,35000,62000,'100','250','Fare (HK$)');
        return [chart,money(revenue(price)),'Daily ticket revenue',
          buyers(price)+' requests · '+sold(price)+' sales × '+money(price),money(revenue(price)-daily)+' after costs. '+
          (price<150?'All 400 seats sell. A further cut gives up income.':price===175?'This fare earns the most, even with 50 empty seats.':price>175?'A small fare cut attracts enough new buyers to raise revenue.':'The fuller cabin earns less than it would at HK$175.')];
      },
      5(slots) {
        const cheaper=slots*margin-fixed, other=profit-5000;
        return [bars([['Site A',slots,slots+' flights',green],['Site B',100,'100 flights',ink]],100),
          money(cheaper),'Site A · daily result',slots+' × HK$500 − HK$40,000',
          cheaper===other?'Both earn HK$5,000. Ten extra flights cover the rent premium.':(cheaper>other?'The cheaper site':'The higher-rent site')+' earns '+money(Math.abs(cheaper-other))+' more per day.'];
      },
      6(jobs) {
        const direct=jobs*600,airport=30000+jobs*250,cost=fixed+jobs*flight;
        return [bars([['Direct sales',direct,money(direct),ink],['Airport contract',airport,money(airport),green]],60000),
          money(airport-cost),'Daily result under contract',money(airport)+' receipts − '+money(cost)+' costs',
          'Direct sales leave '+money(direct-cost)+'. '+(airport>direct?'The contract':'Selling tickets')+' wins by '+money(Math.abs(airport-direct))+'.'];
      },
      7(days) {
        const net=profit*days-70000;
        return [clock(days),money(net),'Value of early launch',days+' × HK$10,000 − HK$70,000',
          net>0?'The extra days more than repay the fee.':net===0?'The extra operating profit just covers the fee.':'The time gained fails to cover the fee.'];
      },
      8(delay) {
        const loss=delay*2*30;
        return [bars([['Gain before delay',500,'HK$500',green],['Cost to others',loss,money(loss),rust]],900),
          money(500-loss),'Net gain to society', 'HK$500 − 2 × '+delay+' min × HK$30',
          'Harbour keeps HK$150 at this fee. '+(loss>500?'The delay to others outweighs the benefit.':'The total benefit exceeds the cost of delay.')];
      },
      9(harm) {
        const damage=100*harm,net=22000-damage;
        return [bars([['Passenger gain',12000,'HK$12,000',green],['Operating profit',profit,'HK$10,000',ink],['Harm to residents',damage,money(damage),rust]],40000),
          money(net),'Daily net social value','HK$22,000 − 100 × '+money(harm),
          net===0?'Residents bear exactly as much as the others gain.':net<0?'Profit stays positive even as combined value turns negative.':'The combined gain is positive. Residents still bear a cost.'];
      },
      10(later) {
        return [morning(later),money(later*300),'Daily net social value',later+' × (HK$600 − HK$200 − HK$100)',
          'Profit is '+money(profit-200*later)+'. Residents avoid '+money(later*600)+' of harm.'];
      },
      11(count,sold) {
        const m=sold*fare-flight,earn=k=>m*k-fixed,value=earn(count);
        return [resultsByLoad(count,sold),
          money(value),'Daily operating result',count+' × '+money(m)+' − HK$40,000',
          'The HK$5,000 target needs '+Math.ceil(45000/m)+' flights. '+(sold===2?'Only 100 fit, so more bookings per flight are essential.':value>=5000?'The proposal clears the test.':value>=0?'Costs are covered but the target is missed.':'The plan loses money.')];
      },
      12(lost) {
        const gain=(20-lost)*margin-6000;
        return [routes(lost),money(gain),'Change in daily profit','(20 − '+lost+') × HK$500 − HK$6,000',
          'Network profit is '+money(profit+gain)+'. '+(gain===0?'The two plans tie.':gain<0?'The original network earned more.':'Test the setup costs before investing.')];
      }
    };
    let value=start,occupancy=load,masked=false,requests=false;
    const box=article.querySelector('.air-demo'),tools=box.querySelector('.air-tools'), result=box.querySelector('.air-output');
    const slider=el('input','air-slider');
    Object.assign(slider,{type:'range',min:lo,max:hi,step,value});
    const selected=el('strong'),label=el('label','air-label');
    slider.id='air-input-'+chapter;
    label.htmlFor=slider.id;
    label.append(control,selected);
    selected.setAttribute('aria-hidden','true');
    const figures=el('div','air-plot'),preset=el('div','air-preset');
    const bottom=el('div','air-controls'),predict=el('button','','Predict first'),reset=el('button','','Reset');
    const outcome=el('div','air-verdict'), amount=el('strong'), metric=el('span'), logic=el('div','air-work'), tip=el('p');
    const answer=el('div','air-answer');
    const cover=el('div','air-cover',article.querySelector('.air-ask').lastChild.textContent.trim());
    outcome.append(metric,amount);answer.append(figures,outcome,logic,tip);
    answer.setAttribute('role','status');answer.setAttribute('aria-atomic','true');
    result.append(answer,cover);
    const mark=(node,on)=>node.setAttribute('aria-pressed',String(on));
    const sales=el('div','air-preset');
    const occupied=el('div','air-load');
    if(chapter===11){
      occupied.append(el('span','','Paying passengers per flight'),sales);
      for(const n of [2,3,4]){
        const b=el('button','',String(n));b.onclick=()=>{occupancy=n;paint();};
        b.setAttribute('aria-label',n+' passengers per flight');sales.append(b);
      }
    }
    const modes=el('div','air-preset air-curves');
    if(chapter===4){
      modes.setAttribute('role','group');
      modes.setAttribute('aria-label','Curve to draw at this fare');
      for(const name of ['Requests','Revenue']){
        const b=el('button','',name);
        b.onclick=()=>{requests=name==='Requests';paint();};
        modes.append(b);
      }
    }
    const presets=stops.map(x=>{
      const b=el('button','',setting(x));
      b.onclick=()=>set(x);preset.append(b);return b;
    });
    function paint() {
      slider.value=value;
      const display=setting(value);
      selected.textContent=display;slider.setAttribute('aria-valuetext',display);
      presets.forEach((b,i)=>mark(b,value===stops[i]));
      [...sales.children].forEach((b,i)=>mark(b,i+2===occupancy));
      [...modes.children].forEach((b,i)=>mark(b,i===Number(!requests)));
      if(masked)return;
      const [view,big,small,work,explain]=models[chapter](value,occupancy);
      figures.innerHTML='<svg aria-hidden="true" viewBox="0 0 360 156">'+view+'</svg>';
      metric.textContent=small;amount.textContent=big;logic.textContent=work;tip.textContent=explain;
      answer.classList.toggle('air-deficit',big.startsWith('−'));
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches && figures.animate){
        figures.getAnimations().forEach(t=>t.cancel());
        figures.animate([{transform:'translateY(2px)'},{transform:'translateY(0)'}],{duration:150});
      }
    }
    function set(x) {
      value=Math.min(hi,Math.max(lo,x));paint();
    }
    function hide(hideResult) {
      masked=hideResult;
      predict.textContent=masked?'Reveal answer':'Predict first';
      result.classList.toggle('air-masked',masked);
      answer.hidden=masked;cover.hidden=!masked;
      paint();
    }
    slider.oninput=()=>set(+slider.value);
    predict.onclick=()=>hide(!masked);
    reset.onclick=()=>{value=start;occupancy=load;requests=false;hide(false);};
    bottom.append(predict,reset);tools.append(label,slider,preset);
    if(chapter===11)tools.append(occupied);
    if(chapter===4)tools.append(modes);
    tools.append(bottom);hide(false);
    // Reparent the same controls in a modal so returning preserves the setting.
    const facts=box.querySelector('.air-facts'),longFacts=facts.textContent;
    const project=el('button','air-project','Project case');
    if(lab)project.textContent='Project example';
    project.prepend(icon('screen'));project.setAttribute('aria-haspopup','dialog');
    const dialog=el('dialog','air-projector');
    dialog.dataset.chapter=chapter;
    const head=el('header'), title=el('strong','',article.querySelector('h3').textContent);
    title.id='air-projection-title-'+chapter;dialog.dataset.for=article.id;dialog.setAttribute('aria-labelledby',title.id);
    const exit=el('button','','Close');
    head.append(title,exit);
    const ribbon=el('div','air-ribbon',lab?'Week '+numberInCourse+' · Illustrative example':'Harbour Air Mobility · Week '+chapter+' · Fictional case');
    const shortcut=chapter===11?'2–4 Passengers':chapter===103?'0–5 Sold':chapter===3?'0–4 Sold':'';
    const key=el('div','air-key',['← → Change input',shortcut,'A Reveal or hide','Esc Close'].filter(Boolean).join('   ·   '));
    dialog.append(ribbon,head,key);document.body.append(dialog);
    const parent=box.parentElement,after=box.nextSibling;
    let opener=null, prior=null;
    function open(button){
      if(dialog.open)return;
      opener=button;
      if(button!==project){
        prior={value,occupancy,masked,requests};
        value=start;occupancy=load;requests=false;hide(true);
      }
      facts.textContent=box.dataset.brief;key.before(box);
      dialog.showModal();exit.focus({preventScroll:true});
    }
    project.onclick=()=>open(project);
    exit.onclick=()=>dialog.close();
    dialog.addEventListener('close',()=>{
      facts.textContent=longFacts;parent.insertBefore(box,after);
      if(prior){
        value=prior.value;occupancy=prior.occupancy;requests=prior.requests;hide(prior.masked);prior=null;
      }
      opener?.focus({preventScroll:true});
    });
    dialog.addEventListener('keydown',e=>{
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      const k=e.key.toLowerCase();
      if(chapter===11&&/^[234]$/.test(k)){e.preventDefault();occupancy=Number(k);paint();}
      if((chapter===103||chapter===3)&&/^[0-5]$/.test(k)&&Number(k)<=hi){e.preventDefault();set(Number(k));}
      if(k==='a'){e.preventDefault();hide(!masked);}
      if(k==='arrowright'||k==='arrowleft'||k==='pagedown'||k==='pageup'){
        e.preventDefault();
        set(value+(k==='arrowright'||k==='pagedown'?step:-step));
      }
    });
    article.querySelector('.air-top').append(project);
    // Leave the established slide sequence intact, with optional examples in Notes.
    const deck=document.querySelector('dialog.lae-presentation');
    const notes=deck?.querySelector('.lae-notes-body');
    const addLink=()=>{
      const chooser=deck.querySelector('#lae-slide-choice');
      const current=chooser?.selectedOptions[0]?.dataset.slide;
      const match=current===article.dataset.related||(!lab&&current==='summary');
      const existing=notes.querySelector('.air-present-link[data-for="'+article.id+'"]');
      if(!match){existing?.remove();return;}
      if(existing)return;
      const b=el('button','air-present-link',lab?'Try the interactive example':'Project the route case');
      b.dataset.for=article.id;b.setAttribute('aria-haspopup','dialog');
      b.onclick=()=>open(b);notes.prepend(b);
    };
    if(notes){addLink();new MutationObserver(addLink).observe(notes,{childList:true});}
    const align=()=>{if(location.hash==='#'+article.id)requestAnimationFrame(()=>article.scrollIntoView({block:'start'}));};
    window.addEventListener('load',align,{once:true});
    window.addEventListener('hashchange',align);align();
  }
  ready(()=>workshops.forEach(setup));
})();
