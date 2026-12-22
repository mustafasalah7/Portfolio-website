// Only the demo text below is fictional. The ownership statements describe the work.
export const projects = {
  platform: {
    title:'Operational Intelligence Platform', type:'Commercial analytics',
    contribution:'I designed the bilingual platform, agreed on metric definitions with operations leads and directed AI-assisted development. I reconciled the reports, set release checks and automated daily delivery.'
  },
  referral:{
    title:'AI-Personalized Referral Lead Engine', type:'Agentic AI · Sales operations',
    summary:'I doubled daily referral outreach capacity from two to four existing customers per rep. The extra opportunities came from longer-term learners who described a specific improvement in their English.',
    contribution:'I designed the customer segments, criteria for recognizing progress, and four-step conversation plan. I review conversion by segment and adjust the mix of assignments.',
    body:`<h3>Why this customer?</h3><p>The original pool of new customers had to last the month. I looked for a second signal in older transcripts. A learner who led a meeting in English had a reason to recommend the program. A compliment to a rep alone was too weak.</p>
      <h3>What the rep gets</h3><p>Each card connects the learner’s goal, previous conversations and promised follow-ups to a personal opening, a progress check, a referral question and a response to likely objections. An unresolved service issue takes priority.</p>
      <h3>What I track</h3><p>Assignments measure outreach capacity. I track referrals and paid enrollments separately to judge which groups deserve more attention.</p>`
  },
  product:{
    title:'Conversational AI for Customer Acquisition', type:'WhatsApp prototype · In development',
    summary:'After a trial lesson, what gives a learner a reason to reply? My proposed WhatsApp journey opens with teacher feedback, asks permission to build a plan and lets the learner request an adviser.',
    contribution:'I own pre-sales experience design. I study how top performers uncover goals, define the agent’s tone and handoff rules, and specify CRM actions with the engineers who build the integrations.',
    body:`<h3>Try the post-trial journey</h3><div id="chat"></div>
      <h3>How I’d test the opening</h3><p>I’d compare a message about teacher feedback with a direct invitation to plan the next lesson. I’d measure plan requests and paid enrollments per assigned learner, alongside opt-outs and requests for human help.</p>`
  },
  coaching:{
    title:'Autonomous AI Sales Coaching Bot', type:'AI automation · Call analysis',
    summary:'Each rep gets individual feedback and one technique to try on their next call. The bot reviews transcripts against the sales playbook and delivers coaching daily without manual intervention.',
    contribution:'I translated the referral playbook into review criteria and built the bot that connects a missed step to a specific coaching suggestion.',
    body:`<h3>Compare two referral questions</h3><div id="coach"></div>
      <h3>What changes the advice?</h3><p>A generic question can leave a learner searching for a name. Connecting the question to a colleague who also presents in English gives them a specific situation to consider.</p>`
  },
  routing:{
    title:'CRM Lead Distribution Agent',type:'Revenue operations · CRM integration',
    summary:'Twice a week, an agent reviews rep performance against team averages and recommends changes to lead allocation. A person decides whether to change the weights.',
    contribution:'I identified the CRM actions, built an MCP integration and created the agent that reviews distribution. The business already had rules for how many leads each rep could claim.',
    body:`<h3>Explore the three inputs</h3><p>Move each metric relative to a team average of 100. This example illustrates how the weights interact. Production cutoffs and individual performance data stay private.</p><div id="weights"></div>
      <h3>Before reallocating</h3><p>I would check sample size, differences in lead quality and whether the two collection metrics overlap before interpreting a change in rank.</p>`
  },
  n8n:{
    title:'Automated Lead Qualification & Routing',type:'Independent project · n8n',
    summary:'I reduced 15–20 minutes of manual work per lead to seconds by connecting intake, eligibility checks, program routing, email drafting and record keeping.',
    contribution:'I built the n8n workflow, defined routing rules and connected Gemini and Google Sheets. The model suggests wording and next steps for sales review.',
    body:`<h3>Follow a lead</h3><p>This example uses fictional programs and sample rules. Choose a learning goal or leave it missing to see when routing should pause.</p><div id="lead"></div>`
  }
}

export const modes={
  analytics:{name:'Analytics Engineering',file:'Analytics_Engineering'},
  revops:{name:'Revenue Operations',file:'Revenue_Operations'},
  automation:{name:'AI Automation',file:'AI_Automation'},
  product:{name:'Conversational AI',file:'Conversational_AI_Product_Operations'}
}

export const examples=[
 {name:'Progress',en:'“I used to freeze in meetings. Yesterday I presented the whole project in English on my own.”',ar:'«كنت بتوتر في الاجتماعات. امبارح شرحت المشروع كله بالإنجليزي لوحدي.»',prior:'Wanted to lead meetings without help.',proof:'The learner describes a completed presentation in their own words. That is evidence of progress towards their original goal.',check:'No service issue is mentioned in this sample. Confirm how the learner feels before asking.',title:'Explore a referral',text:'Start with the presentation. Ask permission before offering a message they can share.',plan:['Acknowledge the milestone','“How did you feel after presenting in English?”','Check the experience','“Is anything still getting in the way of practice?”','Make the link','“Is there a colleague who’s working on the same goal?”','Offer an easy follow-up','If nobody comes to mind, offer a short message they can forward.']},
 {name:'Praise',en:'“You’ve been so helpful. I still want to present the project in English on my own someday.”',ar:'«إنت ساعدتني جدًا. لسه نفسي أشرح المشروع كله بالإنجليزي لوحدي في يوم من الأيام.»',prior:'Wanted to lead meetings without help.',proof:'The compliment is about service. Presenting independently is still an aspiration.',check:'No specific result supports a referral request. Keep the next call focused on the learning goal.',title:'Ask about progress',text:'A compliment alone is insufficient evidence. Stay with the original learning goal.',plan:['Recognise the goal','Thank Ahmed for the feedback.','Get specific','“Which part of your last meeting felt difficult?”','Suggest practice','Offer a short presentation exercise for his next lesson.','Agree on a check-in','Record the next milestone and ask when to follow up.']},
 {name:'Refund',en:'“Yesterday I presented in English on my own. But I was charged twice and I’m still waiting for a refund.”',ar:'«امبارح شرحت المشروع بالإنجليزي لوحدي، بس اتخصم مني المبلغ مرتين ولسه مستني الفلوس ترجع.»',prior:'Wanted to lead meetings without help.',proof:'A presentation suggests progress. The same conversation also reports an unresolved charge.',check:'The refund request takes priority. Pause referral outreach and route the issue to a person.',title:'Pause outreach',text:'Resolve the billing concern first. Hand the case to support with the relevant context.',plan:['Acknowledge the issue','“I’m sorry you’re still waiting for a resolution.”','Clarify the request','Confirm the affected payment without asking for card details.','Hand over','Give support a summary of the issue and promised follow-up.','Close the loop','Check back on resolution before considering future outreach.']}
]
