import type { Metadata } from "next";
import { SiteFooter } from "@/app/components/SiteFooter";
import { SiteHeader } from "@/app/components/SiteHeader";

export const metadata: Metadata = {
  title: "Important Note",
  description: "Scope and non-therapeutic framing for the Self-Patching approach and Knowledge Base.",
};

export default function ImportantNotePage() {
  return (
    <main className="policy-shell">
      <SiteHeader />
      <article className="policy-page policy-page-short">
        <p className="eyebrow">Scope of the approach</p>
        <h1>Important Note</h1>
        <p className="policy-lead">Self-Patching is a non-therapeutic developmental framework intended to support self-observation, reflection, self-regulation, and intentional development.</p>
        <p>It is not a psychotherapeutic intervention and is not intended to replace psychological, psychiatric, medical, or other clinical services.</p>
        <p>Resources in the Knowledge Base are provided as entry points for exploration and are not individualized medical or psychological advice.</p>
      </article>
      <SiteFooter />
    </main>
  );
}
