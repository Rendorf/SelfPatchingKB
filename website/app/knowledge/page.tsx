import type { Metadata } from "next";
import { resources } from "@/lib/resources";
import { KnowledgeExplorer } from "./KnowledgeExplorer";

export const metadata: Metadata = {
  title: "Discover the Knowledge Base",
  description: "Explore the Self-Patching Knowledge Base one thoughtful resource at a time.",
};

export default async function KnowledgePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const value = (key: string) => typeof params[key] === "string" ? params[key] : "all";
  return (
    <KnowledgeExplorer
      resources={resources}
      initialFilters={{ domain: value("domain"), type: value("type"), tag: value("tag") }}
    />
  );
}
