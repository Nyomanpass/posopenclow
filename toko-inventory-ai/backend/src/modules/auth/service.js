import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { getUserByEmail } from './repository.js';
import bcrypt from 'bcrypt';

dotenv.config();

export const loginService = async (email, password) => {
  const user = await getUserByEmail(email);
  if (!user) return null;
  const match = await bcrypt.compare(password, user.password);
  if (!match) return null;
  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '8h' });
  return token;
};
