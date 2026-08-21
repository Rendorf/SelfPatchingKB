import type { AwarenessDomain } from "@/lib/resources";

export function DomainGlyph({ domain }: { domain: AwarenessDomain }) {
  return (
    <span className={`domain-glyph domain-glyph-${domain}`} aria-hidden="true">
      {domain === "physical" ? "↗" : domain === "intellectual" ? "◎" : "◇"}
    </span>
  );
}

