// The examples only evaluate local fixtures. No service requests or real account data.
export const pipelines={
 platform:{
  name:'Daily data refresh',status:'Revenue reporting',question:'Can we publish?',
  intro:'A dashboard is only useful if its totals agree. Follow one day of orders from extraction to delivery, or introduce a failure to see what stops the run.',
  cases:['Clean data','Known defect','Totals disagree','Missing source','Stale data'],
  steps:[
   ['Sources','database','Collect the warehouse extract, sales exports and emailed reports. Check that each source covers the expected date.'],
   ['Prepare','list-filter','Standardize customer and order IDs, remove duplicate orders and apply channel attribution rules.'],
   ['Validate','shield-check','Compare the channel, rep and region totals with the order ledger. Check each exception against its own record.'],
   ['Forecast','chart-no-axes-combined','Use the same reporting cutoff and revenue definition in the forecast and every drill-down.'],
   ['Publish','panels-top-left','Check freshness again before publishing a new version of the bilingual dashboard.'],
   ['Notify','send','Only after publication is confirmed does each manager group receive the report. Completed deliveries are skipped.']
  ]
 },
 release:{
  name:'Software release',status:'Portfolio build',question:'What changed?',
  intro:'A change to a chart should leave the underlying figures alone. The interface builds from a saved synthetic snapshot. A separate job generates new sample data.',
  cases:['Ready to ship','Snapshot changed','Totals disagree','Review branch'],
  steps:[
   ['Code change','git-fork','A change to the dashboard starts the build in GitHub Actions. No new sales data is generated.'],
   ['Snapshot','database','Compare each data file with the checksums recorded when this version was prepared.'],
   ['Build','brackets','Package the interface and its versioned data separately so a layout edit can reuse the saved snapshot.'],
   ['Verify','shield-check','Reconcile the output across sales reps, daily totals and the order ledger. Check the forecast against its last daily value.'],
   ['Release gate','git-pull-request','The main branch can publish once validation succeeds. Pull requests and testing branches stop with a review build.'],
   ['Deploy','globe','The validated main build goes to Cloudflare Pages. The synthetic data generator has no publishing step.']
  ]
 },
 recovery:{
  name:'Recovery after interruption',status:'Illustrative recovery',question:'Where can we restart?',
  intro:'Trace a reporting run that lost its connection. The completed steps decide what needs to run again and who still needs a notification.',
  cases:['Interrupted upload','Delivery interrupted','Newer report live'],
  steps:[
   ['Interrupt','triangle-alert','The connection drops during upload. A partial transfer is insufficient evidence of publication.'],
   ['Checkpoint','file-text','Read the last successful stage. The prepared files already passed validation, so extraction can be skipped.'],
   ['Verify','shield-check','Compare the candidate with the published version. A late retry must never replace a newer report.'],
   ['Resume','refresh-cw','Resume the unfinished transfer from the verified build without repeating completed work.'],
   ['Confirm','circle-check','Confirm that the expected report is available before sending a link to anyone.'],
   ['Deliver once','send','Read the delivery record and notify only the groups that are still waiting.']
  ]
 }
}
export function simulate(id,index){
 const config=pipelines[id]
 const steps=config.steps.map(s=>s.slice())
 let stop=-1
 function hold(n,label,explanation){
  stop=n
  steps[n]=[label,'pause',explanation]
 }
 if(id==='platform'){
  const ledger=10000,groups=[4200,index===2?5500:5800],total=groups.reduce((a,b)=>a+b,0)
  if(index===3)hold(0,'Source missing','One of three files is absent. Alert the source owner and hold the new report. The current dashboard remains available.')
  else if(total!==ledger)hold(2,'Block release','The teams add up to '+total.toLocaleString('en-US')+' while the ledger shows 10,000. The '+(ledger-total)+' gap stops publication and notifications.')
  else if(index===4)hold(4,'Stale snapshot','The run is for April 24. April 25 is already live. Keep the newer report and skip notifications.')
  else if(index===1)steps[2]=['Warn & continue','triangle-alert','The same record was reviewed before and its exception still applies. Keep a warning visible while checking every other record.']
  else steps[2][2]='Team totals of 4,200 and 5,800 match the ledger total of 10,000. The same check runs by channel and region.'
 }else if(id==='release'){
  if(index===1)hold(1,'Stop build','The forecast history differs from the recorded snapshot. Review the changed files before building the interface.')
  if(index===2)hold(3,'Fail validation','The sales total in one regional view differs from the ledger. Keep the last published build while investigating the mismatch.')
  if(index===3)hold(4,'Review only','The checks passed on a testing branch. A reviewer can inspect the result. No public deployment runs.')
 }else if(index===1){
  steps[0][2]='Publication succeeded, but delivery stopped after two of three groups received their links.'
  steps[1][2]='The release record confirms publication and two completed deliveries. Keep both receipts.'
  steps[3]=['Reuse release','panels-top-left','Skip the upload because the correct version is already live. Continue with the unfinished delivery.']
  steps[5][2]='Send only to the third group. The first two groups keep their existing links without a duplicate message.'
 }else if(index===2)hold(2,'Cancel retry','A newer version went live while the transfer was paused. Discard the outdated retry and leave the current dashboard intact.')
 return {steps,stop,highlight:stop>=0?stop:id==='recovery'?(index?5:3):2}
}
