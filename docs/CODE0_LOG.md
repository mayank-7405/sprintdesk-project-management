# Code0 development log

Setup note: Code0 (CodeZero) needed GitHub Copilot CLI to be installed and signed in before it would answer.

## 1. Understanding the backend request flow (13 Dec 2026)
- **Task:** Trace a request through the backend and find what could fail.
- **Prompt:** "Trace a request through backend/src from server.js to the error handler. List anything that could fail."
- **How Code0 helped:** Listed the path through middleware, routes, controllers and the error handler, and flagged that findForUser turned every error into 404.
- **What I checked:** Read findForUser in issueController.js.
- **Result:** Found a real bug, fixed in activity 2.

## 2. Fixing the masked error (14 Dec 2026)
- **Task:** A database failure was reported as "Task/Bug not found".
- **Prompt:** "In backend/src/controllers/issueController.js, findForUser turns every error from findProjectForUser into 404. Fix it so only a 404 becomes "Task/Bug not found" and other errors are passed on. Change only this file."
- **How Code0 helped:** Changed the catch so only 404 is converted and other errors are re-thrown.
- **What I checked:** Ran npm test myself: 30 of 30 passed.
- **Result:** Bug fixed. There is no dedicated test yet that simulates a database failure.

## 3. Search on the Team page (14 Dec 2026)
- **Task:** Filter team members by name or email.
- **Prompt:** "Add a search box in frontend/src/pages/Team.jsx that filters people by name or email. Show a message when nothing matches. Change only this file."
- **How Code0 helped:** Added the search box and the "Nothing matches" state.
- **What I checked:** In the browser, searching my name showed my card and "xyz" showed "Nothing matches".
- **Result:** Working.