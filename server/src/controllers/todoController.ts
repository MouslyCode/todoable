import type { RequestHandler } from "express";
import {
    createTodo,
    deleteTodo,
    findTodoById,
    listTodos,
    updateTodo,
} from "../repositories/todoRepository.js";

export const getTodos: RequestHandler = (_req, res) => {
    res.json(listTodos());
};

export const postTodo: RequestHandler = (req, res) => {
    const { title, description } = req.body;
    if (typeof title !== "string" || typeof description !== "string") {
        res.status(400).json({ error: "Title and description are required" });
        return;
    }

    const id = createTodo(title, description);
    res.status(201).json({
        id,
        title,
        description,
        message: "Todo created successfully"
    });
};

export const patchTodo: RequestHandler = (req, res) => {
    const todoId = Number.parseInt(String(req.params.id), 10);
    const existingTodo = findTodoById(todoId);
    if (!existingTodo) {
        res.status(404).json({ error: "Todo not found" });
        return;
    }

    const { title, description, done } = req.body ?? {};

    if (title === undefined && description === undefined && done === undefined) {
        res.status(400).json({ error: "Provide at least one field to update" });
        return;
    }
    if (title !== undefined && (typeof title !== "string" || title.trim() === "")) {
        res.status(400).json({ error: "Title must be a non-empty string" });
        return;
    }
    if (description !== undefined && typeof description !== "string") {
        res.status(400).json({ error: "Description must be a string" });
        return;
    }
    if (done !== undefined && typeof done !== "boolean") {
        res.status(400).json({ error: "Done must be true or false" });
        return;
    }

    res.json(updateTodo(todoId, { title, description, done }));
};

export const removeTodo: RequestHandler = (req, res) => {
    const todoId = Number.parseInt(String(req.params.id), 10);
    if (!deleteTodo(todoId)) {
        res.status(404).json({ error: "Todo not found" });
        return;
    }
    res.json({
        id: todoId,
        message: "Todo deleted successfully"
    });
};
