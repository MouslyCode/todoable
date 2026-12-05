import { use, useState } from "react";
import type { FormEvent } from "react";
import type { Todo } from "../types";

type TodoFormProps = {
    initial?: Todo;
    onSubmit: (data: { title: string; description: string }) => void;
    onCancel?: () => void;
};

type Errors = { title?: string; description?: string };

function validate(title: string, description: string): Errors {
    const errors: Errors = {};
    const t = title.trim();
    const d = description.trim();

    if (!t) errors.title = "Title must no be empty";
    else if (t.length < 3) errors.title = "Min 3 character";
    else if (t.length > 50) errors.title = "Max 50 character";

    if (d.trim().length > 100) {
        errors.description = "Max 100 Character";
    } else if (!d) errors.description = "Description must not be empty";
    return errors;
}

function TodoForm({ initial, onSubmit, onCancel }: TodoFormProps) {
    const [title, setTitle] = useState(initial?.title ?? "");
    const [description, setDescription] = useState(initial?.description ?? "");
    const [errors, setErrors] = useState<Errors>({});

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const found = validate(title, description);
        setErrors(found);
        if (Object.keys(found).length > 0) return;

        onSubmit({ title: title.trim(), description: description.trim() });
        setTitle("");
        setDescription("");
    };

    return (
        <form className="todo-form" onSubmit={handleSubmit}>
            <input
                value={title}
                onChange={(e) => {
                    setTitle(e.target.value);
                    setErrors({ ...errors, title: undefined });
                }}
                placeholder="Todo"
                aria-invalid={!!errors.title}
                aria-describedby="title-error"
            />
            {errors.title && (
                <p id="title-error" className="error" role="alert">{errors.title}</p>
            )}

            <input
                value={description}
                onChange={(e) => {
                    setDescription(e.target.value);
                    setErrors({ ...errors, description: undefined });
                }}
                placeholder="Description"
                aria-invalid={!!errors.description}
                aria-describedby="desc-error"
            />
            {errors.description && (
                <p id="desc-error" className="error" role="alert">{errors.description}</p>
            )}

            <div className="card-actions">
                <button type="submit">{initial ? "Save" : "Add"}</button>
                {initial && <button type="button" onClick={onCancel}>Cancel</button>}
            </div>
        </form>
    );
}

export default TodoForm;