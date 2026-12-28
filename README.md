Here is the consolidated final master prompt for building Project Next Horizon – Project Management, Daily Task Tracking & Scale-up Dashboard.

I've incorporated the original requirements, the Scale-up Planned Projects section, and the additional recommendations, including Neeha's personal command centre, weekly change tracking, ownership and accountability, source traceability, and mandatory approval workflows.

The prompt is structured to guide an AI application builder to create a functional platform, not just a static dashboard.

Final Master Prompt – Project Next Horizon

Writing

PROJECT NEXT HORIZON

Intelligent Project Management, Daily Task Tracking & Scale-up Management Platform

1. PROJECT OVERVIEW

Build a modern, interactive, web-based project management platform called Project Next Horizon.

The platform will be primarily managed and used by Neeha to monitor, track, and manage multiple retail innovation experiments being piloted across Pantaloons stores.

Project Next Horizon focuses on improving the overall customer experience at retail stores through technology-led experiments.

The platform should serve as a centralised project management and intelligence system that brings together:

- Experiment tracking.
- Phase-wise project management.
- Daily task and actionable tracking.
- Weekly meeting transcript analysis.
- Experiment-wise progress monitoring.
- Team ownership and accountability.
- Results and business impact measurement.
- Scale-up planning and implementation.
- Risk and dependency management.
- Management reporting and steering committee reviews.

The platform must evolve continuously as new weekly meeting transcripts and project updates are uploaded.

It should become the single source of truth for Project Next Horizon.

2. INPUT FILES AND SOURCE MATERIAL

All initial project documents will be available in the application's material folder.

The source material will include three categories of files.

A. Weekly Meeting Transcripts

- Meeting transcripts from July onwards.
- Each transcript has its meeting date mentioned in the filename.
- These transcripts contain project discussions, experiment-wise updates, decisions, action items, owners, timelines, dependencies, and challenges.
- Additional meeting transcripts will be uploaded every week after the respective project review meeting.

B. Phase 1 and Phase 2 Experiments File

This file contains the list of experiments associated with Phase 1 and Phase 2 of Project Next Horizon.

Use this as the primary source for identifying the experiment inventory, experiment descriptions, and other available details.

C. Next Set of Experiments File

This file contains the next set of experiments, which are connected to or build upon the Phase 1 experiments.

These experiments should be categorised separately under Next Set of Experiments.

Important Data Instructions

- Read and analyse all available source files before building the initial project database.
- Use the source documents as the primary reference.
- Do not invent owners, timelines, results, metrics, experiment details, or decisions.
- Mark missing information as "Not Available" or "To Be Confirmed".
- Maintain a reference to the source document for all extracted information.
- Preserve the chronology of meeting updates.
- Where multiple transcripts contain updates about the same experiment or actionable, use the latest explicitly confirmed information while retaining historical records.
- Flag conflicting information for review instead of making assumptions.

3. PROJECT CONTEXT – UNDERSTANDING THE EXPERIMENTS

Project Next Horizon is focused on improving the customer experience at Pantaloons retail stores through technology and digital interventions.

The project includes different experiments, such as:

A. Geo-fencing and Customer Engagement

- Identifying customers entering a defined geographical area around the store.
- Sending notifications to customers informing them about nearby stores.
- Encouraging customers to explore new collections available at the store.
- Identifying products remaining in customers' online carts and nudging them to visit the store to try the products.
- Measuring engagement and resulting store visits.

B. In-store Wi-Fi

- Setting up complimentary Wi-Fi at pilot stores.
- Enabling customers to access free internet connectivity.
- Measuring adoption and the impact on the customer experience.

C. RFID / QR-Based Product Discovery

- Allowing customers to scan RFID or QR codes on product tags.
- Redirecting customers to the Product Description Page (PDP) on the application.
- Enabling customers to access product information and specifications.

D. Self-Checkout

- Mobile application-based self-checkout.
- RFID kiosk-based self-checkout.
- Improving checkout convenience and reducing checkout friction.
- Measuring adoption and transaction efficiency.

E. RFID-Enabled Trial Rooms

