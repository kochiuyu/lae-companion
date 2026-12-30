/* Service comparisons for pictures 11–20. Shared diagrams call the slide
   models directly. Reader and classroom settings remain local to this page. */
(() => {
  'use strict';
  const models=window.laeFlightModels||{};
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
  // The original ?tech=payload link opens the earlier aircraft cutaway.
  for(const key of ['parcel','packing','wind','utm','message','mapping','privacy','meter','taper','swap']){
    if(models[key])topics[key==='packing'?'payload':key]=models[key];
  }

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
