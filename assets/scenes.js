/* Key lesson illustrations. All paths are original diagrams, not operating
   maps. The stage buttons and the adjacent text convey the same reasoning. */
(() => {
  'use strict';
  if (!document.body.matches('.page-week, .page-orient, .lae-formulas')) return;
  const ink='#322048', purple='#634486', sea='#006b60', aqua='#87cdbd', mint='#d9f1e9',
        dark='#214558', sand='#ffcf7b', orange='#a1481d', fog='#e9e5f2', white='#fff';
  const box=(x,y,w,h,fill,rx=0,stroke='none',sw=3)=>
    '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
  const dot=(x,y,r,fill,stroke='none',sw=3)=>
    '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
  const path=(d,color=ink,sw=4,fill='none',dash='')=>
    '<path d="'+d+'" stroke="'+color+'" stroke-width="'+sw+'" fill="'+fill+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
  const at=(x,y,s,body)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+body+'</g>';
  const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const part=(i,art,extra='')=>'<g data-scene-part="'+i+'" class="'+extra+'">'+art+'</g>';
  const choice=(i,art)=>part(i,art,'lae-only');
  const line=(x,y,a,b,c=ink,th=4)=>path('M'+x+' '+y+'L'+a+' '+b,c,th);
  const arrow=(x,y,a,b,c=sea,th=5)=>{
    const angle=Math.atan2(b-y,a-x)*180/Math.PI;
    return line(x,y,a,b,c,th)+'<g transform="translate('+a+' '+b+') rotate('+angle+')">'+path('M-14 -8L0 0 -14 8',c,th)+'</g>';
  };
  const word=(x,y,text,size=36,color=ink)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+color+
    '" font-family="Segoe UI,Arial,sans-serif" font-size="'+size+'" font-weight="700">'+text+'</text>';
  const person=(c=purple)=>dot(0,-46,10,ink)+path('M-9 -6V-22Q-9 -32 0 -32T9 -22V-6Z',c,5,c)+path('M-6 -10V2M6 -10V2',ink,6);
  const plane=path('M-48 -5L-33 -16H19Q37 -15 49 5L36 15H-25Z',ink,4,white)
    +path('M-41 -9L-61 -25H-70L-59 1 -36 6',ink,4,sea)
    +path('M8 -11H19Q30 -10 37 0H8Z',dark,2,dark)
    +path('M-27 -6H-21M-10 -6H-4',sea,7)+path('M-21 17L-26 24H24L18 16M-23 -16L-29 -34M19 -15L27 -34',ink,4)
    +path('M-53 -36H-5M4 -36H52',sea,6);
  const drone=path('M-30 -19L-10 -1H10L30 -19M-25 -16H25',ink,5)
    +box(-17,-17,34,20,mint,6,sea)+path('M-33 -19V-28M33 -19V-28M-49 -29H-17M17 -29H49',ink,5)
    +box(-13,3,26,21,sand,3,orange)+line(0,4,0,12,orange,3);
  const roof=box(-80,-11,160,14,ink,4)+box(-62,-17,124,6,sea,2)
    +path('M-52 3V54M52 3V54M-45 4L45 52M45 4L-45 52',dark,5);
  const pad=(x,y)=>at(x,y,1,roof);
  const charger=box(-30,-70,60,74,sea,7,ink)+box(-22,-62,44,52,mint,4)+
      path('M3 -55L-11 -33H-3L-6 -17 12 -41H3Z',sea,2,sea)+path('M-30 -57Q-49 -55 -49 -28V-12Q-49 5 -67 5H-81',ink,5);
  const battery=box(-51,-27,96,54,white,7,ink,5)+box(45,-10,10,20,ink,2)+series(3,i=>box(-41+27*i,-17,20,34,i===0?sand:sea,2));
  const wheels=dot(-29,-1,10,ink)+dot(-29,-1,4,white)+dot(29,-1,10,ink)+dot(29,-1,4,white);
  const van=box(-52,-48,61,45,white,3,sea)+path('M9 -35H32L51 -15V-3H9Z',ink,3,sea)
    +path('M16 -29H29L41 -15H16Z',white,2,white)+path('M-20 -36V-15M-30 -26H-10',orange,6)+wheels;
  const tree=path('M0 1V-25',ink,4)+dot(0,-34,20,aqua)+dot(-10,-25,13,sea);
  const hospital=box(-64,-100,128,100,white,4,ink,4)+box(-31,-123,62,60,white,4,ink,4)+
    path('M0 -111V-77M-17 -94H17',orange,10)+box(-17,-34,34,34,sea)+
    series(4,i=>box([-52,-31,21,42][i],-50,11,15,sea,1));
  const lab=box(-67,-104,134,104,white,6,ink,4)+box(-74,-113,148,12,purple,3)+
    box(-22,-33,44,33,purple)+path('M-9 -91H9M-6 -91V-75L-21 -50Q-22 -46 -17 -46H17Q22 -46 21 -50L6 -75V-91',sea,4)
    +path('M-7 -64L-14 -52H14L7 -64Z',aqua,2,aqua);
  const house=box(-40,-63,80,62,white,3,ink)+path('M-52 -62L0 -103 52 -62Z',ink,4,purple)
    +box(-24,-46,17,20,aqua)+box(7,-39,19,39,sea);
  const money=dot(0,0,31,sand,orange,4)+word(0,13,'$',40,ink);
  const towers=series(10,i=>{const h=[38,72,30,52,78,41,88,54,34,62][i];return box(i*106-6,190-h,68,h,i%2?'#dce6ed':'#e3e8f0',2);});
  const shore=box(0,0,1000,220,'#eff8f8',14)+dot(930,44,25,'#ffe0a4')+
    path('M0 167L120 96 168 131 254 89 359 156 534 93 683 146 765 74 887 165 964 106 1000 136V191H0Z','none',0,'#d7ebe9')
    +towers+box(0,189,1000,27,'#c3e2e0',3)+path('M0 189H1000',dark,3)
    +path('M28 200H84M342 200H451M523 207H596M764 199H848M963 206H987',white,4);
  const signal=path('M-30 -38Q0 -68 30 -38M-19 -25Q0 -44 19 -25M-8 -12Q0 -20 8 -12',purple,6)+dot(0,0,4,purple);
  const note=box(-49,-60,98,120,white,9,ink,4)+box(-20,-68,40,16,ink,6)
    +series(3,i=>path('M-35 '+(-30+i*33)+'l7 7 11 -14m10 8h40',i===2?purple:sea,5));
  const target=(i,x,y,r)=>choice(i,dot(x,y,r,sand,orange,3));
  const ring=(i,x,y,r)=>choice(i,dot(x,y,r,'none',orange,5));
  const carrier=(art)=>'<g class="lae-carrier">'+art+'</g>';
  const routes={
    clinic:()=>({
      art:shore+target(0,124,123,80)+target(2,622,133,69)+target(3,875,125,77)
        +at(124,188,1,hospital)+at(221,185,.82,tree)+at(875,188,1,lab)
        +path('M171 72Q385 1 614 113',sea,4,'none','11 11')
        +pad(620,135)+at(726,178,.82,van)+at(967,186,.86,tree)
        +path('M642 145L686 183H850',purple,5,'none','8 10')
        +choice(2,arrow(652,115,709,145,orange))
        +choice(3,arrow(763,164,841,164,orange))
        +carrier(at(0,0,.84,drone)),
      travel:[[185,63],[378,47],[619,95],[619,95]]
    }),
    mission:()=>({
      art:shore+target(0,118,148,46)+at(67,189,.86,tree)+at(116,186,1.26,person())
        +part(0,arrow(153,168,261,168))+pad(342,137)
        +path('M342 88Q607 -9 883 93',purple,4,'none','9 11')
        +choice(2,box(437,74,310,124,'#ffedc9',24,orange,4))
        +part(2,at(540,186,.89,charger)+at(616,154,1.1,signal)+at(700,137,.61,note))+pad(876,137)+at(967,184,.77,tree)
        +choice(3,at(786,187,1.08,person())+at(762,102,.69,money))
        +carrier(at(0,0,.94,plane)),
      travel:[[342,96],[412,67],[612,51],[878,96]]
    }),
    access:()=>({
      art:shore+part(0,at(111,185,1.36,person())+at(49,186,.9,tree)+arrow(156,161,251,161))
        +part(1,pad(328,135)+path('M330 87Q465 4 611 91',sea,4,'none','11 10')+at(361,77,.89,plane))
        +choice(2,box(538,42,178,157,'#ffedc9',16,orange,4))
        +part(2,box(563,117,127,72,purple,3)+series(5,i=>box(573+i*23,142,13,25,white))
          +box(548,106,156,13,ink,3)+path('M605 62V91M648 62V91M605 76H648',sea,8))
        +part(3,path('M888 98Q808 5 690 67',orange,5,'none','9 10')+
          at(873,88,.89,'<g transform="scale(-1 1)">'+plane+'</g>')+word(745,91,'?',44,orange))
    }),
    seat:()=>{
      const seat=fill=>box(-29,-38,58,54,fill,9,ink,3)+box(-30,21,60,16,fill,6,ink,3);
      const bank=series(3,i=>at(190+i*36,105-i*8,1.05,money));
      return {art:box(0,4,490,212,'#edf8f5',15)+box(510,4,490,212,'#f3eff8',15)
        +part(0,at(69,110,1.35,seat(white))+arrow(132,110,202,110)+at(275,110,1.43,money)
          +series(3,i=>at(386+i*24,119-i*9,.68,path('M-11 0L-1 10 20 -13',sea,7))))
        +part(1,at(580,110,1.35,seat(white))+path('M633 110H722V53H784M722 110V167H814',purple,5)
          +path('M776 46L786 53 776 60M805 160L815 167 805 174',purple,5)
          +at(633,-37,.98,bank)+at(864,166,.89,seat(fog))+word(680,86,'?',46,ink)
          +path('M921 135L965 179M965 135L921 179',orange,6))
      };
    },
    funnel:()=>{
      const end=[100,78,57,37,19];
      const shapes=[at(125,110,.91,person())+at(85,123,.74,person(sea))+at(165,123,.74,person(sea)),
        path('M333 99Q372 33 414 99',purple,4,'none','7 8')+dot(329,110,10,white,ink)+dot(418,110,10,sand,ink),
        at(625,110,.74,plane),path('M831 108H920',ink,5)+dot(830,108,8,white,ink)+dot(921,108,8,sand,ink)];
      return {art:series(4,i=>{
        const x=i*250, a=end[i], b=end[i+1];
        return part(i,path('M'+(x+7)+' '+(110-a)+'L'+(x+240)+' '+(110-b)+'V'+(110+b)+'L'+(x+7)+' '+(110+a)+'Z',
          i%2?purple:sea,3,i%2?fog:mint)+shapes[i]);
      })};
    },
    pad:()=>({
      art:shore+part(0,pad(126,136)+at(128,92,1.01,plane))
        +part(1,at(386,179,1.01,charger)+at(386,58,.79,battery)
          +path('M306 185H253Q222 185 222 140V117H192',sea,5))
        +choice(2,box(518,94,206,105,'#ffedc9',18,orange,4))
        +part(2,series(4,i=>at(562+i*40,185,i%2?1.21:1,person(i%2?purple:sea)))+
          path('M538 187V151H704V187M621 152V187',ink,5))
        +part(3,path('M845 188L857 102H890L905 188Z',ink,4,white)+box(836,74,77,33,ink,4)
          +box(845,82,59,15,aqua)+at(873,63,1,signal)
          +path('M961 183V96L906 106 914 124 961 116',orange,4,sand))
        +ring(0,124,111,91)+ring(1,386,110,98)+ring(3,876,111,99)
    }),
    partners:()=>({
      art:box(5,5,990,210,'#f2f6f8',15)
        +choice(0,box(359,17,610,186,mint,20,sea,5)+line(555,110,726,110,sea,6))
        +choice(1,box(365,17,211,186,mint,18,sea,5)+box(717,17,252,186,fog,18,purple,5)+arrow(580,110,710,110,purple)+at(643,63,.75,note))
        +choice(2,path('M155 143Q490 261 802 143',purple,5,'none','10 9')+at(461,107,1.33,signal)+
          arrow(494,104,714,104,sea)+arrow(714,132,494,132,sea))
        +at(122,151,1.8,person())+arrow(192,109,348,109)+at(267,69,.78,money)
        +choice(0,at(460,156,1.5,person(sea)))+choice(1,at(460,156,1.5,person(sea)))
        +at(845,85,1.15,plane)+at(845,144,.94,roof)
    }),
    trial:()=>({
      art:shore+part(0,box(24,30,221,132,white,14,sea,4)+path('M66 126Q130 11 204 113',sea,5,'none','8 7')
        +dot(60,128,10,mint,ink)+dot(209,116,10,sand,ink))
        +part(1,at(391,94,1,drone)+at(391,167,.71,signal))
        +part(2,at(632,112,1.16,note)+dot(674,121,32,mint,sea,7)+line(698,145,732,179,sea,10))
        +part(3,at(871,110,1.14,note)+dot(910,129,36,sand,ink,4)+word(910,143,'?',46))
        +arrow(256,118,307,118)+arrow(469,118,536,118)+arrow(738,116,785,116)
    }),
    corridor:()=>({
      art:shore+part(0,pad(117,137)+at(218,186,.7,tree))
        +path('M118 98Q360 -13 630 98',aqua,32)+path('M118 98Q360 -13 630 98',sea,4,'none','9 9')
        +part(1,at(374,167,1.25,signal))+part(2,pad(630,137))
        +part(3,at(920,186,1.1,charger)+box(732,157,133,12,ink,3)+at(887,67,.85,battery))
        +carrier(at(0,0,.88,plane)),
      travel:[[117,97],[373,44],[630,97],[793,133]]
    }),
    neighbours:()=>({
      art:shore+pad(119,138)+at(354,188,.96,house)+at(462,188,.72,house)+at(264,187,.95,tree)
        +at(640,185,1.12,charger)+at(719,189,.7,tree)
        +at(822,184,1.3,person())+at(924,182,.91,van)
        +choice(0,series(3,j=>path('M'+(185+j*16)+' '+(48-j*7)+'q44 31 0 '+(64+j*14),orange,5)))
        +choice(1,path('M379 61L292 162H475Z',orange,3,'#ffdf9e90')+dot(379,61,8,ink))
        +choice(2,at(644,66,.69,battery))
        +choice(3,at(873,79,.83,money)+arrow(872,113,903,134))
        +carrier(at(0,0,.79,drone)),
      travel:[[118,92],[380,40],[553,83],[769,66]]
    })
  };

  function pairs(){
    const sites=Array.from({length:5},(_,i)=>[223+157*Math.cos(i*Math.PI*.4-Math.PI*.5),111+88*Math.sin(i*Math.PI*.4-Math.PI*.5)]);
    const edges=directed=>sites.map(([x,y],i)=>sites.slice(0,i).map(([a,b])=>{
      const angle=Math.atan2(b-y,a-x);
      if(!directed) return line(x,y,a,b,sea,5);
      const way=sign=>'<g transform="translate('+(sign>0?x:a)+' '+(sign>0?y:b)+') rotate('+((sign>0?angle:angle+Math.PI)*180/Math.PI)+')">'
        +path('M12 5H'+(Math.hypot(a-x,b-y)-18)+'l-9 -4v8l9 -4',purple,2.8,purple)+'</g>';
      return way(1)+way(-1);
    }).join('')).join('');
    return {art:box(0,0,1000,220,'#f5f8fa',12)+choice(0,edges(false))+choice(1,edges(true))+
      sites.map(([x,y])=>dot(x,y,13,white,ink,5)).join('')+line(448,18,448,200,'#cdc8d9',3)
      +choice(0,line(615,71,835,71,sea,8)+word(726,184,'10 pairs',56,sea))
      +choice(1,arrow(616,56,835,56,purple,6)+arrow(835,88,616,88,purple,6)+word(726,184,'20 one-way links',49,purple))
      +dot(575,72,36,mint,sea,4)+dot(876,72,36,mint,sea,4)+word(575,85,'A')+word(876,85,'B')};
  }
  function timeline(node,stages,el) {
    const scale=el('div','lae-minutes');
    const times=stages.map(s=>parseInt(s[2],10));
    scale.style.gridTemplateColumns=times.map(x=>x+'fr').join(' ');
    const blocks=times.map(time=>{
      const tile=el('div','',time+' min');
      scale.append(tile);
      return tile;
    });
    const line=el('strong','lae-time');
    node.append(line,scale);
    const total=times.reduce((a,b)=>a+b,0);
    return i=>{
      const start=times.slice(0,i).reduce((a,b)=>a+b,0);
      line.textContent='Minute '+start+' to '+(start+times[i])+' of '+total;
      blocks.forEach((b,k)=>b.classList.toggle('lae-now',k===i));
    };
  }
  function funnelNumbers(node,stages,el){
    const bar=el('div','lae-share'), part=el('span');
    const counts=el('p','lae-counts');
    bar.append(part);
    node.append(counts,bar);
    return i=>{
      const [used,all]=stages[i][2];
      const num=v=>v.toLocaleString('en-HK');
      counts.replaceChildren(el('strong','',num(used)), ' of '+num(all));
      part.style.width=100*used/all+'%';
    };
  }
  function drawing(node,scene) {
    const {art,travel}=scene;
    // Only hard-coded vector geometry is used here. Lesson text remains text.
    node.innerHTML='<svg viewBox="0 0 1000 220" fill="none" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">'+art+'</svg>';
    const parts=[...node.querySelectorAll('[data-scene-part]')];
    const craft=node.querySelector('.lae-carrier');
    let last, pending;
    const place=([x,y])=>{
      craft.setAttribute('transform','translate('+x+' '+y+')');
      last=[x,y];
    };
    return i=>{
      parts.forEach(g=>g.classList.toggle('lae-now',+g.dataset.scenePart===i));
      if (!travel || !craft) return;
      cancelAnimationFrame(pending);
      const end=travel[i];
      if (!last||matchMedia('(prefers-reduced-motion: reduce)').matches||last[0]===end[0]) {
        place(end);
        return;
      }
      const start=last, t0=performance.now();
      const tick=t=>{
        if (!node.isConnected) return;
        const p=Math.max(0,Math.min(1,(t-t0)/560)), u=p*p*(3-2*p);
        const arch=Math.min(22,Math.max(0,Math.min(start[1],end[1])-36));
        place([start[0]+(end[0]-start[0])*u,start[1]+(end[1]-start[1])*u-4*u*(1-u)*arch]);
        if (p<1) pending=requestAnimationFrame(tick);
      };
      pending=requestAnimationFrame(tick);
    };
  }

  window.laeScene=(name,stages,el)=>{
    const node=el('div','lae-scene');
    node.setAttribute('aria-hidden','true');
    let update;
    if (name==='pitch') {
      node.removeAttribute('aria-hidden');
      node.setAttribute('aria-live','polite');
      update=timeline(node,stages,el);
    } else if (name==='market') {
      if (!stages.every(s=>Array.isArray(s[2]) && s[2][1]>0)) return;
      update=funnelNumbers(node,stages,el);
    } else if (name==='pairs') update=drawing(node,pairs());
    else if (Object.hasOwn(routes,name)) update=drawing(node,routes[name]());
    else return;
    return {node,update};
  };
})();
