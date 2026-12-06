import type { ReactNode } from "react";

type AsyncStateProps = {
    loading: boolean;
    error: string | null;
    onRetry: () => void;
    children: ReactNode;
};

function AsyncState({ loading, error, onRetry, children }: AsyncStateProps) {
    if (loading) return <p className="meta" role="status">Loading...</p>;

    if (error) {
        return (
            <div role="alert">
                <p className="error">{error}</p>
                <button onClick={onRetry}>Try again</button>
            </div>
        );
    }

    return <>{children}</>;
}

export default AsyncState;