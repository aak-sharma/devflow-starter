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
- Restrict project access to authorized members.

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
- Access the project workspace and task board.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| API Testing | Node.js Test Runner, Supertest |
| Development Tools | Git, GitHub, VS Code, npm |

## Application Architecture

```text
                 ┌─────────────────────┐
                 │     React Client    │
                 │    (Vite Frontend)  │
                 └──────────┬──────────┘
                            │ HTTP Requests
                            ▼
                 ┌─────────────────────┐
                 │    Express Server   │
                 │      REST API       │
                 └──────────┬──────────┘
                            │
             ┌──────────────┼──────────────┐
             ▼              ▼              ▼
        Authentication  Project API    Task API
             │              │              │
             └──────────────┼──────────────┘
                            ▼
                 ┌─────────────────────┐
                 │      MongoDB        │
                 │   Mongoose Models   │
                 └─────────────────────┘
```

## Project Structure

```text
devflow/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── assets/
│   │   └── ...
│   ├── package.json
│   └── ...
│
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
│
├── docs/
│   ├── TEST_PLAN.md
│   └── AI_USAGE_LOG.md
│
├── .gitignore
├── package.json
└── README.md
```

*The structure above is a high-level overview. Update it if your actual folder or file names differ.*

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js (LTS version recommended)
- npm
- MongoDB Atlas account or a MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/devflow.git
cd devflow
```

Replace `YOUR_USERNAME` with your GitHub username and use the actual repository URL after publishing.

### 2. Install Dependencies

Install the root dependencies:

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the `server` directory using the provided example:

```bash
cd server
```

```powershell
Copy-Item .env.example .env
```

Configure the following environment variables in `server/.env`:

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
- Replace the example values with your own configuration.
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
- Project membership access control.
- Weak password rejection.
- Invalid task status validation.

The tests require a configured `TEST_MONGODB_URI` pointing to a dedicated test database. Keep test data separate from development data and never commit database credentials.

The current automated suite covers selected API workflows. Additional manual regression testing is documented in [`docs/TEST_PLAN.md`](docs/TEST_PLAN.md).

## Manual Verification

The following workflows have been manually checked during development:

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

AI-assisted development tools were used during the development and debugging process.

The `docs/AI_USAGE_LOG.md` file documents actual Code0 extension sessions, including:

- Development task or problem.
- Prompt or instruction provided.
- Files or components affected.
- Suggested changes.
- Independent verification and final outcome.

Only include sessions that were genuinely performed using the Code0 VS Code extension. Review and update this document before submission.

## Known Limitations

- The application currently focuses on core project and issue management workflows.
- The automated backend tests cover selected API scenarios rather than every possible application workflow.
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

- `TEST_PLAN.md` – Manual testing scenarios and verification.
- `AI_USAGE_LOG.md` – Actual AI-assisted development sessions.

## License

This project was developed as part of a technical assessment. Add an appropriate license if you intend to distribute or reuse the source code publicly.