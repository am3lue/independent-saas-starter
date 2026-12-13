import { z } from 'zod';
export const emailSchema = z.string().email().max(255).toLowerCase().trim();
export const passwordSchema = z.string()
    .min(12, 'Password must be at least 12 characters')
    .max(128, 'Password must not exceed 128 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');
export const nameSchema = z.string().min(1).max(100).trim();
export const phoneSchema = z.string().regex(/^\+?[1-9]\d{1,14}$/).optional().nullable();
export const urlSchema = z.string().url().max(2048);
export const ulidSchema = z.string().length(26).regex(/^[0-9A-HJKMNP-TV-Z]{26}$/);
export const paginationSchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    sort: z.string().optional(),
    order: z.enum(['asc', 'desc']).default('desc'),
});
export const dateRangeSchema = z.object({
    start: z.coerce.date().optional(),
    end: z.coerce.date().optional(),
}).refine(data => !data.start || !data.end || data.start <= data.end, { message: 'Start date must be before end date', path: ['start'] });
export const addressSchema = z.object({
    line1: z.string().max(200),
    line2: z.string().max(200).optional(),
    city: z.string().max(100),
    state: z.string().max(100),
    postalCode: z.string().max(20),
    country: z.string().length(2).toUpperCase(),
});
export const moneySchema = z.number().int().nonnegative();
export const createUserSchema = z.object({
    email: emailSchema,
    password: passwordSchema,
    firstName: nameSchema,
    lastName: nameSchema,
    phone: phoneSchema,
    timezone: z.string().default('UTC'),
    locale: z.string().default('en'),
});
export const updateUserSchema = createUserSchema.partial().omit({ password: true });
export const loginSchema = z.object({
    email: emailSchema,
    password: z.string().min(1),
    rememberMe: z.boolean().default(false),
});
export const registerSchema = createUserSchema.extend({
    confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
});
export const resetPasswordSchema = z.object({
    token: z.string().min(1),
    password: passwordSchema,
    confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
});
export const createClientSchema = z.object({
    email: emailSchema,
    firstName: nameSchema,
    lastName: nameSchema,
    companyName: z.string().max(200).optional(),
    phone: phoneSchema,
    billingAddress: addressSchema.optional(),
    shippingAddress: addressSchema.optional(),
    assignedManagerId: ulidSchema.optional(),
    source: z.string().max(100).optional(),
    tags: z.array(z.string()).default([]),
    internalNotes: z.string().optional(),
});
export const updateClientSchema = createClientSchema.partial();
export const createProductSchema = z.object({
    sku: z.string().min(3).max(50).regex(/^[A-Z0-9-]+$/),
    name: z.string().min(1).max(200),
    slug: z.string().min(1).max(200).regex(/^[a-z0-9-]+$/),
    description: z.string().optional(),
    shortDescription: z.string().max(500).optional(),
    type: z.enum(['product', 'service', 'digital', 'subscription']),
    categoryId: ulidSchema.optional(),
    priceCents: moneySchema,
    compareAtPriceCents: moneySchema.optional(),
    costCents: moneySchema.optional(),
    currency: z.string().length(3).default('USD'),
    taxRate: z.number().min(0).max(1).default(0),
    inventoryTracked: z.boolean().default(true),
    inventoryQuantity: z.number().int().nonnegative().default(0),
    lowStockThreshold: z.number().int().nonnegative().default(10),
    weightGrams: z.number().int().nonnegative().optional(),
    dimensions: z.object({ length: z.number(), width: z.number(), height: z.number() }).optional(),
    images: z.array(urlSchema).default([]),
    metadata: z.record(z.unknown()).default({}),
    status: z.enum(['draft', 'active', 'archived', 'discontinued']).default('draft'),
    isFeatured: z.boolean().default(false),
    sortOrder: z.number().int().default(0),
});
export const createOrderSchema = z.object({
    clientId: ulidSchema,
    items: z.array(z.object({
        productId: ulidSchema,
        quantity: z.number().int().positive(),
        metadata: z.record(z.unknown()).default({}),
    })).min(1),
    billingAddress: addressSchema.optional(),
    shippingAddress: addressSchema.optional(),
    notes: z.string().optional(),
});
export const createApiKeySchema = z.object({
    name: z.string().min(1).max(100),
    scopes: z.array(z.string()).min(1),
    rateLimitPerMinute: z.number().int().positive().max(10000).default(60),
    rateLimitPerDay: z.number().int().positive().max(1000000).default(10000),
    expiresAt: z.coerce.date().optional(),
});
export const createConversationSchema = z.object({
    type: z.enum(['direct', 'group', 'support', 'announcement']),
    subject: z.string().max(200).optional(),
    participantIds: z.array(ulidSchema).min(1),
});
export const sendMessageSchema = z.object({
    conversationId: ulidSchema,
    content: z.string().min(1).max(10000),
    contentType: z.enum(['text', 'html', 'markdown', 'system']).default('text'),
    replyToId: ulidSchema.optional(),
    metadata: z.record(z.unknown()).default({}),
});
export const createTicketSchema = z.object({
    clientId: ulidSchema,
    subject: z.string().min(1).max(200),
    description: z.string().min(1).max(10000),
    priority: z.enum(['low', 'normal', 'high', 'urgent']).default('normal'),
    category: z.string().max(100).optional(),
    tags: z.array(z.string()).default([]),
});
export const createModuleSchema = z.object({
    slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
    title: z.string().min(1).max(200),
    description: z.string().optional(),
    shortDescription: z.string().max(500).optional(),
    category: z.string().max(100).optional(),
    difficulty: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
    estimatedHours: z.number().positive().optional(),
    thumbnailUrl: urlSchema.optional(),
    prerequisites: z.array(ulidSchema).default([]),
    learningObjectives: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),
    isPublished: z.boolean().default(false),
    isFree: z.boolean().default(true),
    sortOrder: z.number().int().default(0),
});
export const createLessonSchema = z.object({
    moduleId: ulidSchema,
    slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
    title: z.string().min(1).max(200),
    description: z.string().optional(),
    content: z.string().optional(),
    contentType: z.enum(['markdown', 'html']).default('markdown'),
    videoUrl: urlSchema.optional(),
    videoDurationSeconds: z.number().int().positive().optional(),
    labConfig: z.record(z.unknown()).optional(),
    sortOrder: z.number().int().default(0),
    isPublished: z.boolean().default(false),
    isFreePreview: z.boolean().default(false),
    estimatedMinutes: z.number().int().positive().optional(),
});
export function validateSchema(schema, data) {
    const result = schema.safeParse(data);
    if (result.success) {
        return { success: true, data: result.data };
    }
    return { success: false, errors: result.error.issues };
}
export function sanitizeHtml(input) {
    // Basic HTML sanitization - in production use DOMPurify
    return input
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .replace(/\//g, '&#x2F;');
}
export function sanitizeFilename(filename) {
    return filename
        .replace(/[^a-zA-Z0-9.-_]/g, '_')
        .replace(/\.+/g, '.')
        .substring(0, 255);
}
