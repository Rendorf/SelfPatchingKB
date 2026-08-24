import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/app/components/SiteFooter";
import { SiteHeader } from "@/app/components/SiteHeader";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How the Self-Patching website handles contribution-form information and visitor privacy.",
};

export default function PrivacyPage() {
  return (
    <main className="policy-shell">
      <SiteHeader />
      <article className="policy-page">
        <p className="eyebrow">Trust and transparency</p>
        <h1>Privacy</h1>
        <p className="policy-lead">The website collects information only when you choose to submit the contribution form.</p>

        <section>
          <h2>Information you may submit</h2>
          <p>The form includes a contribution type and message, plus optional name, email address, resource title, and resource link. The email address is used only when a response may be useful.</p>
        </section>

        <section>
          <h2>How submissions are processed</h2>
          <p>Submissions are validated by the Self-Patching Cloudflare Worker. When email delivery is configured, the message is sent to the project&apos;s designated inbox through Resend. The website code does not write contribution submissions to an application database.</p>
          <p>Cloudflare, Resend, and the receiving email service may process or retain operational records according to their own services and policies. If delivery is unavailable, the form reports an error instead of claiming that the submission was received.</p>
        </section>

        <section>
          <h2>Analytics, cookies, and hosting logs</h2>
          <p>The application does not currently include advertising trackers, analytics scripts, tracking pixels, behavioral profiling, or non-essential cookie code. Cloudflare and other infrastructure providers may still maintain necessary request, security, and delivery logs.</p>
        </section>

        <section>
          <h2>Questions or deletion requests</h2>
          <p>Use the <Link href="/#contribute">contribution form</Link> to contact the project about information you submitted or to request deletion where applicable. Include enough context to identify the original message.</p>
        </section>
      </article>
      <SiteFooter />
    </main>
  );
}
