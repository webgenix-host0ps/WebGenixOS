# CompanyOS vs Jira — Feature Comparison

## Overview

| Dimension | Jira | CompanyOS |
|---|---|---|
| Type | Dedicated issue tracking & agile project management | Full-stack Company Operating System (OS) |
| Target | Software teams | Entire company (all departments) |
| License | Proprietary (SaaS / DC) | Open-source / self-hosted |
| Core focus | Issue tracking, agile boards, reporting | Projects, tasks, reports, notes, KB, analytics, HR |

---

## 1. Task & Issue Management

| Feature | Jira | CompanyOS | Notes |
|---|---|---|---|
| Task CRUD | ✅ Full | ✅ Basic | CompanyOS has create, update, delete, status transitions |
| Issue types | ✅ Story, Task, Bug, Epic, Sub-task, Custom | ❌ Missing | Only generic "task" — no type distinction |
| Custom fields | ✅ Unlimited (text, number, date, select, etc.) | ❌ Missing | No custom field support at all |
| Priority | ✅ P0–P4 (critical, blocker, major, minor, trivial) | ❌ Missing | No priority field on tasks |
| Time tracking | ✅ Log work, remaining estimate, original estimate | ❌ Missing | No time tracking whatsoever |
| Labels / Tags | ✅ Free-form labels | ⚠️ Partial | Tasks have no labels; Notes have tags only |
| Subtasks | ✅ Full (parent-child hierarchy) | ⚠️ Partial | Subtask field exists but no hierarchy traversal |
| Dependencies | ✅ Blocks / is blocked by / relates to / duplicates | ⚠️ Partial | Dependencies exist as generic array |
| Checklists | ✅ Checklist items with % complete | ✅ Basic | Checklists exist on tasks |
| Attachments | ✅ Drag-and-drop file upload | ❌ Missing | No file upload anywhere |
| Custom workflows | ✅ Visual workflow editor, unlimited statuses, transitions | ❌ Missing | Hardcoded: todo → in_progress → review → done |
| Bulk operations | ✅ Bulk edit, transition, delete, watch | ❌ Missing | No batch operations |
| Recurring tasks | ✅ Via automation | ❌ Missing | No recurring/scheduled tasks |

## 2. Agile Boards

| Feature | Jira | CompanyOS | Notes |
|---|---|---|---|
| Scrum board | ✅ Full (sprint planning, active sprint, completed) | ❌ Missing | No sprint concept at all |
| Kanban board | ✅ Drag-and-drop swimlanes, WIP limits | ❌ Missing | No board visualization |
| Backlog | ✅ Ranked backlog with drag-and-drop | ❌ Missing | No backlog management |
| Sprint planning | ✅ Sprint goal, scope, estimate capacity | ❌ Missing | No sprints |
| Velocity tracking | ✅ Automatic velocity calculation | ❌ Missing | No velocity |
| Burndown / Burnup | ✅ Real-time charts | ❌ Missing | No sprint charts |
| Cumulative flow diagram | ✅ CFD chart | ❌ Missing | Not available |
| Control chart | ✅ Cycle time analysis | ❌ Missing | Not available |

## 3. Project Management

| Feature | Jira | CompanyOS | Notes |
|---|---|---|---|
| Project CRUD | ✅ Full | ✅ Full | Both have creation, members, milestones |
| Roadmaps | ✅ Timeline view with dependencies | ❌ Missing | No Gantt / timeline view |
| Milestones | ✅ With dates and progress | ✅ Basic | Milestones exist but no %-complete tracking |
| Project templates | ✅ Scrum, Kanban, Bug tracking, etc. | ❌ Missing | No template system |
| Project categories | ✅ Categories + archived | ❌ Missing | No project categorization |
| Activity stream | ✅ Per-project activity log | ❌ Missing | Only global audit log, not per-project |
| Team calendars | ✅ Calendar view of issues | ❌ Missing | No calendar view |
| Guest / customer access | ✅ Portal for external users | ❌ Missing | No external/customer user support |

## 4. Reporting & Analytics

| Feature | Jira | CompanyOS | Notes |
|---|---|---|---|
| Dashboard | ✅ Customizable gadgets | ⚠️ Basic | Static numeric cards only |
| Sprint reports | ✅ Sprint report with completed/incomplete | ❌ Missing | No sprints |
| Velocity chart | ✅ Track velocity over time | ❌ Missing | Not available |
| Created vs resolved | ✅ Weekly/monthly graph | ❌ Missing | Not available |
| Average resolution time | ✅ Built-in | ⚠️ Partial | Avg completion time exists for tasks |
| User workload | ✅ Issue assignment count | ⚠️ Partial | Workload distribution exists with utilization bars |
| Team performance | ✅ Per-user metrics | ✅ Basic | Completion rate + overdue stats |
| Time tracking report | ✅ Logged time per user/issue | ❌ Missing | No time tracking |
| SLA report | ✅ For Service Desk | ❌ Missing | No SLA concept |
| PDF/CSV export | ✅ Export reports | ❌ Missing | No export functionality |

