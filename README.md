# EduConnect

EduConnect is a modern full-stack online learning platform where instructors can create and manage courses, and students can browse, enroll, and review them.

## Features

- User registration and login with JWT authentication
- Protected routes for authenticated users
- Public course catalog with search and filtering
- Instructor dashboard for creating courses
- Course enrollment and review flow
- Clean React-based frontend and Express backend architecture

## Tech Stack

- Frontend: React + Vite + React Router
- Backend: Node.js + Express
- Authentication: JWT
- Storage: In-memory demo data for local development

## Project Structure

- client/ - React frontend
- server/ - Express backend API
- .github/workflows/ - deployment workflow example

## Local Setup

1. Install dependencies

```bash
npm install --prefix client
npm install --prefix server
```

2. Start the backend

```bash
cd server
node server.js
```

3. Start the frontend in a second terminal

```bash
cd client
npm run dev
```

4. Open the app in your browser

- Frontend: http://localhost:5173/
- Backend API: http://localhost:5000/

## Environment Variables

Create a .env file in the server folder if you want to use real environment-based settings:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

## Deployment Notes

- Frontend can be deployed to Vercel or Netlify
- Backend can be deployed to Render, Railway, or Heroku
- Set the frontend API URL using VITE_API_URL

## License

This project is for educational and portfolio purposes.
