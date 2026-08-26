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

const recognizedSourceTypes = new Set([
  "app",
  "book",
  "course",
  "film",
  "music",
  "poetry",
  "topic",
  "video",
  "website",
]);
const creatorLedTypes = new Set(["book", "music", "poetry"]);
const artworkLedTypes = new Set(["app", "book", "film", "music", "video"]);
const seedRationale = "This record preserves a recommendation for later review; inclusion is not endorsement.";

function isExternalUrl(value?: string) {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function meaningfulWhyItMatters(resource: SelfPatchingResource) {
  const rationale = resource.whyItMatters?.trim();
  if (!rationale || rationale.toLowerCase() === seedRationale.toLowerCase()) return undefined;
  return rationale;
}

/**
 * Public presentation readiness is deliberately separate from repository
 * inventory status. It never promotes or mutates canonical records.
 */
export function isPublicReady(resource: SelfPatchingResource) {
  if (resource.status === "needs-review") return false;
  if (!resource.title.trim() || !recognizedSourceTypes.has(resource.sourceType)) return false;
  if (resource.domains.length === 0 || resource.tags.length === 0) return false;
  if (!isExternalUrl(resource.sourceUrl)) return false;
  if (creatorLedTypes.has(resource.sourceType) && resource.creators.length === 0) return false;
  if (artworkLedTypes.has(resource.sourceType)) {
    if (!isExternalUrl(resource.image) || resource.image === "/resource-placeholder.svg") return false;
  }
  return true;
}

export const publicResources = resources.filter(isPublicReady);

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

export const languageLabels: Record<string, string> = {
  en: "English",
  ru: "Russian",
  az: "Azerbaijani",
  tr: "Turkish",
  uz: "Uzbek",
  kk: "Kazakh",
  mul: "Multilingual",
  zxx: "Language-independent",
  und: "Not specified",
  unspecified: "Not specified",
};

export function labelLanguage(language?: string) {
  if (!language) return languageLabels.unspecified;
  return languageLabels[language] ?? language.toUpperCase();
}

export function labelTag(tag: string) {
  return tag
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
