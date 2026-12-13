export declare function hashPassword(password: string): Promise<string>;
export declare function verifyPassword(password: string, hash: string): Promise<boolean>;
export declare function validatePasswordStrength(password: string): {
    valid: boolean;
    errors: string[];
};
