# EduConnect

EduConnect is a full-stack online learning platform built with React, Express, MongoDB, and JWT authentication. It includes:

- Public course catalog with search and filters
- Protected authentication and route guards
- Instructor dashboard for creating courses
- Course enrollment and review flow

## Run locally

1. Install dependencies at the root and in each app folder.
2. Start the backend from the server folder.
3. Start the frontend from the client folder.

```bash
npm install
npm install --prefix client
npm install --prefix server
npm run dev
```

## Deployment notes

- Set the VITE_API_URL environment variable for the frontend.
- Set MONGO_URI and JWT_SECRET for the backend.
- Deploy the frontend to Vercel/Netlify and the backend to Render/Railway/Heroku.
