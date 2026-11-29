import Card from "./Card";
import type { Todo } from "../types";

type Props = {
    todos: Todo[];
    onToggle: (id: number) => void;
    onEdit: (todo: Todo) => void;
    onDelete: (id: number) => void;
};

function MainContent({ todos, onToggle, onEdit, onDelete }: Props) {
    return (
        <main>
            <h2 className="section-title">Todo List</h2>
            {todos.length === 0 && <p className="meta">There is no todo</p>}
            <ul className="card-list">
                {todos.map((t) => (
                    <Card key={t.id} todo={t} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} />
                ))}
            </ul>
        </main>
    );
}

export default MainContent;