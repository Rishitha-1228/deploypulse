# DeployPulse

DeployPulse is a MERN-stack uptime and deployment monitor. You add the websites or APIs you want to watch, and it checks them on a schedule, records uptime and response time, opens an **incident** when a service goes down, and links that incident to any **deployments** made shortly before the failure, so you can see which release probably caused it.

**Demo video:** https://drive.google.com/file/d/1Dd4KOve7MDdLgwISU0jwo4q8-V25fsfi/view?usp=sharing
**Repository:** https://github.com/Rishitha-1228/deploypulse

## Problem it solves

When a site breaks, teams waste time working out what changed. DeployPulse keeps the service status, the check history, and the deployment log in one place and automatically highlights the deployments made in the 30 minutes before a failure.

## Features

- Login-protected dashboard (CHECK: describe your auth, e.g. JWT)
- Add a service with a name and URL; delete a service
- Automatic health checks with uptime % and latest response time
- Response-time bar chart per service
- Filters: All / Up / Down, plus search by service name
- Log a deployment with a version (e.g. `v1.2.0`)
- Automatic incidents: first failed check, recovery time, and total downtime
- **Suspect deployments:** deployments made in the 30 minutes before an incident starts are tagged "Suspect" with a suspicion level based on how close they were to the failure
- Incident notes you can save per incident
- Dark / light theme toggle
- Input validation and error handling (400 for bad input, 409 for duplicate services)
- Protection against private/internal addresses (SSRF) when adding service URLs
- `/health` endpoint for the server

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React (CHECK: Vite), CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose |
| Testing | Node's built-in test runner (`node --test`) |
| Tooling | Git/GitHub, VS Code, Code0 extension |

## Architecture

```
deploypulse/
├── client/                 React frontend
│   └── src/
│       ├── Dashboard.jsx   Services, incidents, suspect tags
│       └── styles.css
├── server/                 Express backend
│   ├── src/
│   │   ├── models/index.js Mongoose models and validation
│   │   ├── routes/api.js   REST API routes
│   │   ├── checker.js      Runs health checks, opens/closes incidents (CHECK path)
│   │   └── app.js          Express app setup (CHECK path)
│   ├── test/               Automated tests
│   ├── .env.example
│   └── package.json
├── screenshots/
└── README.md
```

**Flow:** the checker pings each service on an interval → saves a check result → if a check fails it opens an incident, and when the service responds again it closes it → the `/dashboard` route finds deployments made in the 30 minutes before each incident started → the React dashboard displays them as "Suspect" tags.

## API endpoints

CHECK: replace this table with the routes from `api.js`.

| Method | Endpoint | Description |
|---|---|---|
| GET | /health | Server health check (public) |
| POST | /api/auth/login | Log in (CHECK) |
| GET | /api/dashboard | Services, checks, incidents, suspects (login required) |
| POST | /api/services | Add a service (validated) |
| DELETE | /api/services/:id | Delete a service |
| POST | /api/services/:id/deployments | Log a deployment (CHECK) |
| PATCH | /api/incidents/:id | Save an incident note (CHECK) |

## Setup and installation

**Requirements:** Node.js 18+, npm, and a MongoDB database (local or MongoDB Atlas).

```bash
git clone https://github.com/Rishitha-1228/deploypulse.git
cd deploypulse
```

### Backend

```bash
cd server
npm install
cp .env.example .env     # on Windows PowerShell: copy .env.example .env
```

Open `.env` and fill in your own values. CHECK: list the exact variable names from `.env.example`, for example:

```
MONGO_URI=
JWT_SECRET=
PORT=5000
```

### Frontend

```bash
cd ../client
npm install
```

## Running the application

Open two terminals.

```bash
# Terminal 1 - backend
cd server
npm start          # CHECK: or npm run dev

# Terminal 2 - frontend
cd client
npm run dev
```

Open the URL shown by the frontend (CHECK: usually http://localhost:5173). The API runs on http://localhost:5000.

## Running the tests

```bash
cd server
npm test
```

CHECK, use the line that matches your real output:

Currently **2 automated tests** pass:
1. Private/internal addresses are blocked when adding a service.
2. `/health` works and `/dashboard` requires login.

## Screenshots

### Services and incidents
![Services and incidents](screenshots/services.png)

### Incident with suspect deployment
![Suspect deployment](screenshots/incident-suspects.png)

## Known limitations

- Only a small number of automated tests; the checker and incident logic are mainly verified by manual testing. (CHECK: edit if you add tests)
- Health checks use a fixed interval and check only that the URL responds; they don't test page content or multi-step flows.
- Suspect detection uses a fixed 30-minute window. It shows deployments that are *likely* related, not proof of cause.
- No email/SMS/Slack alerts; incidents are only visible on the dashboard.
- Not tested at large scale (many services or users).
- (CHECK: add any real limits you know, e.g. no user roles, no pagination.)

## AI development experience (Code0)

I used the **Code0 VS Code extension** while building DeployPulse. For each task I read what it proposed before approving anything and tested the result myself.

### 1. Validation audit and fixes

- **Asked:** to audit the route and model validation, list what could go wrong, and then apply the fixes.
- **How it helped:** it found missing checks for empty service names, invalid URLs, duplicate services, bad IDs and database errors. It wrote a plan listing the two files to change (`models/index.js` and `routes/api.js`) before editing anything.
- **What I verified:** I tested the API myself with PowerShell requests. An empty name, the URL `abc` and `http://localhost:5000` were each rejected with a 400 and a clear message, and adding the same service twice returned a 409. Adding a service and logging a deployment still worked, and saving an incident note still worked in the app. Code0 also told me it had briefly overwritten `models/index.js` mid-edit and rewrote it, so I checked that the models were intact and that `npm test` still passed.
- **Outcome:** the validation fixes were applied and all six manual API checks behaved correctly. (CHECK: add the automated test count from your real `npm test`.)

### 2. Tests for the incident logic

CHECK: keep this section only if those tests really exist and run. If not, delete it, or make it a real activity (see below).

- **Asked:** to write `node:test` tests for the checker, using mocks and no real network.
- **How it helped:** it read `checker.js` and the models and gave a first test structure.
- **What I verified:** its first versions failed, so I debugged them myself. I found that the real database was still being called (the `Check` model was not stubbed), that the fake `set()` did not update the service the way Mongoose does, and that a real DNS lookup could run. I fixed all three, then changed the failure threshold on purpose and confirmed a test failed.
- **Outcome:** (CHECK: real number) passing tests for the incident logic.

### 3. Understanding the suspect deployment logic

- **Asked:** to explain step by step how the 30-minute suspect deployment feature works, without changing any code.
- **How it helped:** it explained that the `/dashboard` route in `api.js` finds deployments made in the 30 minutes before an incident starts, and that `Dashboard.jsx` shows them as "Suspect" tags with a suspicion level that depends on how many minutes before the failure each deployment went out.
- **What I verified:** I compared its explanation with the code in `api.js` and `Dashboard.jsx` and with a real incident on my dashboard, where a deployment made a few minutes before a failure was shown as a high-suspicion suspect.
- **Outcome:** I can explain the full flow from the incident start time to what the dashboard shows.

## Author

Kaluvala Rishitha: https://github.com/Rishitha-1228