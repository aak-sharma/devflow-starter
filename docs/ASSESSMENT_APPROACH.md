# DevFlow — Assessment Approach

## 1. Problem statement

Small software teams often split project work across chat messages, spreadsheets and informal notes. This makes it difficult to understand ownership, priority, current status and the history of a bug or task. DevFlow brings core project and issue management into one workspace.

## 2. Target users

- Project owners who create workspaces and invite collaborators.
- Developers / contributors who view project issues, update status and discuss work.

## 3. Core user stories

1. As a new user, I can register and log in so that my workspace is protected.
2. As a project owner, I can create a project and invite registered teammates.
3. As a project member, I can create tasks or bugs and set priority, assignee and due date.
4. As a contributor, I can move an issue through the workflow and add comments.
5. As a team member, I can filter the board to find issues by text, type or priority.
6. As a user, I can see progress, overdue work and recent issue updates on a dashboard.
7. As a non-member, I cannot read or change another project's issues.

## 4. Scope and prioritisation

### Must-have (implemented)

- MERN application structure.
- Registration, login, password hashing and protected endpoints.
- Project and issue CRUD workflows.
- Status and priority management.
- Member-based access checks.
- Server-side validation, error handling and database persistence.
- Dashboard summary and issue discussion.
- Automated API integration tests and manual regression plan.

### Deliberately out of scope for the 72-hour assessment

- Real-time collaboration, direct messages and push notifications.
- External email delivery and invitation acceptance links.
- File uploads and attachments.
- Advanced sprint planning, time tracking and custom workflow configuration.
- Production SSO, refresh-token rotation and multi-tenant billing.

The scope is intentionally limited so the essential workflow can be completed, understood and tested in the assessment window.

## 5. Architecture and design decisions

- **React + Vite:** component-based UI and fast local development.
- **Express REST API:** clear separation between HTTP routes and application logic in controllers.
- **MongoDB + Mongoose:** flexible project and issue documents with schema-level validation and references.
- **JWT + bcrypt:** authenticated API access and password hashing.
- **Membership-based access:** each project has an owner and member list; task reads/writes verify membership in the parent project.
- **Embedded comments/activity:** simple for an assessment-scale app; a high-volume production implementation should paginate separate collections.
- **Jest + Supertest:** exercise endpoint behavior at the HTTP layer with a disposable test database.

## 6. Data relationships

- One user may own many projects and participate in other projects.
- A project contains one owner and one or more members.
- A project contains many tasks/issues.
- A task has one reporter, an optional assignee, zero or more comments, and an activity log.

## 7. Error-handling strategy

- Validate input at the API boundary.
- Return 400 for invalid fields, 401 for missing/invalid authentication, 404 for inaccessible or missing records, 409 for duplicate resources and 500 for unexpected server errors.
- Keep error messages useful but do not expose database credentials or stack traces to clients.
- Verify ownership/membership in the backend, not only by hiding frontend controls.

## 8. Delivery and evidence

- Git history should contain meaningful commits rather than one unexplained code dump.
- `README.md` explains setup, architecture, routes, testing and known limitations.
- `TEST_PLAN.md` tracks expected/actual outcomes.
- `AI_USAGE_LOG.md` records 3–5 real Code0 activities and independent verification.
- Screenshots and a short demo should be captured from the running application.
