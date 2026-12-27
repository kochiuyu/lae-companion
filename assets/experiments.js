/* Classroom what-if examples. All amounts and rates are assumptions from
   the linked lessons. A preset restores the case used by an exercise. */
(() => {
  'use strict';
  if (!document.body.matches('.page-week, .page-orient, .lae-formulas')) return;
  const format = new Intl.NumberFormat('en-HK',{maximumFractionDigits:2});
  const n = x => format.format(Math.abs(x) < .000001 ? 0 : x);
  const money = x => (x < -.000001 ? '−' : '') + 'HK$' + n(Math.abs(x));
  const millions = x => money(x) + 'm';
  const k = x => money(x) + 'k';
  const pct = x => (x < -.000001 ? '−' : '') + n(Math.abs(x)) + '%';
  const min = x => n(x) + ' min';
  const pairs = x => x*(x-1)/2;
  const count = x => n(x);
  // The visible calculation uses the same inputs as the graph. Keep each
  // expression short enough to read aloud, with the units in the caption.
  const bracket = x => x < 0 ? '(−' + n(-x) + ')' : n(x);
  const minutes = x => n(x)+(x===1?' minute':' minutes');
  const receipts = new Intl.NumberFormat('en-HK',{maximumFractionDigits:3});
  const revenue = x => 'HK$'+receipts.format(x)+'m';
  const profile = (value, label, detail, values, work) => ({value,label,detail,values,work});
  const models = {
    discountRate: {
      given:'Pay HK$50m now. Receive HK$10m, HK$40m and HK$50m at the ends of years 1, 2 and 3, or shift all three one year later.',
      control:'Discount rate',range:[0,40,1],unit:pct,
      choice:[0,1],choiceLabel:'Timing of receipts',setting:'Rate and timing',
      optionText:f=>f?'1 year late':'On time',
      caseText:(x,f)=>pct(x)+(f?' · 1 year late':' · on time'),
      cases:[[10,0,'10% · on time'],[10,1,'10% · late'],[0,0,'0%'],[40,0,'40%']],
      bars:['First receipt PV','Second receipt PV','Third receipt PV'],bound:50,scale:millions,
      calc:(x,f)=>{
        const values=[10,40,50].map((v,i)=>v/(1+x/100)**(i+1+f));
        const pv=values.reduce((a,b)=>a+b,0);
        const effect=x===0?'At 0% the extra wait makes no difference.':
          'A year of delay costs '+millions(pv*x/100/(f?1:1+x/100))+' in present value.';
        return profile(millions(pv-50),'net present value',
          (pv>=50?'Receipts cover the outlay. ':'Receipts fall short. ')+effect,
          values,millions(pv)+' − HK$50m');
      }
    },
    lease: {
      given:'The operator collects HK$250k and owes HK$300k rent this month. The owner has HK$150k of costs. Track cash only.',
      control:'Payment this month',range:[0,300,10],unit:k,cases:[300,250,150,0],
      bars:['Operator balance','Owner balance'],bound:250,signed:true,scale:k,
      calc:x=>profile(k(300-x),'unpaid rent',
        'Together they retain HK$100k. '+
        (x<150 ? 'The owner cannot pay all the bills from rent collected.' :
        x===150 ? 'The owner just covers costs. The operator still owes half the rent.' :
        x<250 ? 'The operator holds cash but still owes rent.' :
        x===250 ? 'The operator pays all receipts to the owner and still owes HK$50k.' :
        'The operator needs '+k(x-250)+' from other funds.'),
        [250-x,x-150], 'HK$300k − '+k(x))
    },
    coordination: {
      given:'Coordinating a flight costs HK$30. A shared system costs HK$12,000 a day plus HK$3 per flight.',
      control:'Operations per day',range:[100,2000,1],unit:count,cases:[1000,444,445],
      bars:['Current process','Digital system'],bound:60000,scale:money,
      calc:x=>profile(money(27*x-12000),'daily saving with the system',
        'Each flight saves HK$27 before the fixed bill. Over 30 days, the '+(27*x<12000?'extra cost is ':'net saving is ')+money(30*Math.abs(27*x-12000))+'.',
        [30*x,12000+3*x],n(x)+' × 27 − 12,000')
    },
    monte: {
      given:'Each draw is a year. The marks show the assumed chances of a strong year (20%), a normal year (50%) and a loss (30%).',
      control:'Sample size',options:['10 draws','100 draws','1,000 draws','10,000 draws'],
      bars:['Strong +HK$5m','Base +HK$3m','Weak −HK$1m'],targets:[20,50,30],bound:100,scale:pct,
      calc:i=>{
        // A reproducible sample lets a lecturer compare the first 10 draws
        // with longer runs of the same process.
        let seed=3247;
        const years=10**(i+1), counts=[0,0,0];
        for(let j=0;j<years;j++){
          seed=(seed*16807)%2147483647;
          const u=seed/2147483647;
          counts[u<.2?0:u<.7?1:2]++;
        }
        const [strong,base,weak]=counts;
        return profile(pct(weak/years*100),'of simulated years lose money',
          'Mean profit is '+millions((5*strong+3*base-weak)/years)+'. '+
          (years<1000?'Do the bars reach the marks? Compare a larger sample.':years===1000?'Only one loss short of 300. Will another 9,000 draws get closer?':'The first 1,000 draws came closer to 30%. More draws need not get closer every time.'),
          counts.map(v=>100*v/years),n(weak)+' losses ÷ '+n(years)+' years');
      }
    },
    topology: {
      given:'Six neighbourhoods need access to a landing site. Grey dots mark customers. Coloured rings mark sites.',
      control:'Network design',options:['One hub','Local sites','Hybrid'],drawing:'map',
      calc:x=>[
        profile('1 hub','Share one facility','A single closure affects everyone. Which trips involve the longest journey to the hub?'),
        profile('3 sites','Shorter access trips','Duplicating equipment raises fixed costs. Can each site attract enough trips?'),
        profile('1 + 2','Hub and feeders','Local sites connect to a main hub. Who coordinates transfers when one route runs late?')
      ][x]
    },
    stage: {
      given:'Pay HK$50m for a chance at HK$100m or nothing. A HK$5m study reveals the outcome first. Walking away pays zero.',
      control:'Chance of success',range:[0,100,5],unit:pct,cases:[50,90,100,5],
      bars:['Commit now','Study first'],signed:true,bound:50,scale:millions,
      calc:x=>{
        const commit=x-50,study=x/2-5;
        const decision=x<10 ? 'Walk away for zero. The study loses less than investing now, but both lose money on average.' :
          x===10 ? 'The study breaks even. Walking away also gives zero.' :
          x<90 ? 'Study first. Invest only on good news. Expected value is '+millions(study)+'.' :
          x===90 ? 'Both earn HK$40m on average. A cost of delay would favour investing now.' :
          'Commit now. Avoiding a loss is worth less than the HK$5m study.';
        return profile(millions(study-commit),'study minus immediate investment',
          decision,[commit,study],bracket(study)+' − '+bracket(commit)+'   (HK$m)');
      }
    },
    wait: {
      given:'A 10-minute flight plus waiting competes with a 45-minute trip. An hour saved is worth HK$1,000.',
      control:'Boarding and waiting', range:[0,35,1], unit:min, cases:[5,25,35],
      bars:['Alternative','Air wait','Flight','Time saved'], bounds:[0,45], scale:min,
      intervals:x=>[[0,45],[0,x],[x,x+10],[x+10,45]],
      calc:x=>profile(money(Math.round((35-x)*1000/60)),'value of time saved',
        x===35 ? 'Both trips take 45 minutes. The time advantage has gone.' :
        'The air trip takes '+(10+x)+' minutes. You save '+minutes(35-x)+'.',
        [],n(35-x)+' ÷ 60 × 1,000')
    },
    ticket: {
      given:'For this ticket, HK$200 goes to partners. The operator spends another HK$70 to serve the passenger.',
      control:'Fare', range:[200,350,5], unit:money, cases:[300,270,250],
      bars:['Fare','Partners','Own costs','Margin'], bounds:[-70,350], scale:money,
      intervals:x=>[[0,x],[x-200,x],[x-270,x-200],[0,x-270,x-270]],
      calc:x=>profile(money(x-270),'operator margin per ticket',
        x===270 ? 'After the partners take their share, exactly HK$70 remains to cover costs.' :
        money(x-200)+' remains after paying partners. That '+(x<270?'falls short of':'exceeds')+' the HK$70 cost.',
        [],n(x)+' − 200 − 70')
    },
    seats: {
      given:'Each flight offers four seats. Pay HK$10,000 per day plus HK$100 each time the aircraft flies.',
      control:'Average load', range:[25,100,5], unit:pct, cases:[[50,10,'10 flights at 50%'],[80,25,'25 flights at 80%']],
      choice:[10,25], choiceLabel:'Flights per day',setting:'Flights and load',
      optionText:f=>f+' flights/day',caseText:(x,f)=>f+' flights · '+pct(x),
      drawing:'seats',
      calc:(x,f)=>{
        const p=f*4*x/100,cost=10000+100*f;
        return profile(money(cost/p),'cost per passenger',
          'Each fare must cover '+money(10000/p)+' of fixed cost and '+money(100*f/p)+' of flight cost.',
          [],money(cost)+' ÷ '+n(p)+' riders');
      }
    },
    market: {
      given:'These firms serve one corridor. Square each percentage share and add the squares to get the HHI.',
      control:'Market shares', options:['4 equal','2 equal','80 / 20','Monopoly'],
      drawing:'shares',
      calc:x=>{
        const v=[[25,25,25,25],[50,50,0,0],[80,20,0,0],[100,0,0,0]][x];
        const detail=['Four equal firms split the corridor.','Two equal firms give the lowest HHI for a duopoly.',
          'Still two firms. Squaring gives the larger firm more weight.','One firm has the whole market. This is the maximum.'][x];
        const squares=['4 × 25²','2 × 50²','80² + 20²','100²'][x];
        return profile(n(v.reduce((a,b)=>a+b*b,0)),'concentration index (HHI)',detail,v,squares);
      }
    },
    rent: {
      given:'A rooftop pad costs HK$1m to rent for 30 days. Each flight adds HK$50.',
      control:'Flights per day',range:[20,200,10],unit:count,cases:[20,100,200],
      curve:x=>1000000/(30*x)+50,axis:'Average cost per flight',scale:x=>money(Math.round(x)),
      calc:x=>profile(money(Math.round(1000000/(30*x)+50)),'average cost per flight',
        n(30*x)+' monthly flights share the rent. Each carries '+money(Math.round(1000000/(30*x)))+' of it.',
        [],'1,000,000 ÷ '+n(30*x)+' + 50')
    },
    cask: {
      given:'Each trip offers four seats over 10 km. Hold daily operating costs at HK$12,000.',
      control:'Trips per day',range:[10,50,5],unit:count,cases:[10,25,50],
      curve:x=>300/x,axis:'Cost per available seat-km',scale:money,
      calc:x=>profile(money(300/x),'per available seat-km',
        n(x)+' trips offer '+n(40*x)+' seat-km. One seat over 10 km costs '+money(3000/x)+'.',
        [],'12,000 ÷ ('+n(x)+' × 4 × 10)')
    },
    load: {
      given:'Sell up to four seats at HK$500 each. Pay HK$20,000 a day plus HK$100 per flight.',
      control:'Average load',range:[25,100,5],unit:pct,cases:[40,60,90],
      curve:x=>Math.ceil(20000/(20*x-100)),axis:'Breakeven flights per day',scale:count,
      // At this load, exactly n flights cover the daily bill.
      loadFor:n=>(20000/n+100)/20,
      calc:x=>{
        const contribution=20*x-100;
        const target=20000/contribution;
        const exact=Math.abs(target-Math.round(target*100)/100)<1e-9;
        return profile(n(Math.ceil(target)),'flights a day to break even',
          n(.04*x)+(x===25?' paying passenger':' paying passengers')+' per flight on average. Each flight leaves '+money(contribution)+'. '+(!Number.isInteger(target)?'Round up to a whole flight.':'The last flight just covers the bill.'),
          [],'20,000 ÷ '+n(contribution)+(!Number.isInteger(target)?(exact?' = ':' ≈ ')+n(target):''));
      }
    },
    weather: {
      given:'Fly 50 missions per open day for HK$500 each or take a fixed HK$750k a month. Pay HK$100 per mission plus HK$600k a month.',
      control:'Open days out of 30',range:[10,30,1],unit:count,cases:[30,25,20],
      bars:['Usage fees','Commitment','Total cost'],bound:750,scale:k,
      calc:x=>profile(k(20*x-600),'monthly result on usage fees',
        x===30 ? 'At 30 open days, both contracts break even before credits.' :
        'A fixed HK$750k payment leaves '+k(150-5*x)+' before any credits.',
        [25*x,750,600+5*x],n(x)+' × HK$20k − HK$600k')
    },
    price: {
      given:'At a zero fare there are 8,000 requests. Each extra dollar costs eight sales. Assume enough seats.',
      control:'Fare',range:[0,1000,25],unit:money,cases:[300,500,700],
      curve:x=>x*(8000-8*x)/1e6,mirror:x=>1000-x,axis:'Revenue',scale:revenue,
      calc:x=>profile(revenue(x*(8000-8*x)/1e6),'fare revenue',
        x===500 ? 'Revenue peaks here. Would the same fare maximise profit if carrying a passenger costs money?' :
        (x===0||x===1000) ? 'At a zero fare nobody pays. At HK$1,000 nobody buys. Both earn zero.' :
        money(1000-x)+' earns the same revenue with '+n(16*Math.abs(500-x))+(x<500?' fewer':' more')+' passengers.',
        [],n(8000-8*x)+' trips × '+money(x))
    },
    bottleneck: {
      given:'There are 4,200 requests per day. Of the four seats per flight, assume 80% are usable for these trips.',
      control:'Flights per day',range:[100,1500,25],unit:count,cases:[300,900,1400],
      curve:x=>Math.min(4200,x*3.2),limit:4200/3.2,axis:'Trips served per day',scale:count,
      calc:x=>{
        const capacity=x*4*.8,served=Math.min(4200,capacity);
        return profile(n(served),'passengers served daily',
          capacity<4200 ? n(4200-capacity)+' people still need seats. More flights would help.' :
            'All 4,200 can fly. '+n(capacity-4200)+' places remain. Sales flatten from 1,313 flights.',
          [4200,capacity,served],n(x)+' × 4 × 80% = '+n(capacity));
      }
    },
    taxi: {
      given:'Value time at HK$15 a minute. A taxi costs HK$400 and takes 45 minutes. Flying costs HK$880 and takes 12 minutes plus waiting.',
      control:'Extra wait for air',range:[0,10,1],unit:min,cases:[0,1,5],
      bars:['Taxi, 45 min','Air, incl. wait'],bound:1250,scale:money,
      calc:x=>profile(x===1?'Tie':(x<1?'Air':'Taxi'),'lower door-to-door cost',
        x===1 ? 'One minute of waiting cancels the entire saving.' :
        'Flying takes '+minutes(12+x)+' and costs '+money(Math.abs(15*x-15))+(x<1?' less.':' more.'),
        [1075,1060+15*x],'880 + '+n(12+x)+' × 15 = '+n(1060+15*x))
    },
    discount: {
      given:'Cut the fare 20% from HK$500 to HK$400. Start with 100 sales and enough seats. Estimate the percentage rise in trips.',
      control:'Elasticity magnitude',range:[.5,2,.05],unit:x=>x.toFixed(x*10%1===0?1:2),cases:[.5,1,2,1.25],
      bars:['Old revenue','New revenue'],bound:56000,scale:money,
      calc:x=>profile(money(400*(100+20*x)-50000),'revenue change',
        x===1.25 ? '125 sales exactly match the original revenue. A 20% fare cut needs 25% more customers.' :
        n(100+20*x)+' sales at HK$400. That is '+(x<1.25?'below':'above')+' the 125 needed to match the original revenue.',
        [50000,400*(100+20*x)],n(100+20*x)+' × 400 − 50,000')
    },
    accept: {
      given:'Start with 4,200 daily requests. Suppose the first estimate overlooked a concern about flying. What share still want to fly?',
      control:'Share retained',range:[0,100,5],unit:pct,cases:[90,60,100],
      bars:['Potential','After acceptance'],bound:4200,scale:count,
      calc:x=>profile(n(42*x),'potential trips per day',
        (x===100?'No trips are lost.':n(4200-42*x)+' trips drop out.')+(42*x>=960?' All 960 usable seats still sell.':(' '+n(960-42*x)+' of the 960 usable seats are empty.')),
        [4200,42*x],'4,200 × '+pct(x))
    },
    shock: {
      given:'Start with 100 weekly requests and 100 places at HK$500 each. Weekly fixed costs are HK$40,000. Ignore variable costs.',
      control:'Loss of capacity',range:[0,100,5],unit:pct,cases:[0,30,50,20],
      bars:['Demand','Capacity','Served'],bound:100,scale:count,
      calc:x=>profile(money(500*(100-x)),'weekly revenue',
        x===20?'Exactly 80 sales pay the fixed bill. One more cancellation would cause a loss.':
        n(100-x)+' sales leave '+money(Math.abs(10000-500*x))+(x>20?' of fixed costs unpaid.':' after fixed costs.'),
        [100,100-x,100-x],n(100-x)+' trips × HK$500')
    },
    site: {
      given:'Each site offers 100 movements a day at HK$200 each. Daily fixed costs are HK$15,000 or HK$4,000. Ignore variable costs.',
      control:'Capacity used',range:[0,100,5],unit:pct,cases:[20,75,100],
      bars:['Fee revenue','Costly site','Cheaper site'],bound:20000,scale:money,
      calc:x=>profile(money(200*x-15000),'daily result at the HK$15k site',
        'The cheaper site '+(x===20?'breaks even.':(x<20?'loses ':'earns ')+money(Math.abs(200*x-4000))+' a day.')+' Break-even takes 20 movements versus 75.',
        [200*x,15000,4000],n(x)+' × 200 − 15,000')
    },
    downtime: {
      given:'Invest HK$10m. Before closures, annual revenue is HK$4m. Costs stay at HK$2.5m even when the site closes.',
      control:'Revenue lost',range:[0,50,2.5],unit:pct,cases:[0,20,40,37.5],
      bars:['Revenue','Cost'],bound:4,scale:millions,
      calc:x=>profile(pct(15-.4*x),'simple annual return',
        x===37.5 ? 'The HK$2.5m still earned just pays the annual costs. Nothing remains to recover the investment.' :
        (x>37.5?'Annual loss of ':'Annual surplus of ')+millions(Math.abs(1.5-.04*x))+'. A 37.5% loss of revenue wipes out the return.',
        [4-.04*x,2.5],'('+n(4-.04*x)+' − 2.5) ÷ 10')
    },
    peak: {
      given:'Two slots are available. Start with HK$100 and add HK$200 for each request per slot.',
      control:'Requests',range:[2,12,1],unit:count,cases:[2,4,8],
      curve:x=>100+100*x,axis:'Fee per slot',scale:money,
      calc:x=>profile(money(100+100*x),'fee per slot',
        (x===2 ? 'One request per slot.':n(x/2)+' requests per slot.')+' Who could switch to a quieter hour?',
        [],'100 + 200 × ('+n(x)+' ÷ 2)')
    },
    contract: {
      given:'300 missions cost HK$560k this month. Compare HK$1,000 per mission with HK$650k for readiness plus HK$200 per mission.',
      control:'Readiness deductions',range:[0,200,10],unit:k,cases:[0,150,200],
      bars:['Usage revenue','Mixed revenue','Total cost'],bound:710,scale:k,
      calc:x=>profile(k(150-x),'mixed contract result',
        'Usage alone loses HK$260k. '+(x===150?'The deduction uses up the mixed contract’s entire surplus.':x>150?'Both contracts now lose money.':'The readiness fee still covers the gap.'),
        [300,710-x,560],'710k − '+n(x)+'k − 560k')
    },
    trial: {
      given:'A late redesign costs HK$20m. A HK$5m trial can catch problems early. Each one it catches avoids the entire loss.',
      control:'Chance of redesign',range:[0,100,5],unit:pct,
      choice:[100,50],choiceLabel:'Share of problems caught',setting:'Redesign risk and detection',
      optionText:f=>f===100?'Catch all':'Catch half',
      caseText:(x,f)=>pct(x)+(f===100?' risk · all caught':' risk · half caught'),
      cases:[[40,100,'40% · all'],[40,50,'40% · half'],[25,100,'25% · all'],[50,50,'50% · half']],
      bars:['Loss avoided','Trial fee'],bound:20,scale:millions,
      calc:(x,f)=>{
        const saved=x*f/500;
        const threshold=f===100?25:50;
        const label=x===threshold?'The saving just pays for the trial.':
          (x>threshold?'The trial pays on average. ':'The fee exceeds the saving. ')+'Break-even risk is '+threshold+'%.';
        return profile(millions(saved-5),'net expected saving',label,[saved,5],
          pct(x)+' × '+pct(f)+' × 20 − 5   (HK$m)');
      }
    },
    lead: {
      given:'Each extra month in the market contributes HK$2m. Meeting requirements early costs an extra HK$15m.',
      control:'Useful lead',range:[0,12,1],unit:x=>x+' mo',cases:[12,6,8],
      bars:['Contribution','Extra cost'],bound:24,scale:millions,
      calc:x=>profile(millions(x*2-15),'net value of early entry',
        x<8 ? 'Seven months still leave a HK$1m gap. Try eight.' :
          'The eighth month takes the project past break-even.',
        [2*x,15],n(x)+' × HK$2m − HK$15m')
    },
    delay: {
      given:'One flight delays three others equally. Each minute costs those flights HK$100, HK$60 and HK$40 respectively.',
      control:'Delay per flight',range:[1,15,1],unit:min,cases:[1,5,10],
      bars:['Flight 1','Flight 2','Flight 3'],bound:1500,scale:money,
      calc:x=>profile(money(200*x),'cost to the other flights',
        'Together they lose HK$200 a minute. Who pays if the first flight causes the delay?',
        [100*x,60*x,40*x],'(100 + 60 + 40) × '+n(x))
    },
    bid: {
      given:'Each flight earns HK$2,000 and must leave HK$300 after paying the slot fee. Other costs are HK$1,200 for A and HK$600 for B.',
      control:'Slot fee',range:[0,1500,50],unit:money,cases:[500,800,1100],
      bars:['A can pay','B can pay','Slot fee'],bound:1500,scale:money,
      calc:x=>profile(x<=500?'Both':x<=1100?'B only':'Neither','can meet the target',
        'A keeps '+money(800-x)+' and B keeps '+money(1400-x)+'. Compare each with HK$300.',
        [500,1100,x], 'B keeps 1,400 − '+n(x)+' = '+(1400-x<0?'−':'')+n(Math.abs(1400-x)))
    },
    demand: {
      given:'Some of the original 300 daily buyers change their minds. Keep 256 places, a HK$400 fare and 330 operating days.',
      control:'Share still willing',range:[50,100,1],unit:pct,cases:[90,85,60,86],
      curve:x=>Math.min(3*x,256),limit:256/3,axis:'Daily trips served',scale:count,
      calc:x=>{
        const served=Math.min(3*x,256);
        return profile(revenue(served*.132),'annual revenue',
          n(3*x)+' want to fly. '+(3*x<256?n(256-served)+(served===255?' place goes unused.':' places go unused.'):n(3*x-served)+' cannot get a place.'),
          [3*x,256,served],n(served)+' × 400 × 330');
      }
    },
    quiet: {
      given:'Pay HK$3m now. Noise costs fall from HK$1.5m to HK$0.3m per year. Savings accrue evenly. Ignore discounting.',
      control:'Years',range:[1,8,.5],unit:count,cases:[5,2,2.5,3],
      bars:['No upgrade','With upgrade'],bound:12,scale:millions,
      calc:x=>profile(millions(1.2*x-3),'net saving to date',
        x<2.5?'Annual savings of HK$1.2m have yet to cover the initial cost.':
        x===2.5?'The savings exactly cover the upgrade halfway through year 3.':
          'The first 2½ years pay for the upgrade. Each extra year saves HK$1.2m.',
        [1.5*x,3+.3*x],n(x)+' × HK$1.2m − HK$3m')
    },
    carbon: {
      given:'One flight uses 50 kWh. Count another 12 kg of CO₂e for its share of aircraft, batteries and infrastructure.',
      control:'Grid intensity',range:[.1,1,.02],unit:x=>x.toFixed(2)+' kg/kWh',cases:[.8,.2,.24],
      bars:['Electricity','Embodied','Total'],bound:62,scale:x=>n(x)+' kg',
      calc:x=>profile(n(50*x+12)+' kg','CO₂e per flight',
        x===.24?'Charging and making the equipment each account for 12 kg.':
        x===.2?'From 52 to 22 kg is a 58% cut overall. The 12 kg from making the equipment stays.':
        x<.24?'Making the equipment now accounts for more than half the total.':
          'Charging accounts for more than half the total. Only this part falls with cleaner electricity.',
        [50*x,12,50*x+12],'50 × '+x.toFixed(2)+' + 12')
    },
    priority: {
      given:'100 slots per day. Each commercial flight contributes HK$400. Each public flight uses a slot and costs HK$100. No subsidy yet.',
      control:'Public flights',range:[0,100,1],unit:count,
      choice:[100,80],choiceLabel:'Commercial flights requested',setting:'Public flights and buyers',
      optionText:f=>f+' buyers',caseText:(x,f)=>n(x)+' public · '+f+' buyers',
      cases:[[20,100,'20 · busy'],[20,80,'20 · quiet'],[0,100,'0 · busy'],[80,100,'80 · busy']],
      bars:['Without priority','Public cost','Funding gap'],bound:50000,scale:money,
      calc:(x,f)=>{
        const sold=Math.min(100-x,f),lost=f-sold,cost=x*100,gap=lost*400+cost;
        return profile(money(sold*400-cost),'daily balance before fixed costs',
          (lost?lost+(lost===1?' sale lost. ':' sales lost. '):'No lost sales. ')+
          money(400*lost)+' in displaced contribution plus '+money(cost)+' in public costs.',
          [400*f,cost,gap],n(sold)+' × 400 − '+n(cost));
      }
    },
    capstone: {
      given:'Each customer books a whole flight at HK$600. Flying costs HK$100 per trip. Fixed costs are HK$40,000 per day.',
      control:'Daily slots',range:[50,120,1],unit:count,
      choice:[100,75],choiceLabel:'Flights requested per day',setting:'Daily slots and requests',
      optionText:f=>f+' requests',caseText:(x,f)=>x+' slots · '+f+' requests',
      cases:[[100,100,'100 slots'],[80,100,'80 slots'],[79,100,'79 slots'],[100,75,'75 buyers']],
      bars:['Requests','Slots','Sold'],bound:120,scale:count,
      calc:(x,f)=>{
        const sales=Math.min(x,f), margin=600-100, fixed=40000;
        const target=Math.ceil(fixed/margin);
        const buyers=Math.max(0,target-f), slots=Math.max(0,target-x);
        const extraSlots=n(slots)+(slots===1?' more slot':' more slots');
        let detail;
        if (buyers && slots) {
          detail='To sell '+n(target)+' flights and break even, find '+n(buyers)+' more buyers and secure '+extraSlots+'.';
        } else if (buyers) {
          detail='There are enough slots. Find '+n(buyers)+' more buyers to reach the '+n(target)+' flights needed to break even.';
        } else if (slots) {
          detail='There are enough buyers. Secure '+extraSlots+' to reach '+n(target)+' flights and break even.';
        } else if (sales===target) {
          detail='These '+n(target)+' flights just cover costs. Losing one flight would mean a '+money(margin)+' loss.';
        } else {
          const buffer=sales-target;
          detail=n(buffer)+(buffer===1?' flight':' flights')+' above break-even. '+
            (x>f?'All requests are served. More slots alone bring no extra fares.':'Losing one sale cuts profit by '+money(margin)+'.');
        }
        return profile(money(sales*margin-fixed),'daily operating profit',detail,
          [f,x,sales],n(sales)+' × '+n(margin)+' − '+n(fixed));
      }
    },
    connections: {
      given:'A link joins two sites. Count each pair once, even when flights run both ways. Actual routes still need permission and demand.',
      control:'Sites',range:[2,20,1],unit:count,cases:[5,6,10,20],network:true,
      calc:x=>profile(n(pairs(x)),'possible pairs',
        x===5?'The purple site adds four links. If six of the ten pairs pass screening, four are ruled out.':
        x===6?'Five new links, all in purple. The first five sites still have ten pairs among them.':
        x===20?'19 links involve the purple site. If 15% of all pairs pass screening, about 29 remain.':
          'The newest site adds '+n(x-1)+(x===2?' possible link.':' possible links.'),
        [],x+' × '+(x-1)+' ÷ 2')
    },
    exam: {
      given:'200 requests a day. Each completed flight earns HK$500 and costs HK$100 before the charge. Fixed costs are HK$40,000 per day.',
      control:'Noise charge per flight',range:[0,200,5],unit:money,
      choice:[200,160,115,114],choiceLabel:'Reliable flights per day',setting:'Charge and daily capacity',
      optionText:f=>f+' slots',caseText:(x,f)=>money(x)+' · '+f+' slots',
      cases:[[50,160,'HK$50 · 160'],[150,160,'HK$150 · 160'],[50,115,'HK$50 · 115'],[50,114,'HK$50 · 114']],
      bars:['Contribution','Fixed cost'],bound:80000,scale:money,
      calc:(x,f)=>{
        const sold=Math.min(f,200), margin=400-x, contribution=sold*margin;
        const need=Math.ceil(40000/margin), buffer=sold-need;
        const result=contribution===40000?'Exactly enough to cover fixed costs.':
          buffer<0?n(-buffer)+' more '+(buffer===-1?'sale':'sales')+' needed to break even.':
          buffer===0?'One lost flight would put the route into loss.':
          'The route can lose '+n(buffer)+(buffer===1?' flight':' flights')+' before it makes a loss.';
        return profile(money(contribution-40000),'daily operating profit',
          money(margin)+' left per flight. '+result,
          [contribution,40000],n(sold)+' × '+n(margin)+' − 40,000');
      }
    }
  };

  // SVG geometry represents the live data. Text equivalents remain outside
  // the plot for assistive technology and when motion is reduced.
  const svg = (tag, props) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg',tag);
    for (const [k,v] of Object.entries(props)) s.setAttribute(k,v);
    return s;
  };
  const drawings = {
    // The four seats in each block are capacity, including unsold seats.
    seats(target,el) {
      const label=el('div','lae-scale');
      const seatmap=svg('svg',{'aria-hidden':true,viewBox:'0 0 500 218'});
      const cells=[],groups=[];
      for(let trip=0;trip<25;trip++) {
        const g=svg('g',{transform:'translate('+((trip%5)*100)+' '+(Math.floor(trip/5)*44)+')'});
        g.append(svg('rect',{x:1,y:1,width:94,height:38,rx:9,fill:'#f0edf4'}));
        for(let s=0;s<4;s++) {
          const cell=svg('path',{d:'M1 2Q1 0 4 0H13Q16 0 16 2V17H1Z M0 19H17V23Q17 26 14 26H3Q0 26 0 23Z',
            transform:'translate('+(5+s*22)+' 7)',stroke:'none'});
          g.append(cell);
          cells.push(cell);
        }
        groups.push(g);
        seatmap.append(g);
      }
      target.append(label,seatmap);
      return (x,data,f)=>{
        const taken=Math.round(f*4*x/100);
        label.textContent=taken+' seats sold, '+(f*4-taken)+' empty';
        seatmap.setAttribute('viewBox','0 0 500 '+(Math.ceil(f/5)*44));
        groups.forEach((g,i)=>g.setAttribute('display',i<f?'inline':'none'));
        cells.forEach((c,i)=>{
          // Spread average occupancy across departures.
          const booked=Math.floor(i/4)+(i%4)*f<taken;
          c.setAttribute('fill',booked?'#006858':'#beb8c9');
        });
      };
    },
    // Constant scale. Each coloured square has area equal to a firm's
    // percentage share squared. The outside square represents 10,000.
    shares(target,el) {
      const picture=svg('svg',{viewBox:'0 0 500 278','aria-hidden':true});
      const shapes=[],labels=[];
      const palette=['#4e2673','#006858','#b05323','#315e95'];
      picture.append(svg('rect',{x:9,y:9,width:260,height:260,fill:'#f3f0f7',stroke:'#857891','stroke-width':2}));
      for(let i=0;i<4;i++) {
        const square=svg('rect',{fill:palette[i],stroke:'#fff','stroke-width':2});
        const key=svg('text',{x:310,y:67+i*53,fill:palette[i],'font-family':'inherit','font-size':34,'font-weight':650});
        shapes.push(square);
        labels.push(key);
        picture.append(square,key);
      }
      target.append(picture,el('div','lae-scale','Full square = 10,000 points'));
      return (x,data)=>{
        let left=0;
        data.values.forEach((p,i)=>{
          const s=shapes[i],w=2.6*p;
          s.setAttribute('x',9+left); s.setAttribute('y',269-w);
          s.setAttribute('width',w);s.setAttribute('height',w);
          labels[i].textContent=p?('ABCD'[i]+'   '+pct(p)):'';
          left+=w;
        });
      };
    },
    map(target,el) {
      const plan=svg('svg',{viewBox:'0 0 480 280','aria-hidden':true});
      const customers=[[28,38],[23,242],[242,18],[215,256],[451,238],[443,29]];
      const sites=[[239,137],[94,133],[239,108],[382,144]];
      const stops=sites.map(([x,y],i)=>{
        const g=svg('g',{transform:'translate('+x+' '+y+')'});
        const c=i?'#006858':'#4c276b';
        g.append(svg('circle',{r:i?19:29,stroke:c,'stroke-width':6,fill:'#fff'}),
          svg('path',{d:'M-7 -9V9M7 -9V9M-7 0H7',fill:'none',stroke:c,'stroke-width':4}));
        return g;
      });
      const legs=customers.map(([x,y])=>svg('line',{x1:x,y1:y,stroke:'#776d80','stroke-width':3,'stroke-dasharray':'6 5'}));
      const spokes=[1,3].map(i=>svg('line',{x1:sites[i][0],y1:sites[i][1],x2:sites[0][0],y2:sites[0][1],stroke:'#4c276b','stroke-width':6}));
      plan.append(...legs,...spokes,...customers.map(([cx,cy])=>svg('circle',{cx,cy,r:10,fill:'#62586a'})),...stops);
      target.append(plan,el('div','lae-scale','Illustrative access routes'));
      return x=>{
        legs.forEach((l,i)=>{
          const [a,b]=sites[[[0,0,0,0,0,0],[1,1,2,2,3,3],[1,1,0,0,3,3]][x][i]];
          l.setAttribute('x2',a);l.setAttribute('y2',b);
        });
        stops.forEach((s,i)=>s.setAttribute('display',[[0],[1,2,3],[0,1,3]][x].includes(i)?'inline':'none'));
        spokes.forEach(s=>s.setAttribute('display',x===2?'inline':'none'));
      };
    }
  };
  function network(target) {
    const map = svg('svg',{viewBox:'0 0 480 290','aria-hidden':true});
    target.append(map);
    return x => {
      const links = [], nodes = [];
      const points = Array.from({length:x},(_,i) => {
        const angle = 2*Math.PI*i/x - Math.PI/2;
        return [240+218*Math.cos(angle),145+130*Math.sin(angle)];
      });
      points.forEach(([cx,cy],i) => {
        for (let j = 0; j < i; j++) {
          const [a,b] = points[j];
          links.push(svg('line',{x1:cx,y1:cy,x2:a,y2:b,stroke:i===x-1?'#744392':'#80b9b1',
            'stroke-width':i===x-1?2.6:Math.max(.6,4-x/4),opacity:i===x-1?1:.74}));
        }
        nodes.push(svg('circle',{cx,cy,r:x>14?7:10,fill:i===x-1?'#512c77':'#006858',stroke:'#fff','stroke-width':2}));
      });
      map.replaceChildren(...links,...nodes);
    };
  }
  function curve(target,model,el,setValue,finish,comparison) {
    target.classList.add('lae-curve');
    const {range:[low,high,step],unit,scale}=model;
    const points = [[low,model.curve(low)]];
    if (model.loadFor) {
      // Breakeven falls one flight at a time. Use the actual threshold
      // for each flight, independent of the slider's five-point intervals.
      for (let n=model.curve(low)-1;n>=model.curve(high);n--) {
        points.push([model.loadFor(n),n]);
      }
      points.push([high,model.curve(high)]);
    } else {
      const samples=Math.ceil((high-low)/step*12);
      for (let i=1;i<=samples;i++) {
        const x=low+(high-low)*i/samples;
        points.push([x,model.curve(x)]);
      }
      if (model.limit) {
        points.push([model.limit,model.curve(model.limit)]);
        points.sort((a,b)=>a[0]-b[0]);
      }
    }
    const max = Math.max(...points.map(p=>p[1]));
    // A separate strip below the axis keeps each fare clear of its curve.
    // Each comparison panel already names its input above the chart.
    const baseline=comparison?241:202, peak=comparison?28:19;
    const X = v=>18+484*(v-low)/(high-low);
    const Y = v=>baseline-(baseline-peak)*v/max;
    const chart = svg('svg',{viewBox:'0 0 520 263','aria-hidden':true});
    let path = 'M'+X(points[0][0])+','+Y(points[0][1]);
    for (const [x,y] of points.slice(1)) path += model.loadFor ? 'H'+X(x)+'V'+Y(y) : 'L'+X(x)+','+Y(y);
    const dot = svg('circle',{r:10,fill:'#462368',stroke:'#fff','stroke-width':3});
    const pin = svg('line',{stroke:'#57306e','stroke-width':2,'stroke-dasharray':'6 3',y2:baseline});
    chart.append(svg('path',{d:path+'V'+baseline+'H18Z',fill:'#dbf1ea'}),
      svg('path',{d:'M18 9V'+baseline+'H506',stroke:'#716680','stroke-width':2,fill:'none'}),
      svg('path',{d:path,stroke:'#006858','stroke-width':5,fill:'none','stroke-linejoin':'round'}),pin);
    // In the price example, connect the two fares with the same revenue.
    // Use a hollow marker and a matching outlined label for the other fare.
    const twin = !comparison && model.mirror;
    function badge(other) {
      const g=svg('g',{'class':other?'lae-cursor lae-other':'lae-cursor'});
      const box=svg('rect',{rx:7,height:42,y:-21,fill:other?'white':'#492660',stroke:'#492660','stroke-width':2.5});
      const text=svg('text',{'text-anchor':'middle',y:10});
      g.append(box,text);
      chart.append(g);
      return (x,paired)=>{
        const value=unit(low+Math.round((x-low)/step)*step);
        const span=Math.max(76,26+value.length*18);
        text.textContent=value;
        box.setAttribute('width',span);
        box.setAttribute('x',-span/2);
        const left=paired && x>(high+low)/2 ? 268 : 4;
        const right=paired && x<(high+low)/2 ? 252 : 516;
        const cx=Math.max(left+span/2,Math.min(right-span/2,X(x)));
        g.setAttribute('transform','translate('+cx+' 235)');
      };
    }
    const label=!comparison && badge(false);
    const rail=twin && svg('path',{stroke:'#694088','stroke-width':2,'stroke-dasharray':'6 4',fill:'none'});
    const partner=twin && svg('circle',{r:10,stroke:'#462368',fill:'white','stroke-width':4});
    if (twin) chart.append(rail,partner);
    const otherLabel=twin && badge(true);
    if (model.limit) {
      const knee=X(model.limit);
      chart.append(svg('path',{d:'M'+knee+' '+baseline+'V'+peak+'H502',stroke:'#ab4a18',
        'stroke-width':4,fill:'none','stroke-dasharray':'8 4'}));
    }
    chart.append(dot);
    const live=!!setValue;
    if (live) {
      chart.classList.add('lae-draggable');
      const tip=svg('title',{});
      tip.textContent='Choose '+model.control.toLowerCase()+' here or use the slider below';
      chart.prepend(tip);
      let active=null;
      const take=e=>{
        const point=chart.createSVGPoint();
        point.x=e.clientX;
        point.y=e.clientY;
        const matrix=chart.getScreenCTM();
        if (!matrix) return;
        const px=point.matrixTransform(matrix.inverse()).x;
        const pos=Math.min(1,Math.max(0,(px-18)/484));
        const level=low+Math.round((high-low)*pos/step)*step;
        setValue(Math.min(high,Math.max(low,+level.toFixed(6))));
      };
      chart.addEventListener('pointerdown',e=>{
        if (!e.isPrimary||e.button!==0||active!==null) return;
        active=e.pointerId;
        chart.setPointerCapture(active);
        take(e);
      });
      chart.addEventListener('pointermove',e=>{if (active===e.pointerId) take(e)});
      chart.addEventListener('pointerup',e=>{
        if (active!==e.pointerId) return;
        active=null;
        take(e);
        finish();
      });
      chart.addEventListener('lostpointercapture',e=>{
        if (active===e.pointerId) {active=null; finish()}
      });
    }
    const legend=el('div','lae-axis');
    legend.append(el('span','',unit(low)),el('span','',live?'Drag · '+model.control:model.control),el('span','',unit(high)));
    target.append(el('p','lae-scale',model.axis+' (0 to '+scale(max)+')'),chart,legend);
    target.setAttribute('aria-label',model.axis+' from '+scale(points[0][1])+' to '+scale(points.at(-1)[1])+'. Maximum '+scale(max)+'.');
    // Move the marker along the economic curve, including the whole-flight
    // steps in breakeven volume. A drag tracks the pointer immediately.
    let cursor, pending;
    function draw(x){
      cursor=x;
      const a=X(x),b=Y(model.curve(x));
      dot.setAttribute('cx',a); dot.setAttribute('cy',b);
      pin.setAttribute('x1',a); pin.setAttribute('x2',a); pin.setAttribute('y1',b);
      const paired=twin && Math.abs(X(twin(x))-a)>=21;
      if (label) label(x,paired);
      if (twin) {
        const other=X(twin(x));
        rail.setAttribute('d',paired?'M'+a+' '+b+'H'+other+'V'+baseline:'');
        partner.setAttribute('cx',other); partner.setAttribute('cy',b);
        partner.setAttribute('visibility',paired?'visible':'hidden');
        if (paired) otherLabel(twin(x),true);
        chart.querySelector('.lae-other').setAttribute('visibility',paired?'visible':'hidden');
      }
    }
    return (x,data,f,animate)=>{
      cancelAnimationFrame(pending);
      const distance=x-cursor;
      if (!animate || !distance || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        draw(x);
        return;
      }
      const start=performance.now();
      const stepFrame=now=>{
        if (!target.isConnected) return;
        const t=Math.min(1,Math.max(0,(now-start)/390));
        draw(x-distance*(1-t)**3);
        if (t<1) pending=requestAnimationFrame(stepFrame);
      };
      pending=requestAnimationFrame(stepFrame);
    };
  }
  // Each segment starts where the previous one ended. Money can cross zero.
  function cascade(target,model,el) {
    const [min,max] = model.bounds, span=max-min;
    target.classList.add('lae-series','lae-cascade');
    target.style.setProperty('--origin',(-min/span*100)+'%');
    const rows=model.bars.map((name,i)=>{
      const row=el('div','lae-measure');
      const amount=el('b'), mark=el('span','lae-fill'), strip=el('span','lae-track');
      strip.setAttribute('aria-hidden','true');
      strip.append(mark);
      row.append(el('span','',name),amount,strip);
      target.append(row);
      return {mark,amount};
    });
    return (x,data)=>model.intervals(x).forEach(([a,b,val],i)=>{
      const low=Math.min(a,b), value=val??Math.abs(b-a);
      rows[i].mark.style.setProperty('--begin',((low-min)/span*100)+'%');
      rows[i].mark.style.setProperty('--ratio',Math.abs(a-b)/span);
      rows[i].mark.toggleAttribute('data-loss',value<0);
      rows[i].amount.textContent=model.scale(value);
      rows[i].amount.toggleAttribute('data-loss',value<0);
    });
  }
  function bars(target,model,el) {
    target.classList.add('lae-series');
    if (model.signed) target.classList.add('lae-signed');
    const marks=model.bars.map((label,i)=>{
      const row=el('div','lae-measure');
      const value=el('b'), fill=el('span','lae-fill'), track=el('span','lae-track');
      track.setAttribute('aria-hidden','true');
      track.append(fill);
      if (model.targets) {
        const reference=el('span','lae-reference-tick');
        reference.style.left=(100*model.targets[i]/model.bound)+'%';
        track.append(reference);
      }
      row.append(el('span','',label),value,track);
      target.append(row);
      return {value,fill};
    });
    return (x,data)=>marks.forEach(({value,fill},i)=>{
      value.textContent=model.scale(data.values[i]);
      const fraction=data.values[i]/model.bound;
      if(model.signed) fill.toggleAttribute('data-loss',fraction<0);
      fill.style.setProperty('--ratio',Math.min(1,Math.abs(fraction))*(model.signed ? .5 : 1));
    });
  }
  // A comparison keeps the first case fixed. Both plots come from the
  // same calculator and use the same units and domains as the live view.
  function makePlot(node, model, el, setValue, finish, comparison=false) {
    if (model.drawing) return drawings[model.drawing](node,el);
    if (model.network) return network(node);
    if (model.curve) return curve(node,model,el,setValue,finish,comparison);
    if (model.intervals) return cascade(node,model,el);
    return bars(node,model,el);
  }

  window.laeExperiments = (name,state,el,fit,prompt,guide,notify,describeCase) => {
    const model=models[name];
    if (!model) return;
    const root=el('div','lae-experiment');
    root.dataset.model=name;
    const intro=el('p','lae-given',model.given);
    intro.prepend(el('b','','Example. '));
    const main=el('div','lae-result'), plot=el('div','lae-plot'), caption=el('div','lae-reading');
    const headline=el('strong'), label=el('b'), detail=el('span');
    const working=el('div','lae-live-sum lae-run');
    caption.setAttribute('role','status');
    caption.setAttribute('aria-atomic','true');
    caption.append(headline,label,working,detail);
    main.append(plot,caption);
    function setOnPlot(x) {
      if (x!==state.x) change(x,state.f,false);
    }
    const redraw=makePlot(plot,model,el,setOnPlot,fit);

    // A question is an alternative view of this one slide. Hide both the
    // plotted answer and its text equivalent until the presenter reveals it.
    const question=el('div','lae-prediction');
    const inputSummary=el('strong'), setting=el('span');
    const conditions=el('div','lae-assumption');
    conditions.setAttribute('aria-live','polite');
    conditions.append(setting,inputSummary);
    // A site map is evidence for a discussion. Show it with the question.
    const map=model.drawing==='map' ? el('div','lae-plot lae-question-map') : null;
    const drawMap=map && makePlot(map,model,el);
    if (map) conditions.append(map);
    question.append(conditions,el('p','',prompt));
    const resultSwitch=el('button','lae-reveal');
    resultSwitch.setAttribute('aria-keyshortcuts','A');
    resultSwitch.title='Ask the question or reveal the result (A)';
    const compare=el('button','lae-compare','Compare');
    compare.setAttribute('aria-keyshortcuts','C');
    compare.title='Keep this case and try another beside it (C)';
    const both=el('div','lae-comparison');
    const controls=el('div','lae-lab-controls');
    const switches=el('div','lae-presets');
    switches.setAttribute('role','group');
    switches.setAttribute('aria-label',model.control);
    let input, value, select;
    const choices=model.options ? model.options.map((t,i)=>[i,undefined,t]) :
      model.cases.map(c=>Array.isArray(c)?c:[c,undefined,model.unit(c)]);
    const buttons=[];
    const inputText=(x,f)=>model.options ? model.options[x] : (model.caseText ? model.caseText(x,f) : model.unit(x));
    let asking=!!(guide && prompt), pair=null;
    function comparisonColumn(fixed) {
      const column=el('div','lae-scenario');
      const caseName=el('b','lae-case-name');
      const result=el('strong','lae-case-value'), unit=el('span','lae-case-unit');
      const picture=el('div','lae-plot');
      const marks=makePlot(picture,model,el,fixed?null:setOnPlot,fit,true);
      const header=el('div','lae-case-caption');
      const tag=el('span','lae-case-tag',fixed?'Start':'Try');
      tag.setAttribute('aria-hidden','true');
      header.append(tag,caseName);
      column.append(header,picture,result,unit);
      column.setAttribute('role','group');
      column.setAttribute('aria-label',fixed?'Reference case':'Case you can change');
      if (!fixed) {
        column.setAttribute('aria-live','polite');
        column.setAttribute('aria-atomic','true');
      }
      both.append(column);
      return (x,f,data,animate)=>{
        caseName.textContent=inputText(x,f);
        result.textContent=data.value;
        result.toggleAttribute('data-loss',data.value.startsWith('−'));
        unit.textContent=data.label;
        marks(x,data,f,animate);
        // Reading pages can explain each result below the controls. The
        // projector just needs the two charts and the totals.
        describeCase?.(fixed,caseName.textContent,data);
      };
    }
    function display() {
      main.hidden=asking || !!pair;
      question.hidden=!asking;
      both.hidden=!pair;
      compare.hidden=asking;
      resultSwitch.hidden=!prompt || !guide || !!pair;
      resultSwitch.textContent=asking?'Show result':'Ask again';
      compare.setAttribute('aria-pressed',String(!!pair));
      compare.textContent=pair?'Done':'Compare';
      compare.title=pair?'Return to the current case (C)':'Keep this case and try another beside it (C)';
      root.toggleAttribute('data-asking',asking);
      root.toggleAttribute('data-comparing',!!pair);
    }
    function change(x,f,adjust) {
      state.x=x;
      state.f=f;
      const data=model.calc(x,f);
      if (asking) {
        setting.textContent=model.setting || model.control;
        inputSummary.textContent=inputText(x,f);
        if (drawMap) drawMap(x,data,f,false);
      } else if (pair) {
        pair.live(x,f,data,adjust);
      } else {
        headline.textContent=data.value;
        headline.toggleAttribute('data-loss',data.value.startsWith('−'));
        label.textContent=data.label;
        working.hidden=!data.work;
        working.textContent=data.work || '';
        detail.textContent=data.detail;
        redraw(x,data,f,adjust);
      }
      if (input) {
        input.value=x;
        input.setAttribute('aria-valuetext',model.unit(x));
        value.textContent=model.unit(x);
      }
      if (select) select.value=f;
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(choices[i][0]===x&&choices[i][1]===f)));
      const space=root.closest('.lae-slide-space');
      if (adjust || (space && root.isConnected && (root.offsetHeight >= space.clientHeight || root.scrollWidth>root.clientWidth+1 || caption.scrollWidth>caption.clientWidth+1))) fit();
    }
    function refresh() {
      display();
      change(state.x,state.f,false);
      fit();
      notify();
    }
    resultSwitch.addEventListener('click',()=>{
      asking=!asking;
      refresh();
    });
    compare.addEventListener('click',()=>{
      if (pair) {
        pair=null;
        both.replaceChildren();
      } else {
        pair={fixed:comparisonColumn(true),live:comparisonColumn(false)};
        pair.fixed(state.x,state.f,model.calc(state.x,state.f),false);
        // Begin with a real contrast, even if the slider was between presets.
        const pos=choices.findIndex(([x,f])=>state.x===x && state.f===f);
        [state.x,state.f]=choices[(pos+1)%choices.length];
      }
      refresh();
    });
    if (!model.options) {
      input=el('input');
      input.type='range';
      [input.min,input.max,input.step]=model.range;
      input.setAttribute('aria-label',model.control);
      value=el('b','lae-setting');
      const control=el('label','lae-knob');
      control.append(el('span','',model.control),input,value);
      controls.append(control);
      input.addEventListener('input',()=>change(+input.value,state.f,false));
      input.addEventListener('change',fit);
      if (model.choice) {
        select=el('select');
        select.setAttribute('aria-label',model.choiceLabel);
        for (const v of model.choice) select.add(new Option(model.optionText(v),v));
        select.addEventListener('change',()=>change(state.x,+select.value,true));
        switches.append(select);
      }
    }
    for (const [x,f,t] of choices) {
      const button=el('button','lae-preset',t);
      button.setAttribute('aria-keyshortcuts',String(buttons.length+1));
      button.title = 'Use this example (' + (buttons.length+1) + ')';
      button.addEventListener('click',()=>change(x,f,true));
      switches.append(button);
      buttons.push(button);
    }
    const modes=el('div','lae-modes');
    modes.append(resultSwitch,compare);
    switches.append(modes);
    controls.append(switches);
    root.append(intro,question,main,both,controls);
    display();
    change(state.x??choices[0][0],state.f??choices[0][1],false);
    return root;
  };
})();

