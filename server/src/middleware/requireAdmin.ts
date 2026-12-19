import type { RequestHandler } from "express";

const requireAdmin: RequestHandler = (req, res, next) => {
    if (req.auth?.role !== "admin") {
        res.status(403).json({ error: "Admin access required" });
        return;
    }

    next();
};

export default requireAdmin;
