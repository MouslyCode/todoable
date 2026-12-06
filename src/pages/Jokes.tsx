import DailyJoke from "../components/DailyJoke";

function Jokes() {
    return (
        <div>
            <h1 className="hero-title">Need a break?</h1>
            <section>
                <h2 className="section-title">Joke of the day</h2>
                <DailyJoke />
            </section>
        </div>
    );
}

export default Jokes;