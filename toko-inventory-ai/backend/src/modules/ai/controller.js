import * as service from './service.js';
import { ok, badRequest } from '../../utils/response.js';

export const chat = async (req, res, next) => {
  const { text } = req.body;
  if (!text) return badRequest(res, 'text required');
  try {
    const reply = await service.handleChat(text);
    return ok(res, reply);
  } catch (err) {
    return next(err);
  }
};
