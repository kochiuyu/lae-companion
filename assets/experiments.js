/* Classroom what-if examples. All amounts and rates are assumptions from
   the linked lessons. A preset restores the case used by an exercise. */
(() => {
  'use strict';
  if (!document.body.matches('.page-week, .page-orient')) return;
  const format = new Intl.NumberFormat('en-HK',{maximumFractionDigits:2});
  const n = x => format.format(Math.abs(x) < .000001 ? 0 : x);
  const money = x => (x < -.000001 ? '−' : '') + 'HK$' + n(Math.abs(x));
  const millions = x => money(x) + 'm';
  const k = x => money(x) + 'k';
  const pct = x => (x < -.000001 ? '−' : '') + n(Math.abs(x)) + '%';
  const min = x => n(x) + ' min';
  const pairs = x => x*(x-1)/2;
  const count = x => n(x);
  const profile = (value, label, detail, values) => ({value,label,detail,values});
  const models = {
    discountRate: {
      given:'Invest HK$50m today. Net receipts are HK$10m, HK$40m and HK$50m in years 1, 2 and 3.',
      control:'Discount rate',range:[0,40,1],unit:pct,cases:[10,0,25,40],
      bars:['Year 1 PV','Year 2 PV','Year 3 PV'],bound:50,scale:millions,
      calc:x=>{
        const values=[10,40,50].map((v,i)=>v/(1+x/100)**(i+1));
        const pv=values.reduce((a,b)=>a+b,0);
        return profile(millions(pv-50),'net present value',millions(pv)+' present value of receipts less the initial HK$50m.',values);
      }
    },
    lease: {
      given:'Monthly lease HK$300k. Operator revenue HK$250k. Owner incurs HK$150k. Vary the amount actually paid.',
      control:'Payment this month',range:[0,300,10],unit:k,cases:[300,250,150],
      bars:['Operator balance','Owner balance'],bound:250,signed:true,scale:k,
      calc:x=>profile(k(300-x),'unpaid rent',
        'A missed payment leaves an obligation. How much could the owner recover?',[250-x,x-150])
    },
    coordination: {
      given:'Daily coordination costs HK$30 per flight, or HK$12,000 for the digital system plus HK$3 per flight.',
      control:'Operations per day',range:[100,2000,25],unit:count,cases:[1000,425,450],
      bars:['Current process','Digital system'],bound:60000,scale:money,
      calc:x=>profile(money(27*x-12000),'daily saving with digital',
        'Over 30 days the difference is '+money(30*(27*x-12000))+'. Assume the same service quality.',[30*x,12000+3*x])
    },
    monte: {
      given:'Monte Carlo draws one year at a time. Strong +HK$5m (20%), base +HK$3m (50%), weak −HK$1m (30%).',
      control:'Sample size',options:['10 draws','100 draws','1,000 draws','10,000 draws'],
      bars:['Strong +HK$5m','Base +HK$3m','Weak −HK$1m'],bound:100,scale:pct,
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
          n(weak)+' losses in '+n(years)+' draws. Mean profit '+millions((5*strong+3*base-weak)/years)+'.',
          counts.map(v=>100*v/years));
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
      given:'Spend HK$50m to receive HK$100m on success or zero on failure. A HK$5m study reveals the outcome first.',
      control:'Chance of success',range:[0,100,5],unit:pct,cases:[50,90,100],
      bars:['Commit now','Study first'],signed:true,bound:50,scale:millions,
      calc:x=>profile(millions(45-x/2),'expected gain over committing now',
        x<10 ? 'Both options lose money on average. What if you can walk away at no cost?' :
          'The study lets you invest only after good news. Would its value cover a delay?',[x-50,x/2-5])
    },
    wait: {
      given:'Airport to Central. A 10-minute flight competes with a 45-minute trip. Time is worth HK$1,000/hour.',
      control:'Boarding and waiting', range:[0,35,1], unit:min, cases:[5,25,35],
      bars:['Alternative','Air wait','Flight','Time saved'], bounds:[0,45], scale:min,
      intervals:x=>[[0,45],[0,x],[x,x+10],[x+10,45]],
      calc:x=>profile(money(Math.round((35-x)*1000/60)),'value of time saved',
        (10+x)+' min by air. '+n(35-x)+' min saved × HK$1,000 ÷ 60.')
    },
    ticket: {
      given:'For this separate fare split, partners receive HK$200 and the operator spends another HK$70 per ticket.',
      control:'Fare', range:[200,350,5], unit:money, cases:[300,270,250],
      bars:['Fare','Partners','Own costs','Margin'], bounds:[-70,350], scale:money,
      intervals:x=>[[0,x],[x-200,x],[x-270,x-200],[0,x-270,x-270]],
      calc:x=>profile(money(x-270),'operator margin',money(x-200)+' remains after paying partners.')
    },
    seats: {
      given:'Four seats per flight. Daily cost is HK$10,000 plus HK$100 per flight.',
      control:'Average load', range:[25,100,5], unit:pct, cases:[[50,10,'10 flights at 50%'],[80,25,'25 flights at 80%']],
      choice:[10,25], choiceLabel:'Flights per day',
      drawing:'seats',
      calc:(x,f)=>{
        const p=f*4*x/100;
        return profile(money((10000+100*f)/p),'cost per passenger',money(10000/p)+' fixed + '+money(100*f/p)+' variable per passenger on average.');
      }
    },
    market: {
      given:'Market concentration on one delivery corridor. Square each percentage share and sum the results.',
      control:'Market shares', options:['4 equal','2 equal','80 / 20','Monopoly'],
      drawing:'shares',
      calc:x=>{
        const v=[[25,25,25,25],[50,50,0,0],[80,20,0,0],[100,0,0,0]][x];
        return profile(n(v.reduce((a,b)=>a+b*b,0)),'HHI',v.filter(Boolean).map(a=>a+'²').join(' + '),v);
      }
    },
    rent: {
      given:'A rooftop pad costs HK$1 million per 30-day month. Each flight adds HK$50.',
      control:'Flights per day',range:[20,200,10],unit:count,cases:[20,100,200],
      curve:x=>1000000/(30*x)+50,axis:'Average cost per flight',scale:x=>money(Math.round(x)),
      calc:x=>profile(money(Math.round(1000000/(30*x)+50)),'average cost per flight',
        money(Math.round(1000000/(30*x)))+' rent per flight + HK$50')
    },
    cask: {
      given:'Four seats, 10 km per trip and HK$12,000 in daily operating costs.',
      control:'Trips per day',range:[10,50,5],unit:count,cases:[10,25,50],
      curve:x=>300/x,axis:'Cost per available seat-km',scale:money,
      calc:x=>profile(money(300/x),'per available seat-km',n(40*x)+' seat-km per day. One seat over 10 km costs '+money(3000/x)+'.')
    },
    load: {
      given:'Four seats at HK$500 each. Fixed cost is HK$20,000/day. Each flight costs another HK$100.',
      control:'Average load',range:[25,100,5],unit:pct,cases:[40,60,90],
      curve:x=>Math.ceil(20000/(20*x-100)),axis:'Breakeven flights per day',scale:count,stepped:true,
      calc:x=>profile(n(Math.ceil(20000/(20*x-100))),'flights per day to break even',
        n(.04*x)+' paying passengers on average. Contribution is '+money(20*x-100)+' per flight.')
    },
    weather: {
      given:'50 missions per open day at HK$500 each. Cost is HK$100 per mission plus HK$600k per month.',
      control:'Open days out of 30',range:[10,30,1],unit:count,cases:[30,25,20],
      bars:['Usage fees','Commitment','Total cost'],bound:750,scale:k,
      calc:x=>profile(k(20*x-600),'usage contract result', 'With a HK$750k commitment the result is '+k(150-5*x)+' before credits.',[25*x,750,600+5*x])
    },
    price: {
      given:'Demand is 8,000 − 8 × fare. Every requested trip can be served.',
      control:'Fare',range:[0,1000,25],unit:money,cases:[300,500,700],
      curve:x=>x*(8000-8*x)/1e6,axis:'Revenue',scale:millions,
      calc:x=>profile(millions(x*(8000-8*x)/1e6),'revenue',n(8000-8*x)+' trips × '+money(x)+'. Costs still matter for profit.')
    },
    bottleneck: {
      given:'20,000 × 60% × 35% = 4,200 potential passengers per day. Four seats per flight at 80% load.',
      control:'Flights per day',range:[100,1500,25],unit:count,cases:[300,900,1400],
      curve:x=>Math.min(4200,x*3.2),axis:'Trips served per day',scale:count,
      calc:x=>profile(n(Math.min(x*3.2,4200)),'passengers served daily',n(x)+' flights × 4 seats × 80% = '+n(x*3.2)+' places. '+(x*3.2<4200?'Capacity limits trips.':'Demand limits trips.'),[4200,x*3.2,Math.min(x*3.2,4200)])
    },
    taxi: {
      given:'Time is worth HK$15/min. Taxi takes 45 min and costs HK$350 + HK$50. Air takes 12 min plus waiting and costs HK$800 + HK$80.',
      control:'Extra wait for air',range:[0,10,1],unit:min,cases:[0,1,5],
      bars:['Taxi, 45 min','Air, incl. wait'],bound:1250,scale:money,
      calc:x=>profile(x===1?'Tie':(x<1?'Air':'Taxi'),'lower generalized cost', 'Air takes '+(12+x)+' min. The cost gap is '+money(Math.abs(15*x-15))+'.',[1075,1060+15*x])
    },
    discount: {
      given:'A 20% fare cut takes HK$500 to HK$400. Start with 100 trips. Assume enough capacity.',
      control:'Elasticity magnitude',range:[.5,2,.1],unit:x=>x.toFixed(1),cases:[.5,1,2],
      bars:['Old revenue','New revenue'],bound:56000,scale:money,
      calc:x=>profile(money(400*(100+20*x)-50000),'revenue change',n(100+20*x)+' trips at HK$400 using the linear approximation.',[50000,400*(100+20*x)])
    },
    accept: {
      given:'Start with 4,200 potential trips per day. Treat acceptance as an explicit assumption.',
      control:'Share retained',range:[0,100,5],unit:pct,cases:[90,60,100],
      bars:['Potential','After acceptance'],bound:4200,scale:count,
      calc:x=>profile(n(42*x),'adjusted trips per day','4,200 × '+pct(x)+'. What local evidence supports that assumption?',[4200,42*x])
    },
    shock: {
      given:'A normal week has 100 trips at HK$500. Demand stays at 100. Only capacity changes.',
      control:'Loss of capacity',range:[0,100,5],unit:pct,cases:[0,30,50],
      bars:['Demand','Capacity','Served'],bound:100,scale:count,
      calc:x=>profile(money(500*(100-x)),'weekly revenue',n(100-x)+' trips × HK$500',[100,100-x,100-x])
    },
    site: {
      given:'Up to 100 movements a day at HK$200 each. Ignore variable facility cost.',
      control:'Capacity used',range:[0,100,5],unit:pct,cases:[20,75,100],
      bars:['Fee revenue','Costly site','Cheaper site'],bound:20000,scale:money,
      calc:x=>profile(money(200*x-15000),'daily result at the costly site','Cheaper site result is '+money(200*x-4000)+' per day.',[200*x,15000,4000])
    },
    downtime: {
      given:'Investment HK$10m. Annual revenue before disruption is HK$4m. Annual cost stays at HK$2.5m.',
      control:'Revenue lost',range:[0,50,5],unit:pct,cases:[0,20,40],
      bars:['Revenue','Cost'],bound:4,scale:millions,
      calc:x=>profile(pct(15-.4*x),'simple annual return',millions(1.5-.04*x)+' surplus ÷ HK$10m investment.',[4-.04*x,2.5])
    },
    peak: {
      given:'Two slots are available. The example fee is HK$100 plus HK$200 times requests per slot.',
      control:'Requests',range:[2,12,1],unit:count,cases:[2,4,8],
      curve:x=>100+100*x,axis:'Fee per slot',scale:money,
      calc:x=>profile(money(100+100*x),'fee per slot',n(x/2)+' requests per slot. Which users can reschedule?')
    },
    contract: {
      given:'300 missions cost HK$560k. Compare HK$1,000 per mission with HK$650k for readiness plus HK$200 per mission.',
      control:'Readiness deductions',range:[0,200,10],unit:k,cases:[0,150,200],
      bars:['Usage revenue','Mixed revenue','Total cost'],bound:710,scale:k,
      calc:x=>profile(k(150-x),'mixed contract result','The usage contract loses HK$260k. Who bears the demand risk?',[300,710-x,560])
    },
    trial: {
      given:'A redesign costs HK$20m. A HK$5m trial would detect the problem before investment.',
      control:'Chance of redesign',range:[0,100,5],unit:pct,cases:[40,25,10],
      bars:['Expected loss','Trial cost'],bound:20,scale:millions,
      calc:x=>profile(millions(x*.2-5),'net expected saving',pct(x)+' × HK$20m − HK$5m. What if the trial misses the issue?',[x*.2,5])
    },
    lead: {
      given:'Each useful month of early entry earns HK$2m in contribution. Extra compliance costs HK$15m.',
      control:'Useful lead',range:[0,12,1],unit:x=>x+' mo',cases:[12,6,8],
      bars:['Contribution','Extra cost'],bound:24,scale:millions,
      calc:x=>profile(millions(x*2-15),'net value of earlier entry',x+(x===1?' month':' months')+' × HK$2m − HK$15m',[2*x,15])
    },
    delay: {
      given:'Three flights lose HK$100, HK$60 and HK$40 per minute of delay.',
      control:'Delay per flight',range:[1,15,1],unit:min,cases:[1,5,10],
      bars:['Flight 1','Flight 2','Flight 3'],bound:1500,scale:money,
      calc:x=>profile(money(200*x),'cost to other flights','HK$200 per minute across all three flights.',[100*x,60*x,40*x])
    },
    bid: {
      given:'Each operator earns HK$2,000 and needs HK$300 contribution. A spends HK$1,200 and B spends HK$600.',
      control:'Slot fee',range:[0,1500,50],unit:money,cases:[500,800,1100],
      bars:['A can pay','B can pay','Slot fee'],bound:1500,scale:money,
      calc:x=>profile(x<=500?'Both':x<=1100?'B only':'Neither','can meet the target','After the fee, A keeps '+money(800-x)+' and B keeps '+money(1400-x)+'.',[500,1100,x])
    },
    demand: {
      given:'300 potential trips a day. Reliable capacity is 256. Fare HK$400, with 330 operating days.',
      control:'Acceptance',range:[50,100,1],unit:pct,cases:[90,85,60],
      curve:x=>Math.min(3*x,256),axis:'Daily trips served',scale:count,
      calc:x=>profile(millions(Math.min(3*x,256)*.132),'annual revenue',n(3*x)+' wanted, '+n(Math.min(3*x,256))+' served daily. '+(3*x<256?'Demand limits sales.':'Capacity limits sales.'),[3*x,256,Math.min(3*x,256)])
    },
    quiet: {
      given:'An upgrade costs HK$3m. Annual noise costs fall from HK$1.5m to HK$0.3m. Ignore discounting.',
      control:'Years',range:[1,8,1],unit:count,cases:[5,2,3],
      bars:['No upgrade','With upgrade'],bound:12,scale:millions,
      calc:x=>profile(millions(1.2*x-3),'cumulative saving','Each year saves HK$1.2m before recovering the upfront cost.',[1.5*x,3+.3*x])
    },
    carbon: {
      given:'Each operation uses 50 kWh. Allocate another 12 kg CO₂e for aircraft, batteries and infrastructure.',
      control:'Grid intensity',range:[.1,1,.1],unit:x=>x.toFixed(1)+' kg/kWh',cases:[.8,.2],
      bars:['Electricity','Embodied','Total'],bound:62,scale:x=>n(x)+' kg',
      calc:x=>profile(n(50*x+12)+' kg','CO₂e per operation','50 kWh × '+x.toFixed(1)+' kg CO₂e/kWh + 12 kg',[50*x,12,50*x+12])
    },
    priority: {
      given:'100 daily slots. Each commercial flight contributes HK$400. A public flight costs HK$100 and earns no fee.',
      control:'Priority slots',range:[0,100,5],unit:count,cases:[20,0,50],
      bars:['Commercial','Public cost'],bound:40000,scale:money,
      calc:x=>profile(money(40000-500*x),'daily result before fixed cost',money(500*x)+' below the all-commercial case.',[400*(100-x),100*x])
    },
    capstone: {
      given:'Demand is 100 flights per day at HK$600. Variable cost HK$100 per flight. Fixed cost HK$40,000 a day.',
      control:'Flight capacity per day',range:[50,120,1],unit:count,cases:[100,80,79,60],
      bars:['Demand','Capacity','Served'],bound:120,scale:count,
      calc:x=>profile(money(Math.min(x,100)*500-40000),'daily operating profit',n(Math.min(x,100))+' flights × HK$500 − HK$40,000',[100,x,Math.min(100,x)])
    },
    connections: {
      given:'Count each possible pair of sites once. A route still needs demand, permission and capacity.',
      control:'Sites',range:[2,20,1],unit:count,cases:[5,10,20],network:true,
      calc:x=>profile(n(pairs(x)),'possible pairs',x+' × '+(x-1)+' ÷ 2'+(x===5?'. Suppose 6 pass screening.':x===20?'. At 15%, about 29 pass.':'. Which would pass screening?'))
    },
    exam: {
      given:'Demand is 200 flights. Capacity is 160. Fare HK$500, variable cost HK$100 and fixed cost HK$40,000/day.',
      control:'Noise charge per flight',range:[0,200,10],unit:money,cases:[50,0,150],
      bars:['Contribution','Fixed cost'],bound:64000,scale:money,
      calc:x=>profile(money(160*(400-x)-40000),'daily operating profit', '160 flights × '+money(400-x)+' − HK$40,000',[160*(400-x),40000])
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
  function curve(target,model,el) {
    target.classList.add('lae-curve');
    const {range:[low,high,step],unit,scale}=model;
    const points = [];
    const samples=(high-low)/step*(model.stepped?1:12);
    for (let i=0;i<=samples;i++) {
      const x=low+(high-low)*i/samples;
      points.push([x,model.curve(x)]);
    }
    const max = Math.max(...points.map(p=>p[1]));
    const X = v=>18+484*(v-low)/(high-low);
    const Y = v=>241-213*v/max;
    const chart = svg('svg',{viewBox:'0 0 520 263','aria-hidden':true});
    let path = 'M'+X(points[0][0])+','+Y(points[0][1]);
    for (const [x,y] of points.slice(1)) path += model.stepped ? 'H'+X(x)+'V'+Y(y) : 'L'+X(x)+','+Y(y);
    const dot = svg('circle',{r:10,fill:'#462368',stroke:'#fff','stroke-width':3});
    const pin = svg('line',{stroke:'#57306e','stroke-width':2,'stroke-dasharray':'6 3',y2:241});
    chart.append(svg('path',{d:'M18 15V241H506',stroke:'#716680','stroke-width':2,fill:'none'}),
      svg('path',{d:path+'V241H18Z',fill:'#dbf1ea'}),
      svg('path',{d:path,stroke:'#006858','stroke-width':5,fill:'none','stroke-linejoin':'round'}),pin,dot);
    const legend=el('div','lae-axis');
    legend.append(el('span','',unit(low)),el('span','',model.control),el('span','',unit(high)));
    target.append(el('p','lae-scale',model.axis+' (0 to '+scale(max)+')'),chart,legend);
    target.setAttribute('aria-label',model.axis+' from '+scale(points[0][1])+' to '+scale(points.at(-1)[1])+'. Maximum '+scale(max)+'.');
    // Move the marker along the economic curve, including the whole-flight
    // steps in breakeven volume. A drag tracks the pointer immediately.
    let cursor, pending;
    function draw(x){
      cursor=x;
      const v=model.stepped ? low+Math.floor((x-low)/step)*step : x;
      const a=X(x),b=Y(model.curve(v));
      dot.setAttribute('cx',a); dot.setAttribute('cy',b);
      pin.setAttribute('x1',a); pin.setAttribute('x2',a); pin.setAttribute('y1',b);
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
    const marks=model.bars.map(label=>{
      const row=el('div','lae-measure');
      const value=el('b'), fill=el('span','lae-fill'), track=el('span','lae-track');
      track.setAttribute('aria-hidden','true');
      track.append(fill);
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
  function makePlot(node, model, el) {
    if (model.drawing) return drawings[model.drawing](node,el);
    if (model.network) return network(node);
    if (model.curve) return curve(node,model,el);
    if (model.intervals) return cascade(node,model,el);
    return bars(node,model,el);
  }

  window.laeExperiments = (name,state,el,fit,prompt,guide,notify) => {
    const model=models[name];
    if (!model) return;
    const root=el('div','lae-experiment');
    root.dataset.model=name;
    const intro=el('p','lae-given',model.given);
    intro.prepend(el('b','','Example. '));
    const main=el('div','lae-result'), plot=el('div','lae-plot'), caption=el('div','lae-reading');
    const headline=el('strong'), label=el('b'), detail=el('span');
    caption.setAttribute('role','status');
    caption.setAttribute('aria-atomic','true');
    caption.append(headline,label,detail);
    main.append(plot,caption);
    const redraw=makePlot(plot,model,el);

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
    const inputText=(x,f)=>model.options ? model.options[x] : (model.choice ? f+' flights · '+model.unit(x) : model.unit(x));
    let asking=!!(guide && prompt), pair=null;
    function comparisonColumn(fixed) {
      const column=el('div','lae-scenario');
      const caseName=el('b','lae-case-name');
      const result=el('strong','lae-case-value'), unit=el('span','lae-case-unit');
      const picture=el('div','lae-plot');
      const marks=makePlot(picture,model,el);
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
        setting.textContent=model.choice ? 'Flights and load' : model.control;
        inputSummary.textContent=inputText(x,f);
        if (drawMap) drawMap(x,data,f,false);
      } else if (pair) {
        pair.live(x,f,data,adjust);
      } else {
        headline.textContent=data.value;
        headline.toggleAttribute('data-loss',data.value.startsWith('−'));
        label.textContent=data.label;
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
      if (adjust) fit();
      else if (root.isConnected && (root.offsetHeight >= root.closest('.lae-slide-space').clientHeight || root.scrollWidth>root.clientWidth+1)) fit();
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
        for (const v of model.choice) select.add(new Option(v+' flights/day',v));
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