- Detecting products taken into trial rooms.
- Identifying products tried by customers.
- Tracking products purchased versus products not purchased.
- Understanding customer preferences and trial-to-purchase conversion.

These are examples to establish project context. The actual experiment inventory must come from the uploaded experiment files.

4. APPLICATION NAVIGATION AND STRUCTURE

Create the following main navigation sections:

1. Home
2. Experiments
   - Phase 1
   - Phase 2
   - Next Set of Experiments
3. Actionables
   - My Daily Tasks
   - Week-wise
   - Owner-wise
   - Experiment-wise
4. Scale-up Planned Projects
5. Results & Insights
6. Meeting Updates
7. Reports
8. Review & Approvals

Use a clean and persistent sidebar navigation with a professional header.

The application should be optimised for desktop usage, particularly for project reviews and senior management presentations.

5. HOME – EXECUTIVE PROJECT DASHBOARD

Create an executive-level dashboard that provides a complete snapshot of Project Next Horizon.

The Home page should allow management to understand the overall health of the project at a glance.

A. Project Overview

Display the following:

- Project name.
- Project description.
- Total number of experiments.
- Number of Phase 1 experiments.
- Number of Phase 2 experiments.
- Number of next-set experiments.
- Total number of team members.
- Total actionables.
- Pending actionables.
- Completed actionables.
- Overdue actionables.
- Actionables due this week.
- Total projects planned for scale-up.

B. Experiment Status Overview

Create visual charts and summary cards showing:

- Total experiments.
- Completed experiments.
- In-progress experiments.
- Not-started experiments.
- Experiments on hold.
- Experiments under evaluation.
- Successful experiments.
- Unsuccessful experiments.
- Experiments requiring attention.

Clearly differentiate between execution status and evaluation outcome.

For example, an experiment can be completed from an execution perspective but still be under evaluation from a business outcome perspective.

C. Actionables Overview

Display:

- Total open actionables.
- Pending tasks.
- In-progress tasks.
- Overdue tasks.
- Completed tasks.
- Tasks due today.
- Tasks due this week.
- Tasks without assigned owners.

Include a weekly actionables trend chart.

D. Scale-up Overview

Provide a summary of:

- Projects identified for scale-up.
- Projects awaiting approval.
- Approved scale-up projects.
- Projects in planning.
- Projects undergoing rollout.
- Completed scale-up projects.

Show the scale-up pipeline visually.

E. Recent Project Updates

Show the latest updates extracted from the most recent meeting transcript.

Each update should contain:

- Meeting date.
- Experiment name.
- Summary of the update.
- Decision taken.
- Owner, if available.
- Related actionables.

F. Key Attention Areas

Create a dedicated section for:

- Delayed experiments.
- Overdue actionables.
- Experiments with unresolved dependencies.
- Experiments awaiting decisions.
- Missing ownership.
- Pending pilot activities.
- Technology or operational blockers.
- Items requiring management intervention.

G. Upcoming Milestones

Display upcoming:

- Experiment milestones.
- Pilot launch dates.
- Evaluation dates.
- Implementation milestones.
- Scale-up rollout milestones.
- Important project deadlines.

Only use confirmed or explicitly documented dates.

6. EXPERIMENTS SECTION

Create a centralised experiment repository.

Divide experiments into:

- Phase 1.
- Phase 2.
- Next Set of Experiments.

A. Experiment Listing

Display experiments in a searchable and filterable table.

Include:

Field | Description
Experiment ID | Unique identifier
Experiment Name | Name of the experiment
Phase | Phase 1 / Phase 2 / Next Set
Owner | Responsible person
Pilot Stores | Participating Pantaloons stores
Objective | Purpose of the experiment
Current Status | Execution status
Evaluation Outcome | Successful / Unsuccessful / Under Evaluation
Progress | Progress percentage, where supported
Last Updated | Latest meeting date
Timeline | Confirmed timeline
Attention Required | Yes / No

Allow filtering by phase, owner, status, and store.

B. Individual Experiment Detail Page

Every experiment should have its own detailed page.

Include:

1. Experiment Overview

