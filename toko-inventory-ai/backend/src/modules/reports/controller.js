import * as service from './service.js';
import { ok, badRequest } from '../../utils/response.js';

export const todayTransactions = async (req, res, next) => {
  try {
    return ok(res, await service.getTodayTransactions());
  } catch (err) {
    return next(err);
  }
};

export const todayRevenue = async (req, res, next) => {
  try {
    return ok(res, await service.getTodayRevenue());
  } catch (err) {
    return next(err);
  }
};

export const rangeSales = async (req, res, next) => {
  try {
    const { start, end } = req.query;
    if (!start || !end) return badRequest(res, 'start and end required');
    return ok(res, await service.getSalesByDateRange(start, end));
  } catch (err) {
    return next(err);
  }
};

export const summary = async (req, res, next) => {
  try {
    const { start, end } = req.query;
    return ok(res, await service.getReportSummary(start, end));
  } catch (err) {
    return next(err);
  }
};

export const lowStock = async (req, res, next) => {
  try {
    return ok(res, await service.getLowStockProducts());
  } catch (err) {
    return next(err);
  }
};

export const topSelling = async (req, res, next) => {
  try {
    return ok(res, await service.getTopSellingProducts());
  } catch (err) {
    return next(err);
  }
};

export const exportSales = async (req, res, next) => {
  try {
    const { date } = req.query;
    const buffer = await service.exportSalesReport(date);
    res.setHeader('Content-Disposition', `attachment; filename="sales-${date || 'report'}.xlsx"`);
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.send(buffer);
  } catch (err) {
    return next(err);
  }
};
