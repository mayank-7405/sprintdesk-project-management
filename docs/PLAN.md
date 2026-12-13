# SprintDesk: project plan

## Scope (in build order)
- **P0:** auth, project CRUD, task CRUD with status and priority, validation, error handling
- **P1:** members and permissions, dashboard, search and filters, bugs, responsive UI, tests
- **P2:** comments, activity history, drag and drop, deployment
- **Out:** email invites, password reset, file uploads, real-time updates, notifications

## Architecture

    React (Vite, Tailwind, React Router, AuthContext)
        |  JSON over HTTPS, Authorization: Bearer <JWT>
    Express: route -> auth -> validate (Zod) -> access check -> controller -> error handler
        |  Mongoose
    MongoDB

### Decisions to be able to defend
| Decision | Why | Trade-off |
|---|---|---|
| Express 5 | Rejected promises reach the error handler, so no `asyncHandler` wrapper | Newer than most tutorials |
| `app.js` separate from `server.js` | Tests import the app without opening a port | One more file |
| Zod for env and request validation | One library, readable schemas, unknown fields are stripped | Rules partly repeated in Mongoose, which stays as the last guard |
| JWT in `Authorization` header, stored in `localStorage` | Works when frontend and API are on different domains | Readable by injected scripts (XSS); short expiry, documented |
| Roles are per project (owner or member), derived from the project | The same person can own one project and only be a member of another. A global `User.role` cannot express that | Differs from the brief's `User.role` field; say so in the README |
| Non-members get 404, not 403 | Does not reveal that a project exists | Slightly less specific |
| Members added by email | No endpoint that lists every user | The person must register first |

## Folder structure

    SprintDesk/
      backend/
        src/{config,models,controllers,routes,middleware,validators,utils}
        src/app.js, src/server.js
        scripts/  tests/
      frontend/
        src/{components,pages,layouts,context,hooks,services,utils}
      docs/  screenshots/

## Data model

    User 1--* Project (owner)        User *--* Project (members)
    Project 1--* Task, Bug, Activity
    Task 1--* Comment
    User 1--* Task (assignee, createdBy), Bug (assignedTo, reportedBy), Comment, Activity

| Collection | Fields | Indexes |
|---|---|---|
| User | name, email, password (bcrypt hash, never selected by default), timestamps | email (unique) |
| Project | name, description, owner, members[], status (active, on_hold, completed), deadline, timestamps | owner, members |
| Task | title, description, project, assignee, createdBy, priority (low, medium, high), status (todo, in_progress, completed), dueDate, timestamps | {project, status}, {assignee, dueDate} |
| Bug | title, description, project, reportedBy, assignedTo, severity (low, medium, high, critical), status (open, in_progress, resolved, closed), timestamps | {project, status} |
| Comment | task, user, text, createdAt | {task, createdAt} |
| Activity | project, user, action, description, relatedEntity {kind, id}, createdAt | {project, createdAt} |

**Rules:** the owner is always in `members`. An assignee must be a member. Removing a member unassigns their tasks and bugs.
**Deleting a project:** comments, tasks, bugs and activity go first, the project last, so a failed delete can be retried.

## Permissions
| Action | Owner | Member |
|---|---|---|
| View project and its contents | yes | yes |
| Edit or delete project, manage members | yes | no |
| Create and edit tasks and bugs, comment | yes | yes |
| Delete a task or bug | yes | only ones they created |

## API
All routes need a token except register, login and health. Success: `{ success, data }`. Failure: `{ success, message, errors? }`.

| Method and path | Purpose |
|---|---|
| GET /api/health | API and database status |
| POST /api/auth/register, /login; GET /api/auth/me | Accounts |
| PUT /api/auth/me, /api/auth/password | Profile and settings |
| GET, POST /api/projects; GET, PUT, DELETE /api/projects/:id | Projects |
| POST /api/projects/:id/members; DELETE /api/projects/:id/members/:userId | Members |
| GET /api/projects/:id/activity | History |
| GET, POST /api/tasks; GET, PUT, DELETE /api/tasks/:id | Tasks (`?project&status&priority&assignee&search&page&limit`) |
| GET, POST /api/tasks/:id/comments | Comments |
| GET, POST /api/bugs; GET, PUT, DELETE /api/bugs/:id | Bugs (`?project&status&severity&search`) |
| GET /api/team | People who share a project with you |
| GET /api/dashboard | Counts, project progress, recent activity |

**Dashboard definitions:** pending = status `todo`; overdue = due date before today and not completed; progress = completed tasks / all tasks.

## Pages
Login (landing), Register, Dashboard, Projects, Project details, Tasks, Kanban, Bugs, Team, Profile.
Sidebar on desktop, drawer on mobile. Kanban uses drag and drop plus a status menu for touch screens.

## Milestones (72 hours)
| Hours | Work | Done when |
|---|---|---|
| 0-4 | Plan and setup | Tests pass, `npm run db:check` passes |
| 4-20 | Models, auth, projects, tasks | API tests cover success, validation and permission cases |
| 20-28 | Bugs, comments, activity, dashboard | Dashboard numbers match records in tests |
| 28-50 | Frontend | Every page works against the real API |
| 50-60 | Integration, QA, responsive | Checklist below passes |
| 60-68 | Deploy (Atlas, Render, Vercel), README, screenshots, Code0 log | Live URL works |
| 68-72 | Buffer and submission | Public repo checked in a private window |

## Checklist
- [x] Plan
- [x] Backend skeleton: env validation, error handling, health check, setup tests
- [x] Frontend skeleton: Vite, Tailwind, API service
- [x] MongoDB connection verified (Atlas)
- [ ] Code0 installed and first activity logged
- [ ] Models and auth (User and auth API written; database tests to be run on Atlas)
- [ ] Projects and members
- [ ] Tasks
- [ ] Bugs, comments, activity, dashboard
- [ ] Frontend pages
- [ ] QA and responsive check
- [ ] README, screenshots, deployment, public GitHub repo
