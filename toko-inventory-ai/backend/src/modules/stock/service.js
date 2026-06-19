import * as repo from './repository.js';
import { AppError } from '../../utils/appError.js';

const normalizeId = (id) => {
  const parsed = Number(id);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new AppError('Invalid product id', 400);
  }
  return parsed;
};

const normalizeQty = (qty) => {
  const parsed = Number(qty);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new AppError('Quantity must be a positive integer', 400);
  }
  return parsed;
};

export const stockIn = async (userId, productId, qty, note) => {
  // insert movement and update product stock
  const normalizedProductId = normalizeId(productId);
  const normalizedQty = normalizeQty(qty);
  const product = await repo.getProduct(normalizedProductId);
  if (!product) throw new AppError('Product not found', 404);
  await repo.insertMovement(normalizedProductId, 'in', normalizedQty, note, userId);
  return repo.adjustStock(normalizedProductId, normalizedQty);
};

export const stockOut = async (userId, productId, qty, note) => {
  // check stock
  const normalizedProductId = normalizeId(productId);
  const normalizedQty = normalizeQty(qty);
  const product = await repo.getProduct(normalizedProductId);
  if (!product) throw new AppError('Product not found', 404);
  if (Number(product.stock) - normalizedQty < 0) throw new AppError('Insufficient stock', 400);
  await repo.insertMovement(normalizedProductId, 'out', normalizedQty, note, userId);
  return repo.adjustStock(normalizedProductId, -normalizedQty);
};

export const getHistory = async () => repo.listMovements();
