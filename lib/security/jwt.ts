import { SignJWT, jwtVerify, importPKCS8, importSPKI, type JWTPayload } from 'jose';
import { encodeBase64url, decodeBase64url } from '@oslojs/encoding';
import { ulid } from 'ulid';

export interface TokenPayload extends JWTPayload {
  sub: string;
  email: string;
  roles: string[];
  permissions: string[];
  sessionId: string;
  type: 'access' | 'refresh';
}

export interface KeyPair {
  privateKey: CryptoKey;
  publicKey: CryptoKey;
  privateKeyPem: string;
  publicKeyPem: string;
}

let keyPairCache: KeyPair | null = null;

export async function generateKeyPairRSA(): Promise<KeyPair> {
  const { privateKey, publicKey } = await globalThis.crypto.subtle.generateKey(
    { name: 'RSA', modulusLength: 2048, publicExponent: new Uint8Array([0x01, 0x00, 0x01]), encrypt: true, decrypt: true },
    true,
    ['encrypt', 'decrypt']
  );
  
  const privateKeyPem = await exportPrivateKeyPem(privateKey);
  const publicKeyPem = await exportPublicKeyPem(publicKey);
  
  return { privateKey, publicKey, privateKeyPem, publicKeyPem };
}

export async function getOrCreateKeyPair(): Promise<KeyPair> {
  if (keyPairCache) return keyPairCache;
  
  const privateKeyPem = process.env.JWT_PRIVATE_KEY;
  const publicKeyPem = process.env.JWT_PUBLIC_KEY;
  
  if (privateKeyPem && publicKeyPem) {
    try {
      const privateKey = await importPKCS8(privateKeyPem, 'RS256');
      const publicKey = await importSPKI(publicKeyPem, 'RS256');
      keyPairCache = { privateKey, publicKey, privateKeyPem, publicKeyPem };
      return keyPairCache;
    } catch {
      // Key import failed, fall through to generate new keys
      console.warn('⚠️  Failed to import JWT keys from environment, generating new ones for development.');
    }
  }
  
  // Generate new keys if not provided (development only)
  if (process.env.NODE_ENV === 'development') {
    console.warn('⚠️  Generating ephemeral JWT keys for development. Set JWT_PRIVATE_KEY and JWT_PUBLIC_KEY for production.');
    keyPairCache = await generateKeyPairRSA();
    return keyPairCache;
  }
  
  throw new Error('JWT keys not configured. Set JWT_PRIVATE_KEY and JWT_PUBLIC_KEY environment variables.');
}

async function exportPrivateKeyPem(key: CryptoKey): Promise<string> {
  const exported = await globalThis.crypto.subtle.exportKey('pkcs8', key);
  const b64 = Buffer.from(exported).toString('base64');
  return `-----BEGIN PRIVATE KEY-----\n${b64.match(/.{1,64}/g)?.join('\n')}\n-----END PRIVATE KEY-----`;
}

async function exportPublicKeyPem(key: CryptoKey): Promise<string> {
  const exported = await globalThis.crypto.subtle.exportKey('spki', key);
  const b64 = Buffer.from(exported).toString('base64');
  return `-----BEGIN PUBLIC KEY-----\n${b64.match(/.{1,64}/g)?.join('\n')}\n-----END PUBLIC KEY-----`;
}

export async function createAccessToken(payload: Omit<TokenPayload, 'type'>): Promise<string> {
  const { privateKey } = await getOrCreateKeyPair();
  const token = await new SignJWT({ ...payload, type: 'access' })
    .setProtectedHeader({ alg: 'RS256', typ: 'JWT' })
    .setIssuedAt()
    .setIssuer('minza')
    .setAudience('minza-api')
    .setExpirationTime(process.env.JWT_ACCESS_TTL || '15m')
    .setJti(ulid())
    .sign(privateKey);
  return token;
}

export async function createRefreshToken(payload: Omit<TokenPayload, 'type'>): Promise<string> {
  const { privateKey } = await getOrCreateKeyPair();
  const token = await new SignJWT({ ...payload, type: 'refresh' })
    .setProtectedHeader({ alg: 'RS256', typ: 'JWT' })
    .setIssuedAt()
    .setIssuer('minza')
    .setAudience('minza-api')
    .setExpirationTime(process.env.JWT_REFRESH_TTL || '30d')
    .setJti(ulid())
    .sign(privateKey);
  return token;
}

export async function verifyToken(token: string): Promise<TokenPayload | null> {
  try {
    const { publicKey } = await getOrCreateKeyPair();
    const { payload } = await jwtVerify(token, publicKey, {
      algorithms: ['RS256'],
      issuer: 'minza',
      audience: 'minza-api',
    });
    return payload as unknown as TokenPayload;
  } catch {
    return null;
  }
}

export async function verifyAccessToken(token: string): Promise<TokenPayload | null> {
  const payload = await verifyToken(token);
  if (payload?.type !== 'access') return null;
  return payload;
}

export async function verifyRefreshToken(token: string): Promise<TokenPayload | null> {
  const payload = await verifyToken(token);
  if (payload?.type !== 'refresh') return null;
  return payload;
}

export function decodeTokenUnsafe(token: string): TokenPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
    return payload as TokenPayload;
  } catch {
    return null;
  }
}