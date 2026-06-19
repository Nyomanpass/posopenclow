// Drizzle-style schema definitions (requires drizzle packages to run migrations)
import {
  pgTable,
  serial,
  varchar,
  integer,
  text,
  timestamp,
  numeric,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  password: text('password').notNull(),
  role: varchar('role', { length: 50 }).notNull().default('admin'),
  created_at: timestamp('created_at').defaultNow(),
  updated_at: timestamp('updated_at').defaultNow(),
});

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  created_at: timestamp('created_at').defaultNow(),
  updated_at: timestamp('updated_at').defaultNow(),
});

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  barcode: varchar('barcode', { length: 100 }).notNull().default(''),
  category_id: integer('category_id').notNull(),
  purchase_price: numeric('purchase_price').notNull().default(0),
  selling_price: numeric('selling_price').notNull().default(0),
  stock: integer('stock').notNull().default(0),
  min_stock: integer('min_stock').notNull().default(0),
  unit: varchar('unit', { length: 50 }).notNull().default('pcs'),
  created_at: timestamp('created_at').defaultNow(),
  updated_at: timestamp('updated_at').defaultNow(),
});

export const stock_movements = pgTable('stock_movements', {
  id: serial('id').primaryKey(),
  product_id: integer('product_id').notNull(),
  type: varchar('type', { length: 50 }).notNull(),
  quantity: integer('quantity').notNull(),
  note: text('note'),
  created_by: integer('created_by'),
  created_at: timestamp('created_at').defaultNow(),
});

export const sales = pgTable('sales', {
  id: serial('id').primaryKey(),
  invoice_number: varchar('invoice_number', { length: 100 }).notNull(),
  total_amount: numeric('total_amount').notNull().default(0),
  paid_amount: numeric('paid_amount').notNull().default(0),
  change_amount: numeric('change_amount').notNull().default(0),
  payment_method: varchar('payment_method', { length: 50 }).notNull().default('cash'),
  sale_date: timestamp('sale_date').defaultNow(),
  created_by: integer('created_by'),
  created_at: timestamp('created_at').defaultNow(),
});

export const sale_items = pgTable('sale_items', {
  id: serial('id').primaryKey(),
  sale_id: integer('sale_id').notNull(),
  product_id: integer('product_id').notNull(),
  quantity: integer('quantity').notNull(),
  price: numeric('price').notNull(),
  subtotal: numeric('subtotal').notNull(),
});
