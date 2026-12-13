export interface RateLimitConfig {
    windowMs: number;
    maxRequests: number;
    keyPrefix?: string;
}
export interface RateLimitResult {
    allowed: boolean;
    remaining: number;
    resetTime: number;
    total: number;
}
export declare function createRateLimiter(config: RateLimitConfig): {
    check(key: string): Promise<RateLimitResult>;
    reset(key: string): Promise<void>;
};
export declare const anonymousLimiter: {
    check(key: string): Promise<RateLimitResult>;
    reset(key: string): Promise<void>;
};
export declare const authenticatedLimiter: {
    check(key: string): Promise<RateLimitResult>;
    reset(key: string): Promise<void>;
};
export declare const apiKeyLimiter: {
    check(key: string): Promise<RateLimitResult>;
    reset(key: string): Promise<void>;
};
export declare function getClientIdentifier(request: Request, userId?: string): string;
export declare function rateLimitHeaders(result: RateLimitResult): Record<string, string>;
