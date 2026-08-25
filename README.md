# NextNaukri

Modern full-stack job portal for seekers, employers, and admins — inspired by Qollabb’s job-portal core, rebuilt as a clean portfolio project.

## Stack

- **Client:** Next.js (App Router), React, SCSS Modules, Axios, Context API, React Hook Form
- **Backend:** Node.js, Express, Sequelize, PostgreSQL, JWT, bcrypt, Multer

## Ports

| Service | Port |
|---------|------|
| Client  | `5005` |
| Backend | `8005` |

## Project structure

```
NextNaukri/
├── backend/   # Express API (MVC)
└── client/    # Next.js frontend
```

## Setup

### 1. Database

Create a PostgreSQL database named `nextnaukri`, then configure `backend/.env` (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, etc.).

### 2. Backend

```bash
cd backend
npm install
npm run seed:admin
npm run dev
```

API base: `http://localhost:8005/api/v1`

Default admin:

- Email: `admin@nextnaukri.com`
- Password: `Admin@12345`

In development, OTP and password-reset tokens are printed in the backend terminal.

### 3. Client

```bash
cd client
npm install
npm run dev
```

App: `http://localhost:5005`

## Roles

| Role | Capabilities |
|------|--------------|
| Seeker | Register, verify email, profile/resume, browse/apply, track applications |
| Employer | Company profile, post jobs/internships, manage applicants & statuses |
| Admin | Platform stats, manage users/employers, moderate opportunities |

## Application statuses

`applied` → `seen` → `under_review` → `shortlisted` → `interview_scheduled` → `hired` / `rejected`

## Demo flow

1. Open `http://localhost:5005`
2. Register as seeker or employer
3. Copy OTP from backend console → `/verify-email`
4. Seeker: complete profile + resume → browse jobs → apply
5. Employer: complete company profile → post/publish → review applicants
6. Admin: login and open `/admin/dashboard`

## Phase status

- [x] Phase 0 — Project scaffold
- [x] Phase 1 — Auth, models, register/login/OTP
- [x] Phase 2 — Profiles + resume/logo upload
- [x] Phase 3 — Jobs & internships CRUD
- [x] Phase 4 — Search & filters
- [x] Phase 5 — Applications module
- [x] Phase 6 — Dashboards
- [x] Phase 7 — Admin panel
- [~] Phase 8 — Core polish done (README, structure); email provider / deploy / tests optional next
