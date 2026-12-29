/* Vector drawing kit for the economics examples. Every position is in the
   same viewBox. No remote fonts, embedded images, SVG IDs or screen pixels. */
(() => {
  'use strict';
  const ink='#302043', teal='#00665e', purple='#614285', amber='#a34418',
    mint='#ceeee1', lilac='#eae3f6', sand='#ffdfb9', grey='#5f586c',
    paper='#fffefa', white='#ffffff', line='#d7d2df', gold='#f9c159';
  const num=n=>Number(n).toLocaleString('en-HK',{maximumFractionDigits:2}).replace('-', '−');
  const hk=n=>(n<0?'−':'')+'HK$'+num(Math.abs(n));
  const delta=n=>(n>0?'+':'')+num(n);
  const pct=n=>n+'%';
  const mins=n=>n+' min';
  const money=n=>(n<0?'−':'')+'$'+num(Math.abs(n));
  const k=n=>money(n)+'k';
  const m=n=>money(n)+'m';
  const text=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  function label(x,y,value,size=20,colour=ink,anchor='middle',weight=650) {
    return '<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="'+weight+
      '" text-anchor="'+anchor+'" fill="'+colour+'">'+text(value)+'</text>';
  }
  function box(x,y,w,h,fill=paper,r=0,stroke='none',sw=1.6) {
    return '<rect x="'+x+'" y="'+y+'" width="'+Math.max(w,0)+'" height="'+Math.max(h,0)+
      '" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
  }
  function dot(x,y,r=5,fill=teal,stroke='none',sw=2) {
    return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
  }
  function path(d,colour=ink,width=2,fill='none',dash='') {
    return '<path d="'+d+'" stroke="'+colour+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+width+
      '" fill="'+fill+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
  }
  const seg=(x,y,a,b,colour,width,dash)=>path('M'+x+' '+y+'L'+a+' '+b,colour,width,'none',dash);
  const transform=(x,y,body,scale=1,deg=0)=>'<g transform="translate('+x+' '+y+') rotate('+deg+') scale('+scale+')">'+body+'</g>';
  const tag=(x,y,txt,w,bg=mint,col=teal,size=19)=>box(x-w/2,y-16,w,32,bg,8)+label(x,y+6,txt,size,col);
  // Directional grips mark the exact variable the learner can change.
  function knob(x,y,dir='x',colour=teal) {
    const arrows=dir==='xy'?'M-4 -7L0 -11 4 -7M-4 7L0 11 4 7M-7 -4L-11 0 -7 4M7 -4L11 0 7 4':
      'M-4 -5L-9 0 -4 5M4 -5L9 0 4 5';
    return transform(x,y,dot(0,0,17,white,colour,2.3)+dot(0,0,13.4,colour)+path(arrows,white,2.3),1,dir==='y'?90:0);
  }
  // Transparent hit regions sit on top of each drawing. Their coordinates
  // map to the ends of the corresponding native range controls.
  function hit(i,x,y,w,h,a,b,axis='x',more='') {
    return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+
      '" class="vx-hit vx-'+axis+'" fill="transparent" data-drive="'+i+'" data-axis="'+axis+
      '" data-a="'+a+'" data-b="'+b+'" '+more+'/>';
  }
  const tap=(i,v,x,y,w,h)=>hit(i,x,y,w,h,0,1,'tap','data-value="'+v+'"');
  const xy=(i,j,x,y,w,h,x0,x1,y0,y1)=>hit(i,x,y,w,h,x0,x1,'xy',
    'data-second="'+j+'" data-c="'+y0+'" data-d="'+y1+'"');
  const iconPaths={
    air:'M0 -16Q3 -14 3 -8V-4L17 4V7L3 3V11L8 14V16L0 14 -8 16V14L-3 11V3L-17 7V4L-3 -4V-8Q-3 -14 0 -16Z',
    rotor:'M-5 -1H5L9 4 6 8H-6L-9 4ZM-15 -5L-6 3M15 -5L6 3M-15 -3V-10M15 -3V-10M-22 -10H-8M8 -10H22M-5 8V13H5V8',
    van:'M-18 7V-10H4V7ZM4 -5H11L18 2V7H4M-9 7a4 4 0 1 0 .01 0M11 7a4 4 0 1 0 .01 0M5 1H16',
    rail:'M-12 6V-7Q-12 -14 -6 -14H6Q12 -14 12 -7V6Q12 10 7 10H-7Q-12 10 -12 6ZM-12 0H12M0 -13V0M-6 5h1M5 5h1M-6 10L-11 15M6 10 11 15',
    cross:'M-5 -15H5V-5H15V5H5V15H-5V5H-15V-5H-5Z',
    lab:'M-7 -14H7M-5 -14V-4L-14 10Q-15 14 -10 14H10Q15 14 14 10L5 -4V-14M-9 4H9M0 -4h.1M4 9h.1',
    ticket:'M-17 -10H17V-4Q9 0 17 4V10H-17V4Q-9 0 -17 -4ZM5 -10V-5M5 -1V1M5 6V10M-9 -4H-2M-9 2H-4',
    seat:'M-12 -12Q-7 -17 -4 -11L-1 1H10Q14 1 14 6H-7Q-11 6 -12 2ZM-1 6V13M-10 13H8',
    person:'M-6 -7a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M-12 13V10Q-12 2 0 2T12 10V13Z',
    clock:'M-14 0a14 14 0 1 0 28 0a14 14 0 1 0 -28 0M0 -8V0L6 3',
    parcel:'M0 -14L14 -7V8L0 15 -14 8V-7ZM-14 -7L0 0 14 -7M0 0V15M-6 -11L7 -4V1',
    home:'M-16 -1L0 -15 16 -1M-12 -4V13H12V-4M-4 13V2H4V13',
    bank:'M-16 -6L0 -15 16 -6ZM-16 13H16M-13 9H13M-10 -3V9M0 -3V9M10 -3V9',
    fee:'M-15 -10H15V10H-15ZM-4 0a4 5 0 1 0 8 0a4 5 0 1 0 -8 0M-10 -4h.1M10 4h.1',
    yes:'M-11 0L-3 8 12 -9',no:'M-8 -8L8 8M8 -8L-8 8',
    lock:'M-11 -2H11V13H-11ZM-7 -2V-7A7 7 0 0 1 7 -7V-2M0 4V7',
    open:'M-11 -2H11V13H-11ZM-7 -2V-7A7 7 0 0 1 7 -7M0 4V7',
    bolt:'M4 -16L-11 3H-2L-5 16 11 -4H1Z',
    walk:'M1 -12a3 3 0 1 0 .1 0M-9 -1L-5 -5 1 -6 6 0 11 1M0 -6L-2 3 4 7 5 14M-2 3L-6 10 -11 13',
    calendar:'M-13 -10H13V13H-13ZM-13 -3H13M-7 -14V-7M7 -14V-7M-6 2h1M-1 2h1M5 2h1M-6 7h1M-1 7h1'
  };
  const icon=(name,x,y,col=ink,scale=1,deg=0,fill='none')=>
    transform(x,y,path(iconPaths[name],col,2.6,fill),scale,deg);
  const control=(name,start,min,max,step=1,format=num)=>({name,start,min,max,step,format});
  const result=(art,value,work,meaning)=>({art,value,work,meaning});
  const models=new Map();
  function add(id,model) {
    if (models.has(id)) throw new Error('Duplicate diagram '+id);
    models.set(id,model);
  }
  window.laeInk={ink,teal,purple,amber,grey,mint,lilac,sand,paper,white,line,gold,
    num,hk,delta,pct,mins,money,k,m,repeat,label,box,dot,path,seg,transform,tag,
    knob,hit,tap,xy,icon,control,result,add,models};
})();