- Experiment name.
- Experiment ID.
- Phase.
- Business objective.
- Customer problem being addressed.
- Proposed solution.
- Detailed description.
- Pilot store information.
- Experiment owner.
- Supporting team members.

2. Success Metrics / KPIs

Display all metrics being measured.

Examples, where relevant:

- Customer engagement.
- Notification open rates.
- Store footfall.
- Product scans.
- App engagement.
- Trial-to-purchase conversion.
- Checkout time.
- Self-checkout adoption.
- Customer adoption.
- Transaction success rate.

Use only the KPIs actually mentioned in the source documents.

3. Current Experiment Status

Execution status:

- Not Started.
- In Progress.
- On Hold.
- Completed.
- Blocked.

Evaluation outcome:

- Successful.
- Unsuccessful.
- Under Evaluation.
- Inconclusive.
- Not Yet Evaluated.

Show a detailed summary of the current status, latest progress, and changes since the previous meeting.

4. Experiment Timeline

- Initial discussion date.
- Planned start date.
- Actual start date.
- Expected completion date.
- Actual completion date.
- Important milestones.

5. Historical Updates

Display all experiment-wise updates chronologically.

6. Pending Actionables

Display all open action items linked to the experiment.

7. Results and Learnings

Capture:

- Results.
- KPI performance.
- Observations.
- Customer feedback.
- Business impact.
- Challenges.
- Learnings.
- Recommendations.
- Final outcome.

Maintain historical records of all changes.

7. ACTIONABLES – DAILY TASK TRACKING

This is one of the most important modules.

Create a comprehensive task management system to help Neeha monitor daily project activities and ensure ownership and accountability.

A. Actionables Listing

Every actionable should contain:

Field | Description
Actionable ID | Unique identifier
Action Item | Task description
Experiment | Linked experiment
Phase | Associated phase
Owner | Responsible person
Supporting Members | Other involved people
Meeting Date | Date task was identified
Week | Associated meeting week
Created Date | Date recorded
Due Date | Confirmed deadline
Priority | High / Medium / Low
Status | Current task status
Description | Additional context
Dependencies | Related dependencies
Latest Update | Most recent progress
Completed Date | Actual completion date

B. Actionable Statuses

- Not Started.
- Pending.
- In Progress.
- Due Soon.
- Overdue.
- Blocked.
- Completed.
- Cancelled.

Status should be based on confirmed updates and actual due dates.

Do not mark an actionable as completed merely because it was discussed in a meeting.

C. Actionables Views

Provide three main views.

1. Week-wise View

Group tasks by meeting week.

Show:

- Week/date.
- Action item.
- Experiment.
- Owner.
- Due date.
- Status.
- Latest update.

2. Owner-wise View

Group tasks by responsible person.

Show:

- Owner name.
- Total tasks.
- Completed tasks.
- Pending tasks.
- Overdue tasks.
- Due-soon tasks.

3. Experiment-wise View

Group all actionables under the relevant experiment.

Display complete task history and pending activities.

D. My Daily Tasks – Neeha's Personal Command Centre

Create a dedicated personal dashboard for Neeha.

This should answer: "What do I need to focus on today?"

Display:

- Tasks due today.
- Overdue tasks.
- Tasks due in the next seven days.
- Recently completed tasks.
- Tasks awaiting updates.
- High-priority tasks.
- Tasks requiring follow-up from other owners.
- Upcoming meetings and project milestones.

Include a dedicated My Follow-ups section.

Neeha should be able to create personal reminders for following up with team members without changing the ownership of the original actionable.

Allow manual task management:

- Add an actionable.
- Update status.
- Assign an owner.
- Change or confirm a due date.
- Add progress notes.
- Link an experiment.
- Mark a task completed.

Maintain an audit trail of manual updates.

8. SCALE-UP PLANNED PROJECTS

Create a separate top-level section called Scale-up Planned Projects.

This section will track experiments that have been completed, evaluated, and identified for potential expansion beyond their initial pilot stores.

The objective is to monitor the transition from pilot experiments to broader implementation across Pantaloons stores.

A. Scale-up Project Categories

Include experiments that are:

