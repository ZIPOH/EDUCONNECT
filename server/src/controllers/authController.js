import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createUser, findUserByEmail, findUserById, findUserByUsername, updateUser } from '../data/userStore.js';
import { randomUUID } from 'crypto';

function signToken(user) {
  return jwt.sign({ userId: user.id }, process.env.JWT_SECRET || 'educonnect-super-secret', { expiresIn: '7d' });
}

export const authController = {
  register: async (req, res, next) => {
    try {
      const { name, email, username, password, role } = req.body;
      if (!name || !email || !username || !password) {
        return res.status(400).json({ message: 'Name, email, username and password are required' });
      }

      if (findUserByEmail(email)) {
        return res.status(400).json({ message: 'Email already registered' });
      }

      if (findUserByUsername(username)) {
        return res.status(400).json({ message: 'Username already registered' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = createUser({
        id: randomUUID(),
        name,
        email,
        username,
        password: hashedPassword,
        bio: '',
        profilePicture: '',
        role: role || 'student',
      });

      const token = signToken(user);
      return res.status(201).json({ token, user: { ...user, password: undefined } });
    } catch (error) {
      next(error);
    }
  },

  login: async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const user = findUserByEmail(email);

      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const token = signToken(user);
      return res.status(200).json({ token, user: { ...user, password: undefined } });
    } catch (error) {
      next(error);
    }
  },

  me: (req, res) => {
    res.status(200).json({ user: { ...req.user, password: undefined } });
  },

  updateProfile: async (req, res, next) => {
    try {
      const { name, bio, profilePicture } = req.body;
      const updated = updateUser(req.user.id, { name, bio, profilePicture });
      return res.status(200).json({ user: { ...updated, password: undefined } });
    } catch (error) {
      next(error);
    }
  },

  changePassword: async (req, res, next) => {
    try {
      const { currentPassword, newPassword } = req.body;
      const user = findUserById(req.user.id);
      const isValidPassword = await bcrypt.compare(currentPassword, user.password);

      if (!isValidPassword) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      updateUser(req.user.id, { password: hashedPassword });
      return res.status(200).json({ message: 'Password updated successfully' });
    } catch (error) {
      next(error);
    }
  },
};
