import { Router } from "express";
import { getTodos, patchTodo, postTodo, removeTodo } from "../controllers/todoController.js";
import authenticate from "../middleware/authenticate.js";

const router = Router();

router.use(authenticate);
router.get("/", getTodos);
router.post("/", postTodo);
router.patch("/:id", patchTodo);
router.delete("/:id", removeTodo);

export default router;
