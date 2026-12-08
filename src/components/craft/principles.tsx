import { MovementProof } from "@/components/interactive/movement-proof";

const principles = [
  {
    title: "Run tracking on the device",
    body: "Pose and hand tracking stay inside a browser Web Worker. Boxing scores the first deliberate punch frame locally without a server round trip.",
  },
  {
    title: "Separate intent from jitter",
    body: "Baseball holds the pitch until the batter settles into a stance. Boxing ignores guard wobble and opens counter windows only on clean slips.",
  },
  {
    title: "Budget for mid-range phones",
    body: "Inference, rendering, and feedback share one 16 ms frame budget. Recorded motion replays and real iPhone captures verify every change.",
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
