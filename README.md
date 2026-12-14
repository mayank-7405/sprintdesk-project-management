# SprintDesk

A project and issue management app for small software teams, built with the MERN stack.

## Problem
Small teams often track projects in one tool, bugs in another and discussion in chat, so nobody has a single view of what is pending, late or broken. SprintDesk keeps projects, tasks, bugs, comments and history in one place.

## Features
- Register, log in, edit profile, change password
- Projects with status, deadline, progress; members added by email
- Owner and member permissions per project
- Tasks: assignee, priority, status, due date, search, filters, pagination, comments
- Kanban board with drag and drop (plus a status menu for touch screens)
- Bug tracking with severity and status
- Dashboard computed from database records, with recent activity
- Team page; responsive layout; loading, empty, success and error states

## Screenshots
Taken from a test run with made-up demo data.

| Dashboard | Kanban board |
|---|---|
| ![Dashboard](screenshots/02-dashboard.png) | ![Kanban](screenshots/05-kanban.png) |

| Project details | Bugs |
|---|---|
| ![Project](screenshots/04-project-details.png) | ![Bugs](screenshots/06-bugs.png) |

| Task comments | Mobile |
|---|---|
| ![Comments](screenshots/07-task-comments.png) | ![Mobile](screenshots/08-mobile.png) |

## Technologies
React 19, React Router, Tailwind CSS 4, Vite · Node.js, Express 5, Mongoose, Zod · MongoDB · JWT, bcrypt, Helmet, express-rate-limit · Vitest, Supertest

## Architecture

    React SPA  --JSON + Bearer token-->  Express: route -> auth -> validate -> access check -> controller
                                                                                 |
                                                                        Mongoose -> MongoDB

    backend/src   config, models, controllers, routes, middleware, validators, utils
    frontend/src  components, pages, layouts, context, hooks, services, utils

- Every permission rule is in `backend/src/utils/access.js`. Non-members get 404 so project ids are not revealed.
- Tasks and bugs share one controller factory (`controllers/issueController.js`).
- Roles are per project: the same person can own one project and be a member of another, so there is no global `User.role`.

## Database design

| Collection | Main fields |
|---|---|
| User | name, email (unique), password (hash) |
| Project | name, description, owner, members[], status, deadline |
| Task | title, description, project, assignee, createdBy, priority, status, dueDate |
| Bug | title, description, project, reportedBy, assignedTo, severity, status |
| Comment | task, user, text |
| Activity | project, user, action, description, relatedEntity |

Deleting a project removes its comments, tasks, bugs and activity. Removing a member unassigns their work.

## Setup
Needs Node.js 20.19+ and MongoDB (Atlas or local).

    cd backend
    npm install
    cp .env.example .env     # Windows: copy .env.example .env
    npm run db:check
    npm run dev              # http://localhost:5000

    cd frontend              # second terminal
    npm install
    cp .env.example .env
    npm run dev              # http://localhost:5173

| Variable | Where | Meaning |
|---|---|---|
| MONGODB_URI | backend | MongoDB connection string |
| JWT_SECRET | backend | Random string, at least 32 characters |
| JWT_EXPIRES_IN | backend | Token lifetime, for example `1d` |
| CLIENT_ORIGIN | backend | Allowed frontend origin(s), comma separated |
| PORT | backend | API port (default 5000) |
| VITE_API_URL | frontend | API base URL ending in `/api` |

Deployment steps: [docs/DEPLOY.md](docs/DEPLOY.md).

## API
All routes need `Authorization: Bearer <token>` except register, login and health.
Success: `{ success: true, data }`. Failure: `{ success: false, message, errors? }`.

| Method and path | Purpose |
|---|---|
| GET /api/health | API and database status |
| POST /api/auth/register, POST /api/auth/login | Create account, log in |
| GET, PUT /api/auth/me; PUT /api/auth/password | Profile |
| GET, POST /api/projects; GET, PUT, DELETE /api/projects/:id | Projects |
| POST /api/projects/:id/members; DELETE /api/projects/:id/members/:userId | Members |
| GET /api/projects/:id/activity | Project history |
| GET, POST /api/tasks; GET, PUT, DELETE /api/tasks/:id | Tasks. Query: project, status, priority, assignee, search, page, limit |
| GET, POST /api/tasks/:id/comments | Comments |
| GET, POST /api/bugs; GET, PUT, DELETE /api/bugs/:id | Bugs. Query: project, status, severity, assignedTo, search, page, limit |
| GET /api/team, GET /api/dashboard | Team and statistics |

## Testing
    cd backend && npm test

API tests cover authentication, validation, permissions, project deletion, comments, bugs and dashboard counts. They use a separate `sprintdesk_test` database on your MongoDB server and wipe only that database. The frontend is checked with lint, a production build and browser walkthroughs; it has no automated test suite in the repository.

## AI development experience
Claude (Anthropic) was the main assistant and generated much of the code. Code0 (CodeZero) was used for the three activities below. It needed GitHub Copilot CLI to be installed and signed in first. Exact prompts are in [docs/CODE0_LOG.md](docs/CODE0_LOG.md).

| Activity | How Code0 helped | What I verified | Outcome |
|---|---|---|---|
| Understanding the backend request flow | Traced the path to the error handler and flagged that `findForUser` turned every error into 404 | Read `findForUser` in `issueController.js` | A real bug was found |
| Debugging that error handling | Changed it so only 404 is converted and other errors are passed on | Ran `npm test`: 30/30 passed (no dedicated database-failure test yet) | Bug fixed |
| Search on the Team page | Added filtering by name or email and a "Nothing matches" state | Tried a matching and a non-matching search in the browser | Working |

## Known limitations
- The login token is kept in `localStorage`, so it would be exposed by a script injection (XSS); tokens are short-lived.
- No password reset, email verification or email invitations.
- No real-time updates; other people's changes appear after a reload.
- Multi-step deletes do not use transactions (they are ordered so a failed delete can be retried).
- "Overdue" is judged by the UTC date, so it changes at 05:30 IST.
- The Kanban board shows at most 200 tasks; drag and drop does not work on most touch screens (use the status menu).
- Activity history shows the latest entries only.

## Future improvements
Email invites and notifications, password reset, real-time updates, file attachments, sprints and reports, frontend tests and CI.
