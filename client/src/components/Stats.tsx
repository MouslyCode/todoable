import type { Todo } from "../types";

type StatsProps = {
    todos: Todo[];
};

function Stats({ todos }: StatsProps) {
    const total = todos.length;
    const done = todos.filter((t) => t.done).length;
    const active = total - done;
    const percent = total === 0 ? 0 : Math.round((done / total) * 100);

    return (
        <section className="panel" aria-label="Ringkasan">
            <h2 className="section-title">Progress</h2>
            <p className="stats-percent">{percent}%</p>
            <div
                className="progress"
                role="progressbar"
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
            >
                <div className="progress-bar" style={{ width: `${percent}%` }} />
            </div>
            <ul className="stats-list">
                <li><span>Total</span><strong>{total}</strong></li>
                <li><span>Active</span><strong>{active}</strong></li>
                <li><span>Done</span><strong>{done}</strong></li>
            </ul>
        </section>
    );
}

export default Stats;