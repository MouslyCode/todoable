export type Todo = {
    id: number;
    title: string;
    description: string;
    done: boolean;
};

export type Filter = "all" | "active" | "done";

export type Errors = { title?: string; description?: string };