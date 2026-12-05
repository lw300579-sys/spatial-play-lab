import { MovementProof } from "@/components/interactive/movement-proof";

const principles = [
  {
    title: "Keep the input loop local",
    body: "The core sports games read pose or hand position in the browser. Boxing can score the first eligible frame without waiting for a server round trip.",
  },
  {
    title: "Give each action a readable result",
    body: "Baseball waits for a ready stance before pitching. Boxing keeps guard movement separate from a punch and gives a successful slip a counter window.",
  },
  {
    title: "Budget for the player’s phone",
    body: "Tracking, rendering, and feedback share the same frame budget. I use repeatable motion replays and phone runs to tell which changes help the interaction.",
  },
] as const;

export function Principles() {
  return (
    <section id="craft" className="portfolio-method" aria-labelledby="method-heading">
      <div className="portfolio-container">
        <div className="portfolio-section-heading">
          <h2 id="method-heading">How I build</h2>
          <a className="studio-text-link" href="/evidence">
            Read the engineering evidence
          </a>
        </div>
        <div className="method-grid">
          {principles.map((principle) => (
            <article key={principle.title}>
              <h3>{principle.title}</h3>
              <p>{principle.body}</p>
            </article>
          ))}
        </div>

        <MovementProof defaultMode="filter" />
      </div>
    </section>
  );
}