- Under consideration for scale-up.
- Recommended for scale-up.
- Awaiting business approval.
- Approved for scale-up.
- Under rollout planning.
- Currently being rolled out.
- Already scaled up and undergoing performance monitoring.

Do not automatically move every successful experiment into this section.

B. Scale-up Project Listing

Include:

Field | Description
Project / Experiment Name | Name of experiment
Original Phase | Phase 1 / Phase 2 / Next Set
Original Experiment Owner | Pilot owner
Scale-up Owner | Expansion owner
Pilot Stores | Original pilot stores
Planned Scale-up Stores | Proposed expansion stores
Scale-up Status | Current implementation stage
Approval Status | Proposed / Under Review / Approved / Rejected
Planned Start Date | Expected start
Target Completion Date | Expected completion
Current Progress | Implementation progress
Dependencies | Technology / infrastructure / operations
Latest Update | Most recent progress
Next Steps | Pending activities

C. Scale-up Status

- Under Consideration.
- Business Evaluation.
- Awaiting Approval.
- Approved for Scale-up.
- Planning in Progress.
- Rollout in Progress.
- On Hold.
- Completed.
- Rejected.

D. Individual Scale-up Project Details

Include:

1. Original experiment background.
2. Pilot execution summary.
3. Pilot results.
4. Business impact.
5. Reason for recommending scale-up.
6. Scale-up strategy.
7. Target stores.
8. Rollout approach.
9. Implementation timeline.
10. Resource requirements.
11. Technology dependencies.
12. Operational dependencies.
13. Scale-up owner.
14. Supporting team.
15. Key milestones.
16. Pending actionables.
17. Risks and challenges.
18. Latest progress updates.
19. Post-scale-up performance monitoring.

E. Scale-up Actionables

Track all scale-up activities separately while linking them to the original experiment.

Examples:

- Identify additional stores.
- Obtain business approval.
- Finalise technology requirements.
- Coordinate with store operations.
- Complete infrastructure readiness.
- Initiate rollout.
- Monitor post-rollout performance.

These tasks should also appear in the central Actionables module.

F. Scale-up Pipeline

Create a visual progression:

Pilot Experiment → Results Evaluation → Scale-up Recommendation → Business Approval → Rollout Planning → Implementation → Performance Monitoring.

Clearly differentiate between a proposed scale-up and an approved scale-up.

Capture all decisions and approvals from meeting transcripts.

9. RESULTS & INSIGHTS

Create a dedicated module to evaluate experiment performance.

Display:

- Completed experiments.
- Successful experiments.
- Unsuccessful experiments.
- Experiments under evaluation.
- KPI results.
- Actual versus target performance.
- Customer engagement.
- Business impact.
- Customer experience improvements.
- Key observations.
- Learnings.
- Recommendations.

Allow comparisons across different experiments and phases.

Where results are available, provide graphical representations.

Do not assume an experiment is successful without documented results or explicit confirmation.

Include recommendations for further testing, improvement, or scale-up only where supported by the available information.

10. WEEKLY MEETING TRANSCRIPT INTELLIGENCE

This is a core feature of the platform.

Every week, Neeha will upload a new meeting transcript into the material folder.

The platform must analyse the transcript and update the project records through an approval-based workflow.

A. Transcript Analysis

For every new transcript:

1. Identify the meeting date from the filename.
2. Read the complete transcript.
3. Identify experiments discussed.
4. Extract experiment-wise updates.
5. Identify new actionables.
6. Identify updates to existing actionables.
7. Identify owners.
8. Extract agreed timelines.
9. Capture decisions.
10. Identify risks and dependencies.
11. Capture results and observations.
12. Identify changes in experiment status.
13. Identify scale-up discussions.
14. Identify management approvals or pending decisions.
15. Identify items requiring clarification.

B. Detailed Meeting Summary

Generate the following output for every meeting.

1. Executive Summary

A concise overview of the entire meeting.

2. Experiment-wise Updates

For each experiment:

- What was discussed?
- What progress was made?
- What changed since the previous meeting?
- What is the latest status?
- What are the pending activities?
- Were decisions taken?

3. New Actionables

Capture all newly identified action items with their owners, linked experiments, and deadlines.

