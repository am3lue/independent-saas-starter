import { z } from 'zod';
export declare const emailSchema: z.ZodString;
export declare const passwordSchema: z.ZodString;
export declare const nameSchema: z.ZodString;
export declare const phoneSchema: z.ZodNullable<z.ZodOptional<z.ZodString>>;
export declare const urlSchema: z.ZodString;
export declare const ulidSchema: z.ZodString;
export declare const paginationSchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    sort: z.ZodOptional<z.ZodString>;
    order: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
    order: "asc" | "desc";
    sort?: string | undefined;
}, {
    sort?: string | undefined;
    page?: number | undefined;
    limit?: number | undefined;
    order?: "asc" | "desc" | undefined;
}>;
export declare const dateRangeSchema: z.ZodEffects<z.ZodObject<{
    start: z.ZodOptional<z.ZodDate>;
    end: z.ZodOptional<z.ZodDate>;
}, "strip", z.ZodTypeAny, {
    start?: Date | undefined;
    end?: Date | undefined;
}, {
    start?: Date | undefined;
    end?: Date | undefined;
}>, {
    start?: Date | undefined;
    end?: Date | undefined;
}, {
    start?: Date | undefined;
    end?: Date | undefined;
}>;
export declare const addressSchema: z.ZodObject<{
    line1: z.ZodString;
    line2: z.ZodOptional<z.ZodString>;
    city: z.ZodString;
    state: z.ZodString;
    postalCode: z.ZodString;
    country: z.ZodString;
}, "strip", z.ZodTypeAny, {
    line1: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    line2?: string | undefined;
}, {
    line1: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    line2?: string | undefined;
}>;
export declare const moneySchema: z.ZodNumber;
export declare const createUserSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
    firstName: z.ZodString;
    lastName: z.ZodString;
    phone: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    timezone: z.ZodDefault<z.ZodString>;
    locale: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    timezone: string;
    locale: string;
    phone?: string | null | undefined;
}, {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string | null | undefined;
    timezone?: string | undefined;
    locale?: string | undefined;
}>;
export declare const updateUserSchema: z.ZodObject<Omit<{
    email: z.ZodOptional<z.ZodString>;
    password: z.ZodOptional<z.ZodString>;
    firstName: z.ZodOptional<z.ZodString>;
    lastName: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    timezone: z.ZodOptional<z.ZodDefault<z.ZodString>>;
    locale: z.ZodOptional<z.ZodDefault<z.ZodString>>;
}, "password">, "strip", z.ZodTypeAny, {
    email?: string | undefined;
    firstName?: string | undefined;
    lastName?: string | undefined;
    phone?: string | null | undefined;
    timezone?: string | undefined;
    locale?: string | undefined;
}, {
    email?: string | undefined;
    firstName?: string | undefined;
    lastName?: string | undefined;
    phone?: string | null | undefined;
    timezone?: string | undefined;
    locale?: string | undefined;
}>;
export declare const loginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
    rememberMe: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    email: string;
    password: string;
    rememberMe: boolean;
}, {
    email: string;
    password: string;
    rememberMe?: boolean | undefined;
}>;
export declare const registerSchema: z.ZodEffects<z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
    firstName: z.ZodString;
    lastName: z.ZodString;
    phone: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    timezone: z.ZodDefault<z.ZodString>;
    locale: z.ZodDefault<z.ZodString>;
} & {
    confirmPassword: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    timezone: string;
    locale: string;
    confirmPassword: string;
    phone?: string | null | undefined;
}, {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    confirmPassword: string;
    phone?: string | null | undefined;
    timezone?: string | undefined;
    locale?: string | undefined;
}>, {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    timezone: string;
    locale: string;
    confirmPassword: string;
    phone?: string | null | undefined;
}, {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    confirmPassword: string;
    phone?: string | null | undefined;
    timezone?: string | undefined;
    locale?: string | undefined;
}>;
export declare const resetPasswordSchema: z.ZodEffects<z.ZodObject<{
    token: z.ZodString;
    password: z.ZodString;
    confirmPassword: z.ZodString;
}, "strip", z.ZodTypeAny, {
    password: string;
    confirmPassword: string;
    token: string;
}, {
    password: string;
    confirmPassword: string;
    token: string;
}>, {
    password: string;
    confirmPassword: string;
    token: string;
}, {
    password: string;
    confirmPassword: string;
    token: string;
}>;
export declare const createClientSchema: z.ZodObject<{
    email: z.ZodString;
    firstName: z.ZodString;
    lastName: z.ZodString;
    companyName: z.ZodOptional<z.ZodString>;
    phone: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    billingAddress: z.ZodOptional<z.ZodObject<{
        line1: z.ZodString;
        line2: z.ZodOptional<z.ZodString>;
        city: z.ZodString;
        state: z.ZodString;
        postalCode: z.ZodString;
        country: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        line1: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
        line2?: string | undefined;
    }, {
        line1: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
        line2?: string | undefined;
    }>>;
    shippingAddress: z.ZodOptional<z.ZodObject<{
        line1: z.ZodString;
        line2: z.ZodOptional<z.ZodString>;
        city: z.ZodString;
        state: z.ZodString;
        postalCode: z.ZodString;
        country: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        line1: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
        line2?: string | undefined;
    }, {
        line1: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
        line2?: string | undefined;
    }>>;
    assignedManagerId: z.ZodOptional<z.ZodString>;
    source: z.ZodOptional<z.ZodString>;
    tags: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    internalNotes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    email: string;
    firstName: string;
    lastName: string;
    tags: string[];
    phone?: string | null | undefined;
    companyName?: string | undefined;
    billingAddress?: {
        line1: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
        line2?: string | undefined;
    } | undefined;
    shippingAddress?: {
        line1: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
        line2?: string | undefined;
    } | undefined;
    assignedManagerId?: string | undefined;
    source?: string | undefined;
    internalNotes?: string | undefined;
}, {
    email: string;
    firstName: string;
    lastName: string;
    phone?: string | null | undefined;
    companyName?: string | undefined;
    billingAddress?: {
        line1: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
        line2?: string | undefined;
    } | undefined;
    shippingAddress?: {
        line1: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
        line2?: string | undefined;
    } | undefined;
    assignedManagerId?: string | undefined;
    source?: string | undefined;
    tags?: string[] | undefined;
    internalNotes?: string | undefined;
}>;
export declare const updateClientSchema: z.ZodObject<{
    email: z.ZodOptional<z.ZodString>;
    firstName: z.ZodOptional<z.ZodString>;
    lastName: z.ZodOptional<z.ZodString>;
    companyName: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    phone: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    billingAddress: z.ZodOptional<z.ZodOptional<z.ZodObject<{
        line1: z.ZodString;
        line2: z.ZodOptional<z.ZodString>;
        city: z.ZodString;
        state: z.ZodString;
        postalCode: z.ZodString;
        country: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        line1: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
        line2?: string | undefined;
    }, {
        line1: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
        line2?: string | undefined;
    }>>>;
    shippingAddress: z.ZodOptional<z.ZodOptional<z.ZodObject<{
        line1: z.ZodString;
        line2: z.ZodOptional<z.ZodString>;
        city: z.ZodString;
        state: z.ZodString;
        postalCode: z.ZodString;
        country: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        line1: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
        line2?: string | undefined;
    }, {
        line1: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
        line2?: string | undefined;
    }>>>;
    assignedManagerId: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    source: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    tags: z.ZodOptional<z.ZodDefault<z.ZodArray<z.ZodString, "many">>>;
    internalNotes: z.ZodOptional<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    email?: string | undefined;
    firstName?: string | undefined;
    lastName?: string | undefined;
    phone?: string | null | undefined;
    companyName?: string | undefined;
    billingAddress?: {
        line1: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
        line2?: string | undefined;
    } | undefined;
    shippingAddress?: {
        line1: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
        line2?: string | undefined;
    } | undefined;
    assignedManagerId?: string | undefined;
    source?: string | undefined;
    tags?: string[] | undefined;
    internalNotes?: string | undefined;
}, {
    email?: string | undefined;
    firstName?: string | undefined;
    lastName?: string | undefined;
    phone?: string | null | undefined;
    companyName?: string | undefined;
    billingAddress?: {
        line1: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
        line2?: string | undefined;
    } | undefined;
    shippingAddress?: {
        line1: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
        line2?: string | undefined;
    } | undefined;
    assignedManagerId?: string | undefined;
    source?: string | undefined;
    tags?: string[] | undefined;
    internalNotes?: string | undefined;
}>;
export declare const createProductSchema: z.ZodObject<{
    sku: z.ZodString;
    name: z.ZodString;
    slug: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    shortDescription: z.ZodOptional<z.ZodString>;
    type: z.ZodEnum<["product", "service", "digital", "subscription"]>;
    categoryId: z.ZodOptional<z.ZodString>;
    priceCents: z.ZodNumber;
    compareAtPriceCents: z.ZodOptional<z.ZodNumber>;
    costCents: z.ZodOptional<z.ZodNumber>;
    currency: z.ZodDefault<z.ZodString>;
    taxRate: z.ZodDefault<z.ZodNumber>;
    inventoryTracked: z.ZodDefault<z.ZodBoolean>;
    inventoryQuantity: z.ZodDefault<z.ZodNumber>;
    lowStockThreshold: z.ZodDefault<z.ZodNumber>;
    weightGrams: z.ZodOptional<z.ZodNumber>;
    dimensions: z.ZodOptional<z.ZodObject<{
        length: z.ZodNumber;
        width: z.ZodNumber;
        height: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        length: number;
        width: number;
        height: number;
    }, {
        length: number;
        width: number;
        height: number;
    }>>;
    images: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    metadata: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    status: z.ZodDefault<z.ZodEnum<["draft", "active", "archived", "discontinued"]>>;
    isFeatured: z.ZodDefault<z.ZodBoolean>;
    sortOrder: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    type: "product" | "service" | "digital" | "subscription";
    name: string;
    status: "draft" | "active" | "archived" | "discontinued";
    sku: string;
    slug: string;
    priceCents: number;
    currency: string;
    taxRate: number;
    inventoryTracked: boolean;
    inventoryQuantity: number;
    lowStockThreshold: number;
    images: string[];
    metadata: Record<string, unknown>;
    isFeatured: boolean;
    sortOrder: number;
    description?: string | undefined;
    shortDescription?: string | undefined;
    categoryId?: string | undefined;
    compareAtPriceCents?: number | undefined;
    costCents?: number | undefined;
    weightGrams?: number | undefined;
    dimensions?: {
        length: number;
        width: number;
        height: number;
    } | undefined;
}, {
    type: "product" | "service" | "digital" | "subscription";
    name: string;
    sku: string;
    slug: string;
    priceCents: number;
    status?: "draft" | "active" | "archived" | "discontinued" | undefined;
    description?: string | undefined;
    shortDescription?: string | undefined;
    categoryId?: string | undefined;
    compareAtPriceCents?: number | undefined;
    costCents?: number | undefined;
    currency?: string | undefined;
    taxRate?: number | undefined;
    inventoryTracked?: boolean | undefined;
    inventoryQuantity?: number | undefined;
    lowStockThreshold?: number | undefined;
    weightGrams?: number | undefined;
    dimensions?: {
        length: number;
        width: number;
        height: number;
    } | undefined;
    images?: string[] | undefined;
    metadata?: Record<string, unknown> | undefined;
    isFeatured?: boolean | undefined;
    sortOrder?: number | undefined;
}>;
export declare const createOrderSchema: z.ZodObject<{
    clientId: z.ZodString;
    items: z.ZodArray<z.ZodObject<{
        productId: z.ZodString;
        quantity: z.ZodNumber;
        metadata: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    }, "strip", z.ZodTypeAny, {
        metadata: Record<string, unknown>;
        productId: string;
        quantity: number;
    }, {
        productId: string;
        quantity: number;
        metadata?: Record<string, unknown> | undefined;
    }>, "many">;
    billingAddress: z.ZodOptional<z.ZodObject<{
        line1: z.ZodString;
        line2: z.ZodOptional<z.ZodString>;
        city: z.ZodString;
        state: z.ZodString;
        postalCode: z.ZodString;
        country: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        line1: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
        line2?: string | undefined;
    }, {
        line1: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
        line2?: string | undefined;
    }>>;
    shippingAddress: z.ZodOptional<z.ZodObject<{
        line1: z.ZodString;
        line2: z.ZodOptional<z.ZodString>;
        city: z.ZodString;
        state: z.ZodString;
        postalCode: z.ZodString;
        country: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        line1: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
        line2?: string | undefined;
    }, {
        line1: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
        line2?: string | undefined;
    }>>;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    clientId: string;
    items: {
        metadata: Record<string, unknown>;
        productId: string;
        quantity: number;
    }[];
    billingAddress?: {
        line1: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
        line2?: string | undefined;
    } | undefined;
    shippingAddress?: {
        line1: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
        line2?: string | undefined;
    } | undefined;
    notes?: string | undefined;
}, {
    clientId: string;
    items: {
        productId: string;
        quantity: number;
        metadata?: Record<string, unknown> | undefined;
    }[];
    billingAddress?: {
        line1: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
        line2?: string | undefined;
    } | undefined;
    shippingAddress?: {
        line1: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
        line2?: string | undefined;
    } | undefined;
    notes?: string | undefined;
}>;
export declare const createApiKeySchema: z.ZodObject<{
    name: z.ZodString;
    scopes: z.ZodArray<z.ZodString, "many">;
    rateLimitPerMinute: z.ZodDefault<z.ZodNumber>;
    rateLimitPerDay: z.ZodDefault<z.ZodNumber>;
    expiresAt: z.ZodOptional<z.ZodDate>;
}, "strip", z.ZodTypeAny, {
    name: string;
    scopes: string[];
    rateLimitPerMinute: number;
    rateLimitPerDay: number;
    expiresAt?: Date | undefined;
}, {
    name: string;
    scopes: string[];
    rateLimitPerMinute?: number | undefined;
    rateLimitPerDay?: number | undefined;
    expiresAt?: Date | undefined;
}>;
export declare const createConversationSchema: z.ZodObject<{
    type: z.ZodEnum<["direct", "group", "support", "announcement"]>;
    subject: z.ZodOptional<z.ZodString>;
    participantIds: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    type: "direct" | "group" | "support" | "announcement";
    participantIds: string[];
    subject?: string | undefined;
}, {
    type: "direct" | "group" | "support" | "announcement";
    participantIds: string[];
    subject?: string | undefined;
}>;
export declare const sendMessageSchema: z.ZodObject<{
    conversationId: z.ZodString;
    content: z.ZodString;
    contentType: z.ZodDefault<z.ZodEnum<["text", "html", "markdown", "system"]>>;
    replyToId: z.ZodOptional<z.ZodString>;
    metadata: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    metadata: Record<string, unknown>;
    conversationId: string;
    content: string;
    contentType: "text" | "html" | "markdown" | "system";
    replyToId?: string | undefined;
}, {
    conversationId: string;
    content: string;
    metadata?: Record<string, unknown> | undefined;
    contentType?: "text" | "html" | "markdown" | "system" | undefined;
    replyToId?: string | undefined;
}>;
export declare const createTicketSchema: z.ZodObject<{
    clientId: z.ZodString;
    subject: z.ZodString;
    description: z.ZodString;
    priority: z.ZodDefault<z.ZodEnum<["low", "normal", "high", "urgent"]>>;
    category: z.ZodOptional<z.ZodString>;
    tags: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    tags: string[];
    description: string;
    clientId: string;
    subject: string;
    priority: "low" | "normal" | "high" | "urgent";
    category?: string | undefined;
}, {
    description: string;
    clientId: string;
    subject: string;
    tags?: string[] | undefined;
    priority?: "low" | "normal" | "high" | "urgent" | undefined;
    category?: string | undefined;
}>;
export declare const createModuleSchema: z.ZodObject<{
    slug: z.ZodString;
    title: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    shortDescription: z.ZodOptional<z.ZodString>;
    category: z.ZodOptional<z.ZodString>;
    difficulty: z.ZodOptional<z.ZodEnum<["beginner", "intermediate", "advanced"]>>;
    estimatedHours: z.ZodOptional<z.ZodNumber>;
    thumbnailUrl: z.ZodOptional<z.ZodString>;
    prerequisites: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    learningObjectives: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    tags: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    isPublished: z.ZodDefault<z.ZodBoolean>;
    isFree: z.ZodDefault<z.ZodBoolean>;
    sortOrder: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    tags: string[];
    slug: string;
    sortOrder: number;
    title: string;
    prerequisites: string[];
    learningObjectives: string[];
    isPublished: boolean;
    isFree: boolean;
    description?: string | undefined;
    shortDescription?: string | undefined;
    category?: string | undefined;
    difficulty?: "beginner" | "intermediate" | "advanced" | undefined;
    estimatedHours?: number | undefined;
    thumbnailUrl?: string | undefined;
}, {
    slug: string;
    title: string;
    tags?: string[] | undefined;
    description?: string | undefined;
    shortDescription?: string | undefined;
    sortOrder?: number | undefined;
    category?: string | undefined;
    difficulty?: "beginner" | "intermediate" | "advanced" | undefined;
    estimatedHours?: number | undefined;
    thumbnailUrl?: string | undefined;
    prerequisites?: string[] | undefined;
    learningObjectives?: string[] | undefined;
    isPublished?: boolean | undefined;
    isFree?: boolean | undefined;
}>;
export declare const createLessonSchema: z.ZodObject<{
    moduleId: z.ZodString;
    slug: z.ZodString;
    title: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    content: z.ZodOptional<z.ZodString>;
    contentType: z.ZodDefault<z.ZodEnum<["markdown", "html"]>>;
    videoUrl: z.ZodOptional<z.ZodString>;
    videoDurationSeconds: z.ZodOptional<z.ZodNumber>;
    labConfig: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    sortOrder: z.ZodDefault<z.ZodNumber>;
    isPublished: z.ZodDefault<z.ZodBoolean>;
    isFreePreview: z.ZodDefault<z.ZodBoolean>;
    estimatedMinutes: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    slug: string;
    sortOrder: number;
    contentType: "html" | "markdown";
    title: string;
    isPublished: boolean;
    moduleId: string;
    isFreePreview: boolean;
    description?: string | undefined;
    content?: string | undefined;
    videoUrl?: string | undefined;
    videoDurationSeconds?: number | undefined;
    labConfig?: Record<string, unknown> | undefined;
    estimatedMinutes?: number | undefined;
}, {
    slug: string;
    title: string;
    moduleId: string;
    description?: string | undefined;
    sortOrder?: number | undefined;
    content?: string | undefined;
    contentType?: "html" | "markdown" | undefined;
    isPublished?: boolean | undefined;
    videoUrl?: string | undefined;
    videoDurationSeconds?: number | undefined;
    labConfig?: Record<string, unknown> | undefined;
    isFreePreview?: boolean | undefined;
    estimatedMinutes?: number | undefined;
}>;
export declare function validateSchema<T>(schema: z.ZodSchema<T>, data: unknown): {
    success: true;
    data: T;
} | {
    success: false;
    errors: z.ZodIssue[];
};
export declare function sanitizeHtml(input: string): string;
export declare function sanitizeFilename(filename: string): string;