## 5. Collaboration

| Feature | Jira | CompanyOS | Notes |
|---|---|---|---|
| Comments | ✅ Rich text, @mentions, attachments | ✅ Basic | Plain text comments on tasks |
| @mentions | ✅ With notifications | ❌ Missing | No mention system |
| Watchers | ✅ Watch / unwatch issues | ✅ Basic | Watchers exist on tasks |
| Notifications | ✅ Email + in-app, configurable schemes | ⚠️ Partial | In-app only, no email |
| Shared filters | ✅ Saved and shared JQL filters | ❌ Missing | No saved filters |
| Activity feed | ✅ Real-time stream per project | ❌ Missing | No feed |
| Team calendars | ✅ Integration | ❌ Missing | Not available |

## 6. Documentation & Knowledge

| Feature | Jira | CompanyOS | Notes |
|---|---|---|---|
| Confluence integration | ✅ Deep linking, inline content | ❌ Missing | No integration with wiki |
| Internal KB | ✅ Confluence | ✅ Built-in | Knowledge Base module exists |
| Rich text editor | ✅ / commands, macros, tables | ❌ Missing | Basic content fields |
| Version history | ✅ Confluence page history | ✅ Basic | Note version history exists (separate collection) |
| Notes | ❌ (Confluence separate) | ✅ Built-in | Notes module with categories, tags, pinning |

## 7. Search & Filtering

| Feature | Jira | CompanyOS | Notes |
|---|---|---|---|
| JQL | ✅ Full query language with functions | ❌ Missing | No advanced query language |
| Quick search | ✅ Instant search across all fields | ✅ Basic | Text search via MongoDB $regex |
| Saved filters | ✅ Named, shareable filters | ❌ Missing | Not available |
| Advanced search | ✅ Multi-criteria with operators | ⚠️ Partial | Query params on list endpoints |
| Cross-project search | ✅ Across all projects | ⚠️ Partial | Task/project search exists but limited |

## 8. Administration & Security

| Feature | Jira | CompanyOS | Notes |
|---|---|---|---|
| Permission schemes | ✅ Per-project roles & permissions | ❌ Missing | Only global RBAC (director/manager/employee) |
| Issue security | ✅ Restrict issues to specific users/groups | ❌ Missing | No per-issue security |
| Screen schemes | ✅ Different fields per issue operation | ❌ Missing | No field-level configuration |
| Notification schemes | ✅ Per-event email rules | ❌ Missing | No configurable notifications |
| Global permissions | ✅ Jira admin, system admin | ✅ Basic | RBAC with 3 roles |
| User groups | ✅ Flexible groups + roles | ❌ Missing | Only the 3 fixed roles |
| Audit logging | ✅ Admin audit log | ✅ Basic | Global audit log exists |
| SSO / SAML / OAuth | ✅ Enterprise SSO | ❌ Missing | No SSO support |

## 9. Integrations & APIs

| Feature | Jira | CompanyOS | Notes |
|---|---|---|---|
| REST API | ✅ Full, versioned | ✅ Basic | REST endpoints for all modules |
| Webhooks | ✅ Event-based HTTP callbacks | ❌ Missing | No webhook system |
| Git integration | ✅ Bitbucket, GitHub, GitLab | ❌ Missing | No Git provider links |
| CI/CD integration | ✅ Jenkins, CircleCI, etc. | ❌ Missing | No pipeline integration |
| Slack / Teams | ✅ Notifications & commands | ❌ Missing | No chat integration |
| Marketplace | ✅ 5000+ add-ons | ❌ Missing | No plugin/extension system |
| Import tools | ✅ CSV, Jira, Trello, GitHub, etc. | ❌ Missing | No import/export |
| Zapier / IFTTT | ✅ Zapier integration | ❌ Missing | No low-code automation |

## 10. Automation

| Feature | Jira | CompanyOS | Notes |
|---|---|---|---|
| Automation rules | ✅ If-this-then-that, triggers, conditions | ❌ Missing | No automation engine |
| Scheduled jobs | ✅ Cron-like triggers | ❌ Missing | No scheduled tasks |
| SLA automation | ✅ Auto-escalation, breach notifications | ❌ Missing | No SLA engine |

## 11. UX & Quality of Life

