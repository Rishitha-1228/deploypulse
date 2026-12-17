# DeployPulse
Service health monitor that links each incident to recent deployments.

## Features
- JWT login with Admin and Viewer roles (first account is Admin)
- Health checks every minute, response time chart, uptime over the last 1440 checks
- Incident opens after 3 failures and resolves on recovery
- Deployment log, and suspect deployments from the 30 minutes before an incident

## Technologies
MongoDB, Express, React (Vite), Node.js

## Architecture
React -> REST API -> MongoDB. A checker inside the server runs every minute.

## Setup
1. `cd server`, `npm install`, copy `.env.example` to `.env` and fill it in, `npm run dev`
2. In a second terminal: `cd client`, `npm install`, `npm run dev`
3. Open http://localhost:5173. Tests: `npm test` inside `server`

## Known limitations
- The URL safety check can be bypassed by DNS rebinding
- Checks run inside the API process, so run only one instance
- Redirects count as up and are not followed

## Screenshots
(add here)

## AI development experience (Code0)
(add 3-5 real tasks: what you asked, what you verified, the outcome)
