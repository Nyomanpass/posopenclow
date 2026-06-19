import * as repo from './repository.js';
import * as categoriesRepo from '../categories/repository.js';
import { AppError } from '../../utils/appError.js';

const normalizeId = (id) => {
  const parsed = Number(id);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new AppError('Invalid product id', 400);
  }
  return parsed;
};

const normalizeProductPayload = (payload) => {
  const name = payload.name?.trim();
  if (!name) throw new AppError('Name required', 400);

  const categoryId = Number(payload.category_id);
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    throw new AppError('category_id required', 400);
  }

  const purchasePrice = Number(payload.purchase_price || 0);
  const sellingPrice = Number(payload.selling_price || 0);
  const stock = Number(payload.stock || 0);
  const minStock = Number(payload.min_stock || 0);

  if ([purchasePrice, sellingPrice, stock, minStock].some(Number.isNaN)) {
    throw new AppError('Numeric product fields are invalid', 400);
  }

  return {
    name,
    barcode: payload.barcode?.trim() || '',
    category_id: categoryId,
    purchase_price: purchasePrice,
    selling_price: sellingPrice,
    stock,
    min_stock: minStock,
    unit: payload.unit?.trim() || 'pcs',
  };
};

export const listProducts = async () => repo.list();

export const getProduct = async (id) => {
  const product = await repo.getById(normalizeId(id));
  if (!product) throw new AppError('Product not found', 404);
  return product;
};

export const createProduct = async (payload) => {
  const normalized = normalizeProductPayload(payload);
  const category = await categoriesRepo.getById(normalized.category_id);
  if (!category) throw new AppError('Category not found', 404);
  return repo.create(normalized);
};

export const updateProduct = async (id, payload) => {
  const productId = normalizeId(id);
  const current = await repo.getById(productId);
  if (!current) throw new AppError('Product not found', 404);
  const normalized = normalizeProductPayload(payload);
  const category = await categoriesRepo.getById(normalized.category_id);
  if (!category) throw new AppError('Category not found', 404);
  return repo.update(productId, normalized);
};

export const deleteProduct = async (id) => {
  try {
    const deleted = await repo.remove(normalizeId(id));
    if (!deleted) throw new AppError('Product not found', 404);
    return deleted;
  } catch (err) {
    if (err.code === '23503') {
      throw new AppError('Product already has transaction history and cannot be deleted', 400);
    }
    throw err;
  }
};