| Feature | Jira | CompanyOS | Notes |
|---|---|---|---|
| Drag-and-drop | ✅ Everywhere (board, backlog, rank) | ❌ Missing | No drag-and-drop |
| Keyboard shortcuts | ✅ `g` + `d` dashboard, `c` create, etc. | ❌ Missing | No shortcuts |
| Dark mode | ✅ | ❌ Missing | Light mode only |
| Mobile app | ✅ iOS & Android | ❌ Missing | Web-only (responsive) |
| Email integration | ✅ Create issues from email, comment via email | ❌ Missing | No email handling |
| Real-time updates | ✅ WebSocket live updates | ❌ Missing | REST only, polling required |

## Summary — What to Build Next (Priority Order)

### 🔴 High Priority (core missing features)

| # | Feature | Reason |
|---|---|---|
| 1 | **Priority & issue types** | Without this, tasks are flat and unstructured |
| 2 | **Kanban board** | The #1 visualization tool — drag-and-drop status columns |
| 3 | **Sprints & backlog** | Essential for Scrum teams |
| 4 | **File attachments** | Critical for real work (screenshots, docs) |
| 5 | **Rich text editor** | Comments and descriptions need formatting |
| 6 | **Email notifications** | Without email, users must be logged in to see anything |

### 🟡 Medium Priority

| # | Feature | Reason |
|---|---|---|
| 7 | **Custom fields + workflows** | Makes the system adaptable to different teams |
| 8 | **Time tracking** | Needed for estimation and reporting |
| 9 | **@mentions** | Core collaboration pattern |
| 10 | **Real-time (WebSockets)** | Instant updates without page refresh |
| 11 | **Webhooks** | Enables integrations with other tools |
| 12 | **Bulk operations** | Managing many tasks without bulk is painful |

### 🟢 Nice-to-Have

| # | Feature | Reason |
|---|---|---|
| 13 | Automation engine | Makes the platform "smart" over time |
| 14 | JQL-like query language | Advanced filtering |
| 15 | Roadmaps / Gantt | Long-term planning view |
| 16 | Mobile app | On-the-go access |
| 17 | SSO / enterprise auth | Required for larger companies |
| 18 | Marketplace / plugins | Extensibility |
| 19 | Import/export (CSV, JSON) | Data portability |

---

## What CompanyOS Does Better

| Area | Advantage |
|---|---|
| **Scope** | Covers the whole company (notes, KB, reports, analytics) — not just dev teams |
| **Daily reporting** | Built-in daily/weekly/monthly report with approval workflow |
| **Knowledge management** | Native KB with publish workflow, not a separate product |
| **Notes with versioning** | Full note-taking with history, not an add-on |
| **Team performance analytics** | Workload + productivity scoring across all departments |
| **Cost** | Free, self-hosted — no per-user SaaS fees |
| **Data ownership** | You own all data on your infrastructure |
| **Customization freedom** | Full access to the codebase — unlimited customization |

---

## Implementation Progress

| Feature | Status | Backend | Frontend |
|---|---|---|---|
| Priority (none/low/med/high/critical) | ✅ Done | Task types + schema + validator | Types + badges |
| Issue types (task/story/bug/epic/subtask) | ✅ Done | Task types + schema + validator | Types + icons |
| Story Points | ✅ Done | Task types + schema | Types |
| Labels | ✅ Done | Task types + schema (labels[]) | Types |
| Original / Remaining estimate | ✅ Done | Task types + schema | Types |
| Custom workflows engine | ✅ Done | New `workflows/` module | WorkflowsPage |
| Sprints & Backlog | ✅ Done | New `sprints/` module | SprintsPage + SprintDetail |
| File attachments (multer, 50MB) | ✅ Done | New `attachments/` module | Attachments picker (API ready) |
| Time tracking (log work) | ✅ Done | Task worklogs + logWork endpoint | API ready |
| @mentions in comments | ✅ Done | Comment mentions[] field | API ready |
| WebSocket real-time events | ✅ Done | Socket.io server + user rooms | Ready for frontend client |
| Email notifications | ✅ Done | SMTP integration in notifications | Auto-sends on key events |
| Webhooks (trigger + logs) | ✅ Done | New `webhooks/` module + logSchema | WebhooksPage |
| Bulk operations (update/delete/transition) | ✅ Done | Task repository + controller | API ready |
| JQL-like search | ✅ Done | Task repository.searchJQL() | API ready |
| Kanban board | ✅ Done | Task repository.getKanbanBoard() | KanbanBoard component |
| Roadmap / Gantt | ✅ Done | Task repository.getRoadmap() | RoadmapPage |
| Calendar view | ✅ Done | Task repository.getCalendarTasks() | CalendarPage |
| Rich text editor (TipTap) | ❌ Pending | Needs frontend package + component | TBD |
