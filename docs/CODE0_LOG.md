# Code0 development log

Fill an entry only after actually using Code0. Write what really happened, including anything it got wrong.

## Entry template
- **Activity:**
- **Date:**
- **Task:**
- **Prompt I used:**
- **How Code0 helped:**
- **Changes made (files / commit):**
- **What I checked myself:**
- **Result:**

## Suggested activities (not yet done)
1. **Understanding:** "Trace a request through backend/src from server.js to the error handler. List anything that could fail."
   Check: compare with the files; send malformed JSON yourself and see which function answers.
2. **Database schema:** "Using the data model in docs/PLAN.md, write the Mongoose Task schema with validation and indexes."
   Check: save an invalid status and a missing title; both must be rejected.
3. **API:** "Write the Zod schema for updating a task and reject unknown or empty updates."
   Check: try an empty body, a bad date and an attempt to change `createdBy`.
4. **Debugging or refactoring:** use it on a real bug as soon as one appears.
5. **Testing:** "Write Supertest tests showing a non-member cannot read or change a task."
   Check: remove the access check temporarily; the tests must fail.

## Entries
(none yet)
