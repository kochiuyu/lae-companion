/* The cases are teaching examples. Each changes one input while holding
   the other assumptions fixed. Both the steps and the comparison use the
   same arithmetic. Keep monetary amounts in the unit named on the field. */
(() => {
  'use strict';
  const study=window.laeStudy;
  const num=n=>Number(n.toFixed(8)).toLocaleString('en-HK',{maximumFractionDigits:6}).replace('-','−');
  const dollars=n=>(n<0?'−':'')+'HK$'+num(Math.abs(n));
  const millions=n=>dollars(n)+(n===0?'':'m');
  const step=(prompt,unit,value,hint,working,mistakes={})=>({
    prompt,unit,value:String(+value.toFixed(8)),hint,working,
    mistakes:Object.fromEntries(Object.entries(mistakes).filter(([key])=>+key!==+value.toFixed(8)))
  });
  const choice=(prompt,options,answer,result,reason,review)=>({prompt,options,answer,result,reason,review});
  function wait(t) {
    const trainTime=48, airTime=20+t, saved=trainTime-airTime;
    const ceiling=100+5*saved, diff=ceiling-175;
    return {
      intro:'A traveller values time at HK$5 a minute. Compare both trips from the same door to the same destination.',
      facts:[['Train','HK$100 · 48 min'],['Air ticket','HK$175'],['Air trip','20 min plus the wait']],
      art:['journey',t,trainTime,airTime],
      steps:[
        step('How many minutes does the air trip save?','minutes',saved,
          'Include the wait in the air journey. Then take this total from the train time.',
          '48 − (20 + '+t+') = '+saved+' minutes saved.',
          {28:'That saving leaves out the wait. The traveller pays for that time too.',[airTime]:'That is the length of the air journey. Compare it with 48 minutes.'}),
        step('What is the highest air fare that would tie with the train?','HK$',ceiling,
          'Value each minute saved, then add that value to the train fare.',
          'HK$100 + '+saved+' × HK$5 = '+dollars(ceiling)+'.',
          {[saved*5]:'You found the extra fare the traveller would pay. Add the price of the train ticket.',175:'That is the fare on offer. Find the price that would make the two trips equally costly.'})
      ],
      decision:choice('At the advertised HK$175, which journey has the lower total cost?',
        ['Take the train','Take the air service','Both cost the same'],diff<0?0:diff>0?1:2,
        diff<0?'Train costs less':diff>0?'Air costs less':'Same total cost',
        'The train costs HK$340 including time. Air costs '+dollars(175+5*airTime)+'. '+
          (diff===0?'The time saved exactly pays for the higher fare.':'The difference is '+dollars(Math.abs(diff))+' after valuing the time.'),
        'Compare the advertised fare with the ceiling you just calculated. A fare below the ceiling favours air.')
    };
  }

  function shares(a) {
    const c=10,b=100-a-c,hhi=a*a+b*b+c*c,reference=4600,delta=hhi-reference;
    return {
      intro:'Three operators serve a route. Firm C holds 10% of sales. Compare this route with a second route whose HHI is 4,600.',
      facts:[['Firm A',a+'%'],['Firm B','All remaining sales'],['Firm C','10%']],
      art:['shares',a,b,c],
      steps:[
        step('What percentage of sales belongs to B?','%',b,
          'All three firms together make 100% of sales.',
          '100% − '+a+'% − 10% = '+b+'%.',{[100-a]:'You have combined B and C. Set aside the 10% held by C.'}),
        step('What is the concentration index on this route?','HHI points',hhi,
          'Use shares as whole percentages. Square each firm’s share before adding the results.',
          a+'² + '+b+'² + 10² = '+num(hhi)+' HHI points.',
          {100:'Adding the shares always gives 100. Square each share first.',[a*a+b*b]:'Include the squared share of the smallest firm, too.'})
      ],
      decision:choice('How does concentration compare with the 4,600-point route?',
        ['Lower on this route','Equal on the two routes','Higher on this route'],delta<0?0:delta>0?2:1,
        delta<0?'Less concentrated':delta>0?'More concentrated':'Same HHI',
        (delta===0?'The two scores match.':'The scores differ by '+num(Math.abs(delta))+' points.')+' The index describes the distribution of sales. To assess market power, investigate entry and alternatives too.',
        'Compare the two HHI scores. The larger one gives more weight to firms with large shares.')
    };
  }

  function seats(sold) {
    const offered=4*10,cost=1200/ offered,revenue=sold*400/offered,profit=sold*400-1200;
    return {
      intro:'One flight costs HK$1,200 regardless of how many people board. Each paying passenger buys a HK$400 ticket.',
      facts:[['Distance','10 km'],['Capacity','4 seats'],['Sold',sold+' tickets']],
      art:['seats',sold],
      steps:[
        step('What is the cost per available seat-km (CASK)?','HK$',cost,
          'Count all the seats offered over the full distance, including the empty ones.',
          '4 seats × 10 km = 40 seat-km. HK$1,200 ÷ 40 = HK$30 per seat-km.',
          {120:'That is cost per aircraft-km. The aircraft offers four seats.',300:'That is cost per available seat for the full trip. Divide by distance as well.',
           [1200/(sold*10)]:'That uses occupied seats only. All four seats were offered.'}),
        step('How much revenue does each available seat-km earn?','HK$',revenue,
          'Multiply the tickets sold by the fare. Divide that revenue by all 40 available seat-km.',
          sold+' × HK$400 ÷ 40 = '+dollars(revenue)+' per available seat-km.',
          {40:'That would be the revenue per available seat-km at full occupancy. Check how many fares were paid.',[sold*400]:'This is the whole flight’s revenue. Divide by available seat-km.'})
      ],
      decision:choice('After paying the full HK$1,200, how does this flight finish?',
        ['At a profit','At a loss','Exactly even'],profit>0?0:profit<0?1:2,
        profit===0?'Breaks even':dollars(Math.abs(profit))+(profit>0?' profit':' loss'),
        'The flight earns '+dollars(sold*400)+' in fares and costs HK$1,200. '+(profit===0?'The third sale covers the last HK$400 of cost.':'That leaves a '+dollars(Math.abs(profit))+(profit>0?' profit.':' loss.'))+' The aircraft still offers 40 seat-km.',
        'Compare revenue and cost for the same unit. A gap of HK$10 per seat-km is worth HK$400 over the flight.')
    };
  }

  function discount(buyers) {
    const old=500*60,target=old/400,capacity=80,sales=Math.min(buyers,capacity),change=sales*400-old;
    return {
      intro:'The operator sells 60 tickets a day at HK$500. It could cut every fare to HK$400. The aim is higher daily ticket revenue.',
      facts:[['Daily capacity','80 seats'],['Old fare','HK$500 × 60'],['New demand',buyers+' buyers']],
      art:['fares',buyers,capacity],
      steps:[
        step('How many HK$400 tickets would match today’s revenue?','tickets',target,
          'Work out the original daily receipts. Divide them by the new fare.',
          '60 × HK$500 = HK$30,000. At HK$400 per ticket, 75 sales would tie.',
          {60:'Keeping the number of sales fixed would reduce revenue because each fare is lower.',30000:'This is current revenue. How many HK$400 tickets bring in that amount?'}),
        step('How many tickets can the operator actually sell at HK$400?','tickets',sales,
          'Compare the number of willing buyers with the seats available.',
          'The smaller of '+buyers+' buyers and 80 seats is '+sales+'.',
          {75:'That is the target for matching revenue. How many travellers can and will buy?',80:'The seats set a limit. Check whether every seat has a buyer.'})
      ],
      decision:choice('Which advice follows if only daily revenue matters?',
        ['Keep HK$500','Cut the fare and serve everyone who wants it','Cut the fare but expect to turn buyers away'],
        change<=0?0:buyers>capacity?2:1,
        change<=0?'Keep the fare':buyers>capacity?'Cut · sell out':'Cut · room left',
        'The new revenue is '+dollars(sales*400)+', '+dollars(Math.abs(change))+(change<0?' below':' above')+' today’s figure. '+
          (buyers>capacity?(buyers-capacity)+' buyers cannot get a seat.':'Every willing buyer can board at the new price.'),
        'First compare actual sales with the 75-ticket target. Then check whether any willing buyer is left without a seat.')
    };
  }

  function rooftop(lost) {
    const open=80-lost,target=12000/(250-50),margin=open*200-12000;
    return {
      intro:'A rooftop has 80 planned movements and 80 requests per day. Some slots become unusable. Each completed movement brings HK$250 and costs HK$50 to handle.',
      facts:[['Fixed bill','HK$12,000/day'],['Planned','80 slots'],['Unavailable',lost+' slots']],
      art:['rooftop',lost,80],
      steps:[
        step('How many movements are still possible today?','movements',open,
          'Start with the plan. Each unavailable slot removes one movement.',
          '80 − '+lost+' = '+open+' usable slots.',{80:'Requests cannot replace the slots lost today.'}),
        step('How many paid movements cover the fixed bill?','movements',target,
          'Each fee has to pay the handling cost before helping to cover rent and other fixed costs.',
          'HK$12,000 ÷ (HK$250 − HK$50) = 60 paid movements.',
          {48:'Dividing by the full fee overlooks the HK$50 spent to handle each movement.',200:'That is the contribution in dollars from one movement. Divide the fixed bill by that amount.'})
      ],
      decision:choice('Can this site cover the bill with the remaining slots?',
        ['Yes, with spare slots','Only if every slot sells','No, even if every slot sells'],open>target?0:open===target?1:2,
        open>target?(open-target)+' slots to spare':open===target?'Must sell all':(target-open)+' slots short',
        'Serving all '+open+' movements gives '+dollars(open*200)+' towards HK$12,000. '+
          (margin===0?'One more cancellation creates a loss.':'That leaves a '+dollars(Math.abs(margin))+(margin>0?' surplus.':' shortfall.')),
        'The target is 60. Compare it with usable slots, even when all 80 customers want service.')
    };
  }

  function contract(q) {
    const use=q*500,ready=120000-20000+q*100;
    return {
      intro:'Compare two offers for the same monthly missions. One pays HK$500 per mission. The other includes a readiness fee and a smaller usage payment.',
      facts:[['Readiness fee','HK$120,000'],['Deduction','HK$20,000'],['Plus per mission','HK$100']],
      art:['contract',q],
      steps:[
        step('What are the monthly receipts under pay per use?','HK$',use,
          'There is no base fee in the first offer. Multiply missions completed by HK$500.',
          num(q)+' × HK$500 = '+dollars(use)+'.',
          {[q*100]:'The HK$100 rate belongs to the other offer. Use HK$500 for pay per use.'}),
        step('What does the readiness contract pay for this month?','HK$',ready,
          'Take the deduction from the base fee once. Then add the revenue from completed missions.',
          'HK$120,000 − HK$20,000 + '+q+' × HK$100 = '+dollars(ready)+'.',
          {[120000+q*100]:'Deduct HK$20,000 from this amount for the missed target.',[q*100]:'You have the usage payment. Add the base amount left after the deduction.'})
      ],
      decision:choice('Which deal brings the operator more revenue this month?',
        ['Readiness contract','Same receipts','Pay per use'],ready>use?0:ready===use?1:2,
        ready>use?'Readiness pays more':ready===use?'Same receipts':'Per use pays more',
        'The difference is '+dollars(Math.abs(ready-use))+'. This compares receipts. Actual profit also depends on the cost of meeting each contract.',
        'The readiness deal has the higher base, while pay per use gains HK$400 more per extra mission.')
    };
  }

  function readiness(delay) {
    const useful=8-delay,contribution=2*useful,net=contribution-8;
    return {
      intro:'A readiness programme could give an eight-month lead. No sales can begin until clearance, and the competitor’s launch date stays fixed. Ignore discounting.',
      facts:[['Initial lead','8 months'],['Extra cost','HK$8m once'],['Contribution','HK$2m/month']],
      art:['calendar',delay],
      steps:[
        step('How many months of earlier sales remain?','months',useful,
          'A month spent waiting uses up one month of the lead over the competitor.',
          '8 − '+delay+' = '+useful+' earning months.',
          {8:'That is the lead on paper. Remove the months before sales can start.'}),
        step('What contribution can these months earn before the extra cost?','HK$ million',contribution,
          'Value only the usable lead at HK$2m a month. Leave the upfront spending for the decision.',
          useful+' × HK$2m = '+millions(contribution)+' of contribution.',
          {[net]:'You have already subtracted the upfront cost. Give the contribution before that payment.',16:'That assumes the full eight months are useful. Allow for the delay.'})
      ],
      decision:choice('Would the programme earn more than it costs, even with one further month of delay?',
        ['Yes, still a surplus','Ahead now, but one more month removes the gain','Already below cost'],
        net>2?0:net>0?1:2,net>2?'Gain survives':net>0?'One month at risk':'Below cost',
        'After the HK$8m cost, the result is '+millions(net)+'. Another month of delay would bring it to '+millions(net-2)+'. Readiness has value only when it creates usable time.',
        'Take HK$8m from the contribution. Now subtract the HK$2m lost to one more month of delay.')
    };
  }

  function bids(later) {
    const gross=2000-1200,ceiling=gross-later,fee=400,early=gross-fee;
    return {
      intro:'One aircraft can take the early slot or a later job, never both. The early flight earns HK$2,000 and costs HK$1,200 before the slot fee.',
      facts:[['Early slot fee','HK$400'],['Later job',dollars(later)+' net'],['Available aircraft','1']],
      art:['slots',later,fee],
      steps:[
        step('What does the early flight contribute before the slot fee?','HK$',gross,
          'Subtract only the additional operating cost from the early flight’s receipts.',
          'HK$2,000 − HK$1,200 = HK$800.',
          {400:'You have already paid the slot fee. Set it aside for the moment.',2000:'That is the revenue. Deduct the cost of flying.'}),
        step('What is the highest early fee that leaves the operator as well off as the later job?','HK$',ceiling,
          'Keep at least what the later job would have earned. The rest is available for the fee.',
          'HK$800 − '+dollars(later)+' = '+dollars(ceiling)+'.',
          {800:'Paying all the early contribution would leave nothing to replace the later job.',400:'That is the fee quoted. Find the maximum you could pay before the later job wins.'})
      ],
      decision:choice('With the actual HK$400 fee, which option contributes more?',
        ['Take the later job','Both contribute the same','Take the early slot'],early<later?0:early===later?1:2,
        early<later?'Later job':early===later?'Same contribution':'Early slot',
        'The early job leaves HK$400 after paying for the slot. The later job leaves '+dollars(later)+'. A bid limit is specific to the alternatives this operator has.',
        'Compare the actual fee with the maximum. Paying less than the maximum makes the early slot more attractive.')
    };
  }

  function expansion(rate) {
    const buyers=10000*.10*rate/100,old=Math.min(buyers,200),newSales=Math.min(buyers,220),extra=newSales-old;
    const change=extra*200-2000;
    return {
      intro:'Of 10,000 daily journeys, 10% qualify. Only some of those travellers choose air. The operator can add 20 places to the existing 200 for HK$2,000 a day.',
      facts:[['Current capacity','200 places'],['After expansion','220 places'],['Contribution','HK$200 per sale']],
      art:['expansion',buyers,rate],
      steps:[
        step('How many eligible travellers want to buy each day?','trips',buyers,
          'Find 10% of the journey pool. Apply the choice share only to that eligible group.',
          '10,000 × 10% × '+rate+'% = '+buyers+' potential purchases.',
          {1000:'Eligibility is only the first filter. How many of those people choose air?',[100*rate]:'You applied the choice share to all journeys. Start with the eligible group.'}),
        step('How many more tickets could the operator sell after expanding?','tickets',extra,
          'Limit sales to capacity under each plan. Subtract current sales from the new total.',
          'With '+buyers+' buyers, sales go from '+old+' to '+newSales+'. That adds '+extra+' tickets.',
          {20:'There are 20 new places. Check whether enough customers are waiting to fill them.',[newSales]:'Those are all the sales after expansion. Count only the increase.'})
      ],
      decision:choice('What would happen to daily profit if the operator added the 20 places?',
        ['Profit stays the same','Profit rises','Profit falls'],change===0?0:change>0?1:2,
        change===0?'No change':dollars(Math.abs(change))+(change>0?' more':' less'),
        'The additional tickets contribute '+dollars(extra*200)+' against a daily bill of HK$2,000. '+
          (extra===0?'The original service could already carry everyone.':extra===20?'All the extra places sell.':'Exactly half the extra places sell.'),
        'The extra bill is covered by ten extra sales. How many additional customers can the operator serve?')
    };
  }

  function emissions(flights) {
    const kg=50*.4,daily=kg*flights,base=60*40,delta=daily-base;
    return {
      intro:'The old fleet makes 60 flights a day at 40 kg CO₂e each. Cleaner electricity lowers the footprint of one flight. Count electricity-related emissions only.',
      facts:[['New energy use','50 kWh/flight'],['Grid factor','0.4 kg CO₂e/kWh'],['Old flights','60 per day']],
      art:['energy',flights],
      steps:[
        step('What are the new emissions per flight?','kg CO₂e',kg,
          'Multiply the electricity used on one flight by emissions per kWh.',
          '50 kWh × 0.4 kg CO₂e per kWh = 20 kg CO₂e per flight.',
          {40:'That is the old figure. Use the electricity and grid factor for the new flight.',50:'This is kWh of electricity. Convert it into emissions using the grid factor.'}),
        step('What are the new daily emissions?','kg CO₂e',daily,
          'Use the new number of flights and the new emissions per flight.',
          num(flights)+' × 20 = '+num(daily)+' kg CO₂e per day.',
          {1200:'That uses the old flight count. Check how often the new fleet flies.',[40*flights]:'That still uses the old emissions per flight. Use the cleaner electricity factor.'})
      ],
      decision:choice('Compared with the old fleet, what happens to total daily emissions?',
        ['They rise','They fall','They stay the same'],delta>0?0:delta<0?1:2,
        delta===0?'Same daily total':num(Math.abs(delta))+' kg '+(delta>0?'more':'less'),
        'The old total is 60 × 40 = 2,400 kg CO₂e a day. The new total is '+num(daily)+' kg. Cleaner flights can be offset by more of them.',
        'Compare two daily totals on the same boundary. The emissions of one flight answer a different question.')
    };
  }

  function pitch(hours) {
    const served=Math.min(100,hours*10),profit=(700-200)*served-40000;
    return {
      intro:'The team needs at least HK$5,000 daily operating profit to recommend the next review. There are 100 delivery requests. One flight serves one job.',
      facts:[['Service limit','10 flights/hour'],['Revenue and cost','HK$700 and HK$200 per job'],['Fixed bill','HK$40,000/day']],
      art:['hours',hours],
      steps:[
        step('How many requests can be completed today?','flights',served,
          'Use the available hours to find the flight limit. Count only requests that fit.',
          hours+' × 10 = '+served+' flights. There are enough requests to fill them.',
          {100:'That counts every request. How many can the operator fit into the available window?'}),
        step('What daily operating profit or loss should the team present?','HK$',profit,
          'Use the completed flights. Deduct the running cost per job and then the whole fixed bill. Use a minus sign for a loss.',
          num(served)+' × (HK$700 − HK$200) − HK$40,000 = '+dollars(profit)+'.',
          {[served*500]:'That contribution still has to cover the fixed daily bill.',10000:'That assumes all 100 jobs can be delivered. Only completed jobs earn money.'})
      ],
      decision:choice('Under the team’s rule, what should go in the pitch?',
        ['Proceed to the next review','Cover costs but miss the cushion','Redesign a loss-making plan'],profit>=5000?0:profit>=0?1:2,
        profit>=5000?'Meets target':profit>=0?'No cushion':'Loss',
        'The plan is '+(profit>=5000?'at the HK$5,000 threshold.':dollars(5000-profit)+' short of the HK$5,000 threshold.')+' The team must also defend its assumptions about operating conditions and community impact.',
        'First check whether costs are covered. Then compare the result with the team’s HK$5,000 requirement.')
    };
  }

  function lease(resale) {
    const cash=+(2+resale).toFixed(2),pv=+(cash/1.1).toFixed(2),net=+(pv-10).toFixed(2);
    return {
      intro:'A lessor pays HK$10m now, collects HK$2m of net rent and sells the aircraft in one year. Assume both payments arrive at year end. Use a 10% discount rate.',
      facts:[['Today','Pay HK$10m'],['In one year','Rent + resale'],['Discount rate','10%']],
      art:['lease',resale],
      steps:[
        step('How much cash arrives at year end?','HK$ million',cash,
          'Both amounts arrive on the same date. Add the rent to the resale proceeds.',
          'HK$2m + '+millions(resale)+' = '+millions(cash)+'.',
          {[resale]:'The owner also earns a year of rent.',[(cash-10).toFixed(2)]:'Keep the purchase cost at today’s date. Here you need only the cash coming in next year.'}),
        step('What are those future receipts worth today?','HK$ million',pv,
          'Discount both receipts for one year. Divide the combined amount by 1.10.',
          millions(cash)+' ÷ 1.10 = '+millions(pv)+' today.',
          {[cash]:'The receipts arrive next year. Convert them to today’s value.',[net]:'This is the net present value after buying the aircraft. Give the value of the receipts alone.'})
      ],
      decision:choice('Against the HK$10m purchase price, what does the lease earn?',
        ['Less than the required return','Exactly the required return','More than the required return'],net<0?0:net===0?1:2,
        'NPV '+millions(net),
        'Net present value is '+millions(pv)+' − HK$10m = '+millions(net)+'. '+
          (net===0?'Zero NPV means the cash flows earn exactly 10%.':'The resale assumption can change which side of zero the lease falls on.'),
        'Compare discounted receipts with the payment today. Zero NPV means the required return has been earned.')
    };
  }
  const build={wait,shares,seats,discount,rooftop,contract,readiness,bids,expansion,emissions,pitch,lease};
  study.caseModel=(meta,value)=>build[meta.model](value);
  study.formatCase=(unit,value)=>{
    if (unit==='HK$ million') return millions(value);
    if (unit==='HK$') return dollars(value);
    if (unit==='%') return value+'%';
    return num(value)+' '+(value===1?unit.replace(/s$/,''):unit);
  };
})();
