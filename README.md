# Service Booking Platform

## Overview

The Service Booking Platform is a full-stack MERN (MongoDB, Express, React, Node.js) application that allows users to browse professional services, create bookings, make demo payments, and receive email/SMS notifications. It includes a customer dashboard, an admin dashboard, and Week 9 performance and security optimizations.

## Features

- User Registration & Login
- Professional Service Listing
- Service Booking
- Customer Dashboard
- Admin Dashboard
- Payment Integration (Demo)
- Email Notifications
- SMS Notifications
- Performance Optimization
- Security Enhancements

## Tech Stack

- React.js
- Node.js
- Express.js
- MongoDB
- Mongoose
- Axios
- Nodemailer
- Twilio
- Vercel (frontend hosting)
- Render (backend hosting)

## Installation

```bash
git clone <repository-url>
cd service-booking-platform
npm install
```

### Backend

```bash
cd backend
npm install
npm start
```

### Frontend

```bash
cd frontend/frontend
npm install
npm run dev
```

## Environment Variables

Create a `.env` file in the backend directory with the following variables:

```
MONGO_URI=
JWT_SECRET=
EMAIL_USER=
EMAIL_PASS=
TWILIO_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE=
```

## Project Structure

```
service-booking-platform/
â”œâ”€â”€ backend/
â”‚   â”œâ”€â”€ controllers/
â”‚   â”œâ”€â”€ models/
â”‚   â”œâ”€â”€ routes/
â”‚   â”œâ”€â”€ middleware/
â”‚   â””â”€â”€ server.js
â”œâ”€â”€ frontend/
â”‚   â””â”€â”€ frontend/
â”‚       â”œâ”€â”€ src/
â”‚       â”‚   â”œâ”€â”€ components/
â”‚       â”‚   â”œâ”€â”€ pages/
â”‚       â”‚   â””â”€â”€ App.jsx
â”‚       â””â”€â”€ package.json
â”œâ”€â”€ README.md
â”œâ”€â”€ Performance_Optimization_Report.docx
â”œâ”€â”€ Security_Audit_Report.docx
â””â”€â”€ Test_Cases.docx
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a new user |
| POST | /api/auth/login | Login user |
| GET | /api/services | Get list of services |
| POST | /api/bookings | Create a new booking |
| GET | /api/bookings/:userId | Get bookings for a user |
| POST | /api/payments | Process demo payment |
| GET | /api/health | Health check endpoint |

*(Update this table with your actual route names if they differ.)*

## Performance Optimizations

- React Lazy Loading (`React.lazy` + `Suspense`)
- `React.memo` to prevent unnecessary re-renders
- `useMemo` to cache computed values
- `useCallback` to prevent unnecessary function recreation
- Backend caching with `node-cache`
- MongoDB `.lean()` queries for faster execution
- MongoDB indexes for improved search performance
- Compression middleware to reduce API response size

## Security Features

- Helmet for secure HTTP headers
- CORS to restrict cross-origin requests
- Rate limiting to prevent abuse
- XSS protection
- JWT authentication
- Password hashing with bcrypt
- Environment variables for sensitive credentials
- MongoDB Atlas with secured network access
- HTTPS deployment on Render & Vercel

## Screenshots
### Services and incidents
![Services and incidents](screenshots/services.png)
![Incident suspects](screenshots/incident-suspects.png)
![Incident suspects](screenshots/incident-suspects.png)
## Deployment Links

- **GitHub Repository:** https://github.com/Rishitha-1228/deploypulse
## AI development experience (CodeZero)

I used the CodeZero VS Code extension while building DeployPulse. For each task I read what it proposed before approving anything and tested the result myself.

### 1. Validation audit and fixes

- **Asked:** to audit the route and model validation, list what could go wrong, and then apply the fixes.
- **How it helped:** it found missing checks for empty service names, invalid URLs, duplicate services, bad IDs and database errors. It wrote a plan listing the two files to change (`models/index.js` and `routes/api.js`) before editing anything.
- **What I verified:** I tested the API myself with PowerShell requests. An empty name, the URL `abc` and `http://localhost:5000` were each rejected with a 400 and a clear message, and adding the same service twice returned a 409. Adding a service and logging a deployment still worked, and saving an incident note still worked in the app. CodeZero also told me it had briefly overwritten `models/index.js` mid-edit and rewrote it, so I checked that the models were intact and that `npm test` still passed.
- **Outcome:** the validation fixes were applied, all six manual API checks behaved correctly, and all 6 automated tests passed.

### 2. Tests for the incident logic

- **Asked:** to write `node:test` tests for the checker, using mocks and no real network.
- **How it helped:** it read `checker.js` and the models and gave a first test structure.
- **What I verified:** its first versions failed, so I debugged them myself. I found that the real database was still being called (the `Check` model was not stubbed), that the fake `set()` did not update the service the way Mongoose does, and that a real DNS lookup could run. I fixed all three, then changed the failure threshold on purpose and confirmed a test failed.
- **Outcome:** 4 passing tests for the incident logic, and 6 passing tests in total.

### 3. Understanding the suspect deployment logic

- **Asked:** to explain step by step how the 30-minute suspect deployment feature works, without changing any code.
- **How it helped:** it explained that the `/dashboard` route in `api.js` finds deployments made in the 30 minutes before an incident starts, and that `Dashboard.jsx` shows them as "Suspect" tags with a suspicion level that depends on how many minutes before the failure each deployment went out.
- **What I verified:** I compared its explanation with the code in `api.js` and `Dashboard.jsx` and with a real incident on my dashboard, where a deployment made a few minutes before a failure was shown as a high-suspicion suspect.
- **Outcome:** I can explain the full flow from the incident start time to what the dashboard shows.
## Author

rishitha.kaluvala
