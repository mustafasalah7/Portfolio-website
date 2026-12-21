// Deterministic reconstructions for the portfolio. Inputs for teaching, never customer records.
export const workflows = {
 platform: {
  name:'Operational Intelligence Platform',status:'Daily reporting',button:'Explore the case study',url:'platform.html',
  question:'Can we publish?',
  intro:'I turned a manual reporting process into a shared platform with daily checks. The same metric has to add up for a rep, a team and a region.',
  sources:[
   ['Warehouse','database','I define the grain of each query. An order and a customer represent different things, especially when one customer places two orders.'],
   ['BI exports','chart-column','I check that each export covers the reporting window and includes the fields its calculations need.'],
   ['Attachments','file-text','The workflow collects emailed reports automatically. It checks their dates before combining them with current results.']
  ],
  hub:['Validation','shield-check','I specified checks for duplicate records, missing fields and control totals. Python applies the same rules to every daily run.'],
  branches:[
   ['Clean data','Build forecast','chart-no-axes-combined','The new snapshot passes its checks. The pipeline calculates funnel rates from counts and updates the month-end forecast.','Publish','A bilingual dashboard goes out to managers. They can trace the result from the regional target to a team or channel.'],
   ['Known defect','Warn','triangle-alert','The affected record matches a previously reviewed exception. The validator keeps the warning visible without blocking delivery again.','Publish','The report proceeds with a warning. The exception applies only to the reviewed record.'],
   ['Totals disagree','Block release','pause','An unresolved mismatch in commercial totals fails the integrity check. The pipeline stops before a new dashboard can be released.','Alert owner','The owner gets evidence of the failed check. Stakeholders do not receive a fresh report built on inconsistent totals.']
  ],
  feedback:['Monitoring','refresh-cw','I track freshness and failed checks. I use the underlying record to distinguish a repeat from a genuinely new issue.']
 },
 referral: {
  name:'AI-Personalized Referral Lead Engine',status:'Customer outreach',button:'Try the transcript simulator',url:'#playground',
  question:'What counts as progress?',
  intro:'I designed a four-step plan around each learner’s history. A completed goal can prompt a referral question. A billing problem takes priority.',
  sources:[
   ['Customer data','database','I use lifecycle stage and customer behavior to choose the outreach approach. Long-term learners need a different opening from new customers.'],
   ['Transcript','audio-lines','I look for evidence that a learner has done something they previously found difficult. Here the learner wants to present at work in English.'],
   ['Memory','layers','The agent carries forward prior referral requests, timing and promised follow-ups so a rep can pick up where the last conversation ended.']
  ],
  hub:['AI review','scan-line','I defined what counts as progress. The agent reads the whole conversation, distinguishes achievement from generic praise, and checks for unresolved service concerns.'],
  branches:[
   ['Progress','Personalize','messages-square','“I presented the whole project in English on my own.” The learner describes an achievement. I connect the question to the situation that mattered to them.','Rep card','The card prompts the rep to ask how the presentation went, check for service issues, then ask about a colleague with the same goal. It includes a fallback for likely objections.'],
   ['Praise only','Check goal','target','“You’ve been so helpful. I still want to present on my own someday.” The learner likes the service, but the goal is still ahead.','Follow up','Ask what would make the next presentation easier. Offer a practice step and revisit progress later.'],
   ['Refund request','Pause outreach','pause','“I presented in English, but I’m still waiting for a refund.” The service concern takes priority even when the learner reports progress.','Handoff','The rep gets a prompt to resolve the billing issue and hold the referral request. No introduction is requested.']
  ],
  feedback:['Call review','refresh-cw','The coaching bot reviews calls. I study objections and conversion by segment, then adjust the mix of daily assignments.']
 },
 product: {
  name:'Conversational AI for Customer Acquisition',status:'Proposed journey · In development',button:'Try the WhatsApp prototype',
  question:'When should the agent step in?',
  intro:'I own pre-sales experience design. My proposed journey gives learners control over whether to explore a study plan, speak to a person or pause.',
  sources:[
   ['Trial notes','file-text','I proposed inviting learners back with a specific observation from their teacher, such as how they handled a discussion.'],
   ['Learning goal','target','I would ask for only the context the plan still needs. A learner preparing for meetings needs different practice from one speaking with clients.'],
   ['WhatsApp reply','message-circle','The learner chooses the next step. An invitation to see highlights does not imply permission to start a sales conversation.']
  ],
  hub:['Agent','bot','I define the tone, questions and handoff rules with engineering. Each action depends on the learner’s reply and what the assistant already knows.'],
  branches:[
   ['Build a plan','Build plan','brackets','“I want to lead meetings.” The proposed plan tool would combine the teacher’s feedback with the learner’s goal and suggest two short simulations per week.','Review plan','The learner can review the recommendation, explore a package with clear pricing or ask for help. This is a prototype.'],
   ['Talk to someone','Summarize','file-text','“I’d like to speak to an adviser.” The agent would stop selling and summarize the learner’s goal, trial feedback and open question.','Adviser','A rep could pick up the conversation without making the learner repeat the same information.'],
   ['Maybe later','Pause','pause','The learner declines the invitation. The assistant would acknowledge the choice and end the current sequence.','End chat','The conversation closes without another offer.']
  ],
  feedback:['Evaluation','chart-column','I’d compare plan requests and paid enrollments per assigned learner while tracking opt-outs and requests for a person. These are proposed tests.']
 },
 coaching: {
  name:'Autonomous AI Sales Coaching Bot',status:'Daily coaching',button:'Try the coaching example',
  question:'What should the rep try next?',
  intro:'I translated the sales playbook into a review that gives every rep a practical next step each day.',
  sources:[
   ['Sales call','audio-lines','The transcript shows the actual sequence of questions and replies. A keyword alone can hide who said what.'],
   ['Playbook','file-text','I defined the expected sequence for the call, including a progress check and a referral question grounded in the customer’s goal.'],
   ['Goal','target','The learner wants to speak confidently in meetings. That gives the bot a concrete reference for judging the rep’s approach.']
  ],
  hub:['Call review','scan-line','The bot compares the conversation with the playbook and chooses one technique the rep can use on their next call.'],
  branches:[
   ['Generic ask','Find gap','list-filter','“Do you know anyone who wants lessons?” The question overlooks the specific reason this learner signed up.','Coaching','Try asking whether a colleague also wants to feel more confident presenting in English.'],
   ['Specific ask','Reinforce','check','“Did the presentation go well? Is there a colleague who would like to practice too?” The rep connected the question to the learner’s goal.','Coaching','Keep the personal opening and leave room for the customer to answer before asking for an introduction.']
  ]
 },
 routing:{
  name:'AI-Powered Lead Distribution Optimization',status:'Twice-weekly review',button:'Explore the weighted index',
  question:'Who gets the next lead?',
  intro:'I connected the agent to the CRM. It reviews lead distribution twice a week and recommends adjustments for a person to approve.',
  sources:[
   ['Conversion','target','Funnel lead-to-paid conversion accounts for 40% of the index. Each rep is compared with the team average.'],
   ['Referral cash','users','Referral collections account for 30% of the index. They bring referral performance into the review.'],
   ['Total cash','chart-column','Overall collections account for 30%, so the review can reflect revenue from additional channels.']
  ],
  hub:['Weighted index','git-fork','I connected the CRM through MCP. This simulation combines the three inputs relative to 100 for the team average. The example is illustrative and excludes production ranking thresholds.'],
  branches:[
   ['Balanced results','Review mix','list-filter','A rep who matches the team on all three measures scores 100 in this example. The reviewer can examine the current allocation before making changes.','Review','The reviewer can keep the existing allocation. The agent has not changed anything in the CRM.'],
   ['Uneven results','Investigate','scan-line','Here conversion is 115% of average, referral cash is 85% and total cash is 110%. The illustrative weighted score is 104.5.','Review','A slightly higher score can hide different lead quality or sample sizes. The reviewer can investigate before changing a weight.']
  ]
 },
 n8n:{
  name:'Automated Lead Qualification & Routing',status:'Independent automation',button:'Try a sample lead',
  question:'Which program fits?',
  intro:'I connected intake, eligibility, program routing and email drafting in n8n. A lead that once took 15–20 minutes to process could be handled in seconds.',
  sources:[
   ['Intake','user-round','The workflow takes the information supplied at registration. This demo uses fictional prospects.'],
   ['Goal','target','A stated goal determines which program is relevant. If it is absent, the workflow should ask for clarification.'],
   ['Criteria','file-text','Explicit eligibility rules govern the routing step. The example uses two fictional programs.']
  ],
  hub:['Routing rules','git-fork','I separated program selection from the wording of the message. Rules select the route and Gemini helps draft the follow-up.'],
  branches:[
   ['Work','Business','brackets','A learner wants to present at work. The workflow selects Business English and prepares a relevant opening.','Log draft','A rep can review the suggested email and next step in Google Sheets.'],
   ['Travel','Travel','globe','A learner wants to handle everyday conversations abroad. The suggested program is Conversational English.','Log draft','The log records the recommendation and a draft that focuses on travel situations.'],
   ['Missing goal','Clarify','messages-square','No program can be selected from the available information. The workflow pauses the recommendation.','Follow up','The rep sees what is missing and can ask for the learner’s goal.']
  ]
 },
 parallel:{
  name:'Multi-agent Lead Qualification',status:'Technical walkthrough',button:'Open the methodology',url:'#methods',
  question:'How do we check every lead?',
  intro:'I coordinated a lead-qualification run across five priority groups. Parallel agents reviewed batches of 20 records before I consolidated the results.',
  sources:[
   ['Warehouse','database','I used a SQL query to collect the records required for the qualification run.'],
   ['Priority groups','layers','I organized the work into five priority groups. These examples use synthetic records to keep customer details private.'],
   ['Batch of 20','users','Independent groups of 20 records could be reviewed in parallel. This kept each agent’s working context small.']
  ],
  hub:['Sub-agents','network','The agents reviewed candidates and returned evidence for the ranking. I check that the reason for including a customer can be traced to the source.'],
  branches:[
   ['Rep view','Rank leads','list-filter','The rep needs a prioritized list for their own outreach. I used the checked evidence to organize the results by owner.','Rep lists','Each rep receives the candidates relevant to their work.'],
   ['Manager view','Consolidate','chart-column','A manager needs a view across groups. I consolidated the outputs for a stakeholder summary.','Workbook','The summary and workbook let stakeholders review the run across the five priority groups.']
  ],
  feedback:['Run notes','refresh-cw','I capture developer notes after each run to guide the next revision of the workflow.']
 }
}
