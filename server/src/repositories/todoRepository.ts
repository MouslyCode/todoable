import database from "../config/database.js";
import type { Todo, TodoRow } from "../types/models.js";

export function toTodo(row: TodoRow): Todo {
    return {
        id: row.id,
        title: row.title,
        description: row.description,
        done: row.done === 1,
    };
}

export function listTodos(): Todo[] {
    const rows = database.prepare(
        "SELECT id, title, description, done FROM todos ORDER BY id",
    ).all() as TodoRow[];
    return rows.map(toTodo);
}

export function findTodoById(id: number): TodoRow | undefined {
    return database.prepare(
        "SELECT id, title, description, done FROM todos WHERE id = ?",
    ).get(id) as TodoRow | undefined;
}

export function createTodo(title: string, description: string): number {
    const result = database.prepare(
        "INSERT INTO todos (title, description, done) VALUES (?, ?, 0)",
    ).run(title, description);
    return Number(result.lastInsertRowid);
}

export function updateTodo(id: number, fields: {
    title?: string;
    description?: string;
    done?: boolean;
}): Todo {
    const updates: string[] = [];
    const values: (string | number)[] = [];
    if (fields.title !== undefined) {
        updates.push("title = ?");
        values.push(fields.title.trim());
    }
    if (fields.description !== undefined) {
        updates.push("description = ?");
        values.push(fields.description);
    }
    if (fields.done !== undefined) {
        updates.push("done = ?");
        values.push(fields.done ? 1 : 0);
    }

    database.prepare(`UPDATE todos SET ${updates.join(", ")} WHERE id = ?`).run(...values, id);
    const updatedTodo = findTodoById(id);
    if (!updatedTodo) {
        throw new Error(`Todo ${id} disappeared after update`);
    }
    return toTodo(updatedTodo);
}

export function deleteTodo(id: number): boolean {
    const result = database.prepare("DELETE FROM todos WHERE id = ?").run(id);
    return Number(result.changes) > 0;
}
