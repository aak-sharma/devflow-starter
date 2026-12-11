# Code0 AI Development Activity Log

The assessment requires 3–5 development activities using the Code0 VS Code extension. Complete this log with your **actual** Code0 sessions. Do not claim that a prompt was run, a file was changed or a test passed unless you observed it.

## Activity 1 — Repository understanding and architecture

- **Date/time:** 12 December 2026
- **Prompt / task:** Asked CodeZero to analyze the DevFlow MERN architecture and establish repository-specific instructions covering authentication, API validation, error handling, security, maintainability, testing, and Playwright guidance.
- **CodeZero contribution:** Analyzed the repository and created `.github/copilot-instructions.md` with project-specific development guidelines.
- **Independent verification:** Inspected the generated Git diff and confirmed that only the instruction file was created; no application source code or dependencies were changed.
- **Outcome:** Established reusable AI development guidelines for future DevFlow tasks. No application tests were run during this documentation-only session.

## Activity 2 — API review and validation

- **Date/time:** TODO
- **Prompt / task:** Ask Code0 to review project/task APIs, input validation, user access checks and error handling.
- **Code0 contribution:** TODO
- **Independent verification:** TODO — describe API requests, status codes or database checks you performed.
- **Outcome:** TODO

## Activity 3 — React component development / refactoring

- **Date/time:** TODO
- **Prompt / task:** Ask Code0 to review the issue form/board state, reusable components and loading/error/empty states.
- **Code0 contribution:** TODO
- **Independent verification:** TODO — describe the browser workflow you tested.
- **Outcome:** TODO

## Activity 4 — Security debugging

- **Date/time:** 12 December 2026
- **Prompt / task:** Used CodeZero Security Reviewer to conduct a read-only review of authentication, JWT handling, password security, rate limiting, and sensitive data exposure.
- **CodeZero contribution:** Identified potential JWT secret-strength and rate-limiting improvements, and confirmed issues involving bcrypt's 72-byte password limit and registration email enumeration. Also reviewed localStorage-based JWT storage and its XSS implications.
- **Independent verification:** Inspected `server/src/controllers/authController.js`, `server/src/models/User.js`, `server/src/utils/token.js`, `server/src/middleware/auth.js`, `server/src/app.js`, and `client/src/context/AuthContext.jsx`. Reviewed the suggested code changes and corresponding tests.
- **Outcome:** Implemented UTF-8 byte-length validation for passwords at registration and login, added a Mongoose validation rule, and prevented oversized passwords from being compared with bcrypt. Added tests for the 72-byte boundary and oversized passwords.

## Activity 5 — Test coverage and quality review

- **Date/time:** 12 December 2026
- **Prompt / task:** Used CodeZero to implement password byte-length validation and add regression tests for bcrypt's 72-byte input limit.
- **CodeZero contribution:** Added three automated tests covering the 72-byte UTF-8 boundary, oversized registration passwords, and oversized login passwords.
- **Independent verification:** Ran `npm test --workspace=server` from the project root and reviewed the test output.
- **Outcome:** All 7 backend tests passed, with 0 failures and 0 skipped tests. Existing registration, project, task, and cross-user authorization workflows continued to pass.

## Reflection

- **Where CodeZero helped most:** Identifying authentication security issues and implementing a focused fix with regression tests.
- **One suggestion you rejected or modified, and why:** Kept the security changes limited to the confirmed bcrypt password-length issue rather than implementing every potential recommendation from the security review.
- **How you verified AI-assisted changes:** Reviewed the Git diff, inspected the modified controller and user model, and ran the backend test suite independently.
- **What you would improve with more time:** Add broader automated tests for JWT expiration, invalid tokens, rate limiting, and additional frontend workflows.
