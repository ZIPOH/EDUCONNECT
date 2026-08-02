import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import { authenticateToken } from './src/middleware/auth.js';
import { authController } from './src/controllers/authController.js';
import { courseController } from './src/controllers/courseController.js';
import { connectToDatabase } from './src/config/db.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());

connectToDatabase();

app.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'EduConnect API',
    message: 'Use /api/health for server status or the frontend at http://localhost:5173/',
  });
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'EduConnect API' });
});

app.post('/api/auth/register', authController.register);
app.post('/api/auth/login', authController.login);
app.get('/api/auth/me', authenticateToken, authController.me);
app.put('/api/auth/profile', authenticateToken, authController.updateProfile);
app.put('/api/auth/password', authenticateToken, authController.changePassword);

app.get('/api/courses', courseController.listCourses);
app.get('/api/courses/my', authenticateToken, courseController.getMyCourses);
app.post('/api/courses', authenticateToken, courseController.createCourse);
app.get('/api/courses/:id', courseController.getCourse);
app.put('/api/courses/:id', authenticateToken, courseController.updateCourse);
app.delete('/api/courses/:id', authenticateToken, courseController.deleteCourse);
app.post('/api/courses/:id/enroll', authenticateToken, courseController.enrollCourse);
app.post('/api/courses/:id/reviews', authenticateToken, courseController.addReview);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.statusCode || 500).json({
    message: err.message || 'Internal server error',
  });
});

app.listen(port, () => {
  console.log(`EduConnect API listening on port ${port}`);
});
