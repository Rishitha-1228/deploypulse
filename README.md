# DeployPulse

DeployPulse is a MERN-stack uptime and deployment monitor. You add the websites or APIs you want to watch, and it checks them, records uptime and response time, and opens an **incident** when a service goes down. It then links that incident to any **deployments** made shortly before the failure, so you can see which release probably caused it.

- **Repository:** https://github.com/Rishitha-1228/deploypulse
- **Demo video:** https://drive.google.com/file/d/1Dd4KOve7MDdLgwISU0jwo4q8-V25fsfi/view?usp=sharing

## Problem it solves

When a site breaks, teams waste time working out what changed. DeployPulse keeps service status, check history and the deployment log in one place, and automatically highlights the deployments made in the 30 minutes before a failure.

## Features

- JWT-based register and login; the dashboard needs login
- Role-based access: the first registered user becomes admin; later users are read-only viewers. Write actions (add or delete a service, log a deployment, save an incident note) are admin-only
- Add a service with a name and URL; delete a service
- Health checks with uptime % and latest response time, plus a response-time bar chart
- Filters (All / Up / Down) and search by service name
- Log a deployment with a version (for example `v1.2.0`)
- An incident opens only after 3 failed checks in a row, which avoids false alarms from a single failed check
- Automatic incidents with first failed check, recovery time and total downtime
- **Suspect deployments:** deployments made in the 30 minutes before an incident starts are tagged "Suspect", with a suspicion level based on how close they were to the failure
- Notes that can be saved on each incident
- Optional Telegram alerts when an incident opens (turned on by adding `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` to `.env`)
- Public status endpoint that needs no login
- Dark / light theme toggle
- Validation and error handling: 400 for bad input, 409 for duplicate services
- Protection against private or internal addresses (SSRF) when adding service URLs

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 7, CSS |
| Backend | Node.js, Express 5 |
| Database | MongoDB with Mongoose 8 |
| Auth | JSON Web Tokens (`jsonwebtoken`), password hashing with `bcryptjs` |
| Other | `cors`, `dotenv` |
| Testing | Node's built-in test runner (`node --test`) |
| Tooling | Git/GitHub, VS Code, Code0 extension |

## Architecture

```
deploypulse/
├── client/                    React + Vite frontend
│   └── src/
│       ├── Dashboard.jsx      Services, incidents and suspect tags
│       └── styles.css
├── server/                    Express backend
│   ├── src/
│   │   ├── server.js          Starts the server and connects to MongoDB
│   │   ├── app.js             Express app and route mounting
│   │   ├── alerts.js          Optional Telegram alerts
│   │   ├── routes/            auth.js, api.js, public.js
│   │   ├── middleware/        Auth and admin checks
│   │   ├── models/            Mongoose models and validation
│   │   └── services/          Health-check and incident logic
│   ├── test/                  app.test.js, checker.test.js
│   └── .env.example
├── screenshots/
└── README.md
```

**Flow:** the checker tests each service and saves the result. After 3 failed checks in a row it opens an incident, and when the service responds again it closes it. The `/api/dashboard` route then finds deployments made in the 30 minutes before each incident started, and the React dashboard shows them as "Suspect" tags.

Routes are mounted in `app.js`:
- `/api/auth` for register and login
- `/api/public` for public data (declared above `/api` because `/api` needs login)
- `/api` for the protected API

## API endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | /api/auth/register | Public | Create an account (first account becomes admin) |
| POST | /api/auth/login | Public | Log in and receive a JWT |
| GET | /api/public/status | Public | Public status data |
| GET | /api/dashboard | Login | Services, checks, incidents and suspect deployments |
| POST | /api/services | Admin | Add a service (validated) |
| DELETE | /api/services/:id | Admin | Delete a service |
| POST | /api/services/:id/deployments | Admin | Log a deployment |
| PATCH | /api/incidents/:id | Admin | Save an incident note |

## Setup and installation

**Requirements:** Node.js 18 or newer, npm, and a MongoDB database (local or MongoDB Atlas).

```bash
git clone https://github.com/Rishitha-1228/deploypulse.git
cd deploypulse
```

### Backend

