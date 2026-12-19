import { randomUUID } from "node:crypto";
import bcrypt from "bcrypt";
import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET, PASSWORD_HASH_ROUNDS, TOKEN_LIFETIME_SECONDS } from "../config/auth.js";
import { createUser, findUserByEmail } from "../repositories/userRepository.js";
import { revokeToken } from "../services/revokedTokens.js";
import type { User } from "../types/models.js";
import { isCredentials, isValidEmail, isValidPassword, normalizeEmail } from "../utils/validation.js";

export const register: RequestHandler = async (req, res) => {
    if (!isCredentials(req.body)) {
        res.status(400).json({ error: "Email and password are required" });
        return;
    }

    const email = normalizeEmail(req.body.email);
    if (!isValidEmail(email)) {
        res.status(400).json({ error: "A valid email is required" });
        return;
    }
    if (!isValidPassword(req.body.password)) {
        res.status(400).json({ error: "Password must be 8-72 bytes" });
        return;
    }
    if (findUserByEmail(email)) {
        res.status(409).json({ error: "Email is already registered" });
        return;
    }

    const user: User = {
        id: randomUUID(),
        email,
        passwordHash: await bcrypt.hash(req.body.password, PASSWORD_HASH_ROUNDS),
        role: "user",
    };
    if (!createUser(user)) {
        res.status(409).json({ error: "Email is already registered" });
        return;
    }

    res.status(201).json({ id: user.id, email: user.email, role: user.role });
};

export const login: RequestHandler = async (req, res) => {
    if (!isCredentials(req.body)) {
        res.status(400).json({ error: "Email and password are required" });
        return;
    }

    const email = normalizeEmail(req.body.email);
    const user = findUserByEmail(email);
    if (
        !user
        || Buffer.byteLength(req.body.password, "utf8") > 72
        || !(await bcrypt.compare(req.body.password, user.passwordHash))
    ) {
        res.status(401).json({ error: "Invalid email or password" });
        return;
    }

    const token = jwt.sign({}, JWT_SECRET, {
        algorithm: "HS256",
        subject: user.id,
        jwtid: randomUUID(),
        expiresIn: TOKEN_LIFETIME_SECONDS,
    });

    res.json({
        token,
        tokenType: "Bearer",
        expiresIn: TOKEN_LIFETIME_SECONDS,
    });
};

export const logout: RequestHandler = (req, res) => {
    if (!req.auth) {
        res.status(401).json({ error: "Authentication required" });
        return;
    }

    revokeToken(req.auth.tokenId, req.auth.expiresAt);
    res.json({ message: "Logged out successfully" });
};
