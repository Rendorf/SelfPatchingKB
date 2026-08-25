import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/app/components/SiteFooter";
import { SiteHeader } from "@/app/components/SiteHeader";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How the Self-Patching website handles contribution-form information, optional analytics, and visitor privacy.",
};

export default function PrivacyPage() {
  return (
    <main className="policy-shell">
      <SiteHeader />
      <article className="policy-page">
        <p className="eyebrow">Trust and transparency</p>
        <h1>Privacy</h1>
        <p className="policy-lead">You can use the core website without accepting optional analytics. Information is collected when you submit the contribution form or explicitly allow Yandex Metrica.</p>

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
          <p>Yandex Metrica is optional and does not load until you select “Accept analytics.” If accepted, it uses browser identifiers and similar storage to measure page visits, general actions, traffic sources, scrolling, click maps, and Session Replay. The integration sends generic action names rather than contribution content, search terms, resource titles, names, email addresses, or other form values.</p>
          <p>Contribution fields are masked from Session Replay and automatic form-submission capture is disabled. Knowledge Base search input is also excluded from key recording. Yandex may process and retain analytics information according to its own privacy terms.</p>
          <p>You may reject analytics without losing site functionality. Use “Analytics preferences” in the footer to change your choice later. Revoking an accepted choice removes accessible first-party Yandex analytics state on a best-effort basis, reloads the page so the active analytics session ends, and prevents the tag from loading on later pages. This website does not enable Advanced Matching, transmit contact data to Yandex, or configure Yandex Direct advertising audiences.</p>
          <p>Cloudflare and other infrastructure providers may still maintain necessary request, security, and delivery logs regardless of your analytics choice.</p>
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
