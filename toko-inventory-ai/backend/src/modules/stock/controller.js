import { ok, badRequest, created } from '../../utils/response.js';
import * as service from './service.js';

export const stockIn = async (req, res, next) => {
  try {
    const { product_id, quantity, note } = req.body;
    if (!product_id || !quantity) return badRequest(res, 'product_id and quantity required');
    const result = await service.stockIn(req.user?.id, product_id, quantity, note);
    return created(res, result);
  } catch (err) {
    return next(err);
  }
};

export const stockOut = async (req, res, next) => {
  try {
    const { product_id, quantity, note } = req.body;
    if (!product_id || !quantity) return badRequest(res, 'product_id and quantity required');
    const result = await service.stockOut(req.user?.id, product_id, quantity, note);
    return ok(res, result);
  } catch (err) {
    return next(err);
  }
};

export const history = async (req, res, next) => {
  try {
    return ok(res, await service.getHistory());
  } catch (err) {
    return next(err);
  }
};
