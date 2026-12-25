# Timeline Task Writing Guidelines

This document defines the official standards, naming conventions, and database categorization rules for writing tasks and time entries on the TETRA timeline and Kanban board.

---

## 1. Core Principles

1. **Anti-Generic Integrity**: Never log vague or repetitive titles like *"Develop the web app for X"* across multiple days. Every task must describe a distinct, day-specific deliverable derived from actual roadmap milestones, commits, or sprint backlogs.
2. **Standard 8.0-Hour Workday with 3.0-Hour Break Total**: Net daily work time must equal exactly **8.0 hours (480 minutes)**, and daily break time must total exactly **3.0 hours (180 minutes)**. The attendance span between clock-in and clock-out must equal **11.0 hours (660 minutes)** to fully encapsulate work entries and the 3-hour break total.
3. **Respect Existing Meetings**: Meetings (e.g., English training, team check-ins) are immutable anchors. Never deduct or steal time from scheduled meetings. Feature development hours are allocated around them.
4. **Clean Kanban Representation**: Active tasks in the current work week must sit in the `in_progress` state on the Kanban board. Completed standalone tasks (meetings, weekly briefings) sit in `done`.

---

## 2. The 3-Part Task Title Standard

All task titles must follow this strict three-part structure:

$$\mathbf{[Sub\ Category]\ -\ [Main\ Task\ Title]\ -\ [Progress\ /\ Deliverable]}$$

### Part 1: Sub Category
Identifies the organizational or functional domain:

- **Cross-Department Collaboration**: Prefix with `Dept. <Name>` when collaborating with or delivering work for other teams:
  - `Dept. Operations`
  - `Dept. HR`
  - `Dept. Finance`
  - `Dept. Marketing`
- **Internal IT Domains**:
  - `IT Asset Management`: Device checking, hardware tracking, employee device compliance (e.g., LAPS).
  - `IT Service Management`: IT ticketing, helpdesk queues, incident management, request fulfillment (e.g., ORBIT).
  - `Support Tools Utility`: Developer tools, CLI setups, local dev scripts, companion utilities.
  - `AI Agent`: Autonomous agents, engineering orchestrators, harness setups (Hermes, OpenClaw, Codex).
  - `Automation Workflow`: Event webhooks, integration flows, cron automations (n8n).
  - `Infrastructure Management`: Container provisioning, VPS setup, reverse proxies (Caddy/Cloudflare), cloud database clusters.
  - `Cyber Security`: Egress lockdown, API credentials security, authorization, RBAC policies, security audits.

### Part 2: Main Task Title / Project Context
Identifies the overarching project or initiative:
- `Device Checking Process`
- `IT Ticketing Process`
- `Hermes Orchestrator`
- `OpenClaw Agent`
- `n8n Integration`
- `Coordination with Agent`

### Part 3: Progress / Deliverable / Specific Activity
Identifies the exact deliverable, milestone, or technical accomplishment completed on that date:
- State **what was built, configured, or resolved**.
- Reference specific components, architectures, or protocols.

---

## 3. Title Examples: Good vs. Bad

| Quality | Task Title | Rationale |
| :--- | :--- | :--- |
| ❌ **Bad** | `Develop the web app for Device Checking process` | Generic, duplicated across multiple days, gives zero context on daily output. |
| ❌ **Bad** | `IT Ticketing - Coding backend` | Missing subcategory, lacks technical specificity, unhelpful for timesheets. |
| ❌ **Bad** | `Bug fixes and meetings` | Blends distinct activities together; violates attendance and audit requirements. |
| ✅ **Good** | `IT Asset Management - Device Checking Process - Architecture Setup, Domain Models & Evidence Blob Store` | Clear domain, defined project, concrete storage & domain deliverable. |
| ✅ **Good** | `IT Service Management - IT Ticketing Process - Next.js Prisma Framework Setup & PostgreSQL Schema Architecture` | Clear domain, identifies framework & database setup milestone. |
| ✅ **Good** | `AI Agent - OpenClaw Agent - OC-01: Approval brief` | References sprint ID, defines specific security & management deliverable. |
| ✅ **Good** | `Dept. Operations - Email Creation Template - Run Workflow on the First 25 Data rows` | Cross-department collaboration, specific operational milestone. |

---

## 4. Database Category Mapping (`category_id`)

In the TETRA PostgreSQL database, each task and time entry is associated with an official category key. Do not dump all technical tasks into a single category. Categorize based on the primary nature of the deliverable:

| Category Key | Category Display Name | Applicable Work & Deliverables |
| :--- | :--- | :--- |
| `infrastructure_management` | Infrastructure Management | Storage blob stores, database provisioning, Prisma schema migrations, Docker Compose stacks, background worker daemons, local dev DBs (PGlite), host provisioning. |
| `technology_innovation` | Technology Optimization & Innovation | Frontend features, form validation, filterable UI tables, CSV exports, E2E test suites (Playwright), workflow logic, agent routing matrix. |
| `cyber_security` | Cyber Security | Approval briefs for IT managers, API key isolation (`chmod 600`), egress firewall rules, tool execution lockdown, token authorization. |
| `meeting` | Meeting | Recurring syncs, stakeholder meetings, IT department check-ins. |
| `training` | Training | English training, security training, technical workshops. |
| `website_management` | Website Management | Public website administration, landing page updates, CMS changes. |

