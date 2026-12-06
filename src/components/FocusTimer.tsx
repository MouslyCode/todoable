import { useState, useEffect, useRef } from "react";

const DURATION = 25 * 60;

function format(total: number) {
    const m = String(Math.floor(total / 60)).padStart(2, "0");
    const s = String(total % 60).padStart(2, "0");
    return `${m}:${s}`;
}

function FocusTimer() {
    const [secondsLeft, setSecondsLeft] = useState(DURATION);
    const [running, setRunning] = useState(false);
    const endAt = useRef(0);

    useEffect(() => {
        if (!running) return;

        const id = setInterval(() => {
            const left = Math.max(0, Math.round((endAt.current - Date.now()) / 1000));
            setSecondsLeft(left);
            if (left === 0) setRunning(false);
        }, 250);

        return () => clearInterval(id);
    }, [running]);

    const start = () => {
        endAt.current = Date.now() + secondsLeft * 1000;
        setRunning(true);
    };
    const pause = () => setRunning(false);
    const reset = () => {
        setRunning(false);
        setSecondsLeft(DURATION);
    };

    const finished = secondsLeft === 0;
    const elapsedPercent = Math.round(((DURATION - secondsLeft) / DURATION) * 100);

    return (
        <section className="panel" aria-label="Focus timer">
            <h2 className="section-title">Focus Timer</h2>
            <p className="timer-display" role="timer">{format(secondsLeft)}</p>
            <div className="progress">
                <div className="progress-bar" style={{ width: `${elapsedPercent}%` }} />
            </div>
            {finished && <p className="meta">Selesai! Istirahat dulu.</p>}
            <div className="timer-actions">
                {running ? (
                    <button onClick={pause}>Pause</button>
                ) : (
                    <button onClick={start} disabled={finished}>
                        {secondsLeft === DURATION ? "Start" : "Resume"}
                    </button>
                )}
                <button onClick={reset}>Reset</button>
            </div>
        </section>
    );
}

export default FocusTimer;