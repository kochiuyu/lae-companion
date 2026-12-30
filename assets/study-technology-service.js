/* Service comparisons for pictures 11–20. Shared diagrams call the slide
   models directly. Reader and classroom settings remain local to this page. */
(() => {
  'use strict';
  const models=window.laeFlightModels||{};
  const rows=(names,examples)=>examples.map(args=>Object.fromEntries(names.split(' ').map((key,i)=>[key,args[i]])));
  const cycle=(key,n)=>s=>({[key]:(s[key]+1)%n});
  const title=(title,body,alt)=>({title,body,alt});
  const num=n=>String(Math.round(n*100)/100);
  const min=n=>n+(n===1?' minute':' minutes');
  const update=(node,values)=>{
    for (const [key,val] of Object.entries(values)) if (node.getAttribute(key)!==String(val)) node.setAttribute(key,val);
  };
  function brush(svg) {
    const all=(selector,fn)=>svg.querySelectorAll(selector).forEach(fn);
    const attrs=(name,values)=>update(svg.querySelector('[data-fl="'+name+'"]'),values);
    return {
      attr:(el,key,val)=>update(el,{[key]:val}), attrs, many:all,
      on:(name,yes)=>attrs(name,{opacity:yes?1:0}),
      move:(name,x,y)=>attrs(name,{transform:'translate('+x+' '+y+')'}),
      text:(name,value)=>all('[data-fl-text="'+name+'"]',el=>{
        if (el.textContent!==String(value)) el.textContent=value;
      })
    };
  }

  const topics={};
  for(const key of ['parcel','wind','utm','message','privacy']) if(models[key]) topics[key]=models[key];

  topics.payload={
    route:rows('step fee',[[0,0],[1,0],[2,0],[0,1]]),tap:cycle('step',3),
    draw(v,{step,fee}){
      const total=step===1?2200:1800,split=step!==0,rate=[80,96][fee];
      const mass=step===1?'2,200 g':'1,800 g';
      v.attrs('mass',{width:271*total/2400,fill:total>2000?'#a23c19':'#06665f'});
      v.text('grams',mass);
      v.text('caption',split?'Two trips for two orders':'One trip for both orders');
      const reason=[
        'Both slim boxes fit. Two lots of 900 g come to 1,800 g, within the limit.',
        'Both fit side by side, but 800 g plus 300 g of packaging makes 1,100 g each. Together they exceed the limit by 200 g.',
        'The pair weighs only 1,800 g. Each wide box fills the whole tray, so the second needs its own flight.'
      ][step];
      const calc=split?'Two HK$'+rate+' trips cost HK$'+2*rate+'.':'Divide one HK$'+rate+' trip by two.';
      return title('HK$'+(split?rate:rate/2)+' per parcel',reason+' '+calc,
                   mass+' for the pair. '+reason+' '+calc);
    }
  };

  topics.mapping={
    route:rows('overlap',[[10],[0],[5],[20],[30]]),
    draw(v,{overlap}){
      const width=8*overlap,x=380-width,length=80-overlap;
      v.move('second',x,0);
      for(const band of ['over','stripes']) v.attrs(band,{x,width});
      let matches=0;
      v.many('[data-match]',el=>{
        const both=Number(el.dataset.match)<width;
        if(both)matches++;
        v.attr(el,'opacity',both?1:0);
      });
      v.attrs('span',{d:'M60 372H'+(x+320)+'M60 357V387M'+(x+320)+' 357V387'});
      v.move('distance',(60+x+320)/2,372);
      v.text('metres',length+' m');
      v.text('caption',overlap?overlap+' m in both photos  ·  '+(2.5*overlap)+'%':'No shared strip');
      const shared=matches===1?'One marked vent appears in both views.':matches?matches+' marked vents appear in both views.':
        'The edges touch. These photos share no visible feature.';
      const reason=overlap?'Count the shared strip once. 40 + 40 − '+overlap+' = '+length+' m. The second photo adds '+(40-overlap)+' m.':
        'Together they cover 80 m. Covering more ground can leave the computer with too few clues to align the photos.';
      return title(length+' m of pier',shared+' '+reason,
        'Two 40 m frames overlap by '+overlap+' m and cover '+length+' m. '+shared);
    }
  };

  topics.meter={
    route:rows('efficiency extra',[[0,0],[2,0],[1,0],[0,1],[0,3]]),tap:cycle('efficiency',3),
    draw(v,{efficiency,extra}){
      const pct=[80,90,100][efficiency], energy=24+extra*4, grid=energy*100/pct;
      const into=650*pct/100, loss=grid-energy;
      const approx=Math.abs(grid-Math.round(grid))>1e-8;
      v.text('grid',num(grid)+' kWh');v.text('pack',energy+' kWh');
      v.text('loss',loss?num(loss)+' kWh lost':'No losses');
      v.text('caption',pct+'% stored  ·  '+(100-pct)+'% lost');
      v.on('lost',!!loss);v.attrs('into',{width:into});
      for(const name of ['waste','stripe']) v.attrs(name,{x:55+into,width:650-into});
      const tip=loss?'The difference of '+num(loss)+' kWh still counts on the bill.' :
        'Every unit paid for reaches the battery. This is an ideal comparison.';
      return title((approx?'About ':'')+num(grid)+' kWh at the meter',
        'To replace '+energy+' kWh, divide by '+(pct/100).toFixed(2)+'. '+tip+(approx?' Readings are rounded.':''),
        pct+'% efficiency. '+num(grid)+' kWh drawn, '+energy+' kWh stored, '+num(loss)+' kWh lost.');
    }
  };

  topics.taper={
    route:rows('target rate',[[2,1],[0,1],[1,1],[2,2],[0,2],[2,0]]),tap:cycle('target',3),
    draw(v,{target,rate}){
      const power=[60,120,240][rate], level=80+10*target,early=60*24/power,late=4*target;
      v.text('fill','20% to '+level+'%');
      v.text('first',power+' kW'+(late?' first':' throughout'));
      v.text('second',late?'60 kW at the end':'');
      for(const name of ['last','lastline'])v.attrs(name,{width:target*64});
      v.attrs('quick',{width:20*early});
      for(const name of ['slow','slashes'])v.attrs(name,{x:60+20*early,width:late*20});
      const x=60+20*(early+late);
      v.attrs('finish',{d:'M'+x+' 290V353'});
      v.text('caption',late?early+' + '+late+' = '+(early+late)+' minutes':early+' minutes to 80%');
      const why=late?(power===60?'The supply already limits both parts to 60 kW.':
        'The battery limits the final '+late+' kWh to 60 kW. That part takes '+min(late)+' with any of these chargers.'):
        'The target stops where the battery would start limiting a faster charger. Try charging to 100%.';
      return title(min(early+late)+' to reach '+level+'%',
        'At '+power+' kW the first 24 kWh take '+min(early)+'. '+why,
        'Starting at 20%. '+early+' minutes for 24 kWh at '+power+' kW. '+(late?late+' more minutes to add '+late+' kWh at 60 kW. ':'')+'Total '+min(early+late)+'.');
    }
  };

  topics.swap={
    route:rows('bays refill',[[1,1],[0,1],[2,1],[1,0],[0,0]]),tap:cycle('bays',3),
    draw(v,{bays,refill}){
      // One ready pack per bay. An exchange makes the returned pack
      // available after that bay's refill time, even when a queue has formed.
      const n=bays+1, recovery=refill?25:15;
      const ready=Array(n).fill(0),waits=[],times=[];
      for (let i=0;i<3;i++){
        const arrival=i*10, bay=ready.indexOf(Math.min(...ready));
        const out=Math.max(arrival,ready[bay]),delay=out-arrival;
        ready[bay]=out+recovery;
        waits.push(delay); times.push(out);
        v.attrs('spare'+i,{opacity:i<n?1:.15});
        v.attrs('wait'+i,{width:10*delay});
        v.attrs('leave'+i,{cx:114+10*out});
        v.text('time'+i,out);
      }
      const total=waits.reduce((a,b)=>a+b,0);
      v.text('caption',!total?'All three leave on arrival':waits[1]?'B waits '+waits[1]+' min  ·  C waits '+waits[2]+' min':'Drone C waits '+min(waits[2]));
      const reason=n===3?'Each drone takes a different spare. This covers the first three arrivals. A longer queue could change the result.':
        n===2?(total?'C arrives at minute 20. The pack returned by A is ready at 25. A third spare or a faster refill would remove this wait.':
        'A returns a pack at minute 0. It is ready again at minute 15, five minutes before C arrives.'):
        'A takes the only spare. B leaves at minute '+times[1]+' and starts another recharge. C leaves at '+times[2]+'. Add the two waits to find the total delay.';
      return title(total?min(total)+' of waiting in total':'No waiting in this burst',reason,
        n+(n===1?' spare':' spares')+', '+min(recovery)+' to recharge. Arrivals at 0, 10, 20. Departures at '+times.join(', ')+'. Waits in minutes '+waits.join(', ')+'.');
    }
  };

  // A fresh challenge for each chapter, including the four earlier pictures
  // that had no individual practice question.
  const examples={
    aircraft:[{step:1},'Look for a pilot on board first. Now check how the survey plane takes off.'],
    signals:[{step:1},'Trace the two-way link. Compare that with the job of the satellites.'],
    energy:[{hover:1},'Compare the two stages with one extra minute in vertical flight. Count both sets of blocks.'],
    vertiport:[{step:3,pins:true},'Follow the map from the landing pad to the parked aircraft. Which place stays occupied?'],
    parcel:[{method:1,step:1},'Lower the parcel. Watch what supports the weight immediately before the hook comes free.'],
    payload:[{step:2,fee:0},'Use wide boxes. Check the combined weight and count the spaces each box occupies.'],
    wind:[{wind:2},'At 20 km/h, add the times for both legs. Compare the sum with still air.'],
    utm:[{step:3,limit:1},'B moved its booking. Which team needs to reconsider the new warning at minute 10?'],
    message:[{step:1,event:0},'Read the words next to the time. What changes when the sender identifies the event?'],
    mapping:[{overlap:20},'Count the 20 metres shared by both photos just once.'],
    privacy:[{view:1,step:1},'Compare the cropped report with the original file. Check the windows.'],
    meter:[{efficiency:0,extra:0},'Start from 24 kWh stored. At an efficiency of 80%, which quantity is the whole?'],
    taper:[{target:2,rate:2},'Compare a target of 80% with 100%. Check how long each part takes at its own power.'],
    swap:[{bays:1,refill:1},'Start with two spares. Can C leave before the pack returned by A has recharged?']
  };
  const givens={
    parcel:s=>s.method?'Watch the parcel and hook':'Watch the parcel and dock',
    payload:s=>'Check mass and space',
    wind:s=>'Compare the two times',
    utm:s=>'Read across the timetable',
    message:s=>'Compare the two clocks',
    mapping:s=>'Compare the photo frames',
    privacy:s=>'Find the crack in the wall',
    meter:s=>'Which reading is on the bill?',
    taper:s=>'Time in minutes',
    swap:s=>'Compare arrival and departure'
  };
  function install({handlers,one,all,text,attr,describe,tell,shareHover}){
    for (const [key,model] of Object.entries(topics)){
      let svg,v;
      handlers[key]=(scene,state)=>{
        if(!v){
          svg=one(scene,'.tg-canvas');
          v=brush(svg);
          const end=one(svg,'[data-fl-text=caption]');
          if(end){
            const before=end.cloneNode(false);
            before.removeAttribute('data-fl-text');
            before.classList.add('tg-before');
            end.classList.add('tg-after');
            end.after(before);
          }
        }
        const r=model.draw(v,state);
        text(one(svg,'.tg-before'),givens[key](state));
        if(key==='parcel'){
          const spec=model.controls[1],labels=state.method?spec.winch:spec.options;
          all(scene,'[data-set=step] button').forEach((btn,index)=>text(btn,labels[index]));
        }
        if(key==='meter')shareHover('energy','hover',state.extra);
        tell(scene,r.title,r.body);
        describe(scene,r.alt||r.line+'. '+r.body);
      };
    }
  }
  window.laeGuideServices=Object.freeze({topics,install,examples});
})();
