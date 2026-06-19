import { ok, created, badRequest } from '../../utils/response.js';
import * as service from './service.js';

export const list = async (req, res, next) => {
  try {
    return ok(res, await service.listProducts());
  } catch (err) {
    return next(err);
  }
};

export const getById = async (req, res, next) => {
  try {
    return ok(res, await service.getProduct(req.params.id));
  } catch (err) {
    return next(err);
  }
};

export const create = async (req, res, next) => {
  try {
    const payload = req.body;
    if (!payload.name) return badRequest(res, 'Name required');
    const data = await service.createProduct(payload);
    return created(res, data);
  } catch (err) {
    return next(err);
  }
};

export const update = async (req, res, next) => {
  try {
    return ok(res, await service.updateProduct(req.params.id, req.body));
  } catch (err) {
    return next(err);
  }
};

export const remove = async (req, res, next) => {
  try {
    await service.deleteProduct(req.params.id);
    return ok(res, { deleted: true });
  } catch (err) {
    return next(err);
  }
};
