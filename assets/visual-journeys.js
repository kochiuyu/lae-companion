/* Interactive figures for Orient and Weeks 1–6. Monetary examples use HK dollars. */
(() => {
  'use strict';
  const {ink,teal,purple,amber,grey,mint,lilac,sand,paper,white,line,gold,
    num,hk,delta,pct,mins,money,k,m,repeat,label,box,dot,path,seg,transform,tag,
    knob,hit,tap,xy,icon,control,result,add}=window.laeInk;

  // Orient. The same delivery first has a continuous duration, then a deadline.
  add('handover',{
    read:'Read both lines from the same starting point. On the air route the first two segments stay fixed. Change the van time and watch where the line ends.',
    response:'Start when the clinic releases the sample and stop when the lab accepts it. If the buyer needs a result, follow the sample through testing as well.',
    ask:'Where would you start and stop the stopwatch if the laboratory were paying?',
    link:'A minute earlier at the lab need not mean an earlier result.',
    explain:'The journey takes 25 minutes either way. A faster aircraft only helps the lab if collection and the final delivery leave time to spare.',
    finding:'With an 11-minute van trip, the sample arrives in 24 minutes. That beats the courier by one minute.',
    contrast:[0,12,'Now give the van one more minute. Does an eight-minute flight still buy the lab any time?'],
    context:'The direct courier takes 25 minutes. A drone needs 5 minutes for collection and 8 in flight. A van takes the sample from the pad to the lab.',
    task:'Drag the end of the air journey. How many whole minutes can the van take and still beat the courier?',
    hint:'Leave at least one minute to spare. Start the van clock when the aircraft lands.',
    answer:[11], controls:[control('Van trip',15,0,20,1,mins)],
    insight:'The aircraft still flies for eight minutes. Shortening the van trip from 15 minutes to 11 changes which service arrives first.',
    extend:'If collection slips by two minutes, how short must the van trip be?',
    check:'Nine minutes at most. A 7-minute collection, 8-minute flight and 9-minute van trip take 24 minutes.',
    draw([v]) {
      const total=13+v,diff=25-total,x=t=>33+12.4*t;
      let g=label(24,32,'Clinic to laboratory',22,ink,'start')+label(454,32,'Minutes',18,grey,'end');
      g+=repeat(8,i=>seg(x(i*5),52,x(i*5),260,i===5?purple:line,i===5?2.3:1,'4 6')+
         label(x(i*5),285,i*5,18,i===5?purple:grey));
      g+=box(33,100,62,35,lilac,6)+box(x(5),100,99.2,35,teal,5)+box(x(13),100,12.4*v,35,sand,4)+
        icon('cross',60,73,purple,.78)+icon('rotor',141,73,teal,1)+icon('van',x(13+v/2),73,amber,.91)+
        label(64,124,'5',21,purple)+label(145,124,'8',21,white)+
        (v>=6?label(x(13+v/2)-5,124,v,21,amber):'')+
        knob(x(total),117)+tag(119,165,'Air + van  '+total+' min',192,mint,teal)+
        box(33,207,310,16,purple,7)+dot(343,215,8,white,purple,4)+
        icon('van',303,186,purple,1)+label(33,248,'Courier  25 min',19,purple,'start')+
        hit(0,174,45,289,105,x(13),x(33));
      return result(g,diff?'Air is '+Math.abs(diff)+' min '+(diff>0?'faster':'slower'):'Both take 25 min',
        '5 + 8 + '+v+' = '+total+' min',
        diff>0?'The lab gets the sample earlier. The van uses '+v+' of the 12 minutes left after landing.':
        diff<0?'The flight is short, but collection and the van use '+(5+v)+' minutes. The courier reaches the lab first.':
        'All 12 minutes left after landing go to the van. A tie gives the lab no time advantage.');
    }
  });
  const clockTime=minute=>(8+Math.floor(minute/60))+':'+String(minute%60).padStart(2,'0');
  add('cutoff',{
    read:'The two arrival marks move together and stay one minute apart. Watch what happens to the batch times when just one mark crosses the deadline.',
    response:'If batches began every five minutes, crossing one deadline would save five minutes. Arrivals in the same batch would still have the same test time.',
    ask:'Would a one-minute saving matter as much if the lab started a batch every five minutes?',
    link:'Find out what it takes to save that minute in transit.',
    explain:'Both samples now enter the first batch. One minute still separates their arrivals, but the hour saved on testing has vanished.',
    finding:'At 8:36 the air service just catches the 9:00 batch. The road courier misses it by one minute.',
    contrast:[0,35,'Release the sample one minute earlier. The difference in travel times stays exactly the same.'],
    context:'The new air service takes 24 minutes. Road takes 25. The lab accepts samples through 9:00 for the first batch. Late samples wait until 10:00.',
    task:'Slide the pair of arrivals. Find the one start time when flying saves a full hour.',
    hint:'One sample must arrive by 9:00 and the other must cross the line. An arrival at 9:00 still counts.',
    answer:[36], controls:[control('Ready at',30,26,45,1,clockTime)],
    insight:'A minute of travel time is worth more when it crosses a deadline. At most other start times both samples enter the same batch.',
    extend:'What if the lab closes the first batch one minute earlier?',
    check:'An 8:35 start is now decisive. Air arrives at 8:59 and road at 9:00. Only the first qualifies.',
    draw([t]) {
      const a=t+24,b=t+25, x=n=>38+20.2*(n-50), batch=n=>n<=60?'9:00':'10:00';
      const g=box(24,63,216,134,mint,12)+box(240,63,216,134,sand,12)+
        label(24,30,'Arrival at lab',21,ink,'start')+tag(365,25,'Ready '+clockTime(t),165,lilac,purple)+
        seg(240,49,240,206,ink,2.5,'5 5')+label(141,87,'In time',18,teal)+label(340,87,'Too late',18,amber)+
        [a,b].map((n,i)=>{
          const y=115+56*i;
          return seg(38,y,442,y,white,5)+seg(38,y,x(n),y,i?purple:teal,5)+
            (i?dot(x(n),y,13,purple,white,2)+icon('van',x(n),y,white,.52):knob(x(n),y))+
            tag(x(n)+(n<=55||n>=61&&n<=67?54:-54),y,clockTime(n),60,white,ink,18);
        }).join('')+
        label(38,223,'8:50',18,grey,'start')+label(240,223,'9:00',20)+label(442,223,'9:10',18,grey,'end')+
        icon('rotor',46,267,teal)+label(76,274,'Air → '+batch(a),21,teal,'start')+
        icon('van',272,266,purple)+label(301,274,'Road → '+batch(b),21,purple,'start')+
        hit(0,14,60,452,82,38,421.8)+hit(0,14,142,452,64,58.2,442);
      return result(g,a===60?'Testing starts 1 hour earlier':'Same '+batch(a)+' batch',
        'Air '+clockTime(a)+' / Road '+clockTime(b),
        a===60?'Only the air delivery makes the first batch. The time saved in the lab schedule exceeds the time saved in transit.':
        (b<=60?'Both arrive in time.':'Both miss the deadline.')+' The sample arrives a minute earlier by air, but testing begins at the same time.');
    }
  });

  // Week 1. Hold the passenger's total cost fixed, then switch to the investor.
  add('ceiling',{
    read:'The two bars have the same total length because this traveller is indifferent. A longer wait uses up more of the air bar. What is left for the fare?',
    response:'The traveller pays in time. At a fixed fare another minute raises the cost of flying by HK$10. If the traveller switches, the operator may lose a sale.',
    ask:'If the air fare is fixed, who bears the cost of a longer wait?',
    link:'A fare one passenger will pay is only the first test for the investor.',
    explain:'Both journeys take 24 minutes. Time savings support none of the original HK$120 premium. The traveller will pay just the rail fare.',
    finding:'Four minutes at the pad leave twelve minutes of net savings. The air fare can exceed rail by HK$120.',
    contrast:[0,16,'Suppose the wait at the pad takes 16 minutes. What happens to the fare premium?'],
    context:'Rail costs HK$115 and takes 24 minutes. The flight takes 8 minutes. Each minute is worth HK$10. The bars give each mode the same total cost to the traveller.',
    task:'Drag the divider until the wait at the pad is four minutes. What is the most this traveller would pay to fly?',
    hint:'Keep the total at HK$355. Each extra minute uses HK$10 of the amount left for the fare.',
    answer:[4], controls:[control('Extra time',0,0,20,1,mins)],
    insight:'Start with the fare the traveller already pays. Add only the value of time actually saved, including any extra wait at the pad.',
    extend:'A faster train cuts the rail trip to 20 minutes. With 4 extra minutes at the pad, what air fare now matches rail?',
    check:'HK$195. Air still takes 12 minutes door to door. The eight minutes saved are worth HK$80 on top of the HK$115 rail fare.',
    draw([t]) {
      const f=275-10*t,X=n=>28+424*n/355;
      const row=(y,fare,timed,adjustable)=>icon(adjustable?'rotor':'rail',48,y-24,ink,.89)+
        label(80,y-18,adjustable?'Air · '+(8+t)+' min':'Rail · 24 min',21,ink,'start')+
        label(450,y-18,'$355',21,ink,'end')+box(28,y,X(fare)-28,56,teal,7)+
        box(X(fare),y,452-X(fare),56,lilac,7)+label((28+X(fare))/2-2,y+35,money(fare),21,white)+
        label((X(fare)+452)/2+3,y+35,money(timed),21,purple)+(adjustable?knob(X(fare),y+28,'x',ink):'');
      const g=row(55,115,240,false)+row(176,f,355-f,true)+
        box(58,260,20,20,teal,4)+label(88,277,'Fare',20,teal,'start')+
        box(225,260,20,20,lilac,4,purple)+label(255,277,'Time in HK$',20,purple,'start')+
        hit(0,20,151,440,91,X(275),X(75));
      return result(g,'Fare ceiling '+hk(f),'355 − '+(8+t)+' × 10 = '+hk(f),
        t<16?'Flying saves '+(16-t)+(t===15?' minute.':' minutes.')+' The most this traveller would pay above rail is '+hk(10*(16-t))+'.':
        t===16?'The time advantage is gone. Matching rail means charging the same fare.':
        'Flying now takes longer. This traveller needs a discount of '+hk(10*(t-16))+' against rail.');
    }
  });
  add('viability',{
    read:'Compare the rising year-end payment with the horizontal alternative. The first whole day above that line matters because part of a day cannot be sold here.',
    response:'Two days. At 303 days the project still beats HK$60,500. A third lost day takes the payment to HK$60,400, just below the alternative.',
    ask:'How many days can the operator afford to lose if it plans for 305?',
    link:'Now check how much one traveller would pay to save time.',
    explain:'The service still earns HK$200 each day it runs. Losing one such day turns a HK$100 advantage into a HK$100 shortfall.',
    finding:'At 303 days the service pays HK$60,600. The same investment elsewhere would have returned HK$60,500.',
    contrast:[0,302,'Take away the last operating day. Is positive daily cash enough to justify the investment?'],
    context:'Invest HK$55,000 for a year. The service sells 24 tickets a day at HK$300 each and spends HK$7,000, leaving HK$200. Investing elsewhere at 10% returns HK$60,500. Both pay once at year end.',
    task:'Move along the rising line. Find the first whole number of days that beats the alternative.',
    hint:'At 300 days the shortfall is HK$500. Count how many whole HK$200 days it takes to close it.',
    answer:[303], controls:[control('Operating days',300,280,320)],
    insight:'Paying the running bills is only the first test. Investors also give up what their money could have earned elsewhere.',
    extend:'If only 300 days are available, what is the most you could pay today?',
    check:'About HK$54,545. Divide the HK$60,000 payment by 1.10 to put both choices in today’s dollars.',
    draw([d]) {
      const X=n=>80+(n-280)*9.25,Y=n=>241-(n-56000)*.022, t=60500, a=d*200, gap=a-t;
      let g=label(28,31,'Cash at year end',21,ink,'start')+tag(355,25,hk(a),181,mint,teal,20);
      [56000,60000,64000].forEach(n=>{g+=seg(80,Y(n),450,Y(n),line)+label(65,Y(n)+6,k(n/1000),18,grey,'end');});
      g+=path('M80 241L288.125 142H80Z','none',0,sand)+path('M288.125 142L450 65V142Z','none',0,mint)+
        seg(80,Y(t),450,Y(t),purple,3,'7 5')+label(85,Y(t)-13,'Alternative',18,purple,'start')+
        seg(80,241,450,65,teal,4)+seg(X(d),Y(a),X(d),241,grey,1.8,'4 6')+knob(X(d),Y(a))+
        label(80,278,'280',19,grey)+label(265,278,'300 days',19,ink)+label(450,278,'320',19,grey)+
        hit(0,64,46,402,222,80,450);
      return result(g,hk(Math.abs(gap))+(gap<0?' short':' ahead'),d+' × 200 = '+hk(a),
        gap<0?'Each operating day adds money, but the year-end payment still falls short of HK$60,500.':
        'This clears the alternative return only if all '+d+' days really produce HK$200 each.');
    }
  });

  // Week 2. A common incumbent price faces two entry costs.
  add('entry',{
    read:'Both cost bars start with the same operating expense. The second part spreads the pad bill across the planned flights. Look for the price that just reaches the end of each bar.',
    response:'If the pad bill is unrecoverable, compare the next fare with the HK$200 still needed to fly. A HK$290 fare can justify operating today even if it discouraged entry yesterday.',
    ask:'Would a fare of HK$290 still justify flying after the entrant has paid for its pad?',
    link:'After a second firm enters, how concentrated might sales still be?',
    explain:'At HK$290 the entrant keeps HK$90 after running a flight. The shared pad needs HK$100. The HK$10 gap costs HK$100,000 over 10,000 flights.',
    finding:'Sharing adds HK$100 per flight to the running cost. The entrant just covers its bills at HK$300.',
    contrast:[0,290,'Cut the incumbent’s price by another HK$10. Can the entrant recover the shared pad bill?'],
    context:'An entrant plans 10,000 flights. Running each costs HK$200. An exclusive pad costs HK$10 million upfront and a shared pad HK$1 million. Spread each bill over those flights.',
    task:'Drag the incumbent’s price down. Find the lowest fare a shared-pad entrant can match without a loss.',
    hint:'Divide the upfront bill by 10,000. Add the result to HK$200 before judging the fare.',
    answer:[300], controls:[control('Fare per flight',1190,200,1300,10,hk)],
    insight:'With a smaller pad bill, the entrant can cover its costs at a lower fare. The calculation assumes it can sell all 10,000 flights.',
    extend:'Could the shared site still cover costs at HK$300 if sales halved?',
    check:'No. At 5,000 flights the pad alone costs HK$200 per flight. Running it adds HK$200, so the entrant needs HK$400.',
    draw([p]) {
      const X=n=>24+n*.32;
      let g=icon('ticket',42,27,teal,.9)+label(72,34,'Match this price',21,ink,'start')+
        label(450,34,hk(p),23,teal,'end')+seg(X(200),61,X(1300),61,line,6)+
        seg(X(200),61,X(p),61,teal,6);
      for(const [i,cost] of [1200,300].entries()){
        const y=105+104*i, diff=p-cost;
        g+=label(24,y,i?'Shared pad':'Own pad',20,ink,'start')+label(451,y,'$200 + '+money(cost-200)+' = '+money(cost),18,ink,'end')+
          box(24,y+15,64,22,purple,4)+box(88,y+15,X(cost)-88,22,lilac,4,purple)+
          seg(X(cost),y+9,X(cost),y+43,ink,2.5)+
          label(24,y+67,diff?money(Math.abs(diff))+(diff<0?' short':' above cost'):'Costs covered exactly',19,diff<0?amber:teal,'start')+
          seg(X(p),y+9,X(p),y+43,teal,3.5)+dot(X(p),y+26,7,teal,white);
      }
      g+=knob(X(p),61)+hit(0,15,40,452,239,X(200),X(1300));
      return result(g,p<300?'Neither covers costs':p<1200?'Only sharing covers costs':'Both cover costs',
        'Shared margin = '+p+' − 300 = '+hk(p-300),
        p<300?'After the HK$200 running cost, only '+hk(p-200)+' is left. Even the shared pad needs HK$100 per flight.':
        p<1200?'Sharing saves HK$900 per flight at this volume. With an exclusive pad, the fare is '+hk(1200-p)+' below average cost.':
        'Even the HK$1,000 share of the exclusive pad bill fits after the HK$200 running cost.');
    }
  });
  add('matches',{
    read:'Pick a row, then a column. Count cells with two A tickets or two B tickets. Their share of the grid is the match probability. The HHI expresses that chance on a scale up to 10,000.',
    response:'With nine tickets, A occupies a nine-by-nine square. Removing one row and column costs 17 cells after counting their shared corner once. B gains only three when its square grows from one cell to four.',
    ask:'Why does the same one-ticket move affect the two firms so differently?',
    link:'A concentration measure describes sales. Site costs help explain who can enter.',
    explain:'A loses 17 matching pairs. B gains only three. The overall chance falls from 82% to 68%, a drop of 14 percentage points.',
    finding:'Nine A tickets give 81 A pairs. One B ticket gives one B pair. Altogether 82 of 100 pairs match.',
    contrast:[0,8,'Move one ticket from A to B. A loses one row and one column. By how much does the match rate fall?'],
    context:'Draw one of ten tickets, put it back, then draw again. The tickets come from firms A and B. Each cell is one of 100 equally likely pairs. A match means the same firm sold both tickets.',
    task:'Drag the corner between the two squares. Give A nine tickets. How often do the draws match?',
    hint:'Count the large A square and the small B square. The two pale rectangles contain mixed pairs.',
    answer:[9], controls:[control('Tickets from A',5,0,10)],
    insight:'The Herfindahl–Hirschman Index (HHI) squares each percentage share and adds the results. Here 82 of the 100 pairs match, a probability of 0.82. Multiply by 10,000 to get an HHI of 8,200.',
    extend:'What happens if A and B exchange their shares?',
    check:'The two squares swap places. Their total area stays the same, so the match probability and HHI are unchanged.',
    draw([a]) {
      const b=10-a,total=a*a+b*b,side=23.4,x=27,y=40;
      let g=label(144,24,'Second draw →',18,grey)+label(144,296,'Rows = first draw',18,grey);
      g+=repeat(100,i=>{
        const r=Math.floor(i/10),c=i%10,aa=r<a&&c<a,bb=r>=a&&c>=a;
        return box(x+c*side+1.1,y+r*side+1.1,21.2,21.2,aa?teal:bb?purple:'#e3e1e4',3)+
          (aa?dot(x+c*side+11.7,y+r*side+11.7,3.1,mint):bb?path('M'+(x+c*side+8)+' '+(y+r*side+8)+'l7 7',white,2):'');
      });
      g+=transform(x+a*side,y+a*side,knob(0,0,'xy',ink),.79)+
        tag(376,58,'A × A',144,mint,teal)+label(376,103,a+' × '+a+' = '+a*a,21,teal)+
        tag(376,140,'B × B',144,lilac,purple)+label(376,184,b+' × '+b+' = '+b*b,21,purple)+
        seg(300,207,454,207,line)+label(376,239,total+'%',28,ink)+label(376,266,'match',19,grey)+
        hit(0,7,24,276,262,x,x+234,'diagonal','data-origin="'+y+'"');
      return result(g,'HHI '+num(total*100),a*10+'² + '+b*10+'² = '+num(total*100),
        a===5?'The firms have equal shares. With two firms this gives the lowest possible chance of a match.':
        !a||!b?'One firm sells every ticket. Both draws must come from that firm.':
        'Both draws come from '+(a>b?'A':'B')+' in '+Math.max(a*a,b*b)+' pairs. The other firm accounts for '+Math.min(a*a,b*b)+(Math.min(a,b)===1?' match.':' matches.'));
    }
  });

  // Week 3. A seat can be sold once. Each tile is one equally likely future.
  add('last-seat',{
    read:'Picture twenty equally likely versions of one departure. Each filled tile represents a future with a late buyer. The waiting figure averages the receipts across all twenty.',
    response:'At a 65% chance of selling late, waiting averages HK$325. Taking HK$300 gives up HK$25 in expected receipts to remove the risk of an empty seat. A risk-neutral seller would wait.',
    ask:'How much would you give up on average to be sure of a sale?',
    link:'A booking can be worthwhile even when the business still owes rent.',
    explain:'The extra sale earns HK$500 in one of 20 possible outcomes. That raises the average by HK$25. Seven times out of twenty the seat still goes empty.',
    finding:'In 12 of 20 futures, waiting pays HK$500. The other eight pay zero. The choices tie on average.',
    contrast:[0,65,'Add one more late buyer across the 20 futures. How much does that change the average?'],
    context:'One customer offers HK$300 now. A later customer would pay HK$500, but might never arrive. Assume no extra cost per passenger and compare average receipts.',
    task:'Change the number of late buyers across 20 possible futures. Where do the two choices tie?',
    hint:'Each extra green seat adds HK$500 in one future out of 20. What does that add to the average?',
    answer:[60], controls:[control('Chance of sale',50,0,100,5,pct)],
    insight:'At the tie a risk-neutral seller is indifferent. Waiting still earns either HK$500 or zero on this flight. A guaranteed booking removes that uncertainty.',
    extend:'What if carrying either passenger costs another HK$100?',
    check:'Selling now leaves HK$200. Waiting yields HK$400 on a sale and zero otherwise. The new tie is at 50%.',
    draw([p]) {
      const sold=p/5,mean=p*5;
      let g=label(23,32,'Wait for $500',22,ink,'start')+label(452,32,sold+' of 20 sell',20,teal,'end');
      g+=repeat(20,i=>{
        const x=26+43*(i%10),y=51+56*Math.floor(i/10),on=i<sold;
        return box(x,y,38,48,on?teal:paper,10,on?teal:line,2)+icon('seat',x+18,y+23,on?white:grey,.84)+tap(0,5*(i+1),x-2,y-3,42,54);
      });
      g+=seg(40,188,440,188,line,6)+seg(40,188,40+p*4,188,teal,6)+knob(40+p*4,188)+
        label(39,226,'0%',18,grey)+label(440,226,'100%',18,grey)+
        tag(122,264,'Now  $300',202,lilac,purple,21)+tag(354,264,'Wait  '+money(mean),202,mint,teal,21)+
        hit(0,15,162,450,64,40,440);
      return result(g,mean===300?'Both average HK$300':(mean>300?'Wait':'Sell now')+' by '+hk(Math.abs(300-mean)),
        sold+' ÷ 20 × 500 = '+hk(mean),
        p===100?'With the later buyer certain under this assumption, waiting earns HK$200 more.':
        p===0?'No late customer arrives in any of these futures. Selling now secures HK$300.':
        'Waiting leaves the seat empty in '+(20-sold)+' of 20 futures. Selling now guarantees HK$300 in every one.');
    }
  });
  add('contribution',{
    read:'The cost line begins at rent, even with zero orders. At the selected quantity, read the vertical gap between receipts and cost. The lines meet where profit is zero.',
    response:'Lower rent shifts total cost down without changing its slope. A higher selling price makes the receipts line steeper. A change in the cost of supplies changes the slope of the cost line.',
    ask:'Which line moves when the landlord cuts rent? Which line changes slope when the fare changes?',
    link:'With only one seat left, the next sale might displace a better one.',
    explain:'Each order uses its entire HK$50 price in supplies. The gap stays at HK$1,000 wherever you move along the two parallel lines.',
    finding:'Ten deliveries bring in HK$1,500. After buying supplies, exactly HK$1,000 remains for rent.',
    contrast:[1,50,'Match the price to the cost of supplies. Can another delivery close any of the gap?'],
    context:'A delivery business owes HK$1,000 in rent each day. Every order uses HK$50 of supplies. What is left of each sale to pay the rent?',
    task:'At HK$150 per delivery, drag the lower grip to the fewest sales that cover all costs.',
    hint:'Subtract supplies once per sale. Compare this smaller amount with the fixed bill.',
    answer:[10,150], controls:[control('Deliveries',7,0,20),control('Price',150,50,200,25,hk)],
    insight:'The distance between receipts and total cost is profit. When price equals the cost of supplies, the lines are parallel. No sales volume pays off the rent.',
    extend:'A landlord offers HK$750 rent. At HK$150 per order, what is the minimum number of deliveries?',
    check:'Eight. Seven orders leave HK$700 after supplies, still HK$50 short. The eighth leaves HK$50 after rent.',
    draw([q,p]) {
      const X=n=>75+17.5*n,Y=n=>229-n*.042,r=p*q,c=1000+50*q,profit=r-c;
      let g=seg(31,24,55,24,teal,5)+label(69,31,'Receipts',19,teal,'start')+
        seg(260,24,284,24,purple,4,'6 5')+label(298,31,'Total cost',19,purple,'start');
      [0,1000,2000,3000,4000].forEach(n=>{g+=seg(75,Y(n),425,Y(n),line,1.5)+label(62,Y(n)+6,n?k(n/1000):'0',18,grey,'end');});
      g+=seg(75,229,425,Y(20*p),teal,4)+seg(75,Y(1000),425,Y(2000),purple,3.7,'8 6')+
        seg(X(q),54,X(q),229,grey,1.7,'4 5')+seg(X(q),Y(c),X(q),Y(r),profit<0?amber:teal,5)+
        dot(X(q),Y(c),7,purple,white,2)+dot(X(q),Y(r),7,teal,white,2)+seg(75,254,425,254,line,4)+knob(X(q),254)+
        knob(425,Y(20*p),'y',teal)+label(75,293,'0',18,grey)+label(425,293,'20',18,grey)+
        label(251,293,'Deliveries',18,grey)+
        hit(0,58,44,338,250,75,425)+hit(1,397,41,62,174,Y(20*50),Y(20*200),'y')+
        hit(0,397,215,60,81,75,425);
      return result(g,profit===0?'Rent fully covered':profit>0?hk(profit)+' profit':hk(-profit)+' short',
        q+' × '+(p-50)+' − 1,000 = '+hk(profit),
        p===50?'Every dollar goes to supplies. More deliveries never reduce the HK$1,000 shortfall.':
        hk(p-50)+' of each sale goes towards rent. Receipts are '+hk(r)+' against total costs of '+hk(c)+'.');
    }
  });

  // Week 4. Rectangle area is revenue. Change width and height independently.
  add('revenue',{
    read:'Width counts sales and height measures the fare. The strip across the top is money lost on existing tickets. The strip down the right is revenue from new ones. Compare their areas.',
    response:'The discount costs HK$100 on each of 100 tickets. Twenty extra sales at HK$400 bring in HK$8,000. It takes another five to recover the remaining HK$2,000.',
    ask:'If the fare falls 20%, why would selling 20% more tickets leave a shortfall?',
    link:'See why a fare cut can bring a queue without a single extra sale.',
    explain:'Twenty extra sales replace HK$8,000 of the HK$10,000 discount. With no more seats available, even a queue of paying customers cannot fill the HK$2,000 gap.',
    finding:'At HK$400, the 25 extra tickets replace the discount on the first 100. The two coloured areas match.',
    contrast:[0,120,'Cap sales at 120 tickets. Leave the new fare at HK$400 even if more people want to buy.'],
    context:'Start with 100 tickets at HK$500 each. Cut the fare to HK$400. The orange area is the discount on the original sales. The green area is money from extra sales.',
    task:'Drag the corner. At HK$400, sell just enough tickets to restore the original revenue.',
    hint:'The first 100 passengers now pay HK$100 less each. Divide that loss by the HK$400 from each new sale.',
    answer:[125,400], controls:[control('Tickets sold',110,100,160),control('New fare',400,300,500,25,hk)],
    insight:'A 20% cut takes away HK$10,000. Replacing this at the lower price takes 25% more sales. Extra buyers matter only if the operator can carry them.',
    extend:'A fare of HK$450 attracts 112 sales. Has the operator earned enough to cover HK$25 in extra cost per additional ticket?',
    check:'Yes. The new revenue is HK$50,400, up HK$400. Serving 12 extra people adds HK$300 in costs. Profit rises by HK$100 if all other costs stay fixed.',
    draw([q,p]) {
      const X=n=>74+n*2.3,Y=n=>247-n*.36,give=100*(500-p),get=(q-100)*p,diff=get-give;
      let g=box(17,14,17,17,sand,3,amber)+label(43,30,'Lose '+money(give),18,amber,'start')+
        box(248,14,17,17,mint,3,teal)+label(274,30,'Gain '+money(get),18,teal,'start')+
        box(74,67,230,Y(p)-67,sand)+box(74,Y(p),230,247-Y(p),lilac)+
        box(304,Y(p),X(q)-304,247-Y(p),mint,0,teal,2)+
        box(74,67,230,180,'none',0,purple,2.4)+
        label(188,191,'Kept on',19,purple)+label(188,214,'first 100',19,purple)+
        seg(74,247,447,247,grey,2)+seg(74,247,74,62,grey,2)+
        label(61,Y(p)+6,money(p),18,teal,'end')+label(61,253,'0',17,grey,'end')+
        seg(74,Y(p),X(q),Y(p),teal,3)+seg(X(q),Y(p),X(q),247,teal,3)+
        label(75,277,'Tickets sold',18,grey,'start')+label(X(q),277,q,21,teal)+
        knob(X(q),Y(p),'xy')+xy(0,1,275,44,192,161,304,442,Y(300),Y(500))+
        hit(1,9,50,264,128,Y(300),Y(500),'y')+hit(0,279,205,188,86,304,442);
      return result(g,diff===0?'Revenue restored':hk(Math.abs(diff))+(diff<0?' lost':' gained'),
        num(q)+' × '+p+' = '+hk(q*p),
        p===500?'There is no discount. Every extra sale increases receipts at the original fare.':
        diff===0?'The two areas are equal. The discount and the extra receipts cancel, before any additional costs.':
        diff<0?'The new sales still bring in less than the discount costs. Count tickets actually sold.':
        'The extra sales more than cover the discount. Whether profit rises also depends on the cost of serving them.');
    }
  });
  add('buyers',{
    read:'Compare the posted fare with each maximum. A traveller can request a ticket without getting a seat. Check the labels on all three travellers before counting receipts.',
    response:'Two recorded sales cannot tell you whether C declined the fare or tried to buy after capacity ran out. Look for unsuccessful requests at the same price.',
    ask:'If C cannot board, what would the sales records tell you about C’s willingness to pay?',
    link:'Use a rectangle to separate the discount from the value of extra sales.',
    explain:'Requests rise from two to three, but only two people fly. Both now pay HK$100 less, so revenue falls from HK$800 to HK$600.',
    finding:'At HK$400, A and B fill both seats. Any higher fare loses B. A lower fare cuts receipts on both seats.',
    contrast:[0,300,'Cut the fare to C’s limit. Watch what happens to requests, seats sold and revenue.'],
    context:'Three travellers want one seat each and will pay up to HK$500, HK$400 and HK$300. The aircraft has two seats. At their limit they still buy. Serve A, then B, then C.',
    task:'Slide the fare across the three limits. Find the highest revenue you can earn with two seats.',
    hint:'At each traveller’s limit count willing buyers. Sell at most two tickets, then multiply by the fare.',
    answer:[400], controls:[control('Posted fare',450,200,550,25,hk)],
    insight:'Lowering the fare past a third buyer’s limit reveals more demand, but cannot create a third seat. A full aircraft can earn less.',
    extend:'What fare maximises revenue if a third seat becomes available?',
    check:'At HK$300, all three buy for a total of HK$900. This exceeds the HK$800 from two at HK$400. Check the cost of the third seat separately.',
    draw([p]) {
      const w=[500,400,300],orders=w.filter(n=>p<=n).length,sold=Math.min(2,orders),Y=n=>233-.253*n;
      let g=label(23,26,'Maximum fare',19,ink,'start')+label(449,26,'Ask '+hk(p),20,teal,'end');
      w.forEach((v,i)=>{
        const x=111+126*i,on=p<=v,flying=on&&i<2,col=flying?teal:on?amber:grey;
        g+=box(x-43,Y(v),86,233-Y(v),flying?mint:on?sand:'#e8e6ea',6,col,2)+
          label(x,62,money(v),19,col)+icon('person',x,208,col,1.03)+
          label(x,258,'ABC'[i],19,ink)+label(x,284,flying?'Sold':on?'Waiting':'Pass',18,col);
      });
      g+=seg(46,Y(p),441,Y(p),white,7)+seg(46,Y(p),441,Y(p),teal,3.5,'8 5')+knob(443,Y(p),'y')+
        hit(0,20,66,449,154,Y(200),Y(550),'y');
      return result(g,orders+' '+(orders===1?'request':'requests')+' · '+sold+' sold',
        sold+' × '+p+' = '+hk(sold*p),
        orders===3?'C would pay this fare but cannot board. The lower fare applies to both passengers who do fly.':
        orders===2?'Both travellers can board.'+(p<400?' The same two would pay more.':' A higher fare would lose the second sale.'):
        orders?'A buys at this fare. Lowering the price far enough could sell the empty seat.':'Even A values the journey below this fare.');
    }
  });

  // Week 5. Keep site bills and passengers’ time separate.
  add('access',{
    read:'The roof stays fixed. In the lower bar, the site charge is fixed too. Each extra minute lengthens only the time component, once for each of the 100 trips.',
    response:'Passengers give up the time. The operator would record only its own costs and receipts. A better location may affect those receipts if it attracts more passengers or supports a higher fare.',
    ask:'Whose budget records the saving in walking time? Would it show up in the site operator’s accounts?',
    link:'Even a well-chosen site needs cash on each payment date.',
    explain:'One minute across 100 trips saves HK$1,500 of passengers’ time. That turns a HK$500 disadvantage for the ground site into a HK$1,000 advantage.',
    finding:'At 15 minutes the ground site costs HK$25,500 including walking. The roof is HK$500 cheaper.',
    contrast:[0,14,'Shorten the walk by one minute. How much does that save across a hundred passengers?'],
    context:'The roof costs HK$13,000 per day and takes 8 minutes to reach. The ground site costs HK$3,000. Count 100 trips a day with walking time worth HK$15 per minute per trip.',
    task:'Move the ground site away. Find the first whole minute when the roof costs less overall.',
    hint:'One extra minute for each of 100 travellers adds HK$1,500 per day. The roof costs HK$25,000 including time.',
    answer:[15],controls:[control('Ground walk',3,0,20,1,mins)],
    insight:'The operator saves HK$10,000 on the ground site. Extra walking can cost passengers more than that, even though it never appears on the operator’s invoice.',
    extend:'Keep the 15-minute walk but halve daily trips. Which site wins?',
    check:'The ground site costs HK$14,250 including time. The roof costs HK$19,000. Fewer passengers now share the time saving.',
    draw([t]) {
      const total=3000+1500*t,d=total-25000,x=42+19.5*t;
      let g=box(23,15,432,129,'#edf3fa',15)+
        repeat(7,i=>{
          const h=[39,55,48,75,42,30,53][i];
          return box(50+56*i,143-h,45,h,'#dfdfef',3)+repeat(3,j=>box(56+56*i+12*j,154-h,5,9,white));
        })+box(178,64,87,80,lilac,5,purple,2)+seg(171,64,271,64,purple,5)+
        icon('rotor',221,42,purple,1.06)+label(222,102,'8 min',19,purple)+
        label(36,42,'Roof',19,purple,'start')+label(443,42,'$25,000',20,purple,'end')+
        icon('walk',42,124,ink,.94)+seg(42,157,432,157,line,4)+seg(42,157,x,157,teal,5,'6 6')+
        knob(x,157)+label(27,198,'Ground · '+t+' min',20,teal,'start')+label(451,198,money(total),21,teal,'end')+
        box(28,213,424,30,'#efedf1',5)+box(28,213,38.55,30,purple,3)+box(66.55,213,19.27*t,30,teal,3)+
        seg(28+424*25/33,207,28+424*25/33,249,ink,2.5,'5 4')+
        label(27,276,'Site $3,000',18,purple,'start')+label(451,276,'Time '+money(1500*t),18,teal,'end')+
        hit(0,18,77,444,105,42,432);
      return result(g,(d>0?'Roof':'Ground')+' saves '+hk(Math.abs(d)),
        '3,000 + '+t+' × 1,500 = '+hk(total),
        d>0?'The shorter roof walk saves passengers more than the extra site bill.':
        'The ground site wins on combined cost.'+(t>8?' Time is eating into its HK$10,000 site advantage.':' Its walk is no longer than the roof walk.'));
    }
  });
  add('cash-gap',{
    read:'Follow the line after each payment. A point below the zero line means cash is missing on that date. The deepest dip fixes the minimum amount of borrowing.',
    response:'In this example a HK$1m loan bridges the gap until the receipt repays it, ignoring interest. A bank would still check when the fee is due, whether it will arrive and how interest would be paid.',
    ask:'Could a bank lend the site the amount it needs even if the closing balance is zero?',
    link:'Return to the site decision and separate passengers’ time from the operator’s bills.',
    explain:'After construction the site has HK$1m. The HK$2m bill takes it HK$1m below zero. The later receipt repairs the balance too late to pay that bill.',
    finding:'Collecting first brings the balance up to HK$2m just as the HK$2m bill comes due.',
    contrast:[0,0,'Leave the totals alone and pay the bill first. At what point does the site run short?'],
    context:'The site starts with HK$11m and pays HK$10m for construction. A bill of HK$2m and a receipt of HK$1m follow. Trace the balance before any loan or interest. Here m means million.',
    task:'Keep HK$11m of opening cash. Can you avoid borrowing by moving the receipt ahead of the bill?',
    hint:'Look at the lowest point in the path. The site has to meet each bill when it falls due.',
    answer:[1,11],controls:[control('First payment',0,0,1,1,v=>v?'Fees in':'Bill out'),control('Cash at start',11,10,13,1,v=>hk(v)+'m')],
    insight:'Both payment schedules leave the same closing balance. Collecting first avoids a temporary need for borrowing without earning a dollar more.',
    extend:'Could a different payment order rescue a site starting with only HK$10m?',
    check:'No. Even with the fee first, the site is HK$1m short at the end. It must find extra funds or change the amounts.',
    draw([early,cash]) {
      const post=cash-10,mid=post+(early?1:-2),last=post-1,need=-Math.min(0,mid,last);
      const Y=n=>198-20*n,X=[66,235,403],values=[post,mid,last],left=early?235:403;
      let g=label(26,28,'After building',18,ink,'start')+label(451,28,'Cash in HK$m',18,grey,'end')+
        tag(early?403:235,66,'Bill −2',119,sand,amber,18)+tag(left,66,'Fee +1',118,mint,teal,18)+knob(left-57,66)+
        box(16,198,449,67,'#fff0df',7)+seg(20,198,458,198,grey,2,'6 5')+
        seg(66,Y(post),235,Y(mid),ink,3)+seg(235,Y(mid),403,Y(last),ink,3);
      values.forEach((v,i)=>{
        const col=v<0?amber:teal;
        g+=i?dot(X[i],Y(v),7,col,white):knob(X[0],Y(v),'y',purple);
        g+=label(X[i]+(i?0:38),Y(v)+(v<0?24:-14),m(v),18,col);
      });
      g+=label(63,287,'Build',18,grey)+label(235,287,'Next',18,grey)+label(403,287,'Close',18,grey)+
        hit(0,144,34,327,65,346,178)+hit(1,13,90,122,151,Y(0),Y(3),'y');
      return result(g,need?'Needs '+hk(need)+'m':'No borrowing needed',
        'Close = '+cash+' − 10 '+(early?'+ 1 − 2':'− 2 + 1')+' = '+m(last),
        need?'The balance reaches '+hk(-need)+'m. The site needs that much funding to meet its obligations on time.':
        'The cash balance never falls below zero. Timing changes the low point, while the amounts determine the close.');
    }
  });

  // Week 6. Unbundle usage risk from a performance deduction.
  add('standby',{
    read:'Read the two lines at the same number of missions. The sloping line rises by HK$800 per mission. A deduction moves the flat line down at every volume.',
    response:'With a HK$200,000 deduction the mixed contract loses HK$50,000 a month. The provider could seek HK$50,000 more in fixed pay or cut fixed costs by the same amount, if feasible.',
    ask:'What would the provider need to change if it could not prevent this deduction?',
    link:'Payment terms move risk between parties. Another contract term can avoid a loss entirely.',
    explain:'The mixed contract now loses HK$50,000 a month. Another mission pays only its own cost. The usage contract still breaks even at 625 missions.',
    finding:'625 missions leave HK$800 each. Together they cover the monthly HK$500,000 crew bill.',
    contrast:[1,200,'Apply a HK$200,000 deduction to the mixed contract. Keep the same 625 missions.'],
    context:'Keeping the crew ready costs HK$500,000 a month plus HK$200 per mission. Usage pays HK$1,000 per mission. The mixed contract pays HK$650,000 plus HK$200 each, less any deduction.',
    task:'Set deductions to zero. Find how many missions let the usage contract cover the crew’s costs exactly.',
    hint:'Every mission under usage leaves HK$800 after the HK$200 mission cost. Under the mixed contract those two HK$200 amounts cancel.',
    answer:[625,0],controls:[control('Missions',300,0,1000,25),control('Deduction',0,0,300,25,v=>hk(v)+'k')],
    insight:'Read the sloping line as the provider’s exposure to quiet months. The flat line removes volume risk on these terms, but a performance deduction can still cause a loss.',
    extend:'What deduction would leave the mixed contract exactly at break-even, regardless of calls?',
    check:'HK$150,000. It absorbs the difference between HK$650,000 in readiness pay and HK$500,000 in fixed cost.',
    draw([q,d]) {
      const u=.8*q-500,a=150-d,X=v=>88+.308*v,Y=v=>121-.191*v;
      let g=label(25,25,'Monthly profit · HK$ thousands',19,ink,'start');
      for(const n of [300,0,-500])g+=seg(88,Y(n),396,Y(n),n?line:grey,n?1.5:2)+label(62,Y(n)+6,delta(n),18,grey,'end');
      g+=seg(88,Y(-500),396,Y(300),teal,4)+seg(88,Y(a),437,Y(a),purple,3.5,'7 6')+
        seg(X(q),61,X(q),219,grey,1.6,'5 4')+dot(X(q),Y(u),7,teal,white)+dot(X(q),Y(a),7,purple,white)+
        knob(445,Y(a),'y',purple)+knob(X(q),Y(u))+
        label(88,253,'0',17,grey)+label(242,253,'Missions',18,grey)+label(396,253,'1,000',17,grey)+
        label(28,292,'Usage  '+k(u),19,teal,'start')+label(455,292,'Mixed  '+k(a),19,purple,'end')+
        hit(0,65,35,353,204,88,396)+hit(1,418,70,58,119,Y(150),Y(-150),'y');
      if (d) return result(g,a===0?'Mixed breaks even':'Mixed '+hk(a)+'k',
        'Mixed = '+k(150)+' − '+k(d)+' = '+k(a),
        'Usage leaves '+hk(u)+'k at '+num(q)+' missions. '+(d>150?'The deduction takes more than the HK$150k fixed surplus.':
          d===150?'The deduction uses up the fixed surplus.':'The deduction reduces the fixed surplus of HK$150k.'));
      return result(g,u===0?'Usage breaks even':'Usage '+hk(u)+'k',
        'Usage = '+q+' × 800 − 500,000',
        'Mixed profit is '+hk(a)+'k at any mission count here. Usage profit rises by HK$800 with each mission.');
    }
  });
  add('option',{
    read:'Follow each branch past the report. Compare the actions after good and bad news. The study fee is paid on both paths, even if the project stops.',
    response:'The buyer can decide whether to invest the HK$50m. Cancelling after bad news avoids that loss in half the cases. Learning the outcome without the right to act avoids no loss here.',
    ask:'Name the decision the buyer can still change after the report arrives.',
    link:'The terms of an agreement also decide who pays in a quiet month.',
    explain:'The order goes ahead in either state. Learning the outcome avoids no spending. The entire HK$25m study fee now reduces expected profit.',
    finding:'The right to walk away is worth HK$25m on average. A fee of HK$25m uses up the entire gain.',
    contrast:[1,0,'Lock the order before commissioning the same study. Can its result still change the investment?'],
    context:'Invest HK$50m for an equal chance of HK$100m or zero. A study tells you the outcome perfectly. Compare buying the study with committing now, which earns zero on average.',
    task:'Keep the right to cancel. Find the fee at which buying the study and committing now have the same expected value.',
    hint:'The study avoids a HK$50m loss half the time. You pay its fee in both outcomes.',
    answer:[25,1], controls:[control('Study fee',5,0,30,1,v=>hk(v)+'m'),control('Order terms',1,0,1,1,v=>v?'Can stop':'Locked')],
    insight:'Information has value here because it changes a decision. If the order is irrevocable and nothing else can change, learning the result saves nothing.',
    extend:'At a HK$5m fee, lock the order before the report. What did the buyer lose?',
    check:'The average result falls from a HK$20m gain to a HK$5m loss. The missing right to cancel was worth HK$25m before the fee.',
    draw([f,option]) {
      const good=50-f,bad=(option?0:-50)-f,mean=(option?25:0)-f;
      const g=label(26,28,'Study fee',19,ink,'start')+label(451,28,hk(f)+'m',21,teal,'end')+
        seg(38,57,442,57,line,6)+seg(38,57,38+404*f/30,57,teal,6)+knob(38+404*f/30,57)+
        path('M240 99V141H124V183 M240 141H356V183',grey,2.5)+
        box(136,86,208,48,option?mint:lilac,12,option?teal:purple,2)+
        icon(option?'open':'lock',162,111,option?teal:purple,.77)+
        label(253,117,option?'Can stop':'Order locked',19,option?teal:purple)+
        [good,bad].map((n,i)=>{
          const x=i?356:124;
          return tag(x,164,'50%',71,paper,grey,18)+box(x-102,187,204,100,i?sand:mint,12)+
            label(x,211,i?'Bad news':'Good news',19,ink)+label(x,241,i&&option?'Cancel':'Invest',20,i?amber:teal)+
            label(x,272,m(n),24,i?amber:teal);
        }).join('')+
        hit(0,12,34,456,50,38,442)+tap(1,1-option,133,84,216,56);
      return result(g,'Average '+hk(mean)+'m',
        '('+num(good)+' '+(bad<0?'−':'+')+' '+num(Math.abs(bad))+') ÷ 2 = '+m(mean),
        !option?'The buyer invests in either outcome. Even perfect information cannot save money once the decision is fixed.':
        'On bad news you avoid spending HK$50m. The expected saving is HK$25m before the study fee.');
    }
  });
})();

