import type { Credentials } from "../types/models.js";

export function isCredentials(body: unknown): body is Credentials {
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
        return false;
    }

    const credentials = body as Record<string, unknown>;
    return typeof credentials.email === "string" && typeof credentials.password === "string";
}

export function normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidPassword(password: string): boolean {
    return password.length >= 8 && Buffer.byteLength(password, "utf8") <= 72;
}
