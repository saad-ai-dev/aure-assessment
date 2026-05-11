# Aurelexa Assessment

Full-stack authentication monorepo built with **Node.js/Express** (backend) and **React/Vite** (frontend). Features user registration, login, JWT-based session management, and a protected dashboard.

## Tech Stack

| Layer    | Technology                                                       |
| -------- | ---------------------------------------------------------------- |
| Frontend | React 19, Vite 6, React Router 7, Axios                          |
| Backend  | Node.js 22, Express 4, JWT, bcryptjs                             |
| Testing  | Vitest, Supertest, React Testing Library                         |
| Quality  | ESLint 9 (flat config), Prettier, Husky, lint-staged, commitlint |
| Docs     | Swagger / OpenAPI 3.0 (auto-generated from JSDoc)                |
| Infra    | Docker, Docker Compose, GitHub Actions CI/CD                     |

## Project Structure

```
aurelexa-assessment/
├── .github/workflows/          # CI/CD pipelines
│   ├── ci.yml                  # Lint, format, build, and test on push/PR
│   └── deploy.yml              # Production deployment placeholder
├── .husky/                     # Git hooks (pre-commit, commit-msg)
├── services/
│   ├── backend/                # Express API service
│   │   ├── app.js              # Entry point - middleware, routes, server
│   │   ├── controllers/        # HTTP request/response handlers
│   │   ├── services/           # Business logic layer
│   │   ├── routes/             # Route definitions with Swagger annotations
│   │   ├── middleware/         # Auth guard, validation, error handler
│   │   ├── utils/              # JWT, logger, rate limiter, CORS, Swagger
│   │   ├── tests/              # Backend integration and unit tests
│   │   ├── Dockerfile          # Multi-stage backend container
│   │   └── nodemon.json        # Dev server watch config
│   └── frontend/               # React SPA
│       └── src/
│           ├── api/            # Axios instance and auth API functions
│           ├── components/     # Layout, ProtectedRoute
│           ├── context/        # AuthContext (state, actions, persistence)
│           ├── pages/          # Login, Register, Dashboard
│           └── tests/          # Frontend component and unit tests
├── docker-compose.yml          # Full stack orchestration
├── eslint.config.js            # Root ESLint flat config (backend)
├── .prettierrc                 # Prettier formatting rules
├── .lintstagedrc               # Pre-commit lint/format targets
├── commitlint.config.js        # Conventional commit enforcement
├── .editorconfig               # Cross-editor coding style
├── .nvmrc                      # Node version (22)
├── .npmrc                      # npm config (engine-strict, save-exact)
└── package.json                # Monorepo root with npm workspaces
```

## Prerequisites

- **Node.js** >= 22 (see `.nvmrc`)
- **npm** >= 10
- **Docker** & **Docker Compose** (optional, for containerized setup)

## Getting Started

### 1. Clone and install

```bash
git clone <repo-url>
cd aurelexa-assessment
npm install
```

### 2. Configure environment

```bash
cp services/backend/.env.example services/backend/.env
```

Edit `services/backend/.env` and set a strong `JWT_SECRET` for production use.

### 3. Run in development

Open **two terminals**:

```bash
# Terminal 1 - Start the backend (port 5000)
npm run dev:backend

# Terminal 2 - Start the frontend (port 5173)
npm run dev:frontend
```

The frontend proxies `/api` requests to the backend automatically via Vite.

### 4. Open in browser

- **App**: http://localhost:5173
- **API docs (Swagger)**: http://localhost:5000/api-docs
- **Health check**: http://localhost:5000/api/health

## Docker

Run the backend with Docker Compose:

```bash
docker compose up --build
```

- Backend API: http://localhost:5000
- Frontend runs locally via `npm run dev:frontend` (Vite dev server on port 5173)

## Available Scripts

### Root (monorepo)

| Script                 | Description                             |
| ---------------------- | --------------------------------------- |
| `npm run dev`          | Start all services in dev mode          |
| `npm run dev:backend`  | Start backend only (nodemon, port 5000) |
| `npm run dev:frontend` | Start frontend only (Vite, port 5173)   |
| `npm run build`        | Build all services                      |
| `npm run lint`         | Run ESLint across the project           |
| `npm run lint:fix`     | Auto-fix ESLint issues                  |
| `npm run format`       | Format all files with Prettier          |
| `npm run format:check` | Check formatting without writing        |
| `npm run test`         | Run tests across all workspaces         |

