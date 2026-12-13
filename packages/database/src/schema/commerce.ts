import { sqliteTable, text, integer, real, index, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { clients, employees } from './core';

export const categories = sqliteTable('categories', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text('name').notNull(),
  slug: text('slug').unique().notNull(),
  description: text('description'),
  parentId: text('parent_id').references((): any => categories.id),
  sortOrder: integer('sort_order').default(0),
  isActive: integer('is_active', { mode: 'boolean' }).default(true),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text('name').notNull(),
  slug: text('slug').unique().notNull(),
  description: text('description'),
  parentId: text('parent_id').references(() => categories.id),
  sortOrder: integer('sort_order').default(0),
  isActive: integer('is_active', { mode: 'boolean' }).default(true),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

export const products = sqliteTable('products', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  sku: text('sku').unique().notNull(),
  name: text('name').notNull(),
  slug: text('slug').unique().notNull(),
  description: text('description'),
  shortDescription: text('short_description'),
  type: text('type', { enum: ['product', 'service', 'digital', 'subscription'] }).notNull(),
  categoryId: text('category_id').references(() => categories.id),
  priceCents: integer('price_cents').notNull().default(0),
  compareAtPriceCents: integer('compare_at_price_cents'),
  costCents: integer('cost_cents'),
  currency: text('currency').default('USD'),
  taxRate: real('tax_rate').default(0),
  inventoryTracked: integer('inventory_tracked', { mode: 'boolean' }).default(true),
  inventoryQuantity: integer('inventory_quantity').default(0),
  lowStockThreshold: integer('low_stock_threshold').default(10),
  weightGrams: integer('weight_grams'),
  dimensions: text('dimensions', { mode: 'json' }),
  images: text('images', { mode: 'json' }),
  metadata: text('metadata', { mode: 'json' }),
  status: text('status', { enum: ['draft', 'active', 'archived', 'discontinued'] }).default('draft'),
  isFeatured: integer('is_featured', { mode: 'boolean' }).default(false),
  sortOrder: integer('sort_order').default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  categoryIdx: index('idx_products_category').on(table.categoryId),
  statusIdx: index('idx_products_status').on(table.status),
  typeIdx: index('idx_products_type').on(table.type),
}));

export const orders = sqliteTable('orders', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  orderNumber: text('order_number').unique().notNull(),
  clientId: text('client_id').notNull().references(() => clients.id),
  assignedEmployeeId: text('assigned_employee_id').references(() => employees.id),
  status: text('status', { 
    enum: ['pending', 'awaiting_payment', 'paid', 'processing', 'approved', 'completed', 'cancelled', 'refunded', 'partially_refunded'] 
  }).default('pending'),
  subtotalCents: integer('subtotal_cents').notNull().default(0),
  taxCents: integer('tax_cents').notNull().default(0),
  shippingCents: integer('shipping_cents').notNull().default(0),
  discountCents: integer('discount_cents').notNull().default(0),
  totalCents: integer('total_cents').notNull().default(0),
  currency: text('currency').default('USD'),
  billingAddress: text('billing_address', { mode: 'json' }),
  shippingAddress: text('shipping_address', { mode: 'json' }),
  notes: text('notes'),
  internalNotes: text('internal_notes'),
  paidAt: integer('paid_at', { mode: 'timestamp' }),
  shippedAt: integer('shipped_at', { mode: 'timestamp' }),
  deliveredAt: integer('delivered_at', { mode: 'timestamp' }),
  cancelledAt: integer('cancelled_at', { mode: 'timestamp' }),
  refundedAt: integer('refunded_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  clientIdIdx: index('idx_orders_client_id').on(table.clientId),
  statusIdx: index('idx_orders_status').on(table.status),
  assignedEmployeeIdx: index('idx_orders_assigned_employee').on(table.assignedEmployeeId),
  createdAtIdx: index('idx_orders_created_at').on(table.createdAt),
}));

export const orderItems = sqliteTable('order_items', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  orderId: text('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
  productId: text('product_id').references(() => products.id),
  productName: text('product_name').notNull(),
  productSku: text('product_sku').notNull(),
  quantity: integer('quantity').notNull().default(1),
  unitPriceCents: integer('unit_price_cents').notNull(),
  taxRate: real('tax_rate').default(0),
  taxCents: integer('tax_cents').notNull().default(0),
  totalCents: integer('total_cents').notNull(),
  metadata: text('metadata', { mode: 'json' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  orderIdIdx: index('idx_order_items_order_id').on(table.orderId),
  productIdIdx: index('idx_order_items_product_id').on(table.productId),
}));

export const payments = sqliteTable('payments', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  orderId: text('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
  paymentMethod: text('payment_method').notNull(),
  paymentProviderId: text('payment_provider_id'),
  amountCents: integer('amount_cents').notNull(),
  currency: text('currency').default('USD'),
  status: text('status', { 
    enum: ['pending', 'processing', 'succeeded', 'failed', 'refunded', 'partially_refunded'] 
  }).notNull(),
  paymentData: text('payment_data', { mode: 'json' }),
  refundedAmountCents: integer('refunded_amount_cents').default(0),
  processedAt: integer('processed_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  orderIdIdx: index('idx_payments_order_id').on(table.orderId),
  statusIdx: index('idx_payments_status').on(table.status),
}));

export const invoices = sqliteTable('invoices', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  invoiceNumber: text('invoice_number').unique().notNull(),
  orderId: text('order_id').unique().references(() => orders.id),
  clientId: text('client_id').notNull().references(() => clients.id),
  status: text('status', { enum: ['draft', 'sent', 'paid', 'overdue', 'cancelled', 'refunded'] }).default('draft'),
  subtotalCents: integer('subtotal_cents').notNull(),
  taxCents: integer('tax_cents').notNull(),
  totalCents: integer('total_cents').notNull(),
  currency: text('currency').default('USD'),
  dueDate: integer('due_date', { mode: 'timestamp' }),
  paidAt: integer('paid_at', { mode: 'timestamp' }),
  sentAt: integer('sent_at', { mode: 'timestamp' }),
  pdfUrl: text('pdf_url'),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  clientIdIdx: index('idx_invoices_client_id').on(table.clientId),
  statusIdx: index('idx_invoices_status').on(table.status),
  dueDateIdx: index('idx_invoices_due_date').on(table.dueDate),
}));

export type Category = typeof categories.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type Invoice = typeof invoices.$inferSelect;