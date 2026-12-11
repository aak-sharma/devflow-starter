# DevFlow Repository Instructions

## Commands

Use npm workspaces from the repository root.

- Install: `npm install`
- Run client and server together: `npm run dev`
- Run the client only: `npm run dev --workspace client`
- Run the server only: `npm run dev --workspace server`
- Production client build: `npm run build`
- Start the built/production server entry: `npm start`
- Run the backend integration suite: `npm test`
- Run the backend tests in watch mode: `npm run test:watch`
- Run one test file: `npm test --workspace server -- tests/api.test.js`
- Run one named test: `npm test --workspace server -- --test-name-pattern="health endpoint"`

There is no configured lint command or lint configuration in this repository.

The backend tests require `TEST_MONGODB_URI` in `server/.env`. Point it at a dedicated database ending in `/devflow_test`; the test bootstrap refuses to run against any other database name.

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/devflow
TEST_MONGODB_URI=mongodb://127.0.0.1:27017/devflow_test
JWT_SECRET=replace-this-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

The client uses `VITE_API_URL` (default `http://localhost:5000/api`) from `client/.env`.

## Architecture

This is an npm-workspace MERN application:

- `client/` is React 18 + Vite + React Router. Browser routes and providers are wired in `client/src/App.jsx`.
- `server/` is an Express ES-module API backed by Mongoose and MongoDB.
- `server/src/app.js` is the API composition point: middleware, `/api` route mounts, health route, and shared error handling.
- `server/src/server.js` loads environment variables, connects MongoDB, and listens on `PORT`.
- API work follows `routes -> controllers -> Mongoose models`, with shared auth and validation middleware.
- JWTs are sent as `Authorization: Bearer <token>`; the browser Axios instance adds the token stored under `devflow_token`.
- Projects are access-controlled through `members.user`; task and project operations must first verify the user belongs to the project.
- Project creation adds the owner to `Project.members`. Only the project owner can update project metadata, delete the project, or add members.

The API groups resources as:

- `/api/auth` - registration, login, and current user
- `/api/projects` - project CRUD and membership
- `/api/tasks` - task CRUD, status updates, and comments
- `/api/dashboard` - aggregate project/task statistics

The React board loads project and task data together and maintains local filtered Kanban state. Mutations update the returned task/project in place so the UI does not need a full reload.

## General Development Guidelines

- Follow the existing React and Express architecture and established project patterns.
- Maintain secure authentication and user-specific authorization for all protected functionality.
- Validate API inputs and handle errors consistently through the existing validation and error-handling patterns.
- Never expose environment variable values, secrets, or database credentials in source code, documentation, logs, or responses.
- Prefer reusable components and maintainable code over duplicated logic.
- Do not modify existing functionality without explaining the reason and intended impact.

## Backend Conventions

- Use the existing ES-module imports and include `.js` extensions.
- Wrap async Express handlers with `asyncHandler` and return JSON responses from controller functions.
- Add request validation with `express-validator` rule arrays and the shared `validate` middleware.
- Use Mongoose's existing status and enum values:
  - Task status: `todo`, `in-progress`, `review`, `done`
  - Task type: `task`, `bug`
  - Priority: `low`, `medium`, `high`, `urgent`
- Keep project membership checks centralized in `getAccessibleProject(projectId, userId)`; do not add routes that bypass it.
- For task operations reached through a task ID, load the task and verify project access through `getAccessibleProject(task.project, req.user._id)`.
- Preserve 404 responses for inaccessible resources; cross-user project/task access should not reveal existence.
- The shared `errorHandler` must remain the final place that normalizes Mongoose validation, duplicate-key, cast, and generic errors.

## Frontend Conventions

- React components and pages are JavaScript/JSX; routes are declared centrally in `client/src/App.jsx`.
- Use `AuthContext`/`useAuth` for current-user state and protected-route decisions.
- Use the shared `http` Axios instance and `apiError` for API calls and server-error display.
- The localStorage key for the JWT is `devflow_token`; do not introduce another token storage mechanism.
- Protected application routes wrap `AppLayout`; public auth routes are `/login` and `/register`.
- Board UI behavior is split by concern: `ProjectBoard.jsx` owns board loading/filtering/mutations, `TaskModal.jsx` owns issue editing/comments, and `UI.jsx` supplies shared presentation primitives.

## Tests

Backend tests use Node's built-in test runner and Supertest against the Express app. `server/tests/api.test.js` also verifies database isolation and clears MongoDB collections after each test.

Do not point `TEST_MONGODB_URI` at development or production data. The test setup requires the database name to be exactly `devflow_test`.

Update or add backend tests when API functionality changes. Run the relevant tests after changes and report which checks passed or failed.

Use Playwright MCP for important browser workflows and end-to-end checks where appropriate and available. Do not install additional dependencies for browser testing unless explicitly requested.
