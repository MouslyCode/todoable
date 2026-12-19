import { Router } from "express";
import { getUsers } from "../controllers/adminController.js";
import authenticate from "../middleware/authenticate.js";
import requireAdmin from "../middleware/requireAdmin.js";

const router = Router();

router.get("/users", authenticate, requireAdmin, getUsers);

export default router;
