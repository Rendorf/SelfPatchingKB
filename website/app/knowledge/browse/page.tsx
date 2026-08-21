import type { Metadata } from "next";
import { resources } from "@/lib/resources";
import { BrowseClient } from "./BrowseClient";

export const metadata: Metadata = {
  title: "Browse the Knowledge Base",
  description: "Search and filter the complete Self-Patching resource collection.",
};

export default function BrowsePage() {
  return <BrowseClient resources={resources} />;
}

