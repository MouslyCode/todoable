import type { Joke } from "../types";

function JokeText({ joke }: { joke: Joke }) {
    if (joke.type === "single") {
        return <div className="joke-text"><p>{joke.joke}</p></div>;
    }
    return (
        <div className="joke-text">
            <p>{joke.setup}</p>
            <p className="punch">{joke.delivery}</p>
        </div>
    );
}

export default JokeText;