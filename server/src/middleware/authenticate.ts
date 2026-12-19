import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/auth.js";
import { findUserById } from "../repositories/userRepository.js";
import { isTokenRevoked } from "../services/revokedTokens.js";

const authenticate: RequestHandler = (req, res, next) => {
    const authorization = req.get("authorization");
    if (!authorization?.startsWith("Bearer ")) {
        res.status(401).json({ error: "Authentication required" });
        return;
    }

    try {
        const token = authorization.slice("Bearer ".length).trim();
        const claims = jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] });
        if (
            typeof claims === "string"
            || typeof claims.sub !== "string"
            || typeof claims.jti !== "string"
            || typeof claims.exp !== "number"
        ) {
            res.status(401).json({ error: "Invalid or expired token" });
            return;
        }

        const now = Math.floor(Date.now() / 1000);
        const user = findUserById(claims.sub);
        if (!user || isTokenRevoked(claims.jti, now)) {
            res.status(401).json({ error: "Invalid or expired token" });
            return;
        }

        req.auth = {
            userId: user.id,
            role: user.role,
            tokenId: claims.jti,
            expiresAt: claims.exp,
        };
        next();
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            res.status(401).json({ error: "Invalid or expired token" });
            return;
        }

        next(error);
    }
};

export default authenticate;
