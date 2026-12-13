import { SignJWT, jwtVerify, importPKCS8, importSPKI } from 'jose';
import { ulid } from 'ulid';
let keyPairCache = null;
export async function generateKeyPairRSA() {
    const keyPair = await globalThis.crypto.subtle.generateKey({
        name: 'RSA-OAEP',
        modulusLength: 2048,
        publicExponent: new Uint8Array([0x01, 0x00, 0x01]),
        hash: 'SHA-256',
    }, true, ['encrypt', 'decrypt']);
    const privateKeyPem = await exportPrivateKeyPem(keyPair.privateKey);
    const publicKeyPem = await exportPublicKeyPem(keyPair.publicKey);
    return { privateKey: keyPair.privateKey, publicKey: keyPair.publicKey, privateKeyPem, publicKeyPem };
}
export async function getOrCreateKeyPair() {
    if (keyPairCache)
        return keyPairCache;
    const privateKeyPem = process.env.JWT_PRIVATE_KEY;
    const publicKeyPem = process.env.JWT_PUBLIC_KEY;
    if (privateKeyPem && publicKeyPem) {
        try {
            const privateKey = await importPKCS8(privateKeyPem, 'RS256');
            const publicKey = await importSPKI(publicKeyPem, 'RS256');
            keyPairCache = { privateKey, publicKey, privateKeyPem, publicKeyPem };
            return keyPairCache;
        }
        catch {
            console.warn('⚠️  Failed to import JWT keys from environment, generating new ones for development.');
        }
    }
    if (process.env.NODE_ENV === 'development') {
        console.warn('⚠️  Generating ephemeral JWT keys for development. Set JWT_PRIVATE_KEY and JWT_PUBLIC_KEY for production.');
        keyPairCache = await generateKeyPairRSA();
        return keyPairCache;
    }
    throw new Error('JWT keys not configured. Set JWT_PRIVATE_KEY and JWT_PUBLIC_KEY environment variables.');
}
async function exportPrivateKeyPem(key) {
    const exported = await globalThis.crypto.subtle.exportKey('pkcs8', key);
    const b64 = Buffer.from(exported).toString('base64');
    const lines = [];
    for (let i = 0; i < b64.length; i += 64) {
        lines.push(b64.substring(i, i + 64));
    }
    return `-----BEGIN PRIVATE KEY-----\n${lines.join('\n')}\n-----END PRIVATE KEY-----\n`;
}
async function exportPublicKeyPem(key) {
    const exported = await globalThis.crypto.subtle.exportKey('spki', key);
    const b64 = Buffer.from(exported).toString('base64');
    const lines = [];
    for (let i = 0; i < b64.length; i += 64) {
        lines.push(b64.substring(i, i + 64));
    }
    return `-----BEGIN PUBLIC KEY-----\n${lines.join('\n')}\n-----END PUBLIC KEY-----\n`;
}
export async function createAccessToken(payload) {
    const { privateKey } = await getOrCreateKeyPair();
    const token = await new SignJWT({ ...payload, type: 'access' })
        .setProtectedHeader({ alg: 'RS256', typ: 'JWT' })
        .setIssuedAt()
        .setIssuer('minza')
        .setAudience('minza-api')
        .setExpirationTime('15m')
        .setJti(ulid())
        .sign(payload);
    return token;
}
export async function createRefreshToken(payload) {
    const { privateKey } = await getOrCreateKeyPair();
    const token = await new SignJWT({ ...payload, type: 'refresh' })
        .setProtectedHeader({ alg: 'RS256', typ: 'JWT' })
        .setIssuedAt()
        .setIssuer('minza')
        .setAudience('minza-api')
        .setExpirationTime('30d')
        .setJti(ulid())
        .sign(payload);
    return token;
}
export async function verifyAccessToken(token) {
    try {
        const { publicKey } = await getOrCreateKeyPair();
        const { payload } = await jwtVerify(token, publicKey, {
            issuer: 'minza',
            audience: 'minza-api',
        });
        return payload;
    }
    catch {
        return null;
    }
}
export async function verifyRefreshToken(token) {
    try {
        const { publicKey } = await getOrCreateKeyPair();
        const { payload } = await jwtVerify(token, publicKey, {
            issuer: 'minza',
            audience: 'minza-api',
        });
        return payload;
    }
    catch {
        return null;
    }
}
