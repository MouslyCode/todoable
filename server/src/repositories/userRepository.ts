import database from "../config/database.js";
import type { User, UserRow } from "../types/models.js";

export function findUserById(id: string): User | undefined {
    return database.prepare(
        "SELECT id, email, password_hash AS passwordHash, role FROM users WHERE id = ?",
    ).get(id) as UserRow | undefined;
}

export function findUserByEmail(email: string): User | undefined {
    return database.prepare(
        "SELECT id, email, password_hash AS passwordHash, role FROM users WHERE email = ?",
    ).get(email) as UserRow | undefined;
}

export function createUser(user: User): boolean {
    const result = database.prepare(
        "INSERT INTO users (id, email, password_hash, role) VALUES (?, ?, ?, ?) ON CONFLICT(email) DO NOTHING",
    ).run(user.id, user.email, user.passwordHash, user.role);
    return Number(result.changes) > 0;
}

export function listUsers(): Array<{ id: string; email: string; role: string }> {
    return database.prepare(
        "SELECT id, email, role FROM users ORDER BY email",
    ).all() as Array<{ id: string; email: string; role: string }>;
}
