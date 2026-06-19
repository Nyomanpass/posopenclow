import * as repo from './repository.js';
import { AppError } from '../../utils/appError.js';

const normalizeId = (id) => {
  const parsed = Number(id);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new AppError('Invalid category id', 400);
  }
  return parsed;
};

export const listCategories = async () => {
  return repo.list();
};

export const getCategory = async (id) => {
  const category = await repo.getById(normalizeId(id));
  if (!category) throw new AppError('Category not found', 404);
  return category;
};

export const createCategory = async (payload) => {
  const name = payload.name?.trim();
  if (!name) throw new AppError('Name required', 400);
  return repo.create({ name });
};

export const updateCategory = async (id, payload) => {
  const categoryId = normalizeId(id);
  const current = await repo.getById(categoryId);
  if (!current) throw new AppError('Category not found', 404);

  const name = payload.name?.trim();
  if (!name) throw new AppError('Name required', 400);

  return repo.update(categoryId, { name });
};

export const deleteCategory = async (id) => {
  const categoryId = normalizeId(id);
  const category = await repo.getById(categoryId);
  if (!category) throw new AppError('Category not found', 404);
  if (Number(category.product_count) > 0) {
    throw new AppError('Category still has products and cannot be deleted', 400);
  }

  const deleted = await repo.remove(categoryId);
  if (!deleted) throw new AppError('Category not found', 404);
  return deleted;
};
