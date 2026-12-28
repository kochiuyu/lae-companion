/* Explain the selected answer, then offer a practical follow-up without
   navigating away. The course's original radio inputs and marking script
   continue to own the answers. No storage or network access. */
(() => {
  'use strict';
  const study=window.laeStudy;
  const {main,ready,examples,el,jump,icon,practice}=study;
  const questions=practice?.choices;
  if (!questions) return;

  function compare(item) {
    const row=el('div','apply-test');
    const prompt=el('div','apply-question',item.ask), options=el('div','apply-options');
    options.setAttribute('role','group');
    options.setAttribute('aria-label',item.ask);
    const feedback=el('div','apply-feedback');
    feedback.setAttribute('role','status');
    const actions=item.options.map((name,i)=>{
      const button=el('button','study-action',name);
      button.setAttribute('aria-pressed','false');
      button.addEventListener('click',()=>{
        const correct=i===item.right;
        actions.forEach((action,k)=>action.setAttribute('aria-pressed',String(k===i)));
        row.dataset.outcome=correct?'right':'retry';
        feedback.replaceChildren(el('strong','',correct?'Yes. ':'Think again. '),item.explain);
        feedback.hidden=false;
      });
      options.append(button);
      return button;
    });
    feedback.hidden=true;
    row.append(prompt,options,feedback);
    return row;
  }

  function tab(title,tag) {
    const panel=el('details','quiz-expansion '+tag);
    const summary=el('summary');
    summary.append(icon(tag==='quiz-notes'?'readings':'pen'),el('span','',title));
    panel.append(summary);
    return panel;
  }

  function enhance(q,info) {
    if (!q.dataset.selfcheckBound) return;
    const explanation=q.querySelector(':scope > .selfcheck-explain');
    const log=el('div','selfcheck-feedback');
    log.setAttribute('aria-live','polite');
    log.setAttribute('aria-atomic','true');
    log.hidden=true;
    explanation.before(log);
    const more=tab('Course explanation','quiz-notes');
    const copy=el('div','quiz-note-body');
    copy.append(...explanation.childNodes);
    more.append(copy);
    const follow=tab(info.label||info.apply.label,'quiz-apply');
    const tabs=[follow,more];
    explanation.append(...tabs);
    for (const panel of tabs) {
      panel.setAttribute('name','more-'+q.id);
      panel.addEventListener('toggle',()=>{
        if (!panel.open) return;
        if (panel===follow&&follow.children.length===1) {
          if (info.apply) follow.append(compare(info.apply));
          else {
            const key=info.example, cue=(study.worked||practice.examples)[key];
            if (cue) follow.append(examples.question(cue,key));
          }
        }
        window.laeFitEquations?.(panel);
      });
    }
    for (const option of q.querySelectorAll('.selfcheck-options input[type=radio]')) {
      const label=option.parentElement;
      const marker=el('span','option-letter',option.value.toUpperCase());
      marker.setAttribute('aria-hidden','true');
      label.insertBefore(marker,option.nextSibling);
    }
    q.classList.add('quiz-guided');
    const reset=q.querySelector('.selfcheck-reset');
    function clear() {
      more.open=false;follow.open=false;
      follow.querySelector('.apply-test')?.remove();
      reset.textContent='Reset';
    }
    q.addEventListener('change',event=>{
      if (event.target.matches('.selfcheck-options input[type=radio]')) clear();
    });
    q.addEventListener('click',event=>{
      if (event.target.closest('.selfcheck-reset')) {clear();return;}
      if (!event.target.closest('.selfcheck-check')) return;
      const selected=q.querySelector('.selfcheck-options input:checked');
      if (!selected||!info.why[selected.value]) return;
      const ok=q.matches('.is-correct');
      const title=ok?'Correct. ':'Check your reasoning. ';
      log.replaceChildren(el('strong','',title),info.why[selected.value]);
      reset.textContent=ok?'Reset':'Try again';
      if (log.getBoundingClientRect().bottom>innerHeight-63 && event.isTrusted) {
        const top=q.querySelector('.selfcheck-actions').getBoundingClientRect().top;
        const limit=Math.max(0,Math.min(top-98,log.getBoundingClientRect().bottom-innerHeight+100));
        if (limit) scrollBy({top:limit,behavior:'instant'});
      }
    });
    reset.addEventListener('click',event=>{
      if (event.isTrusted) {
        const start=q.querySelector('.selfcheck-options input');
        if (start.getBoundingClientRect().top<76) jump(q,false);
        start.focus({preventScroll:true});
      }
    });
  }

  // Clear only the item being retried. All other checked answers stay put,
  // including the rest of the queue if the student leaves it early.
  const ribbon=el('div','quiz-retry-status study-ui');
  const progress=el('span'), leave=el('button','study-small','Leave retry');
  const actions=el('div','quiz-retry-actions study-ui'), next=el('button','study-action');
  const note=el('span');
  progress.setAttribute('role','status');
  note.setAttribute('role','status');
  ribbon.append(icon('reset'),progress,leave);actions.append(note,next);
  let queue=[],index=0;
  function stop() {
    const q=queue[index];
    if (q) q.classList.remove('in-retry');
    ribbon.remove();actions.remove();queue=[];index=0;
  }
  function checked() {
    const total=queue.length;
    const current=queue[index];
    if (!current) return;
    const done=current.matches('.is-correct,.is-incorrect');
    const count=queue.filter(q=>q.classList.contains('is-correct')).length;
    const last=index===total-1;
    actions.hidden=!done;
    note.textContent=done?count+' of '+total+' correct on retry':'';
    next.replaceChildren(last?'Finish retry':'Next missed question',icon(last?'check':'forward'));
  }
  function open(n) {
    const q=queue[n];
    queue[index]?.classList.remove('in-retry');
    index=n;
    if (q.matches('.is-incorrect')) q.querySelector('.selfcheck-reset').click();
    q.classList.add('in-retry');
    progress.textContent='Retry '+(index+1)+' of '+queue.length;
    q.querySelector('legend').after(ribbon);
    q.append(actions);
    checked();jump(q);
  }
  function retry(list) {
    const items=list.filter(q=>q.classList.contains('is-incorrect'));
    if (!items.length) return;
    stop();queue=items;open(0);
  }
  leave.addEventListener('click',()=>{
    const q=queue[index];stop();jump(q);
  });
  next.addEventListener('click',()=>{
    if (index+1<queue.length) {open(index+1);return;}
    const q=queue[index];
    const summary=q.closest('.selfcheck').querySelector('.check-progress');
    const count=queue.filter(item=>item.matches('.is-correct')).length;
    const result=el('div','quiz-retry-end study-ui',count+' of '+queue.length+' correct on retry.');
    result.setAttribute('role','status');
    stop();summary.after(result);jump(summary);
    function clear(){result.remove();main.removeEventListener('study:filtered',clear);main.removeEventListener('study:new-attempt',clear);}
    main.addEventListener('study:filtered',clear);main.addEventListener('study:new-attempt',clear);
  });

  // One ungraded recall prompt per original question. State lasts for this round only.
  const cards={
  "sc-w01-q1": [
    "The customer’s purchase",
    "A clinic buys same-day sample delivery. What should the operator count as a completed sale?",
    "Parcel collected",
    "Flight lands",
    "Lab accepts sample",
    "Count samples accepted on time. An aircraft can land successfully while the sample misses the lab deadline.",
    "week-01.html#what-is-the-low-altitude-economy"
  ],
  "sc-w01-q2": [
    "Scope of a definition",
    "A briefing describes an industry by altitude. What else would you need before counting a proposed flight in available capacity?",
    "Policy description",
    "Check applicable rules",
    "Verify mission scope",
    "An industry definition describes a field. Use the applicable operating conditions and permissions to assess a specific mission.",
    "week-01.html#what-is-the-low-altitude-economy"
  ],
  "sc-w01-q3": [
    "Reading a projection",
    "An investor puts the course’s HK$350 billion figure into a single company’s sales forecast. Which labels went missing?",
    "OHKF scenario",
    "Hong Kong value added",
    "2050",
    "The estimate concerns industry value added. Forecast the firm’s sales from its own customers, volumes and prices.",
    "week-01.html#hong-kong-scale-and-how-to-read-the-hk350-billion-figure"
  ],
  "sc-w01-q4": [
    "Trial evidence",
    "A pilot project succeeded on one route. What must a team check before budgeting for a second route?",
    "Identify programme",
    "Read trial scope",
    "Check new route",
    "Separate the first Sandbox from Sandbox X. Evidence from one test cannot establish the scope of another.",
    "week-01.html#regulatory-sandboxes-in-hong-kong"
  ],
  "sc-w01-q5": [
    "Value of time",
    "A faster trip saves 12 minutes. Time is worth HK$3 a minute. Would you pay HK$40 extra if everything else were equal?",
    "12 minutes",
    "12 × HK$3",
    "HK$36 saved",
    "The fare premium exceeds the time saving by HK$4. The slower trip costs less overall.",
    "week-01.html#generalized-cost-and-mode-choice"
  ],
  "sc-w02-q1": [
    "Defining a market",
    "A fleet operator and a booking app both serve the same district. Are they necessarily rivals?",
    "Who buys?",
    "What service?",
    "Which alternatives?",
    "Identify the customer, geography and service layer. The app might sell seats for the operator.",
    "week-02.html#what-economists-mean-by-market-structure"
  ],
  "sc-w02-q2": [
    "Concentration",
    "Two firms have 60% and 40% of a route. What HHI would you report, and what can it tell you?",
    "60² = 3,600",
    "40² = 1,600",
    "HHI = 5,200",
    "Add squared percentage shares. This describes concentration. You still need evidence about entry and pricing.",
    "week-02.html#market-concentration-and-the-hhi-screen"
  ],
  "sc-w02-q3": [
    "Route density",
    "A site costs HK$600 a day. Flights at that site rise from 3 to 6. What changes per flight?",
    "HK$600 fixed",
    "HK$200 before",
    "HK$100 after",
    "The same site bill is spread across more flights. Opening a second site could add another fixed bill.",
    "week-02.html#economies-of-density-not-bigger-vehicles"
  ],
  "sc-w02-q4": [
    "Entry conditions",
    "One firm takes part in a corridor trial. Can a market analyst treat it as the exclusive supplier?",
    "Trial participant",
    "Check access terms",
    "Assess entry",
    "Participation alone says nothing about exclusivity. Look for evidence of who else could enter and on what terms.",
    "week-02.html#hong-kong-experimentation-and-gba-scale"
  ],
  "sc-w03-q1": [
    "Cost classification",
    "A fleet is purchased, a hangar is rented monthly and electricity is bought per flight. Which cost falls immediately if one flight is cancelled?",
    "Fleet investment",
    "Monthly rent",
    "Flight electricity",
    "Energy for the cancelled flight is avoided. The purchase and committed rent remain.",
    "week-03.html#capex-opex-and-a-daily-economic-cost-sketch"
  ],
  "sc-w03-q2": [
    "Available seats",
    "A five-seat aircraft flies 8 km at a cost of HK$800. Only two tickets sell. What is CASK?",
    "5 × 8 km",
    "40 seat-km",
    "HK$20 per seat-km",
    "Divide HK$800 by all 40 available seat-kilometres. Using only the occupied seats would give HK$50.",
    "week-03.html#unit-economics-cask-and-mission-kilometres"
  ],
  "sc-w03-q3": [
    "Feasible breakeven",
    "A trip earns HK$90 and costs HK$50 in variable expenses. Fixed costs are HK$600 daily. Can 12 trips cover the bill?",
    "HK$40 per trip",
    "15 trips needed",
    "12 trips possible",
    "At capacity, contribution is HK$480. The operation still loses HK$120 a day.",
    "week-03.html#breakeven-volume"
  ],
  "sc-w03-q4": [
    "Demand risk",
    "A hospital pays a fixed monthly fee for readiness. Who feels the immediate effect if calls fall by half?",
    "Same fee",
    "Fewer calls",
    "Higher fee per call",
    "The hospital pays the same fee for fewer calls. The operator still faces the risk of deductions for poor performance.",
    "week-03.html#revenue-models-more-than-one-transaction-type"
  ],
  "sc-w04-q1": [
    "Viable demand",
    "A thousand people say they like air taxis. Which question would make that survey useful for a revenue forecast?",
    "Name the route",
    "State a fare",
    "Ask about purchase",
    "Ask who would actually buy at a specific fare, travel time and service frequency. Then check capacity.",
    "week-04.html#would-customers-actually-choose-it"
  ],
  "sc-w04-q2": [
    "The whole trip",
    "Flying saves 18 minutes in motion but adds 10 minutes of access and 12 of waiting. Which trip is quicker?",
    "18 minutes saved",
    "22 minutes added",
    "4 minutes slower",
    "Compare the complete journey. The extra time before boarding outweighs the faster flight.",
    "week-04.html#generalized-cost-and-door-to-door-comparison"
  ],
  "sc-w04-q3": [
    "Price elasticity",
    "A 10% fare cut raises bookings by 15%. With seats to spare, what happens to revenue?",
    "Fare × 0.90",
    "Sales × 1.15",
    "Revenue × 1.035",
    "Revenue rises 3.5%. The elasticity from these starting values is −1.5. Check costs separately before claiming higher profit.",
    "week-04.html#elasticity-of-demand"
  ],
  "sc-w04-q4": [
    "Served demand",
    "Eighty people want tickets. Weather leaves 55 seats. How many additional sales would ten more buyers generate?",
    "80 willing",
    "55 seats",
    "0 extra sales",
    "All seats are already taken. More interest cannot lift sales until capacity increases.",
    "week-04.html#scenario-analysis-and-shocks"
  ],
  "sc-w05-q1": [
    "Bottlenecks",
    "Pads can handle 18 missions an hour, charging 12 and dispatch 15. Which upgrade could raise throughput first?",
    "Pads 18",
    "Dispatch 15",
    "Charging 12",
    "Charging limits the system to 12 missions. Once charging exceeds 15, dispatch becomes the next constraint.",
    "week-05.html#the-infrastructure-bottleneck"
  ],
  "sc-w05-q2": [
    "Site choice",
    "A cheaper site saves HK$200 daily but adds HK$3 in access time per customer for 100 customers. Which site has lower total cost?",
    "HK$200 saved",
    "HK$300 added",
    "HK$100 net cost",
    "The original site is cheaper overall. Compare operating and customer costs over the same period.",
    "week-05.html#site-selection-as-a-multi-criteria-decision"
  ],
  "sc-w05-q3": [
    "Reliable capacity",
    "A site lists 100 slots. Only 75 are reliably usable and breakeven needs 80. How much capacity is missing?",
    "100 listed",
    "75 reliable",
    "5 short",
    "Even full use of the reliable slots leaves a gap. Using listed capacity would conceal it.",
    "week-05.html#throughput-reliability-and-breakeven-capacity-use"
  ],
  "sc-w05-q4": [
    "Network design",
    "A second pad costs HK$900 per day and saves HK$6 per trip. How many trips must benefit to cover the added cost?",
    "HK$900 daily",
    "HK$6 saved",
    "150 trips",
    "At 150 trips the two options tie. Above that volume the access savings exceed the extra cost, all else equal.",
    "week-05.html#network-design-hub-distributed-hybrid"
  ],
  "sc-w06-q1": [
    "Ownership and control",
    "A booking platform owns no aircraft. What could still interrupt its service?",
    "Partner fleet",
    "Seat availability",
    "Bookings fulfilled",
    "The platform depends on fleet partners. Check capacity commitments, incentives and who bears the cost of cancellations.",
    "week-06.html#three-business-model-archetypes"
  ],
  "sc-w06-q2": [
    "Public procurement",
    "A partnership offers a lower upfront bill. What comparison would establish value for money?",
    "Same outputs",
    "Whole-life costs",
    "Risk allocation",
    "Compare equivalent service under conventional procurement, a service contract and the partnership. Include future payments and retained risk.",
    "week-06.html#publicprivate-partnerships-ppp"
  ],
  "sc-w06-q3": [
    "Availability payments",
    "A contract pays HK$8,000 a month plus HK$50 per job. There are 20 jobs and HK$1,500 in deductions. What arrives?",
    "HK$8,000 base",
    "HK$1,000 usage",
    "HK$7,500 net",
    "Add the usage payment and subtract deductions. A base fee does not guarantee that amount in cash.",
    "week-06.html#usage-vs-availability-payments"
  ],
  "sc-w06-q4": [
    "Sharing facilities",
    "Two competing operators fund one pad. Which issue becomes urgent when both want the same slot?",
    "Shared pad",
    "Clashing requests",
    "Access rule",
    "Agree how to allocate scarce slots and handle disruption. The firms can still compete on service and price.",
    "week-06.html#co-opetition-and-shared-facilities"
  ],
  "sc-w07-q1": [
    "Operating assumptions",
    "Two drone businesses have identical revenues. Should you assume identical compliance costs?",
    "Aircraft category",
    "Operating risk",
    "Cost assumptions",
    "Revenue tells you little about the operation. Compare aircraft, missions and applicable requirements before costing each plan.",
    "week-07.html#hong-kongs-risk-based-sua-frame-and-sandbox-x"
  ],
  "sc-w07-q2": [
    "Programme references",
    "A slide about Sandbox X cites the first Sandbox’s BVLOS guidance. Which two references should the class distinguish?",
    "AC-013",
    "First Sandbox",
    "BVLOS guidance",
    "The course pairs AC-013 with the first Sandbox and AC-017 with Sandbox X cross-boundary guidance. Check the source dates when comparing them.",
    "week-07.html#bvlos-and-advanced-operations"
  ],
  "sc-w07-q3": [
    "Early entry",
    "An early launch earns HK$30,000 extra each month for four months and costs HK$100,000 upfront. What if one month is lost? Ignore discounting.",
    "3 months left",
    "HK$90,000 earned",
    "HK$10,000 loss",
    "The original gain was HK$20,000. Losing one month of contribution reverses the decision.",
    "week-07.html#regulation-and-competitive-readiness"
  ],
  "sc-w07-q4": [
    "Safety case",
    "A safety assessment covers one route. What question should a reviewer ask when the route changes?",
    "Changed exposure",
    "Relevant controls",
    "Residual risk",
    "Ask which hazards, controls and remaining risks differ under the proposed conditions. The original assessment has a defined scope.",
    "week-07.html#the-safety-case-and-risk-cost"
  ],
  "sc-w07-q5": [
    "Coordination cost",
    "A new service saves HK$900 per day in staff time. Provider fees are HK$650 and oversight costs HK$300. Is there a saving?",
    "HK$900 saved",
    "HK$950 added",
    "HK$50 extra",
    "Include the work retained by the operator. Omitting oversight would turn a cost increase into an apparent saving.",
    "week-07.html#u-space-utm-and-coordination-cost"
  ],
  "sc-w08-q1": [
    "Serviceable capacity",
    "A route allows 20 trips an hour, but the receiving site can handle only 14. What does a route upgrade to 25 achieve?",
    "Route 25",
    "Site 14",
    "14 trips served",
    "The site still binds. The route upgrade alone adds no completed trips.",
    "week-08.html#the-airspace-bottleneck"
  ],
  "sc-w08-q2": [
    "Congestion cost",
    "One extra flight delays two other users by 3 minutes each. Their time is worth HK$4 per minute. What delay cost falls on others?",
    "2 × 3 minutes",
    "6 × HK$4",
    "HK$24",
    "Count each affected user. Add any other external congestion costs separately.",
    "week-08.html#congestion-externalities"
  ],
  "sc-w08-q3": [
    "Slot bid",
    "An extra trip earns HK$700, costs HK$450 before the slot fee and must leave HK$100. How high can the operator bid?",
    "HK$700 revenue",
    "HK$250 before fee",
    "HK$150 maximum",
    "Reserve the required HK$100 contribution. The private bid ceiling does not measure the flight’s wider social value.",
    "week-08.html#mechanism-design-and-slot-allocation"
  ],
  "sc-w08-q4": [
    "Interoperability",
    "Two systems exchange data. Daily coordination costs fall from HK$1,400 to HK$950 including fees. What is the weekly saving over five days?",
    "HK$450 daily",
    "5 operating days",
    "HK$2,250 saved",
    "Use comparable operating costs. Check any transition spending separately before deciding whether to switch.",
    "week-08.html#digital-coordination-and-interoperability"
  ],
  "sc-w09-q1": [
    "Market size",
    "Of 2,000 daily trips, 20% qualify and 15% of those choose air. There are 50 seats. How many trips can be sold?",
    "400 eligible",
    "60 willing",
    "50 served",
    "Apply each percentage to the right population. Ten willing customers cannot be served at current capacity.",
    "week-09.html#market-sizing"
  ],
  "sc-w09-q2": [
    "Value added",
    "A firm sells HK$100 of services using HK$40 of purchased inputs. Which figure contributes to value added in this simple example?",
    "HK$100 output",
    "HK$40 inputs",
    "HK$60 added",
    "Subtract intermediate inputs. This distinction also matters when interpreting the course’s industry projection.",
    "week-09.html#the-hk350-billion-projection-and-distributional-questions"
  ],
  "sc-w09-q3": [
    "Downside risk",
    "Two equally likely outcomes are a HK$300 profit and a HK$100 loss. Does a positive expected profit rule out losses?",
    "300 − 100 = 200",
    "Divide by 2",
    "HK$100 expected",
    "There is still a 50% chance of loss. Report both the average outcome and the downside.",
    "week-09.html#uncertainty-scenarios-and-expected-value"
  ],
  "sc-w09-q4": [
    "Property prices",
    "Homes near a pad sell for less. Does that establish the effect of noise?",
    "Price gap",
    "Other differences",
    "Compare like homes",
    "Access, age and location may differ. Even an adjusted association needs a credible research design to support a causal claim.",
    "week-09.html#hedonic-valuation-illustrative-tool"
  ],
  "sc-w10-q1": [
    "External effects",
    "A buyer pays for delivery while nearby residents hear the aircraft. Which cost might the invoice leave out?",
    "Buyer pays",
    "Operator delivers",
    "Residents hear noise",
    "Residents bear a cost outside the transaction. Include their loss in a social appraisal.",
    "week-10.html#externalities"
  ],
  "sc-w10-q2": [
    "Marginal noise cost",
    "An extra flight raises total noise damage from HK$500 to HK$570. What charge matches the added harm in this example?",
    "HK$570 after",
    "HK$500 before",
    "HK$70 change",
    "Use the change caused by the extra flight. Total damage includes earlier flights.",
    "week-10.html#externalities"
  ],
  "sc-w10-q3": [
    "Electricity emissions",
    "A trip uses 24 kWh. The grid factor is 0.5 kg CO₂e per kWh. What does the calculation cover?",
    "24 kWh",
    "× 0.5 kg per kWh",
    "12 kg CO₂e",
    "This covers electricity use for the trip. Aircraft manufacture and other life-cycle stages fall outside that boundary.",
    "week-10.html#ghg-inventory-and-life-cycle-assessment"
  ],
  "sc-w10-q4": [
    "Privacy costs",
    "Governance costs HK$600 a month, controls HK$2 per trip and an audit HK$200 that month. What does a month with 100 trips cost?",
    "HK$600 fixed",
    "HK$200 usage",
    "HK$1,000 with audit",
    "Add governance, the cost of 100 uses and the audit. Only the per-trip component automatically scales with volume.",
    "week-10.html#privacy-governance-for-onboard-cameras"
  ],
  "sc-w11-q1": [
    "Connected assumptions",
    "A proposal cuts flight hours by 20%. Which figures would you recalculate before defending the original cash forecast?",
    "Available trips",
    "Sales and margin",
    "Cash flow",
    "Check whether the new limit binds. If it does, recalculate contribution and the cash available to cover fixed commitments.",
    "week-11.html#the-integration-challenge"
  ],
  "sc-w11-q2": [
    "Operating viability",
    "Demand is 90 trips, capacity is 70, margin is HK$30 per trip and daily fixed costs are HK$2,400. What is the result?",
    "70 served",
    "HK$2,100 margin",
    "HK$300 loss",
    "Multiply margin by trips served. Using all 90 requests would incorrectly predict a HK$300 profit.",
    "week-11.html#integrated-strategy-template"
  ],
  "sc-w11-q3": [
    "Evidence checks",
    "A proposal cites a trial announcement as proof of a full rollout. What should the decision team request?",
    "Named programme",
    "Dated source",
    "Documented scope",
    "Check which activities the source actually covers. Treat any expansion beyond the evidence as a condition still to be met.",
    "week-11.html#risk-register-and-decision-gated-roadmap"
  ],
  "sc-w11-q4": [
    "Decision pitch",
    "A pitch ends with projected revenue and no recommendation. What would make the final slide useful to a decision maker?",
    "State a choice",
    "Name a risk",
    "Set a threshold",
    "Give a condition for proceeding and a reason to pause. Explain how the downside changes cash or capacity.",
    "week-11.html#the-decision-makers-lens"
  ],
  "sc-w12-q1": [
    "Network links",
    "A network of four sites gains one new site. How many additional undirected pairs become possible?",
    "4 existing sites",
    "1 new site",
    "4 new pairs",
    "The new site can connect to each existing site. The total rises from six to ten possible pairs, before feasibility checks.",
    "week-12.html#from-corridors-to-networks"
  ],
  "sc-w12-q2": [
    "Net digital savings",
    "Legacy costs are HK$900 daily. A new system costs HK$600 plus HK$100 in daily transition costs. What remains?",
    "HK$300 gross",
    "HK$100 transition",
    "HK$200 saved",
    "Subtract both costs for the same period. A one-off transition bill would need separate treatment.",
    "week-12.html#digital-coordination-and-governance"
  ],
  "sc-w12-q3": [
    "Lease appraisal",
    "A lessor expects HK$2m rent and HK$9m resale proceeds in one year. At 10%, what is that package worth today?",
    "HK$11m future",
    "Divide by 1.10",
    "HK$10m today",
    "Compare the discounted receipts with the purchase price. A lower resale price reduces the investment’s value today.",
    "week-12.html#possible-hong-kong-service-roles"
  ],
  "sc-w12-q4": [
    "Conditional judgment",
    "A project breaks even at 60 trips. A pilot records 55 trips daily. What would you recommend if costs stay unchanged?",
    "55 observed",
    "60 required",
    "5-trip gap",
    "Defer expansion until evidence supports at least 60 sustainable daily trips, or test whether lower costs would close the gap.",
    "week-12.html#final-review-five-step-exam-method"
  ]
};
  function recall(section,bar) {
    const panel=el('details','recall study-ui');
    const summary=el('summary','','Flashcards');
    const start=el('div','recall-nav');
    const all=el('button','','All topics'), missed=el('button','','Missed topics');
    const stage=el('div','recall-stage');
    stage.tabIndex=-1;
    const scope=()=>[...section.querySelectorAll('.selfcheck-q')].filter(q=>cards[q.id]&&!q.closest('[hidden],.study-filtered'));
    const wrong=q=>q.matches('.is-incorrect');
    let pile=[],total=0,previous='',againCount=0;
    function show(focus=true) {
      stage.replaceChildren();
      const item=pile[0];
      if (!item) {
        const restart=el('button','','Choose a set');
        restart.onclick=()=>{refresh(true);all.focus();};
        stage.append(el('strong','',total+' topics reviewed'),el('p','',againCount?'You took '+againCount+' extra turn'+(againCount===1?'':'s')+' on tricky topics.':'You marked every topic as understood.'),restart);
      } else {
        const [topic,prompt,...solution]=cards[item.id];
        const url=solution.pop(),reason=solution.pop();
        const header=el('div','recall-head');
        header.append(el('span','','Week '+Number(item.id.slice(4,6))+' · Practice'),el('span','',pile.length+' left of '+total));
        const meter=el('div','recall-meter');
        for(let i=0;i<total;i++)meter.append(el('i',i<total-pile.length?'done':''));
        const reveal=el('button','primary','Show answer');
        const answer=el('div','recall-answer');
        answer.hidden=true;answer.tabIndex=-1;
        const chain=el('div','recall-chain');
        for(const step of solution)chain.append(el('strong','',step));
        const link=el('a','','Read the lesson ↗');
        link.href=url;link.target='_blank';link.rel='noopener';
        link.setAttribute('aria-label',topic+' lesson (opens in new tab)');
        const nav=el('div','recall-nav');
        const repeat=el('button','','Practise again'),done=el('button','primary','Got it');
        repeat.onclick=()=>{againCount++;pile.push(pile.shift());show();};
        done.onclick=()=>{pile.shift();show();};
        nav.append(repeat,done);
        answer.append(chain,el('p','',reason),link,nav);
        reveal.onclick=()=>{reveal.hidden=true;answer.hidden=false;answer.focus({preventScroll:true});answer.scrollIntoView({block:'nearest'});};
        const leave=el('button','recall-leave','End round');
        leave.onclick=()=>{refresh(true);all.focus();};
        stage.append(header,meter,el('strong','recall-title',topic),el('p','',prompt),reveal,answer,leave);
      }
      if(focus){stage.focus({preventScroll:true});stage.scrollIntoView({block:'nearest'});}
    }
    function begin(list) {
      pile=list;total=pile.length;againCount=0;
      start.hidden=true;stage.hidden=false;show();
    }
    all.onclick=()=>begin(scope());
    missed.onclick=()=>begin(scope().filter(wrong));
    function refresh(force=false){
      const list=scope(), errors=list.filter(wrong);
      const key=list.map(q=>q.id+wrong(q)).join(',');
      if(!force&&key===previous)return;
      previous=key;panel.hidden=!list.length;
      summary.textContent='Flashcards · '+list.length+' topic'+(list.length===1?'':'s');
      all.textContent='All topics ('+list.length+')';
      missed.textContent='Missed topics ('+errors.length+')';
      missed.hidden=!errors.length;
      pile=[];stage.hidden=true;stage.replaceChildren();start.hidden=false;
    }
    start.append(el('p','','Try a new example from memory. Choose “Practise again” to return to a card this round. Your quiz score stays the same.'),all,missed);
    panel.append(summary,start,stage);bar.after(panel);
    return refresh;
  }

  study.retry=retry;
  ready(()=>{
    for (const q of main.querySelectorAll('.selfcheck-q')) {
      const info=questions[q.id];
      if (info) enhance(q,info);
    }
    const rows=[];
    for (const section of main.querySelectorAll('.selfcheck')) {
      const bar=section.querySelector('.check-progress');
      if (!bar) continue;
      const button=el('button','study-small quiz-retry','Retry missed');
      const list=()=>[...section.querySelectorAll('.selfcheck-q.is-incorrect')].filter(q=>!q.hidden&&!q.classList.contains('study-filtered'));
      button.hidden=true;
      button.addEventListener('click',()=>retry(list()));
      bar.append(button);
      rows.push(recall(section,bar));
      rows.push(()=>{button.hidden=!list().length;});
    }
    function refresh() {
      for (const update of rows) update();
      checked();
    }
    for (const name of ['click','change']) main.addEventListener(name,event=>{
      const q=event.target.closest('.selfcheck-q');
      if (!q||!event.target.closest('.selfcheck-check,.selfcheck-reset,.selfcheck-options')) return;
      if (queue.length&&q!==queue[index]) stop();
      main.dispatchEvent(new Event('study:new-attempt'));
      refresh();
    });
    main.addEventListener('study:filtered',()=>{stop();refresh();});
    refresh();
  });
})();
