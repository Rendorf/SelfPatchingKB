"use client";

import { labelLanguage, labelTag, typeLabels, type SelfPatchingResource } from "@/lib/resources";
import { filterResources, type ResourceFilters } from "@/lib/resource-filters";
import { trackMetricaGoal } from "@/lib/yandex-metrica";

export { filterResources };
export type FilterState = ResourceFilters;

type Props = {
  resources: SelfPatchingResource[];
  value: FilterState;
  onChange: (next: FilterState) => void;
  variant?: "bar" | "sheet";
};

export function FilterControls({ resources, value, onChange, variant = "bar" }: Props) {
  const languages = [...new Set(resources.map((resource) => resource.language ?? "unspecified"))]
    .sort((a, b) => labelLanguage(a).localeCompare(labelLanguage(b), "en"));
  const types = [...new Set(resources.map((resource) => resource.type))].sort();
  const tags = [...new Set(resources.flatMap((resource) => resource.tags))].sort();
  const update = (key: keyof FilterState, nextValue: string) => {
    if (value[key] !== nextValue) trackMetricaGoal(key === "language" ? "change_language" : "change_filter");
    onChange({ ...value, [key]: nextValue });
  };

  if (variant === "sheet") {
    return (
      <div className="filter-sheet-groups">
        <fieldset>
          <legend>Domain</legend>
          <div className="filter-choice-row">
            {["all", "physical", "intellectual", "existential", "cross"].map((domain) => (
              <button
                className={value.domain === domain ? "active" : ""}
                key={domain}
                type="button"
                onClick={() => update("domain", domain)}
              >
                {domain === "all" ? "All" : domain === "cross" ? "Cross-domain" : labelTag(domain)}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Language</legend>
          <div className="filter-choice-row">
            <button className={value.language === "all" ? "active" : ""} type="button" onClick={() => update("language", "all")}>All languages</button>
            {languages.map((language) => (
              <button className={value.language === language ? "active" : ""} key={language} type="button" onClick={() => update("language", language)}>
                {labelLanguage(language)}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Type</legend>
          <div className="filter-choice-grid">
            <button className={value.type === "all" ? "active" : ""} type="button" onClick={() => update("type", "all")}>All</button>
            {types.map((type) => (
              <button className={value.type === type ? "active" : ""} key={type} type="button" onClick={() => update("type", type)}>
                {typeLabels[type]}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Tags</legend>
          <div className="filter-choice-row filter-tags">
            <button className={value.tag === "all" ? "active" : ""} type="button" onClick={() => update("tag", "all")}>All tags</button>
            {tags.map((tag) => (
              <button className={value.tag === tag ? "active" : ""} key={tag} type="button" onClick={() => update("tag", tag)}>{labelTag(tag)}</button>
            ))}
          </div>
        </fieldset>
      </div>
    );
  }

  return (
    <div className="filter-bar" aria-label="Knowledge Base filters">
      <label>
        <span className="sr-only">Domain</span>
        <select value={value.domain} onChange={(event) => update("domain", event.target.value)}>
          <option value="all">All domains</option>
          <option value="physical">Physical</option>
          <option value="intellectual">Intellectual</option>
          <option value="existential">Existential</option>
          <option value="cross">Cross-domain</option>
        </select>
      </label>
      <label>
        <span className="sr-only">Language</span>
        <select value={value.language} onChange={(event) => update("language", event.target.value)}>
          <option value="all">All languages</option>
          {languages.map((language) => <option value={language} key={language}>{labelLanguage(language)}</option>)}
        </select>
      </label>
      <label>
        <span className="sr-only">Resource type</span>
        <select value={value.type} onChange={(event) => update("type", event.target.value)}>
          <option value="all">All types</option>
          {types.map((type) => <option value={type} key={type}>{typeLabels[type]}</option>)}
        </select>
      </label>
      <label>
        <span className="sr-only">Tag</span>
        <select value={value.tag} onChange={(event) => update("tag", event.target.value)}>
          <option value="all">All tags</option>
          {tags.map((tag) => <option value={tag} key={tag}>{labelTag(tag)}</option>)}
        </select>
      </label>
      <button className="filter-reset" type="button" onClick={() => onChange({ domain: "all", language: "all", type: "all", tag: "all" })}>Reset</button>
    </div>
  );
}
