import bcrypt from 'bcryptjs';
import { encodeBase64url } from '@oslojs/encoding';
import { ulid } from 'ulid';
import { randomBytes } from 'node:crypto';
const API_KEY_PREFIX = 'minza';
const API_KEY_ENV = process.env.NODE_ENV === 'production' ? 'live' : 'test';
const BCRYPT_ROUNDS = 12;
export function parseApiKey(key) {
    const parts = key.split('_');
    if (parts.length !== 3)
        return null;
    if (parts[0] !== API_KEY_PREFIX)
        return null;
    return { prefix: parts[0], env: parts[1], secret: parts[2] };
}
export async function generateApiKey(prefix = `${API_KEY_PREFIX}_${API_KEY_ENV}`) {
    const secretBytes = randomBytes(32);
    const secret = encodeBase64url(secretBytes);
    const fullKey = `${prefix}_${secret}`;
    const hash = await bcrypt.hash(fullKey, BCRYPT_ROUNDS);
    return { prefix, secret, fullKey, hash };
}
export async function verifyApiKey(providedKey, storedHash) {
    try {
        return await bcrypt.compare(providedKey, storedHash);
    }
    catch {
        return false;
    }
}
export function extractKeyPrefix(key) {
    const parsed = parseApiKey(key);
    if (!parsed)
        return null;
    return `${parsed.prefix}_${parsed.env}_${parsed.secret.slice(0, 8)}`;
}
export function maskApiKey(key) {
    const parsed = parseApiKey(key);
    if (!parsed)
        return '****';
    return `${parsed.prefix}_${parsed.env}_${parsed.secret.slice(0, 8)}****`;
}
export function generateKeyId() {
    return `key_${ulid()}`;
}
export const API_KEY_SCOPES = {
    // Client scopes
    'read:profile': 'Read own profile',
    'write:profile': 'Update own profile',
    'read:orders': 'Read own orders',
    'write:orders': 'Create orders',
    'read:products': 'Read products catalog',
    'read:api_keys': 'Read own API keys',
    'write:api_keys': 'Manage own API keys',
    'read:messages': 'Read conversations',
    'write:messages': 'Send messages',
    'read:tickets': 'Read support tickets',
    'write:tickets': 'Create support tickets',
    'read:learning': 'Access learning content',
    // Admin scopes (for service-to-service)
    'admin:read:users': 'Read all users',
    'admin:write:users': 'Manage users',
    'admin:read:clients': 'Read all clients',
    'admin:write:clients': 'Manage clients',
    'admin:read:orders': 'Read all orders',
    'admin:write:orders': 'Manage orders',
    'admin:read:products': 'Read all products',
    'admin:write:products': 'Manage products',
    'admin:read:api_keys': 'Read all API keys',
    'admin:write:api_keys': 'Manage API keys',
    'admin:read:analytics': 'Read analytics',
};
export function validateScopes(scopes) {
    const valid = [];
    const invalid = [];
    for (const scope of scopes) {
        if (scope in API_KEY_SCOPES) {
            valid.push(scope);
        }
        else {
            invalid.push(scope);
        }
    }
    return { valid, invalid };
}
export function scopeImplies(scope, required) {
    if (scope === required)
        return true;
    if (scope.endsWith(':manage') || scope.endsWith(':*'))
        return true;
    if (scope.startsWith('admin:') && !required.startsWith('admin:'))
        return true;
    return false;
}
export function hasScope(userScopes, requiredScope) {
    return userScopes.some(s => scopeImplies(s, requiredScope));
}