---

## 5. Working Hours, Breaks & Schedule Architecture

TETRA enforces strict daily time accounting:

### Timezone Standards
- **Database Storage**: Timestamps must be stored in **UTC** (`Z`).
- **User Interface & Planning**: Displayed in **WIB (UTC+7)**.
  - Example: `09:00 WIB` = `02:00 UTC`
  - Example: `18:00 WIB` = `11:00 UTC`

### Daily Work & Attendance Duration Formula
TETRA enforces exact mathematical balance between work entries, breaks, and daily attendance:

$$\mathbf{Gross\ Attendance\ Span\ (11.0h\ /\ 660m)\ -\ Total\ Breaks\ (3.0h\ /\ 180m)\ =\ Net\ Work\ Duration\ (8.0h\ /\ 480m)}$$

- **Net Work Duration**: Exactly **8.0 hours (480 minutes)** across completed `time_entries`.
- **Total Daily Breaks**: Exactly **3.0 hours (180 minutes)** across all `break_entries`.
- **Gross Attendance Span**: Exactly **11.0 hours (660 minutes)** from `clock_in_at` to `clock_out_at`.

### Official Break Periods (Total 3.0h / 180m)
Breaks are recorded in `break_entries` linked to the daily attendance ID. Total break time for every working day must sum to exactly **180 minutes (3.0 hours)**:

- **Standard Daily Split (Monday – Thursday)**:
  - **Midday Lunch & Rest Break**: `13:00 – 14:00 WIB` (`06:00 – 07:00 UTC`) — **60 minutes (1.0h)**.
  - **Evening / Rest Break**: `18:00 – 20:00 WIB` (`11:00 – 13:00 UTC`) — **120 minutes (2.0h)**.
  - *Combined Daily Break Total*: **180 minutes (3.0 hours)**.
- **Friday Split (Prayer & Lunch)**:
  - **Friday Prayer & Extended Lunch**: `11:30 – 13:30 WIB` (`04:30 – 06:30 UTC`) — **120 minutes (2.0h)**.
  - **Afternoon / Evening Break**: `17:30 – 18:30 WIB` (`10:30 – 11:30 UTC`) — **60 minutes (1.0h)**.
  - *Combined Daily Break Total*: **180 minutes (3.0 hours)**.
- **Flexible Interval Configuration**:
  - When operational needs dictate alternative break schedules (e.g. training sessions, late meetings), multiple `break_entries` may be created throughout the day provided their cumulative sum equals exactly **180 minutes (3.0 hours)** and they do not overlap with any active `time_entries`.

---

## 6. Kanban Lifecycle & Integrity Rules

1. **Unique Task Constraint**: The database enforces `unique(user_id, name)` on the `tasks` table. Each title must be distinct, naturally supported by the day-specific deliverable in Part 3.
2. **Current Week Backlog**:
   - Work scheduled for the active sprint week must have `status = 'in_progress'` so it surfaces in the Kanban "In Progress" column.
   - Fully finished standalone tasks (such as meetings or Friday review briefings) should have `status = 'done'`.
3. **Refactoring & Cleanup Safety**:
   - When renaming or updating tasks, always update the foreign key reference in `time_entries.task_id` before attempting to delete obsolete task records.
   - Ensure `time_entries.category_id` matches `tasks.category_id` to prevent reporting discrepancies.

---

## 7. Standard Schedule Blueprint (Reference Sprint)

### Example Daily Breakdown with 3.0h (180m) Break Standard (11.0h Total Span)

| Time Window (WIB) | Duration | Type | Subcategory & Activity / Task Title | Category |
| :--- | :--- | :--- | :--- | :--- |
| **10:00 – 11:45** | 105m (1.75h) | Work / Meeting | `Meeting - ITM & ITS Weekly Checkin` | Meeting |
| **11:45 – 13:00** | 75m (1.25h) | Work / Task | `Dept. HR - Employee Data Dashboard - Review Business Needs & User Personas` | Tech Innovation |
| **13:00 – 14:00** | **60m (1.0h)** | **Break (1/2)** | *Midday Lunch & Rest Break* | *Break* |
| **14:00 – 15:20** | 80m (1.33h) | Work / Meeting | `Dept. HR - Employee Data Dashboard - HR Dashboard Initial Discussion` | Meeting |
| **15:20 – 18:00** | 160m (2.67h) | Work / Task | `Dept. HR - Employee Data Dashboard - Review Business Needs & User Personas` | Tech Innovation |
| **18:00 – 20:00** | **120m (2.0h)** | **Break (2/2)** | *Evening / Rest & Dinner Break* | *Break* |
| **20:00 – 21:00** | 60m (1.0h) | Work / Meeting | `Automation Workflow - LeadGeeks Automation Discussion` | Tech Innovation |
| **Daily Summary** | **11.0h Span** | — | **Total Work: 480m (8.0h) \| Total Break: 180m (3.0h)** | — |

