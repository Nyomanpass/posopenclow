import * as repo from './repository.js';
import { AppError } from '../../utils/appError.js';

const normalizeSaleId = (id) => {
  const parsed = Number(id);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new AppError('Invalid sale id', 400);
  }
  return parsed;
};

const normalizeItems = (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError('items must be a non-empty array', 400);
  }

  return items.map((item) => {
    const productId = Number(item.product_id);
    const quantity = Number(item.quantity);
    const rawPrice = item.price ?? item.selling_price ?? 0;
    const price = Number(rawPrice);

    if (!Number.isInteger(productId) || productId <= 0) {
      throw new AppError('Invalid product_id in items', 400);
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new AppError('Quantity must be a positive integer', 400);
    }

    if (Number.isNaN(price) || price < 0) {
      throw new AppError('Price must be zero or greater', 400);
    }

    return { product_id: productId, quantity, price };
  });
};

const normalizePayload = (payload) => {
  const items = normalizeItems(payload.items);
  const paidAmount = Number(payload.paid_amount || 0);
  if (Number.isNaN(paidAmount) || paidAmount < 0) {
    throw new AppError('paid_amount must be zero or greater', 400);
  }

  return {
    items,
    payment_method: payload.payment_method?.trim() || 'cash',
    paid_amount: paidAmount,
  };
};

const calculateTotals = (items, paidAmount) => {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  if (paidAmount < total) {
    throw new AppError('paid_amount cannot be less than total sale amount', 400);
  }

  return {
    total,
    paid: paidAmount,
    change: paidAmount - total,
  };
};

const applySaleItems = async (client, saleId, userId, items) => {
  for (const item of items) {
    const product = await repo.getProductForUpdate(client, item.product_id);
    if (!product) throw new AppError(`Product ${item.product_id} not found`, 404);
    if (Number(product.stock) < item.quantity) {
      throw new AppError(`Insufficient stock for product ${product.name}`, 400);
    }

    const subtotal = item.price * item.quantity;
    await repo.insertSaleItem(client, {
      sale_id: saleId,
      product_id: item.product_id,
      quantity: item.quantity,
      price: item.price,
      subtotal,
    });
    await repo.updateProductStock(client, item.product_id, -item.quantity);
    await repo.insertStockMovement(client, {
      product_id: item.product_id,
      type: 'sale',
      quantity: item.quantity,
      note: `Sale #${saleId}`,
      created_by: userId,
    });
  }
};

const restoreSaleStock = async (client, saleId) => {
  const items = await repo.getSaleItems(client, saleId);
  for (const item of items) {
    await repo.updateProductStock(client, item.product_id, Number(item.quantity));
  }
  await repo.deleteSaleMovements(client, saleId);
  await repo.deleteSaleItems(client, saleId);
};

export const createSale = async (userId, payload) => {
  const normalized = normalizePayload(payload);
  const totals = calculateTotals(normalized.items, normalized.paid_amount);

  const sale = await repo.withTransaction(async (client) => {
    const createdSale = await repo.createSaleRow(client, {
      invoice_number: `INV${Date.now()}`,
      total_amount: totals.total,
      paid_amount: totals.paid,
      change_amount: totals.change,
      payment_method: normalized.payment_method,
      created_by: userId,
    });

    await applySaleItems(client, createdSale.id, userId, normalized.items);
    return createdSale;
  });

  return repo.getSaleById(sale.id);
};

export const listSales = async () => repo.listSales();

export const getSaleById = async (saleId) => {
  const sale = await repo.getSaleById(normalizeSaleId(saleId));
  if (!sale) throw new AppError('Sale not found', 404);
  return sale;
};

export const updateSale = async (saleId, payload, userId) => {
  const normalizedSaleId = normalizeSaleId(saleId);
  const normalized = normalizePayload(payload);
  const totals = calculateTotals(normalized.items, normalized.paid_amount);

  await repo.withTransaction(async (client) => {
    const existingSale = await repo.getSaleForUpdate(client, normalizedSaleId);
    if (!existingSale) throw new AppError('Sale not found', 404);

    await restoreSaleStock(client, normalizedSaleId);
    await repo.updateSaleRow(client, normalizedSaleId, {
      total_amount: totals.total,
      paid_amount: totals.paid,
      change_amount: totals.change,
      payment_method: normalized.payment_method,
    });
    await applySaleItems(client, normalizedSaleId, userId, normalized.items);
  });

  return repo.getSaleById(normalizedSaleId);
};

export const deleteSale = async (saleId) => {
  const normalizedSaleId = normalizeSaleId(saleId);

  await repo.withTransaction(async (client) => {
    const existingSale = await repo.getSaleForUpdate(client, normalizedSaleId);
    if (!existingSale) throw new AppError('Sale not found', 404);

    await restoreSaleStock(client, normalizedSaleId);
    await repo.deleteSaleRow(client, normalizedSaleId);
  });

  return { deleted: true };
};
