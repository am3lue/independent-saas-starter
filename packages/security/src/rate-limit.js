const memoryStore = new Map();
export function createRateLimiter(config) {
    const { windowMs, maxRequests, keyPrefix = 'rl' } = config;
    return {
        async check(key) {
            const fullKey = `${keyPrefix}:${key}`;
            const now = Date.now();
            const windowStart = now - windowMs;
            let record = memoryStore.get(fullKey);
            if (!record || record.resetTime < now) {
                record = { count: 0, resetTime: now + windowMs };
                memoryStore.set(fullKey, record);
            }
            record.count++;
            const remaining = Math.max(0, maxRequests - record.count);
            const allowed = record.count <= maxRequests;
            // Clean up old entries periodically
            if (memoryStore.size > 10000) {
                for (const [k, v] of memoryStore.entries()) {
                    if (v.resetTime < now)
                        memoryStore.delete(k);
                }
            }
            return {
                allowed,
                remaining,
                resetTime: record.resetTime,
                total: maxRequests,
            };
        },
        async reset(key) {
            memoryStore.delete(`${keyPrefix}:${key}`);
        },
    };
}
// Pre-configured limiters
export const anonymousLimiter = createRateLimiter({
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 30,
    keyPrefix: 'anon',
});
export const authenticatedLimiter = createRateLimiter({
    windowMs: 60 * 1000,
    maxRequests: 60,
    keyPrefix: 'auth',
});
export const apiKeyLimiter = createRateLimiter({
    windowMs: 60 * 1000,
    maxRequests: 1000, // Will be overridden per-key
    keyPrefix: 'apikey',
});
export function getClientIdentifier(request, userId) {
    if (userId)
        return `user:${userId}`;
    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded?.split(',')[0].trim() ||
        request.headers.get('x-real-ip') ||
        'unknown';
    return `ip:${ip}`;
}
export function rateLimitHeaders(result) {
    return {
        'X-RateLimit-Limit': result.total.toString(),
        'X-RateLimit-Remaining': result.remaining.toString(),
        'X-RateLimit-Reset': Math.ceil(result.resetTime / 1000).toString(),
    };
}
