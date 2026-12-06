import { useState } from "react";
import { useAsync } from "../hooks/useAsync";
import { getRandomJoke } from "../api/jokes";
import type { Joke } from "../types";
import AsyncState from "./AsyncState";
import JokeText from "./JokeText";

type Saved = { date: string; joke: Joke };

function DailyJoke() {
    const today = new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD, zona waktu lokal
    const [round, setRound] = useState(0); // naik tiap klik "New joke"

    const { data, loading, error, retry } = useAsync(async (signal) => {
        // pertama kali dibuka: pakai joke yang tersimpan hari ini (kalau ada)
        if (round === 0) {
            try {
                const saved: Saved | null = JSON.parse(localStorage.getItem("dailyJoke") ?? "null");
                if (saved?.date === today) return saved.joke;
            } catch {
                // data rusak, abaikan dan fetch baru
            }
        }

        const joke = await getRandomJoke(signal);
        localStorage.setItem("dailyJoke", JSON.stringify({ date: today, joke }));
        return joke;
    }, `${today}:${round}`);

    return (
        <div className="panel joke-panel">
            <AsyncState loading={loading} error={error} onRetry={retry}>
                {data && (
                    <>
                        <JokeText joke={data} />
                        <p className="meta">{data.category} · #{data.id}</p>
                    </>
                )}
            </AsyncState>

            <button
                className="btn-primary"
                onClick={() => setRound((n) => n + 1)}
                disabled={loading}
            >
                {loading ? "Loading..." : "New joke"}
            </button>
        </div>
    );
}

export default DailyJoke;