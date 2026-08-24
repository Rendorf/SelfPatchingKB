import type { Metadata } from "next";
import { publicResources } from "@/lib/resources";
import { BrowseClient } from "./BrowseClient";

export const metadata: Metadata = {
  title: "Browse the Knowledge Base",
  description: "Search and filter the curated public Self-Patching resource collection.",
};

export default function BrowsePage() {
  return <BrowseClient resources={publicResources} />;
}
