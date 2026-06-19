import { badRequest, ok, unauthorized } from '../../utils/response.js';
import { loginService } from './service.js';

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return badRequest(res, 'Email and password required');
    const token = await loginService(email, password);
    if (!token) return unauthorized(res, 'Invalid credentials');
    return ok(res, { token });
  } catch (err) {
    return next(err);
  }
};
