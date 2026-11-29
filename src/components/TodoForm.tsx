import { useState } from "react";
import type { FormEvent } from "react";
import type { Todo } from "../types";

type TodoFormProps = {
    initial?: Todo;
    onSubmit: (data: { title: string; description: string }) => void;
    onCancel?: () => void;
};

function TodoForm({ initial, onSubmit, onCancel }: TodoFormProps) {
    const [title, setTitle] = useState(initial?.title ?? "");
    const [description, setDescription] = useState(initial?.description ?? "");

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!title.trim()) return;
        onSubmit({ title: title.trim(), description: description.trim() });
        setTitle("");
        setDescription("");
    };

    return (
        <form className="todo-form" onSubmit={handleSubmit}>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Todo" />
            <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" />
            <div className="card-actions">
                <button type="submit">{initial ? "Save" : "Add"}</button>
                {initial && <button type="button" onClick={onCancel}>Cancel</button>}
            </div>
        </form>
    );
}

export default TodoForm;