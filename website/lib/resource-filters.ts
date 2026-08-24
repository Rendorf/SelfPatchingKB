import type { SelfPatchingResource } from "./resources";

export type ResourceFilters = {
  domain: string;
  language: string;
  type: string;
  tag: string;
};

export function filterResources(resources: SelfPatchingResource[], filters: ResourceFilters) {
  return resources.filter((resource) => {
    const domainMatch = filters.domain === "all"
      || (filters.domain === "cross" ? resource.crossDomain : resource.domains.includes(filters.domain as never));
    const languageMatch = filters.language === "all"
      || (filters.language === "unspecified" ? !resource.language : resource.language === filters.language);
    const typeMatch = filters.type === "all" || resource.type === filters.type;
    const tagMatch = filters.tag === "all" || resource.tags.includes(filters.tag);
    return domainMatch && languageMatch && typeMatch && tagMatch;
  });
}
