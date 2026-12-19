const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || Buffer.byteLength(jwtSecret, "utf8") < 32) {
    throw new Error("JWT_SECRET must be set to a secret of at least 32 bytes");
}

export const JWT_SECRET = jwtSecret;
export const TOKEN_LIFETIME_SECONDS = 60 * 60;
export const PASSWORD_HASH_ROUNDS = 12;
