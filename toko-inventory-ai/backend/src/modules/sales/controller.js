import { ok, created, badRequest } from '../../utils/response.js';
import * as service from './service.js';

export const createSale = async (req, res, next) => {
  try {
    const payload = req.body;
    const sale = await service.createSale(req.user?.id, payload);
    return created(res, sale);
  } catch (err) {
    return next(err);
  }
};

export const listSales = async (req, res, next) => {
  try {
    return ok(res, await service.listSales());
  } catch (err) {
    return next(err);
  }
};

export const getSaleById = async (req, res, next) => {
  try {
    return ok(res, await service.getSaleById(req.params.id));
  } catch (err) {
    return next(err);
  }
};

export const updateSale = async (req, res, next) => {
  try {
    return ok(res, await service.updateSale(req.params.id, req.body, req.user?.id));
  } catch (err) {
    return next(err);
  }
};

export const deleteSale = async (req, res, next) => {
  try {
    return ok(res, await service.deleteSale(req.params.id));
  } catch (err) {
    return next(err);
  }
};
