import { type JWTPayload } from 'jose';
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
export declare function generateKeyPairRSA(): Promise<KeyPair>;
export declare function getOrCreateKeyPair(): Promise<KeyPair>;
export declare function createAccessToken(payload: Omit<TokenPayload, 'type'>): Promise<string>;
export declare function createRefreshToken(payload: Omit<TokenPayload, 'type'>): Promise<string>;
export declare function verifyAccessToken(token: string): Promise<TokenPayload | null>;
export declare function verifyRefreshToken(token: string): Promise<TokenPayload | null>;