4. Existing Actionables – Updates

Identify existing tasks discussed again and update their progress without creating duplicates.

5. Decisions Taken

Record all confirmed decisions.

6. Risks and Dependencies

Identify blockers, risks, and dependencies.

7. Timelines and Milestones

Extract all explicit dates and commitments.

8. Scale-up Updates

Identify new scale-up opportunities, recommendations, approvals, and rollout updates.

9. Items Requiring Clarification

Highlight missing owners, unclear deadlines, conflicting commitments, and ambiguous statements.

C. Historical Meeting Repository

Create a dedicated Meeting Updates section.

Display all meetings chronologically, with the latest meeting first.

Every meeting record should contain:

- Meeting date.
- Executive summary.
- Experiments discussed.
- New actionables.
- Updated actionables.
- Decisions.
- Risks.
- Dependencies.
- Scale-up discussions.

Allow users to open previous meetings and review historical summaries.

11. WEEKLY CHANGE TRACKER

Create a dedicated feature to compare project status between consecutive meetings.

This is important for tracking what changed from one week to the next.

For every meeting, show:

- Newly added experiments.
- Experiment status changes.
- New actionables.
- Completed actionables.
- Overdue actionables.
- Changed owners.
- Revised deadlines.
- New risks.
- Resolved dependencies.
- New decisions.
- Changes in scale-up plans.

Example:

Parameter | Previous Week | Latest Week
Experiment Status | In Progress | Completed
Pending Actionables | 5 | 3
Pilot Status | Awaiting Execution | Pilot Completed
Dependencies | Store Readiness | Resolved

Include a visual change summary with indicators for:

- Added.
- Updated.
- Completed.
- Delayed.
- Resolved.
- Awaiting Decision.

All comparisons should be based on actual historical records.

12. OWNERSHIP AND ACCOUNTABILITY TRACKER

Create a central ownership dashboard.

This should provide visibility into team responsibilities.

For each team member, display:

- Name.
- Experiments owned.
- Actionables assigned.
- Completed actionables.
- Pending actionables.
- Overdue actionables.
- Tasks due this week.
- Tasks awaiting updates.

Allow users to drill down into individual owners to view their complete task list.

Clearly differentiate experiment ownership from actionable ownership.

13. SOURCE TRACEABILITY AND AUDIT HISTORY

Every extracted update should be traceable to its source.

For every experiment update or actionable, capture:

- Source meeting date.
- Source transcript filename.
- Relevant meeting context or transcript excerpt, where available.
- Date the update was recorded.
- Whether the update was AI-extracted or manually entered.
- Whether the update was approved by Neeha.

Allow Neeha to open the corresponding meeting record from an experiment or actionable.

Maintain a complete history of:

- Previous statuses.
- Revised timelines.
- Ownership changes.
- Updated descriptions.
- Decisions.
- Approved and rejected changes.

Never overwrite historical records.

14. MANDATORY REVIEW AND APPROVAL WORKFLOW

This is a non-negotiable requirement.

The platform must never automatically update the master dashboard immediately after processing a new transcript.

All proposed changes must be presented to Neeha first.

Required Workflow

Step 1 – Transcript Upload

Identify the newly uploaded transcript in the material folder.

Step 2 – AI Analysis

Read and analyse the complete transcript.

Step 3 – Compare with Existing Records

Compare all extracted information against existing experiment and actionable records.

Step 4 – Generate Proposed Updates

Create a proposed update report divided into:

- New experiments.
- Updated experiment statuses.
- New actionables.
- Updates to existing actionables.
- Ownership changes.
- Timeline changes.
- Decisions.
- Risks and dependencies.
- New results.
- Scale-up updates.
- Items requiring clarification.

Step 5 – Present for Review

Show Neeha a clear review interface.

Each proposed change should show:

- Existing information.
- Proposed new information.
- Source meeting date.
- Reason for the change.
- Related experiment or actionable.

Step 6 – Individual Approval

Allow Neeha to:

- Approve.
- Reject.
- Edit before approval.
- Mark as requiring clarification.

Approval should be possible at an individual change level.

Step 7 – Update Master Dashboard

