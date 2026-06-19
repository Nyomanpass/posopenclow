import { ok, created, badRequest } from '../../utils/response.js';
import * as service from './service.js';

export const list = async (req, res, next) => {
  try {
    const data = await service.listCategories();
    return ok(res, data);
  } catch (err) {
    return next(err);
  }
};

export const getById = async (req, res, next) => {
  try {
    const data = await service.getCategory(req.params.id);
    return ok(res, data);
  } catch (err) {
    return next(err);
  }
};

export const create = async (req, res, next) => {
  try {
    const payload = req.body;
    if (!payload.name) return badRequest(res, 'Name required');
    const data = await service.createCategory(payload);
    return created(res, data);
  } catch (err) {
    return next(err);
  }
};

export const update = async (req, res, next) => {
  try {
    const data = await service.updateCategory(req.params.id, req.body);
    return ok(res, data);
  } catch (err) {
    return next(err);
  }
};

export const remove = async (req, res, next) => {
  try {
    await service.deleteCategory(req.params.id);
    return ok(res, { deleted: true });
  } catch (err) {
    return next(err);
  }
};
