import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { unauthorized } from '../utils/response.js';

dotenv.config();

export const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return unauthorized(res, 'No token provided');
  const parts = authHeader.split(' ');
  if (parts.length !== 2) return unauthorized(res, 'Token error');
  const [scheme, token] = parts;
  if (!/^Bearer$/i.test(scheme)) return unauthorized(res, 'Token malformatted');

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.user = decoded;
    return next();
  } catch (err) {
    return unauthorized(res, 'Token invalid');
  }
};