Only after Neeha explicitly approves a change should it be applied to the master records.

Step 8 – Maintain Audit Trail

Save all approved changes and retain previous versions.

Rejected changes must not alter existing master records.

Ambiguous information must be flagged instead of being interpreted as a confirmed decision.

15. REPORTS AND MANAGEMENT PRESENTATIONS

Create a management reporting module.

The platform should generate professional reports for senior management and steering committee reviews.

A. Weekly Project Review Report

Include:

- Executive project summary.
- Overall project status.
- Phase-wise progress.
- Experiment-wise updates.
- Key accomplishments.
- Pending actionables.
- Overdue tasks.
- Upcoming milestones.
- Key risks.
- Dependencies.
- Decisions required.
- Scale-up pipeline updates.
- Next week's priorities.

B. Monthly Steering Committee Report

Include:

- Project overview.
- Phase-wise progress.
- Experiment status distribution.
- Successful and unsuccessful experiments.
- Experiments under evaluation.
- Key results.
- Business impact.
- Scale-up opportunities.
- Approved scale-up projects.
- Risks and management escalations.
- Critical decisions required.
- Next month's priorities.

C. Actionables Report

Include:

- Owner-wise accountability.
- Pending tasks.
- Overdue tasks.
- Completed tasks.
- Upcoming deadlines.
- Tasks requiring intervention.

D. Export Options

Provide export functionality in:

- PDF.
- Excel.

Ensure that exported reports have a professional layout suitable for management circulation.

16. PERSONAL PRODUCTIVITY FEATURES FOR NEEHA

In addition to project-level tracking, create features that make daily management easier.

A. My Follow-ups

Allow Neeha to create personal reminders.

Examples:

- Follow up with the technology team.
- Check pilot store readiness.
- Obtain an update from the experiment owner.
- Follow up on pending approvals.

These personal reminders should be separate from official project actionables.

B. Daily Priority View

Highlight:

- Critical tasks.
- Overdue items.
- Tasks due today.
- Upcoming deadlines.
- Pending decisions.
- Important follow-ups.

C. Weekly Focus

Display:

- Top priorities for the week.
- Important milestones.
- Experiments requiring attention.
- Owners requiring follow-up.
- Management decisions pending.

D. Recently Updated

Display the experiments and actionables updated most recently.

E. Notifications and Reminders

Where supported, provide reminders for:

- Approaching deadlines.
- Overdue tasks.
- Pending approvals.
- Upcoming milestones.
- Tasks awaiting progress updates.

17. UI / UX DESIGN REQUIREMENTS

Build a premium, modern enterprise SaaS dashboard.

Design inspiration:

- Linear.
- Notion.
- Asana.
- Monday.com.

Visual Style

Use:

- White or light neutral backgrounds.
- Deep navy or charcoal text.
- Subtle blue, purple, or teal accents.
- Rounded cards.
- Minimalist icons.
- Professional typography.
- Clean tables.
- Subtle shadows.
- Consistent spacing.

Use colours consistently:

- Green: Completed / Successful.
- Blue: In Progress.
- Amber: Pending / Due Soon.
- Red: Overdue / Blocked / Attention Required.
- Grey: Not Started / Not Available.

Avoid excessive animations, decorative elements, or clutter.

The platform should be highly readable and suitable for screen-sharing in senior management meetings.

Functional Requirements

Include:

- Search across experiments and actionables.
- Filters by phase, owner, status, date, and store.
- Sorting by priority and due date.
- Expandable experiment details.
- Interactive charts.
- Drill-down functionality.
- Editable task records.
- Historical activity tracking.
- Exportable reports.
- Review and approval interface.

18. DATABASE AND DATA ARCHITECTURE

Build a structured and interconnected database.

Core entities should include:

1. Projects.
2. Phases.
3. Experiments.
4. Team Members.
5. Actionables.
6. Personal Follow-ups.
7. Meetings.
8. Meeting Summaries.
9. Experiment Updates.
10. Decisions.
11. Risks and Dependencies.
12. Results and KPIs.
13. Scale-up Projects.
14. Scale-up Milestones.
15. Approval Records.
16. Audit Logs.

