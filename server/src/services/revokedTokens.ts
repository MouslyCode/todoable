const revokedTokens = new Map<string, number>();

export function revokeToken(tokenId: string, expiresAt: number): void {
    revokedTokens.set(tokenId, expiresAt);
}

export function isTokenRevoked(tokenId: string, now: number): boolean {
    for (const [revokedTokenId, expiresAt] of revokedTokens) {
        if (expiresAt <= now) {
            revokedTokens.delete(revokedTokenId);
        }
    }
    return revokedTokens.has(tokenId);
}
