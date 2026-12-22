const notes={
 referral:[
  ['Memory','I carry forward the last referral request, the learner’s response and any promised follow-up. A promise to call tomorrow changes the next conversation.'],
  ['Evidence','I ask the agent to find a concrete change in ability. A learner who led a meeting in English has different evidence from one who simply praised their rep.'],
  ['Guardrails','My instructions give service problems priority. The simulator shows how a refund concern changes the recommendation even after a positive milestone.'],
  ['Feedback','The coaching bot reviews the follow-up calls. I use recurring objections and conversion by customer segment to adjust the mix of daily assignments.']
 ],
 routing:[
  ['CRM tools','I identified the CRM actions needed for distribution and exposed them through a Model Context Protocol (MCP) integration.'],
  ['Scoring','The review compares funnel conversion, referral collections and total collections with team averages. The calculator below illustrates their relative weights.'],
  ['Approval','The agent recommends changes twice a week. A person reviews the trade-offs before changing allocation.']
 ],
 coaching:[
  ['Context','I give the bot the playbook, the call transcript and the learner’s goal so it can connect feedback to a specific moment.'],
  ['Review','The bot looks for the rep’s opening, the progress check and the referral question. A transcript can contain the right words in the wrong context.'],
  ['Delivery','Each rep gets daily feedback and a technique to try without manual distribution. I review patterns across calls to find the next process problem.']
 ],
 product:[
  ['Experience','I designed an invitation built around specific teacher feedback. A learner can explore a plan, ask for an adviser or pause.'],
  ['Proposed tools','I define when the agent should request a learning plan, what context it needs and which CRM actions to expose. Engineers implement the integrations.'],
  ['Handoff','If the learner asks for a person, the proposed handoff carries their goals, trial notes and open question to an adviser.'],
  ['Evaluation','I would compare plan requests and paid enrollments across opening messages while monitoring opt-outs and requests for a person.']
 ],
 n8n:[
  ['Rules','The workflow checks eligibility and selects a program. If the learner’s goal is missing, it asks for clarification.'],
  ['Generation','Gemini drafts the message using the chosen program and learner context. It does not select the program.'],
  ['Review','The workflow records the draft and recommended next action in Google Sheets for a sales rep to review.']
 ]
}
export function inside(root,key){
 const rows=notes[key]
 if(!rows)return
 const section=document.createElement('section')
 section.className='insideAgent'
 section.innerHTML='<h3>'+(key==='n8n'?'Inside the workflow':'Inside the agent')+'</h3><div role="group" aria-label="Design decisions">'+rows.map(([n])=>'<button>'+n+'</button>').join('')+'</div><p aria-live="polite"></p>'
 root.querySelector('.projectLinks').after(section)
 const buttons=[...section.querySelectorAll('button')]
 function select(idx){
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===idx))
  section.querySelector('p').textContent=rows[idx][1]
 }
 buttons.forEach((b,i)=>b.onclick=()=>select(i))
 select(0)
}
