import { Router } from "express";
import { login, logout, register } from "../controllers/authController.js";
import authenticate from "../middleware/authenticate.js";
import loginLimiter from "../middleware/loginLimiter.js";

const router = Router();

router.post("/register", register);
router.post("/login", loginLimiter, login);
router.post("/logout", authenticate, logout);

export default router;
