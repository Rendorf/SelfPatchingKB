"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import type { ContributionType } from "@/lib/contributions";
import { GITHUB_URL } from "@/lib/site";
import { trackMetricaGoal } from "@/lib/yandex-metrica";
import { useI18n } from "@/lib/i18n";

type SubmissionState = "idle" | "submitting" | "success" | "error";

export function ContributionExperience() {
  const { t } = useI18n();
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
      if (!response.ok || !result.ok) throw new Error(t("form.error"));

      form.reset();
      setType("feedback");
      setStatus("success");
      trackMetricaGoal("submit_contribution");
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : t("form.error"));
      setStatus("error");
    }
  }

  const typeLabels: Record<ContributionType, string> = {
    feedback: t("form.typeFeedback"), resource: t("form.typeResource"),
    collaboration: t("form.typeCollab"), other: t("form.typeOther"),
  };
  const contributionPaths = [
    { type: "resource" as const, index: "01", title: t("contrib.resourceTitle"), description: t("contrib.resourceText"), action: t("contrib.resourceAction") },
    { type: "feedback" as const, index: "02", title: t("contrib.feedbackTitle"), description: t("contrib.feedbackText"), action: t("contrib.feedbackAction") },
    { type: "collaboration" as const, index: "03", title: t("contrib.collabTitle"), description: t("contrib.collabText"), action: t("contrib.collabAction") },
  ];
  const fallbackHref = fallbackEmail
    ? `mailto:${fallbackEmail}?subject=${encodeURIComponent(`[Self-Patching] ${typeLabels[type]}`)}`
    : undefined;

  return (
    <>
      <section className="contribution-section" id="contribute" aria-labelledby="contribution-title">
        <div className="contribution-intro">
          <p className="eyebrow">{t("contrib.open")}</p>
          <h2 id="contribution-title">{t("contrib.title")}</h2>
          <div>
            <p>{t("contrib.intro1")}</p>
            <p>{t("contrib.intro2")}</p>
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
              <strong>{t("contrib.githubTitle")}</strong>
              <span>{t("contrib.githubText")}</span>
            </span>
            <span className="contribution-action">{t("contrib.githubAction")}</span>
          </a>
        </div>

        {formOpen && (
          <div className="contribution-form-panel" id="contribution-form">
            <div className="form-heading">
              <div>
                <p className="eyebrow">{t("form.channel")}</p>
                <h3 ref={headingRef} tabIndex={-1}>{t("form.title")}</h3>
                <p>{t("form.intro")}</p>
              </div>
              <button type="button" className="form-close" onClick={() => setFormOpen(false)} aria-label={t("form.closeAria")}>{t("form.close")}</button>
            </div>

            {status === "success" ? (
              <div className="form-success" role="status">
                <span aria-hidden="true">✓</span>
                <div>
                  <strong>{t("form.success")}</strong>
                  <p>{t("form.successText")}</p>
                </div>
              </div>
            ) : (
              <form className="ym-hide-content ym-disable-submit" onSubmit={submitContribution}>
                <div className="form-field form-field-wide">
                  <label htmlFor="contribution-type">{t("form.share")}</label>
                  <select className="ym-disable-keys" id="contribution-type" name="type" value={type} onChange={(event) => setType(event.target.value as ContributionType)}>
                    {Object.entries(typeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </div>

                {type === "resource" && (
                  <>
                    <div className="form-field">
                      <label htmlFor="resource-title">{t("form.resourceTitle")} <span>{t("form.optional")}</span></label>
                      <input className="ym-disable-keys" id="resource-title" name="resourceTitle" maxLength={240} autoComplete="off" />
                    </div>
                    <div className="form-field">
                      <label htmlFor="resource-link">{t("form.link")} <span>{t("form.optional")}</span></label>
                      <input className="ym-disable-keys" id="resource-link" name="resourceLink" type="url" maxLength={1000} inputMode="url" placeholder="https://" />
                    </div>
                  </>
                )}

                <div className="form-field form-field-wide">
                  <label htmlFor="contribution-message">{t("form.message")}</label>
                  <textarea className="ym-disable-keys" id="contribution-message" name="message" rows={6} minLength={3} maxLength={5000} required aria-describedby="message-requirement" />
                  <span className="field-note" id="message-requirement">{t("form.required")}</span>
                </div>
                <div className="form-field">
                  <label htmlFor="contributor-name">{t("form.name")} <span>{t("form.optional")}</span></label>
                  <input className="ym-disable-keys" id="contributor-name" name="name" maxLength={120} autoComplete="name" />
                </div>
                <div className="form-field">
                  <label htmlFor="contributor-email">{t("form.email")} <span>{t("form.optional")}</span></label>
                  <input className="ym-disable-keys" id="contributor-email" name="email" type="email" maxLength={254} autoComplete="email" aria-describedby="email-note" />
                  <span className="field-note" id="email-note">{t("form.emailNote")}</span>
                </div>
                <div className="honeypot" aria-hidden="true">
                  <label htmlFor="contribution-website">{t("form.website")}</label>
                  <input className="ym-disable-keys" id="contribution-website" name="website" tabIndex={-1} autoComplete="off" />
                </div>
                <div className="form-submit-row form-field-wide">
                  <button className="button button-primary" type="submit" disabled={status === "submitting"}>
                    {status === "submitting" ? t("form.sending") : t("form.send")}
                  </button>
                  <p className="privacy-note">
                    {t("form.privacy")} <Link href="/privacy">{t("footer.privacy")}</Link>
                  </p>
                </div>
                {status === "error" && (
                  <div className="form-error form-field-wide" role="alert">
                    <strong>{t("form.unable")}</strong>
                    <span>{error}</span>
                    {fallbackHref && <a href={fallbackHref}>{t("form.emailInstead")}</a>}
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
          <p className="eyebrow">{t("author.eyebrow")}</p>
          <h2 id="author-title">Vusal Khalilov</h2>
          <p>{t("author.text1")}</p>
          <p>{t("author.text2")}</p>
          <button className="text-link author-contact" type="button" onClick={() => openForm("other")}>{t("author.contact")} <span aria-hidden="true">→</span></button>
        </div>
      </section>
    </>
  );
}
