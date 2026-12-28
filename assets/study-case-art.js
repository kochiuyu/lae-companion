/* Small explanatory diagrams. Every geometry is derived from this case's
   inputs. Text in the question also supplies the facts without colour or motion. */
(() => {
  'use strict';
  const ink='#321d4d', teal='#00766b', iris='#6b4896', gold='#f8be58', paper='#fff',
    pale='#e2d9f1', mint='#bfe9df', coral='#a94928', blush='#ffe1c7', faint='#ede8f6';
  const ns='http://www.w3.org/2000/svg';
  const tag=(kind,atts={},parent)=>{
    const n=document.createElementNS(ns,kind);
    for (const [k,v] of Object.entries(atts)) n.setAttribute(k,v);
    parent?.append(n);
    return n;
  };
  function draw(model,done) {
    const [name,a,b,c]=model.art;
    const s=tag('svg',{viewBox:'0 0 360 144',width:360,height:144,'class':'case-figure',role:'img',focusable:'false'});
    let root=s;
    const shape=(d,fill='none',stroke=ink,w=2,style='')=>tag('path',{d,fill,stroke,'stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round',class:style},root);
    const rect=(x,y,width,height,fill,r=5,stroke='none',w=1.5,style='')=>tag('rect',{x,y,width,height,rx:r,fill,stroke,'stroke-width':w,class:style},root);
    const circle=(cx,cy,r,fill,stroke='none',w=2)=>tag('circle',{cx,cy,r,fill,stroke,'stroke-width':w},root);
    const txt=(x,y,label,fill=ink,size=16,anchor='start',weight=650)=>{
      const node=tag('text',{x,y,fill,'font-size':size,'font-weight':weight,'text-anchor':anchor},root);
      node.textContent=label;
      return node;
    };
    const group=(transform,paint,style='')=>{
      const previous=root;
      root=tag('g',{transform,class:style},previous);
      paint();root=previous;
    };
    const arrow=(x,y,end,color=ink)=>shape('M'+x+' '+y+'H'+end+'m-6 -6 6 6-6 6','none',color,2.1);
    const cross=(x,y,color=coral)=>shape('M'+(x-4)+' '+(y-4)+'l8 8m0 -8-8 8','none',color,2.3);
    const tick=(x,y,color=paper)=>shape('M'+(x-6)+' '+y+'l4 4 9-10','none',color,2.5);
    const aircraft=(x,y,k=1)=>group('translate('+x+' '+y+') scale('+k+')',()=>{
      shape('M-19 1-27-13h6L-9-5H7q9 0 17 9l2 4H-9Q-16 7-19 1Z',mint,ink,2.2);
      shape('M11-3v6h10M-4 0h4M-12 10v3m21-3v3m-24 1h28l4-3','none',ink,2.1);
      shape('M-8-6v-8m-18 0h36m-23-3h10','none',ink,2.1);
    });
    const time=(x,y,t)=>{
      circle(x,y,18,paper,ink,2);circle(x,y,2.4,teal);
      shape('M'+x+' '+(y-11)+'v11l'+t+' 6','none',teal,2.7);
    };
    const key=(x,y,fill,t)=>{rect(x,y-11,12,12,fill,3);txt(x+18,y,t,ink,15);};
    const bar=(x,y,width,h,fill,r=6)=>{if(width>0)rect(x,y,width,h,fill,Math.min(r,width/2),'none',0,'case-growth');};
    const chip=(x,y,w,label,color=ink,back=faint)=>{
      rect(x,y,w,27,back,13.5);txt(x+w/2,y+18,label,color,15,'middle');
    };
    const n=v=>Number(v).toLocaleString('en-HK',{maximumFractionDigits:3});
    const r1=+model.steps[0].value,r2=+model.steps[1].value;
    const answer=(step,value)=>done[step]?value:'?';
    const alt=t=>s.setAttribute('aria-label',t);
    if (name==='journey') {
      alt('Door to door. Train 48 minutes. Air takes 20 minutes plus '+a+' minutes of waiting.');
      group('translate(14 31)',()=>{
        rect(0,0,49,26,paper,6,ink,2);
        rect(4,5,11,11,mint,2);rect(18,5,10,11,mint,2);rect(31,5,14,11,pale,2);
        circle(10,27,4,ink);circle(39,27,4,ink);
        shape('M-3 31h56M16 0l7-7 7 7','none',ink,2);
      });
      aircraft(39,108,.97);
      txt(80,29,'Train');txt(342,29,b+' min',ink,16,'end');
      bar(80,39,264,18,iris);
      txt(80,86,'Air + wait');txt(342,86,'20 + '+a+' min',ink,16,'end');
      rect(80,96,264,18,faint,6);
      bar(80,96,20*5.5,18,teal);bar(80+20*5.5+2,96,a*5.5-2,18,gold,4);
      key(81,137,teal,'Travel');key(168,137,gold,'Wait');
      if (done[0]) txt(343,137,r1+' saved',teal,15,'end');
    } else if (name==='shares') {
      alt('Sales split among A, B and C. A has '+a+'%, C has '+c+'%.');
      const r=50,len=2*Math.PI*r;
      let start=0;
      for(const [value,color] of [[a,teal],[b,iris],[c,gold]]){
        const arc=circle(82,72,r,'none',color,23);
        arc.setAttribute('stroke-dasharray',((value/100*len)-3)+' '+len);
        arc.setAttribute('transform','rotate('+(start*3.6-90)+' 82 72)');
        start+=value;
      }
      txt(82,70,'100%',ink,20,'middle',750);txt(82,88,'sales',ink,14,'middle');
      for(const [i,[v,f]] of [[a,teal],[answer(0,b),iris],[c,gold]].entries()){
        const y=34+41*i;
        key(174,y,f,'Firm '+'ABC'[i]);txt(331,y,v+'%',ink,18,'end',735);
        if(i<2)shape('M174 '+(y+13)+'H333','none',pale,1.5);
      }
    } else if (name==='seats') {
      alt('Four seats on a 10 km flight. '+a+' paying passengers.');
      rect(13,16,334,82,paper,32,ink,2.4);
      for(let i=0;i<4;i++){
        const x=46+72*i,full=i<a;
        rect(x+9,11,33,10,full?mint:faint,4,ink,1.6);
        rect(x,37,51,42,full?teal:faint,11,full?teal:iris,1.6);
        rect(x-3,61,8,20,full?mint:pale,4,ink,1.4);
        rect(x+46,61,8,20,full?mint:pale,4,ink,1.4);
        if(full)group('translate('+x+' 38)',()=>{
          circle(25,13,7,paper);shape('M12 32Q12 21 25 21T38 32Z',paper,paper,1);
        },'case-pop');
        else shape('M'+(x+19)+' 57h13','none',iris,2.2);
      }
      key(28,129,teal,a+' paid');key(141,129,pale,(4-a)+' empty');txt(335,129,'10 km',ink,16,'end');
    } else if (name==='fares') {
      alt(a+' buyers at HK$400. A maximum of '+b+' seats are available.');
      group('translate(12 38) rotate(-7 51 35)',()=>{
        rect(0,0,106,70,blush,7,ink,2);rect(11,-9,93,68,paper,7,ink,2);
        shape('M17 6h81','none',teal,3);txt(57,33,'HK$400',ink,18,'middle',730);
        shape('M23 44h68','none',iris,2).setAttribute('stroke-dasharray','3 5');
      });
      txt(139,37,'Buyers');txt(340,37,a,ink,18,'end');
      rect(139,46,202,15,faint,4);bar(139,46,2*a,15,teal);
      txt(139,94,'Seats');txt(340,94,b,ink,18,'end');
      rect(139,103,202,15,faint,4);bar(139,103,2*b,15,iris);
      shape('M299 43V122','none',ink,1.5).setAttribute('stroke-dasharray','4 4');
    } else if (name==='rooftop') {
      alt('Eight groups of ten slots. '+a+' of the '+b+' slots are lost.');
      group('translate(5 9)',()=>{
        rect(0,76,22,48,pale,1);rect(93,51,22,73,pale,1);
        rect(17,71,82,53,paper,2,ink,2);rect(11,63,94,11,mint,3,ink,2);
        for(let i=0;i<4;i++)for(let j=0;j<2;j++)rect(26+i*17,84+18*j,11,10,j===1?pale:gold,1);
        aircraft(58,32,1.12);shape('M33 55H85','none',teal,2);
      });
      txt(144,30,'10 slots per tile',ink,16);
      for(let i=0;i<8;i++){
        const x=144+(i%4)*51,y=44+Math.floor(i/4)*31,open=i<8-a/10;
        rect(x,y,44,25,open?teal:blush,4);if(open)tick(x+22,y+13);else cross(x+22,y+13);
      }
      key(144,128,teal,'Usable');key(253,128,blush,'Lost');
    } else if(name==='contract') {
      alt(a+' missions. The readiness contract combines a base payment after deductions with a smaller mission fee.');
      const scale=2.06/1000;
      txt(14,26,'Per use');txt(344,26,answer(0,'HK$'+n(r1)),ink,16,'end');
      rect(14,35,330,16,faint,5);bar(14,35,r1*scale,16,iris,4);
      txt(14,77,'Readiness');txt(344,77,answer(1,'HK$'+n(r2)),ink,16,'end');
      rect(14,86,330,16,faint,5);bar(14,86,1e5*scale,16,teal,4);bar(14+1e5*scale,86,a*100*scale,16,iris,4);
      key(15,130,teal,'Base after deduction');key(229,130,iris,'Missions');
    } else if(name==='calendar') {
      alt('An eight-month lead, with '+a+' months of delay at the start.');
      txt(14,23,'Eight-month lead');txt(345,23,'Launch',ink,15,'end');
      arrow(187,17,279,iris);
      for(let i=0;i<8;i++){
        const x=13+i*42,waiting=i<a;
        rect(x,41,38,53,waiting?blush:mint,5);
        rect(x,39,38,10,waiting?coral:teal,4);
        shape('M'+(x+10)+' 35v9m18-9v9','none',ink,2);
        txt(x+19,78,i+1,ink,19,'middle');
      }
      key(13,125,blush,'Delay');key(112,125,mint,'Earning months');
      if (done[0])txt(343,125,r1+' left',teal,15,'end');
    } else if(name==='slots') {
      alt('The early slot has a HK$'+b+' fee. The later job earns HK$'+a+' after costs. Choose one.');
      aircraft(45,72,1.13);shape('M88 72H116V36H158M116 72V108H158','none',iris,2.8);
      shape('M151 29l7 7-7 7M151 101l7 7-7 7','none',iris,2.8);
      time(185,36,-8);time(185,108,9);
      txt(216,28,'Early fee',ink,15);txt(216,52,'HK$'+b,iris,20);
      txt(216,100,'Later net',ink,15);txt(216,124,'HK$'+a,teal,20);
      circle(116,72,4,ink);
    } else if(name==='expansion') {
      alt('10,000 journeys. 10% are eligible. Of those, '+b+'% choose air.');
      const sizes=[192,136,86],y=[9,57,105];
      for(let i=0;i<3;i++){
        const left=104-sizes[i]/2,right=104+sizes[i]/2;
        shape('M'+left+' '+y[i]+'H'+right+'l-14 31H'+(left+14)+'Z',[iris,teal,gold][i],'none',0);
        txt(104,y[i]+21,['10,000','1,000',answer(0,n(a))][i],i===2?ink:paper,16,'middle',745);
        txt(218,y[i]+21,['Journeys','10% qualify',b+'% choose air'][i],ink,16);
      }
    } else if(name==='energy') {
      alt('Flight counts per day. Old fleet 60, new fleet '+a+'. Each aircraft symbol represents 30 flights.');
      txt(12,21,'Flight count',ink,16);txt(344,21,'1 aircraft = 30 flights',ink,14,'end',550);
      txt(12,65,'Old',ink,17);txt(12,119,'New',ink,17);
      for(let j=0;j<2;j++){
        const y=j?113:59;rect(66,y-22,281,44,j?'#e1f5ee':faint,9);
        for(let i=0;i<(j?a/30:2);i++)aircraft(91+i*46,y,.72);
        txt(338,y+6,j?a:'60',j?teal:ink,17,'end',740);
      }
    } else if(name==='hours') {
      alt('An operating window of '+a+' hours at up to ten flights per hour.');
      const angle=2*Math.PI*a/12;
      circle(77,73,58,paper,ink,2);
      circle(77,73,46,'none',faint,10);
      const arc=circle(77,73,46,'none',teal,10);
      arc.setAttribute('stroke-dasharray',((a/12)*2*Math.PI*46)+' 300');
      arc.setAttribute('transform','rotate(-90 77 73)');
      for(let k=0;k<12;k++)circle(77+46*Math.sin(k*Math.PI/6),73-46*Math.cos(k*Math.PI/6),1.8,ink);
      circle(77+46*Math.sin(angle),73-46*Math.cos(angle),5,gold,ink,1.4);
      txt(77,82,a+' h',ink,25,'middle',740);
      txt(158,38,'10 jobs per hour',ink,18);
      for(let i=0;i<10;i++)rect(159+i*18,54,14,35,i<a?teal:pale,3);
      txt(158,116,'100 requests',ink,16);
    } else if(name==='lease') {
      alt('A HK$10m payment today. In one year the owner receives HK$2m rent and HK$'+a+'m from resale.');
      txt(14,24,'Today');txt(342,24,'Year end',ink,16,'end');
      shape('M46 71H305','none',ink,2.2);arrow(216,71,277,teal);
      circle(46,71,7,iris);circle(305,71,7,teal);
      shape('M46 79v22m-6-6 6 6 6-6','none',iris,2.5);
      shape('M305 64V43m-6 6 6-6 6 6','none',teal,2.5);
      chip(106,57,133,'10% discount');
      txt(14,127,'−HK$10m',iris,18);txt(344,98,'+HK$2m rent',teal,16,'end');
      txt(344,125,'+HK$'+a+'m resale',teal,16,'end');
    }
    return s;
  }
  window.laeStudy.caseArt=draw;
})();
