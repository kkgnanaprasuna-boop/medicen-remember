# Medicine Reminder Application (MERN)
Add medicines with dates and times, see in-app reminders and mark them as taken. Learning project only, not a medical product. Use sample data.

## Features
Register, login, logout; add, view, edit, delete medicines; mark Taken / undo; Due Now, Upcoming and Missed labels; protected pages; each user sees only their own data.

Reminder rule: an untaken medicine is Due Now from its time until the end of that day, and Missed from the next day.

## Technologies
MongoDB, Mongoose, Express, React (Vite), React Router, Node.js 20+, bcrypt, JWT.

## Setup (Windows PowerShell)
Terminal 1:

    cd server
    npm install
    copy .env.example .env    # then edit .env
    npm run dev

Terminal 2:

    cd client
    npm install
    copy .env.example .env
    npm run dev

Open http://localhost:5173

## Environment variables
Server: PORT, MONGO_URI, JWT_SECRET, CLIENT_URL. Client: VITE_API_URL.

## API endpoints
Base http://localhost:5000/api. Medicine routes need `Authorization: Bearer <token>`.

| Method | Path | Body |
|---|---|---|
| POST | /auth/register | name, email, password |
| POST | /auth/login | email, password |
| GET | /medicines | |
| POST | /medicines | medicineName, dosage, date (YYYY-MM-DD), time (HH:MM), notes |
| GET | /medicines/:id | |
| PUT | /medicines/:id | any medicine field, or status |
| DELETE | /medicines/:id | |

## Test login
Register this on your own deployment: demo@example.com / demo123

## Deployment
1. MongoDB Atlas: create a free cluster and database user, allow network access, copy the connection string.
2. Render Web Service: root `server`, build `npm install`, start `npm start`, add MONGO_URI, JWT_SECRET, CLIENT_URL (frontend URL, no trailing slash).
3. Render Static Site: root `client`, build `npm install && npm run build`, publish `dist`, VITE_API_URL = backend URL + `/api`. Add rewrite `/*` to `/index.html`.

## AI usage (complete with your own checks)
| Prompt | What I changed or corrected |
|---|---|
| "give me 3rd project fully as zip file" (generated the starting code) | _fill in_ |
| _your debugging prompt_ | _fill in_ |
| _your testing or README prompt_ | _fill in_ |