## Testing

The project uses **Vitest** as the test runner for both backend and frontend.

### Run all tests

```bash
npm run test
```

### Run tests per workspace

```bash
# Backend tests (22 tests) - integration + unit tests with supertest
npm run test --workspace=services/backend

# Frontend tests (25 tests) - component + unit tests with React Testing Library
npm run test --workspace=services/frontend
```

### Backend test coverage

| Test file                                  | Tests | What's covered                                                       |
| ------------------------------------------ | ----- | -------------------------------------------------------------------- |
| `tests/auth.routes.test.js`                | 12    | Register (success, duplicate, validation), Login (success, 401), /me |
| `tests/health.test.js`                     | 2     | Health endpoint, root redirect                                       |
| `tests/utils/jwt.util.test.js`             | 4     | Token generation, verification, invalid/expired tokens               |
| `tests/middleware/auth.middleware.test.js` | 4     | Valid token, missing header, malformed header, invalid token         |

### Frontend test coverage

| Test file                                      | Tests | What's covered                                          |
| ---------------------------------------------- | ----- | ------------------------------------------------------- |
| `src/tests/pages/LoginPage.test.jsx`           | 6     | Form rendering, error display, login flow, submit state |
| `src/tests/pages/RegisterPage.test.jsx`        | 5     | Form rendering, error display, register flow            |
| `src/tests/pages/DashboardPage.test.jsx`       | 4     | User name, email, avatar, ID display                    |
| `src/tests/components/Layout.test.jsx`         | 4     | Brand, auth states, logout flow                         |
| `src/tests/components/ProtectedRoute.test.jsx` | 3     | Loading spinner, redirect, authenticated render         |
| `src/tests/api/auth.api.test.js`               | 3     | API call payloads and response unwrapping               |

## API Endpoints

All endpoints are prefixed with `/api/v1`.

| Method | Endpoint                | Auth   | Description              |
| ------ | ----------------------- | ------ | ------------------------ |
| POST   | `/api/v1/auth/register` | Public | Register a new user      |
| POST   | `/api/v1/auth/login`    | Public | Login and receive JWT    |
| GET    | `/api/v1/auth/me`       | Bearer | Get authenticated user   |
| GET    | `/api/v1/health`        | Public | Server health check      |
| GET    | `/api-docs`             | Public | Swagger UI documentation |

### Register

```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"name": "John Doe", "email": "john@example.com", "password": "secret123"}'
```

### Login

```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email": "john@example.com", "password": "secret123"}'
```

### Get Profile (protected)

```bash
curl http://localhost:5000/api/v1/auth/me \
  -H 'Authorization: Bearer <your-jwt-token>'
```

## Git Workflow

### Commit Convention

This project uses [Conventional Commits](https://www.conventionalcommits.org/) enforced by commitlint + Husky:

```
feat: add user registration endpoint
fix: resolve token expiration check
docs: update API usage examples
chore: upgrade dependencies
refactor: extract validation middleware
```

### Pre-commit Hooks

On every commit, Husky automatically runs:

1. **lint-staged** - ESLint + Prettier on staged files only
2. **commitlint** - Validates the commit message format

## Security Features

- **Helmet** - Sets secure HTTP headers
- **CORS** - Configured origin allowlist
- **Rate Limiting** - 100 requests per 15-minute window per IP
- **bcryptjs** - Password hashing with salt rounds
- **JWT** - Stateless token authentication with configurable expiration
- **Input Validation** - express-validator on all endpoints
- **Global Error Handler** - No stack traces leaked in production

## Contributing

1. Create a feature branch from `main`
2. Write code following the existing patterns
3. Add tests for new features or bug fixes
4. Ensure `npm run test`, `npm run lint`, and `npm run format:check` all pass
5. Commit using conventional commit format
6. Open a pull request

## License

[MIT](LICENSE)
