import Link from "next/link";
import { ContributionExperience } from "./components/ContributionExperience";
import { DomainGlyph } from "./components/DomainGlyph";
import { SiteHeader } from "./components/SiteHeader";
import { GITHUB_URL } from "@/lib/site";

const domains = [
  {
    id: "physical" as const,
    title: "Physical Awareness",
    description: "Body, health, energy, movement, and physical regulation.",
  },
  {
    id: "intellectual" as const,
    title: "Intellectual Awareness",
    description: "Learning, attention, emotion-informed cognition, and decisions.",
  },
  {
    id: "existential" as const,
    title: "Existential Awareness",
    description: "Meaning, values, identity, presence, and philosophical orientation.",
  },
];

const growthSteps = [
  ["01", "Observe", "Notice patterns in thought, emotion, behavior, and the body."],
  ["02", "Reflect", "Turn experience into clearer understanding."],
  ["03", "Adjust", "Choose one small, sustainable change."],
  ["04", "Practice", "Apply the change in ordinary life."],
  ["05", "Review", "Evaluate, learn, and recalibrate."],
];

export default function Home() {
  return (
    <main className="landing-shell">
      <SiteHeader />

      <section className="hero" id="about">
        <div className="hero-copy">
          <p className="eyebrow">An open framework for intentional growth</p>
          <h1>Self-Patching</h1>
          <p className="hero-subtitle">An Approach to Awareness and Development</p>
          <p className="hero-intro">
            A practical framework for exploring and developing Physical,
            Intellectual, and Existential Awareness.
          </p>

          <div className="domain-row" aria-label="Three awareness domains">
            {domains.map((domain) => (
              <div className={`domain-card domain-${domain.id}`} key={domain.id}>
                <DomainGlyph domain={domain.id} />
                <div>
                  <h2>{domain.title}</h2>
                  <p>{domain.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="hero-actions">
            <Link className="button button-primary" href="/knowledge">
              Explore Knowledge Base <span aria-hidden="true">→</span>
            </Link>
            <a
              className="button button-secondary"
              href="/downloads/Self_Patching_Approach_v2.docx"
              download
            >
              Download Paper <small>.docx</small> <span aria-hidden="true">↓</span>
            </a>
          </div>
          <p className="open-source-note">
            Open source and community driven
            <a href={GITHUB_URL} target="_blank" rel="noreferrer">View on GitHub <span aria-hidden="true">↗</span></a>
          </p>
        </div>

        <aside className="hero-preview" aria-label="Knowledge Base preview">
          <div className="preview-topline"><span>Knowledge Base</span><span>01 / 79</span></div>
          <div className="preview-image" role="img" aria-label="Abstract mountain landscape placeholder">
            <span className="preview-type">Book</span>
            <span className="preview-sun" />
            <span className="preview-mountain preview-mountain-one" />
            <span className="preview-mountain preview-mountain-two" />
          </div>
          <div className="preview-body">
            <p className="preview-kicker">Existential Awareness</p>
            <h2>Man&apos;s Search for Meaning</h2>
            <p>Viktor E. Frankl</p>
            <div className="tag-row"><span>Meaning</span><span>Resilience</span></div>
            <div className="preview-note">
              <strong>Why it is here</strong>
              <p>A recommendation preserved for transparent review in the open knowledge base.</p>
            </div>
            <Link href="/knowledge">Open discovery <span aria-hidden="true">→</span></Link>
          </div>
        </aside>
      </section>

      <section className="growth-section" aria-labelledby="growth-title">
        <div className="section-heading">
          <p className="eyebrow">A continuous cycle</p>
          <h2 id="growth-title">How Self-Patching works</h2>
          <p>Awareness becomes useful when observation moves into practice.</p>
        </div>
        <ol className="growth-steps">
          {growthSteps.map(([number, title, description], index) => (
            <li key={title}>
              <span className="step-number">{number}</span>
              <span className="step-symbol" aria-hidden="true">{["○", "⌁", "≡", "↗", "↻"][index]}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ol>
        <blockquote>
          “The goal is not to become a finished version of oneself, but to remain capable of observing, learning, adapting, and growing.”
        </blockquote>
      </section>

      <section className="knowledge-invite" aria-labelledby="knowledge-title">
        <div>
          <p className="eyebrow">Explore the territory</p>
          <h2 id="knowledge-title">A calmer way to discover what helps you grow.</h2>
        </div>
        <div>
          <p>
            Move through one resource at a time, or search the full collection.
            No feeds optimized for attention. No likes, streaks, or popularity counters.
          </p>
          <Link className="text-link" href="/knowledge">Enter the Knowledge Base <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      <section className="paper-section" id="paper" aria-labelledby="paper-title">
        <div className="paper-index">SP<br /><span>1.1</span></div>
        <div>
          <p className="eyebrow">The conceptual map</p>
          <h2 id="paper-title">Read the Self-Patching paper</h2>
          <p>
            The current framework introduces the three awareness domains and the
            Observe → Reflect → Adjust → Practice → Review cycle. The repository
            currently provides the author&apos;s DOCX; a PDF has not yet been published.
          </p>
        </div>
        <a className="button button-secondary" href="/downloads/Self_Patching_Approach_v2.docx" download>
          Download .docx <span aria-hidden="true">↓</span>
        </a>
      </section>

      <ContributionExperience />

      <footer className="site-footer">
        <div><strong>Self-Patching</strong><p>A map for awareness. A knowledge base for exploration.</p></div>
        <div className="footer-principles"><span>Calm by design</span><span>Thoughtful discovery</span><span>Open and transparent</span></div>
        <a href={GITHUB_URL} target="_blank" rel="noreferrer">GitHub ↗</a>
      </footer>
    </main>
  );
}