```bash
cd server
npm install
```

Create a `.env` file in `server/` (copy `.env.example`; on Windows PowerShell use `copy .env.example .env`) and fill in your own values:

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_text
# Optional: Telegram alerts
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
```

The server will not start if `JWT_SECRET` is missing. If the Telegram variables are not set, alerts are simply turned off and the app runs normally.

**Admin account:** the first account registered on a fresh database automatically becomes the **admin**, who can add and delete services, log deployments and save incident notes. Every account registered after that is a **viewer** with read-only access. Passwords must be at least 8 characters. To try the app, start the backend and frontend, then register first.

### Frontend

```bash
cd client
npm install
```

## Running the application

Use two terminals.

```bash
# Terminal 1 - backend (http://localhost:5000)
cd server
npm run dev

# Terminal 2 - frontend
cd client
npm run dev
```

Open the address that Vite prints in the terminal (usually http://localhost:5173).

## Running the tests

```bash
cd server
npm test
```

All 6 automated tests pass:

- **API (2 tests):** private addresses are blocked; health works and the dashboard needs login.
- **Incident logic (4 tests):** an incident opens after 3 failed checks in a row; a third failure does not create a second incident when one is open; an incident resolves when the service recovers; a single failed check does not open an incident.

## Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Services and incidents
![Services and incidents](screenshots/services.png)

### Incident with suspect deployment
![Suspect deployment](screenshots/incident-suspects1.png)

## Known limitations

- Automated tests cover the API basics and the incident logic; the dashboard UI and the suspect-deployment flow were verified manually.
- Health checks only test whether a service responds; they do not check page content or multi-step flows.
- Suspect detection uses a fixed 30-minute window. It shows deployments that are likely related, not proof of cause.
- Only the first registered user becomes admin; there is no screen to promote other users.
- No pagination; the dashboard loads all services at once.
- Not load-tested with many services or users.

## AI development experience (Code0)

I used the **Code0 VS Code extension** while building DeployPulse. For each task I read what it proposed before approving anything and tested the result myself.

### 1. Validation audit and fixes

- **Asked:** to audit the route and model validation, list what could go wrong, and then apply the fixes.
- **How it helped:** it found missing checks for empty service names, invalid URLs, duplicate services, bad IDs and database errors. It wrote a plan listing the two files to change (the models file and `routes/api.js`) before editing anything.
- **What I verified:** I tested the API myself with PowerShell requests. An empty name, the URL `abc` and `http://localhost:5000` were each rejected with a 400 and a clear message, and adding the same service twice returned a 409. Adding a service and logging a deployment still worked, and saving an incident note still worked in the app. Code0 also told me it had briefly overwritten the models file mid-edit and rewrote it, so I checked that the models were intact and that `npm test` still passed.
- **Outcome:** the validation fixes were applied and all six manual API checks behaved correctly.

### 2. Tests for the incident logic

- **Asked:** to write `node:test` tests for the checker, using mocks and no real network.
- **How it helped:** it read the checker and the models and gave a first test structure.
- **What I verified:** its first versions failed, so I debugged them myself. I found that the real database was still being called (the `Check` model was not stubbed), that the fake `set()` did not update the service the way Mongoose does, and that a real DNS lookup could run. I fixed all three, then changed the failure threshold on purpose and confirmed a test failed.
- **Outcome:** 4 passing tests for the incident logic, and 6 passing tests in total.

### 3. Understanding the suspect deployment logic

- **Asked:** to explain step by step how the 30-minute suspect deployment feature works, without changing any code.
- **How it helped:** it explained that the `/dashboard` route in `api.js` finds deployments made in the 30 minutes before an incident starts, and that `Dashboard.jsx` shows them as "Suspect" tags with a suspicion level that depends on how many minutes before the failure each deployment went out.
- **What I verified:** I compared its explanation with the code in `api.js` and `Dashboard.jsx` and with a real incident on my dashboard, where a deployment made a few minutes before a failure was shown as a high-suspicion suspect.
- **Outcome:** I can explain the full flow from the incident start time to what the dashboard shows.

## Author

Kaluvala Rishitha: https://github.com/Rishitha-1228