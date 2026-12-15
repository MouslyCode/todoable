import type { Joke } from "../types";

const BASE = "https://v2.jokeapi.dev/joke";
const CATEGORIES = "Programming,Misc,Pun";
const SAFE = "safe-mode";

async function request<T>(path: string, signal?: AbortSignal): Promise<T> {
    const res = await fetch(`${BASE}/${path}`, { signal });

    if (res.status === 404) throw new Error("No joke found. Try another keyword.");
    if (res.status === 429) throw new Error("Too many requests. Wait a moment, then try again.");
    if (!res.ok) throw new Error(`Server responded with status ${res.status}.`);

    const data = await res.json();
    if (data.error) throw new Error(data.message ?? "The API returned an error.");
    return data as T;
}

export const getRandomJoke = (signal?: AbortSignal) =>
    request<Joke>(`${CATEGORIES}?${SAFE}`, signal);