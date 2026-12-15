export type Todo = {
    id: number;
    title: string;
    description: string;
    done: boolean;
};

export type Filter = "all" | "active" | "done";

export type Errors = { title?: string; description?: string };

type JokeBase = { id: number; category: string; safe: boolean };

export type Joke =
    | (JokeBase & { type: "single"; joke: string })
    | (JokeBase & { type: "twopart"; setup: string; delivery: string });