> [!NOTE]
> The table below records the historical sprint structure (Oct 5–9) as a reference for task naming and domain categorization:

| Day | Window (WIB) | Duration | Subcategory & Task Title | Category |
| :--- | :--- | :--- | :--- | :--- |
| **Mon** | 10:30–11:40 | 70m | `Business English Training` | Training |
| | 11:40–13:00 | 80m | `IT Asset Management - Device Checking Process - Architecture Setup, Domain Models & Evidence Blob Store` | Infra Management |
| | *13:00–14:00* | *60m* | *Lunch Break* | *Break* |
| | 14:00–15:40 | 100m | `IT Asset Management - Device Checking Process - Architecture Setup, Domain Models & Evidence Blob Store` | Infra Management |
| | 15:40–18:40 | 180m | `IT Service Management - IT Ticketing Process - Next.js Prisma Framework Setup & PostgreSQL Schema Architecture` | Infra Management |
| | 18:40–19:05 | 25m | `AI Agent - OpenClaw Agent - OC-01: Approval brief` | Cyber Security |
| | 19:05–19:30 | 25m | `AI Agent - Hermes Orchestrator - HERMES-003: Task Taxonomy` | Tech Innovation |
| **Tue** | 09:00–12:00 | 180m | `IT Asset Management - Device Checking Process - Employee Check Submission Form & Review Queue Draft Lock` | Tech Innovation |
| | 12:00–13:00 | 60m | `AI Agent - OpenClaw Agent - OC-02: Provision host` | Infra Management |
| | *13:00–14:00* | *60m* | *Lunch Break* | *Break* |
| | 14:00–17:00 | 180m | `IT Service Management - IT Ticketing Process - Playwright E2E Test Suite, Action Toasts & Loading States` | Tech Innovation |
| | 17:00–17:30 | 30m | `AI Agent - Hermes Orchestrator - HERMES-004: Agent Routing Matrix` | Tech Innovation |
| | 17:30–18:00 | 30m | `Automation Workflow - n8n Integration - W1-03: Check which apps already emit webhooks or expose usable APIs` | Tech Innovation |
| **Wed** | 09:00–12:00 | 180m | `IT Asset Management - Device Checking Process - Review Approval Email Preview & Outbox Lifecycle Worker` | Infra Management |
| | 12:00–13:00 | 60m | `AI Agent - OpenClaw Agent - OC-03: Install and pin OpenClaw` | Infra Management |
| | *13:00–14:00* | *60m* | *Lunch Break* | *Break* |
| | 14:00–17:00 | 180m | `IT Service Management - IT Ticketing Process - Embedded PGlite Local Dev Environment & Documentation Stack` | Infra Management |
| | 17:00–17:30 | 30m | `AI Agent - Hermes Orchestrator - HERMES-005: Delegation Protocol` | Tech Innovation |
| | 17:30–18:00 | 30m | `Automation Workflow - n8n Integration - W1-06: Docker Compose: n8n + dedicated Postgres...` | Infra Management |
| **Thu** | 08:30–10:10 | 100m | `Check-In: IT Dept with ITS` | Meeting |
| | 10:10–13:00 | 170m | `IT Asset Management - Device Checking Process - Period Compliance Dashboard & Playwright E2E Tests` | Tech Innovation |
| | *13:00–14:00* | *60m* | *Lunch Break* | *Break* |
| | 14:00–14:20 | 20m | `IT Asset Management - Device Checking Process - Period Compliance Dashboard & Playwright E2E Tests` | Tech Innovation |
| | 14:20–17:30 | 190m | `IT Service Management - IT Ticketing Process - Google OAuth Sign-In, RBAC Phase 1 & Ticket Search Constraints` | Tech Innovation |
| **Fri** | 08:30–09:30 | 60m | `AI Agent - Coordination with Agent - Brief Updated Task with Agent for Reporting Weekly Progress` | Tech Innovation |
| | 09:30–11:30 | 120m | `IT Asset Management - Device Checking Process - Request Changes Dialog, Resubmit Flow & Release Hardening` | Tech Innovation |
| | *11:30–13:00* | *90m* | *Friday Prayer & Lunch Break* | *Break* |
| | 13:00–14:30 | 90m | `IT Asset Management - Device Checking Process - Request Changes Dialog, Resubmit Flow & Release Hardening` | Tech Innovation |
| | 14:30–18:00 | 210m | `IT Service Management - IT Ticketing Process - Filtered Ticket List CSV Export & Platform Verification` | Tech Innovation |

---

## 8. Sample Data & Script

`scripts/inject-week-tasks.sample.ts` is a runnable example with made-up data: one Monday–Thursday day, one Friday, their breaks, and tasks in three categories. It checks the 480m work and 180m break totals and any overlaps, and writes only when run with `--write`.

Copy it for each new week. Do not commit the filled-in copies: this repository is public, and they contain real work details.
