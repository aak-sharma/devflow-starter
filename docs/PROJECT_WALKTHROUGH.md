# DevFlow — Code Walkthrough for the Developer

Use this file to learn the code before the assessment interview. The recommended reading order is from the entry points inward.

## 1. Start with the application entry points

| File | Responsibility |
|---|---|
| `client/src/main.jsx` | Mounts the React application and global stylesheet. |
| `client/src/App.jsx` | Declares routes and wraps protected screens in the authentication provider/layout. |
| `server/src/server.js` | Loads environment variables, connects to MongoDB and starts the HTTP server. |
| `server/src/app.js` | Configures Express middleware and mounts the API routers. |

## 2. Frontend structure

- `context/AuthContext.jsx` — stores the signed-in user and provides register, login and logout functions. The JWT is kept in browser local storage for this assessment.
- `api/http.js` — creates the Axios instance and attaches the bearer token to API requests.
- `components/ProtectedRoute.jsx` — redirects unauthenticated users to the login page.
- `components/AppLayout.jsx` — shared sidebar, top navigation and page outlet.
- `components/UI.jsx` — reusable buttons, fields, modals, avatars, loading and empty states.
- `components/TaskModal.jsx` — shared create/edit issue form, comments and activity history.
- `pages/Dashboard.jsx` — requests aggregate workspace statistics.
- `pages/Projects.jsx` — project list, search, create, edit and owner-only delete.
- `pages/ProjectBoard.jsx` — issue filters, Kanban columns, status changes and member dialog.
- `pages/MyWork.jsx` — issues assigned to the signed-in user across accessible projects.

### Example: creating a project

1. The user completes the form in `pages/Projects.jsx`.
2. The page calls `http.post('/projects', form)`.
3. The Axios instance in `api/http.js` attaches the JWT.
4. The backend verifies the token, validates the request and creates a MongoDB document.
5. The API returns the created project; React adds it to the visible project list.

## 3. Backend structure

- `routes/` — maps HTTP methods and URL paths to middleware/controllers.
- `controllers/` — implements the application behavior and sends response JSON.
- `models/` — Mongoose schemas and data validation.
- `middleware/auth.js` — verifies the bearer token and loads the current user.
- `middleware/validate.js` — returns a 400 response when express-validator reports invalid input.
- `middleware/errorHandler.js` — converts common database and application errors into consistent JSON responses.
- `utils/token.js` — signs JWTs; `utils/asyncHandler.js` forwards rejected async controller promises to Express error handling.

### Example: creating an issue

1. React sends `POST /api/tasks/project/:projectId` with the issue fields.
2. `taskRoutes.js` applies `protect`, `taskRules` and `validate`.
3. `protect` verifies the JWT and sets `req.user`.
4. `createTask` loads the project only if the current user is in its `members` array.
5. If an assignee was supplied, the controller verifies that the assignee is also a project member.
6. Mongoose saves the issue and the creation activity event.
7. The API populates reporter, assignee, comments and activity actor details and returns the issue with HTTP 201.
8. React adds the returned issue to the board.

## 4. Data model and relationships

```text
User
  ├── owns Project(s)
  ├── belongs to Project(s) through Project.members
  ├── reports Task(s)
  └── may be assigned Task(s)

Project
  ├── owner -> User
  ├── members[] -> User + role
  └── contains Task(s)

Task
  ├── project -> Project
  ├── reporter -> User
  ├── assignee -> User (optional)
  ├── comments[] -> User + body + createdAt
  └── activity[] -> User + action + detail + createdAt
```

The project membership list is the main access-control boundary. A user can access a project's tasks only if they belong to that project's membership list. The API performs this check even if someone manually changes the frontend URL or request.

## 5. Issue workflow

A task can have one of four statuses:

- `todo` — work is queued.
- `in-progress` — someone is working on it.
- `review` — work is ready for review.
- `done` — work is complete.

Issue type is `task` or `bug`. Priority is `low`, `medium`, `high` or `urgent`. An issue can have an optional assignee and due date.

The client sends a `PATCH /api/tasks/:taskId` request when a user changes an issue. The server checks project membership, updates only the allowed fields, and records an activity entry if a value changed.

## 6. Why some decisions were made

- **Controller separation:** keeps route definitions small and makes endpoint behavior easier to review/test.
- **Mongoose:** centralises schema constraints and lets controllers use readable model operations.
- **Membership checks on the server:** frontend-only restrictions are not security controls.
- **Embedded comments/activity:** reduces implementation overhead for a small assessment app. A large production system should use separate, paginated collections.
- **JWT bearer token:** straightforward stateless API authentication for the assessment. A production system should consider refresh-token rotation, secure cookie settings and additional protections against token theft.

## 7. Questions you should be able to answer

1. What happens from the moment the React form submits until the database record is returned?
2. Why is the JWT checked in middleware rather than in every controller?
3. Why do task endpoints check access to the parent project?
4. Why is the password field excluded from normal User queries and hashed before saving?
5. What is the difference between HTTP 401, 403, 404, 409 and 500?
6. Why does the dashboard use database count queries instead of loading every issue into React?
7. What are the limitations of embedding comments and activity in a Task document?
8. Which test proves that a non-member cannot access another user's project?

## 8. Recommended interview explanation

"DevFlow is a MERN-based project and issue tracker. I separated the React client and Express API into workspaces. React calls REST endpoints through a shared Axios client. On the backend, authentication middleware verifies JWTs, controllers enforce project membership and business rules, and Mongoose persists users, projects and issues in MongoDB. I added server-side validation, centralised error handling and an integration test suite. I used Code0 as a development assistant for repository understanding, API review, UI refinement, debugging and test coverage, and independently checked its suggestions against the actual code and test results."

Only use that last sentence after you have genuinely completed the Code0 activities documented in `AI_USAGE_LOG.md`.
