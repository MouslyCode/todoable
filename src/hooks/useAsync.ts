import { useEffect, useState } from "react";

export function useAsync<T>(load: (signal: AbortSignal) => Promise<T>, key: string) {
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError(null);

        load(controller.signal)
            .then((result) => setData(result))
            .catch((err: unknown) => {
                if (controller.signal.aborted) return;
                if (err instanceof TypeError) {
                    setError("Can't connect. Check your internet connection.");
                } else {
                    setError(err instanceof Error ? err.message : "Something went wrong.");
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });

        return () => controller.abort();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key, attempt]);

    return { data, loading, error, retry: () => setAttempt((n) => n + 1) };
}