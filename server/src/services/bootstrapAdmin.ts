import { randomUUID } from "node:crypto";
import bcrypt from "bcrypt";
import { PASSWORD_HASH_ROUNDS } from "../config/auth.js";
import { createUser, findUserByEmail } from "../repositories/userRepository.js";
import type { User } from "../types/models.js";
import { isValidEmail, isValidPassword, normalizeEmail } from "../utils/validation.js";

export async function createBootstrapAdmin(): Promise<void> {
    const email = process.env.BOOTSTRAP_ADMIN_EMAIL;
    const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;
    if (!email && !password) {
        return;
    }
    if (!email || !password) {
        throw new Error("Set both BOOTSTRAP_ADMIN_EMAIL and BOOTSTRAP_ADMIN_PASSWORD");
    }

    const normalizedEmail = normalizeEmail(email);
    if (!isValidEmail(normalizedEmail) || !isValidPassword(password)) {
        throw new Error("Bootstrap admin credentials are invalid (password must be 8-72 bytes)");
    }
    if (findUserByEmail(normalizedEmail)) {
        return;
    }

    const admin: User = {
        id: randomUUID(),
        email: normalizedEmail,
        passwordHash: await bcrypt.hash(password, PASSWORD_HASH_ROUNDS),
        role: "admin",
    };
    createUser(admin);
}
