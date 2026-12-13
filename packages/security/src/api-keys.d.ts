export interface ApiKeyParts {
    prefix: string;
    secret: string;
    fullKey: string;
    hash: string;
}
export declare function parseApiKey(key: string): {
    prefix: string;
    env: string;
    secret: string;
} | null;
export declare function generateApiKey(prefix?: string): Promise<ApiKeyParts>;
export declare function verifyApiKey(providedKey: string, storedHash: string): Promise<boolean>;
export declare function extractKeyPrefix(key: string): string | null;
export declare function maskApiKey(key: string): string;
export declare function generateKeyId(): string;
export declare const API_KEY_SCOPES: {
    readonly 'read:profile': "Read own profile";
    readonly 'write:profile': "Update own profile";
    readonly 'read:orders': "Read own orders";
    readonly 'write:orders': "Create orders";
    readonly 'read:products': "Read products catalog";
    readonly 'read:api_keys': "Read own API keys";
    readonly 'write:api_keys': "Manage own API keys";
    readonly 'read:messages': "Read conversations";
    readonly 'write:messages': "Send messages";
    readonly 'read:tickets': "Read support tickets";
    readonly 'write:tickets': "Create support tickets";
    readonly 'read:learning': "Access learning content";
    readonly 'admin:read:users': "Read all users";
    readonly 'admin:write:users': "Manage users";
    readonly 'admin:read:clients': "Read all clients";
    readonly 'admin:write:clients': "Manage clients";
    readonly 'admin:read:orders': "Read all orders";
    readonly 'admin:write:orders': "Manage orders";
    readonly 'admin:read:products': "Read all products";
    readonly 'admin:write:products': "Manage products";
    readonly 'admin:read:api_keys': "Read all API keys";
    readonly 'admin:write:api_keys': "Manage API keys";
    readonly 'admin:read:analytics': "Read analytics";
};
export type ApiKeyScope = keyof typeof API_KEY_SCOPES;
export declare function validateScopes(scopes: string[]): {
    valid: string[];
    invalid: string[];
};
export declare function scopeImplies(scope: string, required: string): boolean;
export declare function hasScope(userScopes: string[], requiredScope: string): boolean;
