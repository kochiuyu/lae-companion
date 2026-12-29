/* Interactive figures for Weeks 7–12. All figures are teaching assumptions. */
(() => {
  'use strict';
  const {ink,teal,purple,amber,grey,mint,lilac,sand,paper,white,line,gold,
    num,hk,delta,pct,mins,money,k,m,repeat,label,box,dot,path,seg,transform,tag,
    knob,hit,tap,xy,icon,control,result,add}=window.laeInk;

  // Week 7. Follow a probability through both branches. A fee is paid either way.
  add('approval',{
    read:'The split assigns a probability to each outcome. Read the net payment at both ends. Costs due in either outcome enter the average in full.',
    response:'At 60% approval, the expected delay cost falls to 60% of HK$3m, or HK$1.8m. Subtract that and HK$15m of compliance costs from the expected HK$18m receipt. The project now gains HK$1.2m on average.',
    ask:'Would the same calculation apply if the delay cost were payable only on approval?',
    link:'An approval decision needs evidence. Check what a trial’s success rate measures.',
    explain:'The approval probability stays at 60%. Saving HK$3m in either outcome raises expected net value by the full HK$3m.',
    finding:'At 60%, approval contributes HK$18m in expected value. That covers compliance and delay together.',
    contrast:[1,0,'Remove the delay cost while holding the approval chance fixed. How much does net value rise?'],
    context:'An approved project is worth HK$30m and a refusal leaves zero. The HK$15m compliance bill and any delay cost are paid either way. The chances are hypothetical.',
    task:'Allow HK$3m for delay. Drag the branch point until the expected net value is zero.',
    hint:'Add the two unavoidable costs first. What fraction of HK$30m must the approved branch contribute?',
    answer:[60,3],controls:[control('Approval chance',70,0,100,5,pct),control('Delay cost',0,0,6,1,v=>hk(v)+'m')],
    insight:'At this threshold the good outcome gains HK$12m and the bad one loses HK$18m. An average of zero still leaves a costly refusal possible.',
    extend:'What if the approved project is worth only HK$20m, with the same HK$3m delay cost?',
    check:'Approval must be at least 90% likely to cover both bills on average. Check the approved value as carefully as the probability.',
    draw([p,d]) {
      const cost=15+d,net=p*.3-cost,split=42+3.96*p;
      let g=label(26,28,'Approved '+p+'%',19,teal,'start')+label(452,28,'Refused '+(100-p)+'%',19,amber,'end');
      // Ribbon widths encode probability, including the zero and certain cases.
      const band=(a,b,x,colour)=>path('M'+a+' 59V80C'+a+' 112 '+x+' 116 '+x+' 151H'+
        (x+(b-a)*.46)+'C'+(x+(b-a)*.46)+' 116 '+b+' 112 '+b+' 80V59Z','none',0,colour);
      g+=band(42,split,124-(split-42)*.23,mint)+band(split,438,356-(438-split)*.23,sand)+
        seg(42,59,438,59,line,6)+seg(42,59,split,59,teal,6)+knob(split,59)+
        [30-cost,-cost].map((v,i)=>box(i?252:20,150,208,78,paper,13,i?amber:teal,2)+
          label(i?356:124,178,i?'Receive $0':'Receive $30m',18,ink)+
          label(i?356:124,211,m(v)+' net',22,i?amber:teal)).join('')+
        label(22,275,'Delay cost',19,ink,'start')+seg(153,267,374,267,line,5)+knob(153+221*d/6,267,'x',purple)+
        label(451,275,m(d),20,purple,'end')+
        hit(0,15,36,449,105,42,438)+hit(1,126,238,276,60,153,374);
      return result(g,'Expected '+hk(net)+'m',
        p+'% × 30 − '+cost+' = '+m(net),
        'The operator pays HK$'+cost+'m even if approval is refused. '+(net===0?'Expected receipts just cover the bills.':
          'The approved branch contributes '+hk(p*.3)+'m on average, '+(net>0?'more':'less')+' than the bills.'));
    }
  });
  add('requests',{
    read:'Start with the same delivered parcels in both fractions. The first rate counts only departures in its denominator. The second includes every original order.',
    response:'A customer wants the chance of delivery from the moment an order is accepted. Include cancellations and failures after dispatch. For a deadline, count only deliveries that arrive in time.',
    ask:'What would a customer want you to count before you quote a success rate?',
    link:'A rate based on a trial cannot, by itself, tell you the chance of approval.',
    explain:'None of the 60 orders is filled. With zero departures the flight arrival rate would require dividing by zero. Report it as unavailable.',
    finding:'All 40 dispatched parcels arrive, but the service fills only two thirds of the original 60 orders.',
    contrast:[0,60,'Cancel the last 40 orders too. What can you report when no flight takes off?'],
    context:'A fictional trial receives 60 orders. Each needs one flight. All dispatched parcels arrive. Some orders are cancelled before departure.',
    task:'Move the cancellation line until 20 orders are cancelled. Compare the two success rates.',
    hint:'The operator counts departures. The customer counts orders placed. Keep the two denominators visible.',
    answer:[20],controls:[control('Cancellations',10,0,60)],
    insight:'A perfect record among dispatched flights can coexist with unfilled orders. Ask how many requests dropped out before anybody started counting flights.',
    extend:'Only 36 of 40 dispatched parcels arrive. Twenty other orders were cancelled. How should a customer read the result?',
    check:'36 ÷ 40 gives 90% of departures, while 36 ÷ 60 gives 60% of orders. A customer placing an order faces both cancellation and delivery risk.',
    draw([c]) {
      const n=60-c,rate=Math.round(n/60*1000)/10;
      const g=label(19,26,'60 orders',20,ink,'start')+label(452,26,c+' cancelled',19,amber,'end')+
        repeat(60,i=>{
          const x=21+(i%10)*44,y=43+Math.floor(i/10)*24,on=i<n;
          return box(x,y,39,20,on?mint:sand,4)+icon(on?'yes':'no',x+19.5,y+10,on?teal:amber,.56)+
            tap(0,60-i,x-1,y-1,42,23);
        })+seg(37,210,443,210,line,5)+seg(37,210,37+406*n/60,210,teal,5)+
        knob(37+406*n/60,210)+label(20,255,'Of departures',18,grey,'start')+
        label(20,282,n?'100%':'No flights',22,teal,'start')+
        label(453,255,'Of orders',18,grey,'end')+label(453,282,rate+'%',22,ink,'end')+
        hit(0,12,185,456,49,443,37);
      return result(g,n+' of 60 orders filled',n+' ÷ 60 '+(n%3?'≈':'=')+' '+rate+'%',
        n===0?'With no departures there is no flight arrival rate to calculate. All 60 orders went unfilled.':
        (n===1?'The one flight arrived. ':n+' out of '+n+' dispatched flights arrived. ')+(c?'The '+c+' cancelled '+(c===1?'order is':'orders are')+' missing from that calculation.':
          'Here all 60 orders also went out, so the two groups coincide.'));
    }
  });

  // Week 8. A service needs one of each resource in the same booking window.
  add('bottleneck',{
    read:'Trace a request across both columns. A spare place in one column cannot complete a trip on its own. Count the rows with a continuous path.',
    response:'Start with arrival capacity. After the second trip, both resources are full. The third flight needs an extra place in each column, so price the two additions together.',
    ask:'Which facility would you pay to expand first, and what limit would bind next?',
    link:'Even when another flight fits, consider who waits for it.',
    explain:'Two flights can still finish. The operator can sell a third trip only if the destination can receive it too. The new corridor place goes unused.',
    finding:'The second route place already exists. Opening a second arrival place completes the missing pair.',
    contrast:[0,3,'Open a third place in the corridor alone. Can a third trip finish?'],
    context:'Three customers want the same window. The origin can dispatch all three. Each completed trip needs one place in the corridor and one at the destination during that window.',
    task:'Add just one place. Which column must change for the second flight to get through?',
    hint:'Follow the second row all the way to the end. A route reservation alone cannot receive the aircraft.',
    answer:[2,2],controls:[control('Corridor places',2,1,3),control('Arrival places',1,1,3)],
    insight:'A service is limited by its tightest step. With two places in each column, raising just one limit again cannot admit a third flight.',
    extend:'What if three aircraft can land but only one can use the corridor?',
    check:'One trip can finish. The corridor is now the limiting step. Another landing place cannot fix it.',
    draw([route,land]) {
      const done=Math.min(route,land),x=[69,228,387],ys=[82,148,214];
      let g=['Requests','Corridor','Arrival'].map((s,i)=>label(x[i],33,s,19,ink)).join('');
      ys.forEach((y,i)=>{
        const pass=i<done,air=i<route;
        g+=seg(95,y,195,y,air?teal:line,3,air?'':'6 6')+seg(261,y,356,y,pass?teal:line,3,pass?'':'6 6')+
          dot(x[0],y,23,pass?teal:lilac)+icon('person',x[0],y,pass?white:purple,.85);
        [route,land].forEach((v,j)=>{
          const on=i<v,c=x[j+1];
          g+=box(c-46,y-25,92,50,on?(pass?mint:lilac):paper,12,on?(pass?teal:purple):line,1.8)+
             (on?icon(j?'rotor':'air',c,y,pass?teal:purple,.91,j?0:90):label(c,y+6,'Add',18,grey));
        });
      });
      g+=label(70,275,done+(done===1?' flight':' flights'),19,teal)+label(228,275,route+' open',18,purple)+label(387,275,land+' open',18,purple)+
        knob(279,ys[route-1],'y')+knob(438,ys[land-1],'y')+
        hit(0,169,50,136,196,82,214,'y')+hit(1,327,50,136,196,82,214,'y');
      return result(g,done+' of 3 can finish','Smaller of '+route+' and '+land+' = '+done,
        done===3?'All three fit. With three customers, adding capacity cannot produce another booking.':
        route===land?'Both limits bind together. To finish another flight, both need to rise.':
        route<land?'The corridor is full first. The extra arrival capacity cannot carry another flight through the air.':
        'The arrival limit binds first. Widening the corridor alone leaves the destination full.');
    }
  });
  add('delay-cost',{
    read:'Each row multiplies the same delay by a different cost per minute. Add the three losses and compare the sum with the gain from admitting the flight.',
    response:'At five minutes the others lose HK$1,000 in total. Admitting the extra flight creates only HK$800 after its own costs. The group loses HK$200 even if the new flight pays for itself.',
    ask:'Is a flight that covers its own costs necessarily worth admitting to the queue?',
    link:'Check which resource limits completed flights before you price the delay.',
    explain:'Another minute costs the group HK$200. It absorbs the entire remaining gain. At five minutes the group would lose HK$200.',
    finding:'At three minutes each, waiting costs HK$600. The extra flight still leaves the group HK$200 ahead.',
    contrast:[0,4,'Make each flight wait one more minute. Does the extra trip still produce a positive gain?'],
    context:'One extra flight creates HK$800 of value after its own costs. Three other flights all wait longer. Each minute costs A HK$100, B HK$60 and C HK$40.',
    task:'Keep the three rates as given. Find the longest whole-minute delay that still leaves a positive gain.',
    hint:'Add all three minute rates. At an exact tie the extra flight creates no net gain.',
    answer:[3],controls:[control('Delay for each',5,0,8,1,mins)],
    insight:'At three minutes the group still gains. If the extra flight delays the others by five minutes, the operator may benefit while the group loses.',
    extend:'A departs on time but B and C each wait five minutes. Should the group take the extra flight?',
    check:'On these values, yes. Delay costs fall to HK$500, leaving a gain of HK$300. Count the particular flights affected.',
    draw([t]) {
      const loss=200*t,net=800-loss,x=136+26*t;
      let g=label(26,28,'Cost / min',18,grey,'start')+label(237,28,t+' min each',19,ink)+label(451,28,'Lost',18,grey,'end');
      [100,60,40].forEach((r,i)=>{
        const y=78+i*60;
        g+=label(24,y+7,'ABC'[i]+'  '+money(r),20,ink,'start')+seg(136,y,344,y,line,3)+
          repeat(t,j=>box(136+26*j,y-r*.15,22,r*.3,i===0?amber:i===1?purple:teal,4))+
          icon('air',x,y,ink,.77,90,paper)+label(453,y+7,money(t*r),19,ink,'end');
      });
      g+=seg(x,44,x,58,ink,1.6,'4 4')+seg(x,97,x,122,ink,1.6,'4 4')+seg(x,154,x,182,ink,1.6,'4 4')+seg(x,214,x,235,ink,1.6,'4 4')+knob(x,245)+
        label(25,281,'Benefit $800',19,teal,'start')+label(452,281,'Delay '+money(loss),19,amber,'end')+
        hit(0,110,40,258,223,136,344);
      return result(g,net===0?'Benefits equal costs':hk(Math.abs(net))+' net '+(net>0?'gain':'loss'),
        '800 − '+t+' × 200 = '+hk(net),
        !t?'Nobody else waits. The entire HK$800 remains.':
        'One minute for all three costs HK$200. A alone accounts for half of the '+hk(loss)+' delay bill.');
    }
  });

  // Week 9. Isolate the effect of one change, then trace both sides of a payment.
  add('homes',{
    read:'Each percentage point is worth HK$80,000 on the same starting home. Change the noise discount while access stays fixed, then see what better access adds.',
    response:'Compare similar size, floor, age, condition and neighbourhood, at similar sale dates and with similar transport links. Otherwise the price gap may reflect several changes at once.',
    ask:'What else would have to be similar before comparing actual sale prices?',
    link:'Separate effects on households from money changing hands between travellers and firms.',
    explain:'Half of the HK$480,000 difference comes from easier access. Attributing the entire gap to quieter surroundings would double the noise effect.',
    finding:'The noise discount drops by 3 percentage points. On a HK$8m home that adds HK$240,000, with access held fixed.',
    contrast:[1,3,'Now give the second site a 3% access premium. Can the whole price gap be a noise effect?'],
    context:'Start with a hypothetical HK$8m home. The first site has a 4% noise discount and no access premium. At the second site, apply both percentage changes to the same original value.',
    task:'Reduce the noise discount to 1%. Keep the access premium at zero to isolate the noise effect.',
    hint:'Hold one slider still. Each percentage point on the original HK$8m is worth HK$80,000.',
    answer:[1,0],controls:[control('Noise discount',4,0,5,1,pct),control('Access premium',0,0,5,1,pct)],
    insight:'Both homes start at the same price. Holding access fixed lets us isolate the noise effect in this example. Actual homes also differ in other ways.',
    extend:'An estate agent compares a new tower near the quieter site with an older block at the first site. Could the price gap measure the value of quiet?',
    check:'Age, location and transport access may also affect prices. Compare similar homes and measure changes in noise before attributing a price difference to it.',
    draw([noise,access]) {
      const change=80*(access-noise),gap=change+320;
      let g=box(18,15,215,85,lilac,12)+box(247,15,215,85,mint,12)+icon('home',51,42,purple,.8)+
        icon('home',280,42,teal,.8)+label(79,49,'First site',18,purple,'start')+label(310,49,'Second site',18,teal,'start')+
        label(126,82,'$7.68m',23,purple)+label(355,82,m(8+change/1000),23,teal);
      for(const [i,v] of [noise,access].entries()) {
        const y=151+94*i,colour=i?teal:amber;
        g+=label(23,y-24,i?'Access':'Noise',19,ink,'start')+label(450,y-24,(v?(i?'+':'−'):'')+k(v*80),20,colour,'end')+
          seg(37,y,442,y,line,4)+seg(37,y,37+81*v,y,colour,6)+
          repeat(6,j=>dot(37+81*j,y,4,j<=v?colour:grey)+label(37+81*j,y+38,j+'%',17,grey))+
          knob(37+v*81,y,'x',colour)+hit(i,12,y-25,453,63,37,442);
      }
      return result(g,gap?hk(Math.abs(gap)*1000)+(gap>0?' higher':' lower'):'Same assumed value',
        '('+num(4-noise)+' + '+access+') × 80,000 = '+hk(gap*1000),
        'Compared with the first site, noise contributes '+hk((4-noise)*80000)+' and access contributes '+hk(access*80000)+'.');
    }
  });
  add('fare-transfer',{
    read:'Track one extra dollar of fare. The traveller keeps one dollar less and the operator gets one more. Now check which amounts change in the total across all three groups.',
    response:'If the passenger stays home, the trip’s time gain, resource use and harm can change. Recalculate them against the best alternative. Only a pure transfer cancels out.',
    ask:'Which part of the argument fails if a higher fare makes the passenger stay home?',
    link:'A household can experience two different effects at once. Separate quieter streets from easier access.',
    explain:'The traveller gains HK$100 while the operator loses HK$100. The same journey uses the same resources and causes the same harm, so social value stays at HK$200.',
    finding:'At HK$500 the operator gains HK$100 more than at HK$400. The traveller gives up the same amount.',
    contrast:[0,400,'Put the fare back to HK$400. Check that the change in one person’s gain offsets the other’s.'],
    context:'A passenger saves time worth HK$600 against a free alternative. The service uses HK$300 in extra resources and causes HK$100 of harm. Assume the same trip still takes place.',
    task:'Slide HK$100 from the passenger to the operator by raising the fare to HK$500. Watch the total.',
    hint:'Write the fare twice. It is a payment by the traveller and a receipt for the operator.',
    answer:[500],controls:[control('Fare',400,200,600,25,hk)],
    insight:'The fare moves the gain between two people. Resource use and harm reduce the total. The fare might still matter for other trips if it changes who travels.',
    extend:'At HK$500 the operator asks for a subsidy too. Would simply moving HK$50 from taxpayers to the operator add social value?',
    check:'No, if the trip, costs and harm are unchanged and there is no cost of raising funds. A transfer changes who gains. Explain any change in activity separately.',
    draw([p]) {
      const rider=600-p,firm=p-300,X=32+p*416/600;
      let g=label(24,32,'Time gain',20,ink,'start')+label(452,32,'$600',21,ink,'end')+
        box(32,57,416,41,mint,7)+box(32,57,X-32,41,lilac,6)+knob(X,77)+
        label(31,126,'Fare '+money(p),19,purple,'start')+label(449,126,'Left '+money(rider),19,teal,'end');
      const rows=[['Traveller',rider,teal,mint,'person'],['Operator',firm,purple,lilac,'fee'],['Others',-100,amber,sand,'home']];
      rows.forEach(([title,value,c,bg,s],i)=>{
        const a=17+151*i;
        g+=box(a,148,143,128,bg,12)+icon(s,a+71,177,c,.86)+label(a+71,218,title,18,c)+label(a+71,252,money(value),24,c);
      });
      g+=hit(0,16,40,453,98,32+416/3,448);
      return result(g,'Net social gain HK$200',
        rider+' '+(firm<0?'−':'+')+' '+Math.abs(firm)+' − 100 = HK$200',
        firm<0?'The operator would need a reason to keep flying at a loss. The calculation assumes the flight still happens.':
        p===600?'At this fare the passenger keeps none of the gain. The total assumes the passenger still chooses to fly.':
        'The operator keeps '+hk(firm)+' after resource costs. The passenger keeps '+hk(rider)+' in time benefits after paying.');
    }
  });

  // Week 10. Separate a direct cost from the sales actually displaced.
  add('reservation',{
    read:'Each square is one available flight. Crosses mark public missions. Count how many of those places a commercial customer could have used without the reservation.',
    response:'With 90 requests the operator could have sold 90 flights. With 110 it could have sold only 100. Measure displacement against those feasible sales before deducting actual sales.',
    ask:'What would the operator actually have sold without the reservation?',
    link:'Count the flights that actually operate when estimating environmental costs.',
    explain:'All 20 public flights now displace sales. Lost contribution rises by HK$4,000. The public flights themselves still cost HK$2,000.',
    finding:'Ten public flights take up spare capacity. The other ten displace commercial sales.',
    contrast:[0,100,'Add ten commercial requests. Which part of the funding bill increases?'],
    context:'There are 100 daily slots. Reserve and fly 20 public missions at HK$100 each. Each commercial sale would contribute HK$400 after variable costs. Count only sales that would otherwise fit.',
    task:'Drag commercial requests to 90. Of the 20 public flights, how many actually displace a sale?',
    hint:'First fill as many of the 100 slots as commercial customers want. Now leave 20 for public use and count the difference.',
    answer:[90],controls:[control('Commercial requests',80,60,110)],
    insight:'Public provision has a direct bill even when slots are idle. Its opportunity cost grows only when it displaces sales the operator could have made.',
    extend:'At 110 requests, should the calculation count all 30 customers who cannot buy?',
    check:'Only 20. Even without the reservation, 10 of the 110 would have been turned away. The funding gap cannot exceed HK$10,000 here.',
    draw([q]) {
      const sales=Math.min(80,q),lost=Math.min(100,q)-sales,need=2000+lost*400;
      let g=label(25,28,'100 slots',20,ink,'start')+label(453,28,q+' requests',20,ink,'end')+
        repeat(100,i=>{
          const x=21+(i%10)*20,y=44+Math.floor(i/10)*19,on=i<sales,pub=i>=80;
          return box(x,y,17,16,on?teal:pub&&i<q?sand:pub?lilac:'#e0e0e5',3)+
            (pub?icon('cross',x+8.5,y+8,i<q?amber:purple,.31,0,i<q?amber:purple):'');
        });
      [['Commercial',sales,teal],['Public',20,purple],['Sales lost',lost,amber]].forEach(([name,n,col],i)=>{
        const y=65+68*i;
        g+=label(241,y,name,18,col,'start')+label(454,y,n,21,col,'end')+seg(242,y+19,451,y+19,line,1.6);
      });
      const x=n=>36+(n-60)*8.1;
      g+=seg(x(60),265,x(110),265,line,5)+seg(x(60),265,x(q),265,teal,5)+
        seg(x(80),253,x(80),277,purple,2)+seg(x(100),253,x(100),277,purple,2)+
        knob(x(q),265)+hit(0,15,241,449,58,x(60),x(110))+
        repeat(40,i=>tap(0,61+i,20+(i%10)*20,157+Math.floor(i/10)*19,20,19));
      return result(g,'Funding gap '+hk(need),'2,000 + '+lost+' × 400 = '+hk(need),
        lost?'The orange crosses mark '+lost+(lost===1?' displaced sale.':' displaced sales.')+' Lost contribution is '+hk(400*lost)+'.':
        'The public flights fit in spare capacity. Only their direct cost needs funding.');
    }
  });
  add('annual-carbon',{
    read:'Multiply the two coordinates to get annual emissions. Points on the curve have the same product. At a given number of flights, any point above it produces more emissions.',
    response:'Use kg or tonnes of CO₂ equivalent per year for the same activities. Yes, lower emissions per flight can coincide with higher annual emissions when flight numbers grow faster.',
    ask:'What unit would belong in an annual emissions target? Could the company meet a per-flight target and still miss it?',
    link:'Before adding public flights to the annual count, check whether they replace other flights.',
    explain:'The extra 50,000 flights add 500,000 kg. Each flight is still 75% cleaner, yet annual charging emissions are 25% higher than before.',
    finding:'At 10 kg per flight it takes 200,000 flights to reach the original 2 million kg.',
    contrast:[0,250,'Add 50,000 flights at the cleaner rate. Can a lower figure per flight still mean a higher annual total?'],
    context:'The old service flew 50,000 times a year at 40 kg of charging emissions per flight. That is 2 million kg of CO₂ equivalent. Each point on the curve matches that annual total.',
    task:'Hold emissions at 10 kg per flight. Drag the point to the old annual total.',
    hint:'Divide the old 2 million kg by the new kg per flight. Read the horizontal axis in thousands of flights.',
    answer:[200,10],controls:[control('Flights per year',100,25,250,5,n=>num(n*1000)),control('kg per flight',10,5,40,1)],
    insight:'Cleaner flights and a larger service push in opposite directions. At one quarter of the old rate, the service can fly four times as often before annual savings vanish.',
    extend:'At 250,000 flights a year, how clean would each flight have to be to keep annual emissions below their original level?',
    check:'Below 8 kg per flight. Dividing 2 million kg by 250,000 gives 8 kg. Matching the old total is different from reducing it.',
    draw([q,e]) {
      const total=q*e,X=n=>60+1.56*n,Y=n=>245-n*4.83;
      const curve='M'+X(50)+' '+Y(40)+repeat(100,i=>'L'+X(52+i*2)+' '+Y(2000/(52+i*2)));
      let g=label(22,25,'kg / flight',18,grey,'start')+label(450,25,'Curve = 2m kg',18,purple,'end')+
        path(curve+'H'+X(250)+'V'+Y(40)+'Z','none',0,'#fff0de');
      [10,20,30,40].forEach(n=>{g+=seg(60,Y(n),450,Y(n),line,1.3)+label(45,Y(n)+6,n,18,grey,'end');});
      [50,100,150,200,250].forEach(n=>{g+=seg(X(n),Y(40),X(n),245,line,1.1)+label(X(n),267,n+'k',17,grey);});
      g+=path(curve,purple,3.6)+dot(X(50),Y(40),6,purple)+
        seg(60,245,450,245,grey,2)+seg(60,245,60,Y(40),grey,2)+
        seg(60,Y(e),X(q),Y(e),teal,2.4,'6 5')+seg(X(q),Y(e),X(q),245,teal,2.4,'6 5')+
        label(256,294,'Flights per year',18,ink)+knob(X(q),Y(e),'xy')+
        xy(0,1,65,33,410,216,X(25),X(250),Y(5),Y(40));
      return result(g,total===2000?'Back to 2 million kg':num(Math.abs((total-2000)/20))+'% '+(total>2000?'above':'below')+' the old total',
        num(q*1000)+' × '+e+' = '+num(total*1000)+' kg',
        total===2000?'The service now matches the original annual total. To reduce it at this volume, each flight must use cleaner electricity or less energy.':
        'Over a year, charging produces '+num(Math.abs(total-2000)*1000)+' kg '+(total>2000?'more':'less')+' than before. Compare this point with the curve at the same number of flights.');
    }
  });

  // Week 11. Test the feasible set before splitting the day into two periods.
  add('feasible',{
    read:'The horizontal coordinate counts buyers and the vertical one counts slots. Follow the point towards the shaded corner. Moving along one axis alone may never take it inside.',
    response:'If all slots already sell and variable costs stay fixed, cutting the fare reduces contribution on each sale. At 80 slots even a HK$1 cut per flight leaves HK$80 unpaid.',
    ask:'A sales manager suggests a lower fare. Can that help when every available slot is sold?',
    link:'Test the assumption that a buyer can use any time on offer.',
    explain:'The 80th sale would cover the last HK$500. A willing buyer is already waiting. Finding a slot helps, while finding another customer does not.',
    finding:'80 buyers and 80 slots are just enough, provided each buyer can take an available time.',
    contrast:[1,79,'Lose one slot. Even with a customer waiting, how much of the daily bill remains unpaid?'],
    context:'A charter contributes HK$500 towards a HK$40,000 daily bill. Each departure needs a buyer and a slot. First assume every buyer can take any time on offer.',
    task:'Move the point to the smallest combination of buyers and slots that covers the bill.',
    hint:'Move along one axis at a time. A large number on one axis cannot replace a missing unit on the other.',
    answer:[80,80],controls:[control('Buyers',95,60,100),control('Usable slots',79,60,100)],
    insight:'The green region begins only when both totals reach 80. That result relies on customers being flexible about times. Split the day into morning and afternoon to test that assumption.',
    extend:'An operator adds five slots to a day with 79 buyers and 85 slots. How much more does it earn?',
    check:'Nothing from the extra capacity alone. It still sells at most 79 flights and loses HK$500 before any cost of adding slots.',
    draw([q,s]) {
      const count=Math.min(q,s),profit=count*500-40000,X=n=>78+(n-60)*8.85,Y=n=>228-(n-60)*4.27;
      let g=label(24,26,'Usable slots',18,grey,'start')+box(250,11,17,17,mint,3,teal)+
        label(278,26,'Covers the bill',18,teal,'start')+
        box(78,Y(100),354,170.8,'#f4f1f7')+box(X(80),Y(100),177,85.4,mint);
      [60,70,80,90,100].forEach(n=>{
        const col=n===80?teal:grey,w=n===80?2.8:1.1;
        g+=seg(X(n),Y(100),X(n),228,n===80?teal:line,w)+seg(78,Y(n),432,Y(n),n===80?teal:line,w)+
          label(X(n),270,n,18,col)+label(48,Y(n)+6,n,18,col,'end');
      });
      g+=seg(78,Y(s),X(q),Y(s),ink,2,'5 5')+seg(X(q),Y(s),X(q),228,ink,2,'5 5')+
        dot(X(80),Y(80),5,teal,white)+knob(X(q),Y(s),'xy',ink)+label(255,294,'Buyers',18,ink)+
        xy(0,1,55,34,407,222,X(60),X(100),Y(60),Y(100));
      return result(g,profit?hk(Math.abs(profit))+(profit<0?' loss':' profit'):'Daily break-even',
        count+' × 500 − 40,000 = '+hk(profit),
        q===s?'All buyers have a slot. More departures require both another buyer and another usable time.':
        s<q?'Slots limit sales. '+(q-s)+(q-s===1?' buyer has':' buyers have')+' no slot. More requests alone earn nothing.':
        'Buyers limit sales. '+(s-q)+' '+(s-q===1?'slot sits':'slots sit')+' empty, so more capacity alone earns nothing.');
    }
  });
  add('timetable',{
    read:'Each symbol is one of the ten spare afternoon slots. Tap to fill or clear slots. Drag the lower bar to split HK$500 between a discount and the amount left for the fixed bill.',
    response:'Offer actual afternoon departures at the original fare to the waiting buyers. Count accepted, paid switches and check whether these customers travel. A survey of interest alone cannot establish ten sales.',
    ask:'What evidence could show whether ten morning customers would move without a discount?',
    link:'First check the daily totals without any timing restrictions.',
    explain:'All 80 slots sell. The ten discounts cut total contribution by HK$500. The business has no spare slot left to earn it back.',
    finding:'Ten buyers move at full fare. They fill the ten unused slots and add the missing HK$5,000.',
    contrast:[1,50,'Give each of those ten buyers a HK$50 discount. The timetable is still full. Does it still pay?'],
    context:'Seventy buyers want the 40 morning slots. Only 30 want the 40 afternoon slots. Each charter contributes HK$500 before discounts. The fixed bill is HK$40,000. Each seat symbol stands for one charter.',
    task:'Tap the spare afternoon slots. How many morning buyers must switch at full fare to cover the bill?',
    hint:'The first 70 sales leave HK$5,000 unpaid. Only buyers who switch and pay can close that gap.',
    answer:[10,0],controls:[control('Buyers switching',0,0,10),control('Discount each',0,0,100,10,hk)],
    insight:'A daily total hides the time of each request. Ten buyers have to be willing to move to the afternoon at the original fare. How would you check that before launch?',
    extend:'If only six buyers accept a later flight at full price, what is still missing?',
    check:'Four sales, or HK$2,000 of contribution. The 24 buyers still waiting want morning slots. Their requests earn nothing unless some accept the later times.',
    draw([n,d]) {
      const profit=(500-d)*n-5000,keep=500-d,x=24+432*keep/500;
      let g=label(24,27,'Morning · 40 sold',20,ink,'start')+label(451,27,(30-n)+' waiting',19,amber,'end')+
        box(24,44,432,16,teal,5)+label(24,93,'Afternoon · '+(30+n)+' sold',20,ink,'start')+
        label(451,93,(10-n)+' empty',19,purple,'end')+box(24,108,432,16,lilac,5)+
        box(24,108,10.8*30,16,teal,5)+box(348,108,10.8*n,16,purple,3)+
        path('M348 129V138L31 164M455 129V164',grey,1.5,'none','4 5')+
        box(22,163,438,53,paper,9,line)+
        repeat(10,i=>{
          const xx=45+43*i;
          return box(xx-18,169,36,40,i<n?purple:lilac,6)+
            icon(i<n?'person':'seat',xx,189,i<n?white:purple,.78)+tap(0,i<n?i:i+1,xx-21,160,42,59);
        })+box(24,232,432,24,amber,5)+box(24,232,x-24,24,teal,4)+knob(x,244,'x',ink)+
        label(24,289,money(keep)+' towards costs',19,teal,'start')+
        label(456,289,money(d)+' off each',19,amber,'end')+
        hit(1,340,219,139,50,456,369.6);
      return result(g,profit?hk(-profit)+' still unpaid':'80 sales cover the bill',
        n+' × '+(500-d)+' − 5,000 = '+hk(profit),
        n===10&&d?'There are no more slots. All ten discounts reduce the contribution available for the bill.':
        !profit?'All ten switch at the full fare. Closing the gap depends on customers accepting the later time.':
        'Each switch adds '+hk(500-d)+' after the discount. '+(10-n)+(n===9?' afternoon slot remains.':' afternoon slots remain.'));
    }
  });

  // Week 12. Complete the rotation, then compare two cash flows on one date.
  add('rotation',{
    read:'Read the two legs as one commitment. The outward fare total stays fixed. Count paying seats on the return and compare the combined receipts with the cost of both legs.',
    response:'Accept HK$180 if the return must fly, the seat would otherwise be empty and serving the passenger adds no cost. The loss falls from HK$200 to HK$20. That still leaves the route short overall.',
    ask:'Should the airline accept a HK$180 return fare if the aircraft is already committed to flying back?',
    link:'A return fare can make one rotation pay. How many good days make the investment worthwhile?',
    explain:'Outward fares leave HK$500 after the first leg. The empty return costs HK$700, turning an apparent gain into a HK$200 loss.',
    finding:'One return fare brings the rotation to HK$1,500, just above the HK$1,400 cost of both legs.',
    contrast:[0,0,'Take the last passenger off the return leg. The aircraft still has to fly back.'],
    context:'A new link sells four outward seats at HK$300 each. The aircraft must return. Both legs cost HK$700 each regardless of occupancy. Return passengers can pay the same fare.',
    task:'Tap a return seat. Find the fewest paying passengers needed on the way back to make a gain.',
    hint:'The outward flight earns HK$500 after its own cost. How much of the return cost remains unpaid?',
    answer:[1],controls:[control('Return passengers',0,0,4)],
    insight:'A connection on the map can look attractive when only one direction earns money. Check the complete rotation before assigning an aircraft to the route.',
    extend:'One customer will pay only HK$180 for the return. Does the rotation still cover its cost?',
    check:'No. Combined receipts are HK$1,380 against HK$1,400. The route still loses HK$20 before any new fixed cost.',
    draw([n]) {
      const rev=1200+300*n,net=rev-1400;
      let g=label(240,28,'Outward · $1,200',21,teal)+
        path('M61 133Q240 6 419 133',teal,3.5)+icon('air',240,70,teal,1.03,90,white)+
        path('M419 158Q240 278 61 158',purple,3.5,'none','7 6')+icon('air',240,218,purple,1.03,-90,white)+
        dot(57,145,29,mint,teal,2)+label(57,153,'A',23,teal)+dot(423,145,29,lilac,purple,2)+label(423,153,'B',23,purple)+
        label(240,111,'Return seats',18,purple)+
        repeat(4,i=>{
          const x=144+64*i;
          return box(x-27,124,54,50,i<n?purple:lilac,10)+icon(i<n?'person':'seat',x,148,i<n?white:purple,1.02)+
            tap(0,i<n?i:i+1,x-31,119,62,63);
        })+label(240,266,'Return · '+money(n*300),21,purple)+label(240,293,'Two legs cost $1,400',18,grey);
      return result(g,hk(Math.abs(net))+(net>0?' gain':' loss'),
        hk(rev)+' − 1,400 = '+hk(net),
        n?'Return sales cover the missing HK$200. This leaves '+hk(net)+' before any extra fixed costs.':
        'The HK$500 earned on the way out cannot cover the whole HK$700 trip back.');
    }
  });
  add('day-to-value',{
    read:'Compare the two year-end payments on the same scale. The bottom figure converts the service payment into today’s dollars. Compare that figure with the purchase price today.',
    response:'Put the shortfall and price on the same date. At 10%, a HK$6,000 year-end shortfall justifies reducing today’s price by about HK$5,455, because that sum earns the difference in a year.',
    ask:'Would you subtract a year-end shortfall directly from a price quoted today?',
    link:'Test whether the revenue assumption counts empty returns as well as profitable departures.',
    explain:'One lost day costs HK$16,000 at year end. The service now misses its target by HK$6,000. Dividing that gap by 1.10 gives a loss of about HK$5,455 today.',
    finding:'310 days pay HK$4,960,000 at year end. That beats the alternative by HK$10,000.',
    contrast:[0,309,'Lose one operating day. Compare the year-end shortfall with the loss measured today.'],
    context:'A one-year right costs HK$4.5m today. Each 160-flight day leaves HK$16,000 after all charges. Receive the full payment at year end, with no resale proceeds. Compare investing elsewhere.',
    task:'Keep the required return at 10%. Find the fewest whole operating days that justify paying HK$4.5m.',
    hint:'Grow HK$4.5m at the required return. Divide that year-end target by HK$16,000 and round up to a whole day.',
    answer:[310,10],controls:[control('Operating days',300,260,360),control('Required return',10,0,20,1,pct)],
    insight:'The year-end threshold is HK$4.95m. Receiving HK$10,000 above that target is worth HK$9,091 today. The extra days have to produce real sales.',
    extend:'At 300 days and 10%, how much less would you offer today?',
    check:'The HK$4.8m payment is worth about HK$4,363,636 today. Reduce the HK$4.5m offer by about HK$136,364.',
    draw([d,r]) {
      const payment=d*16000,target=4500000+45000*r,pv=payment*100/(100+r),npv=pv-4500000;
      const X=v=>37+406*(v-4000000)/1800000;
      let g=label(24,28,'Year-end payments',20,ink,'start')+label(453,28,'Scale in HK$m',18,grey,'end')+
        label(26,68,'Service',19,teal,'start')+label(450,68,hk(payment),19,teal,'end')+
        seg(37,100,443,100,line,6)+seg(37,100,X(payment),100,teal,6)+knob(X(payment),100)+
        label(26,148,'Alternative',19,purple,'start')+label(450,148,hk(target),19,purple,'end')+
        seg(37,177,443,177,line,6)+seg(37,177,X(target),177,purple,6)+knob(X(target),177,'x',purple)+
        repeat(4,i=>label(X(4000000+600000*i),220,num(4+.6*i),18,grey))+
        tag(240,266,'Today’s value  '+hk(Math.round(pv)),425,mint,teal,20)+
        hit(0,17,75,450,55,X(4160000),X(5760000))+hit(1,17,151,450,53,X(4500000),X(5400000));
      return result(g,'Net today '+hk(Math.round(npv)),
        num(payment)+' ÷ '+(1+r/100).toFixed(2)+' ≈ '+hk(Math.round(pv)),
        payment===target?'Both options have the same value at the required return.':
        'The service pays '+hk(Math.abs(payment-target))+(payment<target?' less':' more')+' at year end. Discount that difference before comparing amounts today.');
    }
  });
})();

