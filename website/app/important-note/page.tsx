import type { Metadata } from "next";
import { ImportantNoteContent } from "./ImportantNoteContent";

export const metadata: Metadata = {
  title: "Important Note",
  description: "Scope and non-therapeutic framing for the Self-Patching approach and Knowledge Base.",
};

export default function ImportantNotePage() {
  return <ImportantNoteContent />;
}