Data Integrity Rules

- Every experiment should have a unique identifier.
- Every actionable should have a unique identifier.
- Avoid duplicate experiments and tasks.
- Maintain historical records.
- Preserve original meeting dates.
- Maintain links between experiments and their actionables.
- Maintain links between original experiments and scale-up projects.
- Distinguish AI-extracted data from manually entered data.
- Maintain approval records.
- Never overwrite historical information.
- Ensure all displayed counts are calculated from the underlying records.

The database should support multiple users and future expansion.

19. INITIAL APPLICATION SETUP AND DATA INGESTION

Before finalising the dashboard, process all the files in the material folder.

Follow this sequence:

1. Read the experiment files.
2. Identify the complete experiment inventory.
3. Categorise experiments into Phase 1, Phase 2, and Next Set.
4. Read all meeting transcripts in chronological order using filename dates.
5. Build the initial project timeline.
6. Identify experiment owners.
7. Extract historical actionables.
8. Identify completed, pending, and overdue activities wherever dates and status are supported.
9. Identify results and evaluation outcomes.
10. Identify scale-up opportunities and decisions.
11. Create the initial project database.
12. Generate the first executive dashboard.

Use the latest available meeting transcript as the basis for the latest project status, while preserving historical records.

If information conflicts, flag it for Neeha's review.

The initial data ingestion should also have a review mechanism for uncertain or conflicting records.

20. FINAL EXPECTED OUTCOME

The final platform should allow Neeha to manage Project Next Horizon from a single interface.

At any point, the platform should answer:

Project Overview

- What is the overall project status?
- How many experiments are being tracked?
- What is the progress across phases?

Experiment Tracking

- What is happening with each experiment?
- Who owns it?
- What is the current status?
- What are the latest updates?
- What are the results?

Daily Task Tracking

- What needs my attention today?
- Which tasks are overdue?
- Who needs to be followed up with?
- What is due this week?

Scale-up Management

- Which experiments are recommended for scale-up?
- Which are approved?
- What is the rollout status?
- Which stores are planned for expansion?
- What are the pending dependencies?

Weekly Review

- What changed since the previous meeting?
- What new actionables were created?
- What decisions were taken?
- What risks need attention?

Management Reporting

- What is the overall project health?
- What are the major achievements?
- What needs management intervention?
- What are the next priorities?

The platform must evolve every week as new meeting transcripts are uploaded.

Most importantly, no changes should be made to the master dashboard without Neeha's explicit approval.

Build a fully functional, data-driven, intelligent project management platform rather than a static prototype.

The end result should be a reliable, professional, management-ready platform that supports daily execution, weekly reviews, experiment monitoring, and long-term scale-up planning for Project Next Horizon.

Final recommended application structure

This is the navigation structure I recommend implementing:

PROJECT NEXT HORIZON

Project management workspace

01. Home

Overview

02. Experiments

- Phase 1
- Phase 2
- Next Set of Experiments

03. Actionables

- My Daily Tasks
- Week-wise
- Owner-wise
- Experiment-wise

04. Scale-up Planned Projects

05. Results & Insights

06. Meeting Updates

07. Reports

08. Review & Approvals

My final implementation recommendations

I would prioritise these five things during development:

1. Data accuracy first: Correctly ingest all historical experiments and transcripts before populating the dashboard.
2. Daily productivity second: Make My Daily Tasks and My Follow-ups exceptionally easy to use.
3. Transcript intelligence third: Automate weekly extraction, comparison, and proposed updates.
4. Approval workflow fourth: Ensure Neeha controls every change to the master database.
5. Management visibility fifth: Make the Home dashboard, Scale-up pipeline, and reports presentation-ready.

One particularly important point: Keep Phase 1, Phase 2, Next Set of Experiments, and Scale-up Planned Projects interconnected, but treat them as distinct tracking categories. This will prevent the project from becoming confusing as successful pilot experiments transition into larger implementation programmes.

The intended experience is simple: Neeha uploads the weekly transcript, reviews the AI-generated changes, approves them, and the entire Project Next Horizon dashboard becomes up to date.
