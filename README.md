# DevFlow – MERN Project Management Platform

DevFlow is a full-stack project and issue management application built using the MERN stack. It provides a centralized workspace where users can create projects, manage tasks, track progress through a Kanban board, and collaborate through task comments.

The application focuses on clean architecture, REST API development, authentication, data validation, and user-specific access control.

## Features

### Authentication and Authorization
- User registration and login.
- Password hashing and secure authentication.
- Protected application routes.
- User-specific project access.

### Project Management
- Create and manage projects.
- Organize work within individual project workspaces.
- Restrict project access to authorized users.

### Issue and Task Management
- Create and edit issues.
- Track task status through a Kanban board.
- Move issues between workflow stages.
- Persist task updates in the database.

### Collaboration
- Add comments to issues.
- View comments associated with an issue.
- Maintain comments across page refreshes.

### Dashboard
- View project and task information.
- Access project workspaces and task boards.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| API Testing | Node.js Test Runner, Supertest |
| Development Tools | Git, GitHub, VS Code, Code0, npm |

## Application Architecture

```text
                 React Client
                (Vite Frontend)
                       |
                       | HTTP Requests
                       v
                Express Server
                   REST API
                       |
          +------------+------------+
          |            |            |
          v            v            v
    Authentication  Project API   Task API
          |            |            |
          +------------+------------+
                       |
                       v
                    MongoDB
                Mongoose Models
```

## Project Structure

```text
devflow-starter/
|
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── assets/
│   │   └── ...
│   ├── package.json
│   └── ...
|
├── server/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── ...
│   ├── tests/
│   ├── .env.example
│   └── package.json
|
├── docs/
│   ├── TEST_PLAN.md
│   ├── ASSESSMENT_APPROACH.md
│   ├── DEMO_SCRIPT.md
│   └── PROJECT_WALKTHROUGH.md
|
├── photos/
├── .github/
│   └── copilot-instructions.md
├── AI_USAGE_LOG.md
├── .gitignore
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js (LTS version recommended)
- npm
- MongoDB Atlas account or a MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/aak-sharma/devflow-starter.git
cd devflow-starter
```

### 2. Install Dependencies

From the project root, run:

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the `server` directory using the provided example.

In Windows PowerShell, from the project root:

```powershell
Copy-Item server/.env.example server/.env
```

Configure the following variables in `server/.env`:

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=your_development_mongodb_connection_string
TEST_MONGODB_URI=your_test_mongodb_connection_string

JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=your_token_expiry

CLIENT_URL=http://localhost:5173
```

**Important:**
- Replace example values with your own configuration.
- Use separate development and test databases.
- Never commit `.env` files or database credentials to GitHub.
- Keep `JWT_SECRET` private.

### 4. Run the Application

From the project root:

```bash
npm run dev
```

The application runs at:

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:5000 |
| API Health Check | http://localhost:5000/api/health |

Open the frontend URL in your browser to use DevFlow.

## Testing

Run the backend integration tests from the project root:

```bash
npm test --workspace=server
```

The automated test suite uses the Node.js test runner and Supertest to verify:

- Health endpoint response.
- User registration.
- Project and task workflows.
- Cross-user access control.
- Weak password rejection.
- Invalid task status validation.
- Acceptance of passwords at the 72-byte UTF-8 boundary.
- Rejection of registration passwords exceeding 72 UTF-8 bytes.
- Rejection of oversized login passwords.

**Latest verified result:** 7 tests passed, 0 failed, and 0 skipped.

The tests require a configured `TEST_MONGODB_URI` pointing to a dedicated test database. Keep test data separate from development data and never commit database credentials.

The automated backend suite covers selected API workflows. Additional manual regression testing is documented in [docs/TEST_PLAN.md](docs/TEST_PLAN.md).

## Manual Verification

The following workflows were manually checked during development:

| Test Scenario | Result |
|---|---|
| User registration and login | Passed |
| Project creation | Passed |
| Issue creation | Passed |
| Updating issue status | Passed |
| Issue status persistence after refresh | Passed |
| Editing issue details | Passed |
| Comment submission | Passed |
| Comment persistence after refresh | Passed |
| Isolation between separate user accounts | Passed |

## Screenshots

### 1. User Registration

![DevFlow Registration](./photos/register.png)

### 2. Dashboard

![DevFlow Dashboard](./photos/dashboard.png)

### 3. Project Creation

![Creating a Project](./photos/creating%20a%20project.png)

### 4. Project Workspace

![DevFlow Project Workspace](./photos/project%20workspace.png)

### 5. Issue Details

![DevFlow Issue Details](./photos/issue.png)

## Code0 AI-Assisted Development

The Code0 VS Code extension was used during development to assist with repository understanding, authentication security review, implementation, and testing.

Three development activities were documented:

### Activity 1 – Repository Understanding and Architecture
- Used Code0 to analyze the MERN project structure and establish repository-specific development instructions.
- Created `.github/copilot-instructions.md`.
- Independently reviewed the Git diff and verified that no application source files or dependencies were changed during this documentation-only activity.

### Activity 2 – Authentication Security Review and Debugging
- Used Code0 Security Reviewer to examine authentication, JWT handling, password security, rate limiting, and sensitive data exposure.
- Identified the bcrypt 72-byte password limitation and other potential security improvements.
- Independently inspected the authentication controller, user model, token utility, middleware, and frontend authentication context.
- Implemented UTF-8 byte-length validation for registration and login passwords.

### Activity 3 – Test Coverage and Quality Review
- Used Code0 to add regression tests for the bcrypt password-length boundary.
- Added tests for valid 72-byte passwords and oversized registration and login passwords.
- Independently ran the backend test suite and verified that all 7 tests passed.

The complete activity descriptions, verification steps, outcomes, and reflection are documented in [`AI_USAGE_LOG.md`](./AI_USAGE_LOG.md).

## Known Limitations

- The application currently focuses on core project and issue management workflows.
- Automated backend tests cover selected API scenarios rather than every possible application workflow.
- Additional testing and feature enhancements may be required for production-scale deployment.

## Future Enhancements

- Real-time collaboration and notifications.
- Project member invitations and role-based permissions.
- Advanced task filtering and search.
- File attachments for issues.
- Activity history and audit logs.
- Deployment with production monitoring.

## Assessment Documentation

Additional project documentation is available in the `docs/` directory:

- [TEST_PLAN.md](./docs/TEST_PLAN.md) – Manual testing scenarios and verification.
- [ASSESSMENT_APPROACH.md](./docs/ASSESSMENT_APPROACH.md) – Assessment approach and development decisions.
- [DEMO_SCRIPT.md](./docs/DEMO_SCRIPT.md) – Application demonstration workflow.
- [PROJECT_WALKTHROUGH.md](./docs/PROJECT_WALKTHROUGH.md) – Project implementation walkthrough.

The Code0 development activity log is available at the project root: [AI_USAGE_LOG.md](./AI_USAGE_LOG.md).

## License

This project was developed as part of a technical assessment. Add an appropriate license if you intend to distribute or reuse the source code publicly.