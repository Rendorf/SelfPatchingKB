import type { Metadata } from "next";
import { PrivacyContent } from "./PrivacyContent";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How the Self-Patching website handles contribution-form information, optional analytics, and visitor privacy.",
};

export default function PrivacyPage() {
  return <PrivacyContent />;
}
