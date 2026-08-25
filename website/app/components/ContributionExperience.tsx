"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import type { ContributionType } from "@/lib/contributions";
import { GITHUB_URL } from "@/lib/site";
import { trackMetricaGoal } from "@/lib/yandex-metrica";

const contributionPaths = [
  {
    type: "resource" as const,
    index: "01",
    title: "Suggest a Resource",
    description: "Recommend a book, film, research paper, course, practice, tool, or other resource that may support awareness and development.",
    action: "Suggest resource →",
  },
  {
    type: "feedback" as const,
    index: "02",
    title: "Share Feedback",
    description: "Share criticism, identify gaps, suggest improvements, or tell us about your experience using Self-Patching.",
    action: "Share feedback →",
  },
  {
    type: "collaboration" as const,
    index: "03",
    title: "Research & Collaborate",
    description: "Explore research, educational, organizational, experimental, or technological applications of the Self-Patching Approach.",
    action: "Get in touch →",
  },
];

const typeLabels: Record<ContributionType, string> = {
  feedback: "Feedback on the approach",
  resource: "Suggest a resource",
  collaboration: "Research / collaboration",
  other: "Other",
};

type SubmissionState = "idle" | "submitting" | "success" | "error";

export function ContributionExperience() {
  const [formOpen, setFormOpen] = useState(false);
  const [type, setType] = useState<ContributionType>("feedback");
  const [status, setStatus] = useState<SubmissionState>("idle");
  const [error, setError] = useState("");
  const [focusVersion, setFocusVersion] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const fallbackEmail = process.env.NEXT_PUBLIC_CONTRIBUTION_EMAIL;

  useEffect(() => {
    if (formOpen && focusVersion > 0) headingRef.current?.focus();
  }, [focusVersion, formOpen]);

  function openForm(nextType: ContributionType) {
    trackMetricaGoal("start_contribution");
    setType(nextType);
    setStatus("idle");
    setError("");
    setFormOpen(true);
    setFocusVersion((version) => version + 1);
  }

  async function submitContribution(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setError("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    try {
      const response = await fetch("/api/contributions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json() as { ok?: boolean; message?: string };
      if (!response.ok || !result.ok) throw new Error(result.message ?? "Your contribution could not be sent.");

      form.reset();
      setType("feedback");
      setStatus("success");
      trackMetricaGoal("submit_contribution");
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Your contribution could not be sent.");
      setStatus("error");
    }
  }

  const fallbackHref = fallbackEmail
    ? `mailto:${fallbackEmail}?subject=${encodeURIComponent(`[Self-Patching] ${typeLabels[type]}`)}`
    : undefined;

  return (
    <>
      <section className="contribution-section" id="contribute" aria-labelledby="contribution-title">
        <div className="contribution-intro">
          <p className="eyebrow">Open by design</p>
          <h2 id="contribution-title">Contribute to Self-Patching</h2>
          <div>
            <p>Self-Patching is intended to evolve through research, practical experience, critical feedback, and contributions from the community.</p>
            <p>You can contribute by suggesting useful resources, sharing feedback, exploring research or practical applications, or contributing directly to the open Knowledge Base.</p>
          </div>
        </div>

        <div className="contribution-paths">
          {contributionPaths.map((path) => (
            <button
              className="contribution-card"
              type="button"
              key={path.type}
              onClick={() => openForm(path.type)}
              aria-controls="contribution-form"
              aria-expanded={formOpen && type === path.type}
            >
              <span className="contribution-index">{path.index}</span>
              <span className="contribution-card-copy">
                <strong>{path.title}</strong>
                <span>{path.description}</span>
              </span>
              <span className="contribution-action">{path.action}</span>
            </button>
          ))}
          <a className="contribution-card" href={GITHUB_URL} target="_blank" rel="noreferrer" data-metrica-goal="open_github">
            <span className="contribution-index">04</span>
            <span className="contribution-card-copy">
              <strong>Contribute on GitHub</strong>
              <span>Review the Knowledge Base, suggest changes, add resources, or contribute to the open project.</span>
            </span>
            <span className="contribution-action">Open GitHub ↗</span>
          </a>
        </div>

        {formOpen && (
          <div className="contribution-form-panel" id="contribution-form">
            <div className="form-heading">
              <div>
                <p className="eyebrow">A direct channel</p>
                <h3 ref={headingRef} tabIndex={-1}>Share with Self-Patching</h3>
                <p>Feedback and contributions help the project continue to evolve.</p>
              </div>
              <button type="button" className="form-close" onClick={() => setFormOpen(false)} aria-label="Close contribution form">Close</button>
            </div>

            {status === "success" ? (
              <div className="form-success" role="status">
                <span aria-hidden="true">✓</span>
                <div>
                  <strong>Thank you. Your contribution has been received.</strong>
                  <p>It will be reviewed as part of the project&apos;s ongoing development.</p>
                </div>
              </div>
            ) : (
              <form className="ym-hide-content ym-disable-submit" onSubmit={submitContribution}>
                <div className="form-field form-field-wide">
                  <label htmlFor="contribution-type">What would you like to share?</label>
                  <select className="ym-disable-keys" id="contribution-type" name="type" value={type} onChange={(event) => setType(event.target.value as ContributionType)}>
                    {Object.entries(typeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </div>

                {type === "resource" && (
                  <>
                    <div className="form-field">
                      <label htmlFor="resource-title">Resource title <span>Optional</span></label>
                      <input className="ym-disable-keys" id="resource-title" name="resourceTitle" maxLength={240} autoComplete="off" />
                    </div>
                    <div className="form-field">
                      <label htmlFor="resource-link">Link <span>Optional</span></label>
                      <input className="ym-disable-keys" id="resource-link" name="resourceLink" type="url" maxLength={1000} inputMode="url" placeholder="https://" />
                    </div>
                  </>
                )}

                <div className="form-field form-field-wide">
                  <label htmlFor="contribution-message">Your message</label>
                  <textarea className="ym-disable-keys" id="contribution-message" name="message" rows={6} minLength={3} maxLength={5000} required aria-describedby="message-requirement" />
                  <span className="field-note" id="message-requirement">Required</span>
                </div>
                <div className="form-field">
                  <label htmlFor="contributor-name">Name <span>Optional</span></label>
                  <input className="ym-disable-keys" id="contributor-name" name="name" maxLength={120} autoComplete="name" />
                </div>
                <div className="form-field">
                  <label htmlFor="contributor-email">Email <span>Optional</span></label>
                  <input className="ym-disable-keys" id="contributor-email" name="email" type="email" maxLength={254} autoComplete="email" aria-describedby="email-note" />
                  <span className="field-note" id="email-note">Useful if you would like a response.</span>
                </div>
                <div className="honeypot" aria-hidden="true">
                  <label htmlFor="contribution-website">Website</label>
                  <input className="ym-disable-keys" id="contribution-website" name="website" tabIndex={-1} autoComplete="off" />
                </div>
                <div className="form-submit-row form-field-wide">
                  <button className="button button-primary" type="submit" disabled={status === "submitting"}>
                    {status === "submitting" ? "Sending…" : "Send"}
                  </button>
                  <p className="privacy-note">
                    Only the information you enter here is submitted. No account or behavioral profile is created. <Link href="/privacy">Privacy</Link>
                  </p>
                </div>
                {status === "error" && (
                  <div className="form-error form-field-wide" role="alert">
                    <strong>Unable to send</strong>
                    <span>{error}</span>
                    {fallbackHref && <a href={fallbackHref}>Send by email instead →</a>}
                  </div>
                )}
              </form>
            )}
          </div>
        )}
      </section>

      <section className="author-section" aria-labelledby="author-title">
        <div className="author-mark" aria-hidden="true"><span>VK</span></div>
        <div className="author-copy">
          <p className="eyebrow">About the Author</p>
          <h2 id="author-title">Vusal Khalilov</h2>
          <p>Vusal Khalilov is the author of the Self-Patching Approach. The project explores how structured self-observation, reflection, experimentation, and continuous learning can support development across Physical, Intellectual, and Existential Awareness.</p>
          <p>Self-Patching is intended as an evolving framework rather than a finished body of knowledge, and its continued development is expected to benefit from research, practical application, critical discussion, and contributions from others.</p>
          <button className="text-link author-contact" type="button" onClick={() => openForm("other")}>Contact <span aria-hidden="true">→</span></button>
        </div>
      </section>
    </>
  );
}
