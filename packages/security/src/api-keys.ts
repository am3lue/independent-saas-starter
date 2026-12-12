import { hash, verify } from '@node-rs/argon2';
import { encodeBase64url, decodeBase64url } from '@oslojs/encoding';
import { ulid } from 'ulid';
import { randomBytes } from 'node:crypto';

const API_KEY_PREFIX = 'minza';
const API_KEY_ENV = process.env.NODE_ENV === 'production' ? 'live' : 'test';
const ARGON2_OPTIONS = {
  memoryCost: 19456,
  timeCost: 3,
  parallelism: 4,
  type: 'argon2id' as const,
  outputLen: 32,
};

export interface ApiKeyParts {
  prefix: string;
  secret: string;
  fullKey: string;
  hash: string;
}

export function parseApiKey(key: string): { prefix: string; env: string; secret: string } | null {
  const parts = key.split('_');
  if (parts.length !== 3) return null;
  if (parts[0] !== API_KEY_PREFIX) return null;
  return { prefix: parts[0], env: parts[1], secret: parts[2] };
}

export async function generateApiKey(prefix: string = `${API_KEY_PREFIX}_${API_KEY_ENV}`): Promise<ApiKeyParts> {
  const secretBytes = randomBytes(32);
  const secret = encodeBase64url(secretBytes);
  const fullKey = `${prefix}_${secret}`;
  const hash = await hash(fullKey, ARGON2_OPTIONS);
  
  return { prefix, secret, fullKey, hash };
}

export async function verifyApiKey(providedKey: string, storedHash: string): Promise<boolean> {
  try {
    return await verify(storedHash, providedKey, ARGON2_OPTIONS);
  } catch {
    return false;
  }
}

export function extractKeyPrefix(key: string): string | null {
  const parsed = parseApiKey(key);
  if (!parsed) return null;
  return `${parsed.prefix}_${parsed.env}_${parsed.secret.slice(0, 8)}`;
}

export function maskApiKey(key: string): string {
  const parsed = parseApiKey(key);
  if (!parsed) return '****';
  return `${parsed.prefix}_${parsed.env}_${parsed.secret.slice(0, 8)}****`;
}

export function generateKeyId(): string {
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
} as const;

export type ApiKeyScope = keyof typeof API_KEY_SCOPES;

export function validateScopes(scopes: string[]): { valid: string[]; invalid: string[] } {
  const valid: string[] = [];
  const invalid: string[] = [];
  
  for (const scope of scopes) {
    if (scope in API_KEY_SCOPES) {
      valid.push(scope);
    } else {
      invalid.push(scope);
    }
  }
  
  return { valid, invalid };
}

export function scopeImplies(scope: string, required: string): boolean {
  if (scope === required) return true;
  if (scope.endsWith(':manage') || scope.endsWith(':*')) return true;
  if (scope.startsWith('admin:') && !required.startsWith('admin:')) return true;
  return false;
}

export function hasScope(userScopes: string[], requiredScope: string): boolean {
  return userScopes.some(s => scopeImplies(s, requiredScope));
}