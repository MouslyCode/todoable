import type { Todo } from "../types";
import editIcon from "../assets/edit.svg";
import trashIcon from "../assets/trash.svg";

type CardProps = {
    todo: Todo;
    onToggle: (id: number) => void;
    onEdit: (todo: Todo) => void;
    onDelete: (id: number) => void;
};

function Card({ todo, onToggle, onEdit, onDelete }: CardProps) {
    return (
        <li className={`card ${todo.done ? "done" : ""}`}>
            <input
                type="checkbox"
                checked={todo.done}
                onChange={() => onToggle(todo.id)}
                aria-label={`Finish: ${todo.title}`}
            />
            <div className="card-body">
                <h3>{todo.title}</h3>
                <p className="card-desc">{todo.description}</p>
            </div>
            <div className="card-actions">
                <button
                    className={`icon-btn ${todo.done ? "invisible" : ""}`}
                    onClick={() => onEdit(todo)}
                    aria-label={`Edit: ${todo.title}`}
                    title="Edit"
                    disabled={todo.done}
                >
                    <img src={editIcon} alt="" />
                </button>
                <button
                    className="icon-btn"
                    onClick={() => onDelete(todo.id)}
                    aria-label={`Delete: ${todo.title}`}
                    title="Delete"
                >
                    <img src={trashIcon} alt="" />
                </button>
            </div>
        </li>
    );
}

export default Card;