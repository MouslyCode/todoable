import type { Filter } from "../types";

type FilterBarProps = {
    current: Filter;
    onChange: (filter: Filter) => void;
};

const options: { value: Filter; label: string }[] = [
    { value: "all", label: "All" },
    { value: "active", label: "Active" },
    { value: "done", label: "Done" },
];

function FilterBar({ current, onChange }: FilterBarProps) {
    return (
        <div className="filter-bar">
            {options.map((o) => (
                <button
                    key={o.value}
                    className={current === o.value ? "active" : ""}
                    aria-pressed={current === o.value}
                    onClick={() => onChange(o.value)}
                >
                    {o.label}
                </button>
            ))}
        </div>
    );
}

export default FilterBar;