import resourcesData from "@/app/data/resources.generated.json";

export type AwarenessDomain = "physical" | "intellectual" | "existential";
export type ResourceType =
  | "book"
  | "film"
  | "documentary"
  | "music"
  | "research"
  | "video"
  | "course"
  | "practice"
  | "tool"
  | "article"
  | "other";

export interface SelfPatchingResource {
  id: string;
  slug: string;
  title: string;
  creator?: string;
  creators: string[];
  type: ResourceType;
  sourceType: string;
  domains: AwarenessDomain[];
  crossDomain: boolean;
  tags: string[];
  image?: string;
  whyItMatters?: string;
  sourceNote?: string;
  sourceUrl?: string;
  githubUrl?: string;
  language?: string;
  status?: string;
  evidenceLevel?: string;
  source?: string;
}

export const resources = resourcesData as SelfPatchingResource[];

export const domainLabels: Record<AwarenessDomain, string> = {
  physical: "Physical Awareness",
  intellectual: "Intellectual Awareness",
  existential: "Existential Awareness",
};

export const typeLabels: Record<ResourceType, string> = {
  book: "Book",
  film: "Film",
  documentary: "Documentary",
  music: "Music",
  research: "Research",
  video: "Video",
  course: "Course",
  practice: "Practice",
  tool: "Tool",
  article: "Article",
  other: "Other",
};

export function labelTag(tag: string) {
  return tag
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

