"use client";

import { type AwarenessDomain, type SelfPatchingResource } from "@/lib/resources";
import { filterResources, type ResourceFilters } from "@/lib/resource-filters";
import { trackMetricaGoal } from "@/lib/yandex-metrica";
import { useI18n } from "@/lib/i18n";

export { filterResources };
export type FilterState = ResourceFilters;

type Props = {
  resources: SelfPatchingResource[];
  value: FilterState;
  onChange: (next: FilterState) => void;
  variant?: "bar" | "sheet";
};

export function FilterControls({ resources, value, onChange, variant = "bar" }: Props) {
  const { t, labelDomain, labelLanguage, labelTag, labelType } = useI18n();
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
          <legend>{t("filter.domain")}</legend>
          <div className="filter-choice-row">
            {["all", "physical", "intellectual", "existential", "cross"].map((domain) => (
              <button
                className={value.domain === domain ? "active" : ""}
                key={domain}
                type="button"
                onClick={() => update("domain", domain)}
              >
                {domain === "all" ? t("filter.all") : domain === "cross" ? t("domain.cross") : labelDomain(domain as AwarenessDomain)}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>{t("filter.language")}</legend>
          <div className="filter-choice-row">
            <button className={value.language === "all" ? "active" : ""} type="button" onClick={() => update("language", "all")}>{t("filter.allLanguages")}</button>
            {languages.map((language) => (
              <button className={value.language === language ? "active" : ""} key={language} type="button" onClick={() => update("language", language)}>
                {labelLanguage(language)}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>{t("filter.type")}</legend>
          <div className="filter-choice-grid">
            <button className={value.type === "all" ? "active" : ""} type="button" onClick={() => update("type", "all")}>{t("filter.all")}</button>
            {types.map((type) => (
              <button className={value.type === type ? "active" : ""} key={type} type="button" onClick={() => update("type", type)}>
                {labelType(type)}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>{t("filter.tags")}</legend>
          <div className="filter-choice-row filter-tags">
            <button className={value.tag === "all" ? "active" : ""} type="button" onClick={() => update("tag", "all")}>{t("filter.allTags")}</button>
            {tags.map((tag) => (
              <button className={value.tag === tag ? "active" : ""} key={tag} type="button" onClick={() => update("tag", tag)}>{labelTag(tag)}</button>
            ))}
          </div>
        </fieldset>
      </div>
    );
  }

  return (
    <div className="filter-bar" aria-label={t("kb.filters")}>
      <label>
        <span className="sr-only">{t("filter.domain")}</span>
        <select value={value.domain} onChange={(event) => update("domain", event.target.value)}>
          <option value="all">{t("filter.allDomains")}</option>
          <option value="physical">{labelDomain("physical")}</option>
          <option value="intellectual">{labelDomain("intellectual")}</option>
          <option value="existential">{labelDomain("existential")}</option>
          <option value="cross">{t("domain.cross")}</option>
        </select>
      </label>
      <label>
        <span className="sr-only">{t("filter.language")}</span>
        <select value={value.language} onChange={(event) => update("language", event.target.value)}>
          <option value="all">{t("filter.allLanguages")}</option>
          {languages.map((language) => <option value={language} key={language}>{labelLanguage(language)}</option>)}
        </select>
      </label>
      <label>
        <span className="sr-only">{t("filter.resourceType")}</span>
        <select value={value.type} onChange={(event) => update("type", event.target.value)}>
          <option value="all">{t("filter.allTypes")}</option>
          {types.map((type) => <option value={type} key={type}>{labelType(type)}</option>)}
        </select>
      </label>
      <label>
        <span className="sr-only">{t("filter.tag")}</span>
        <select value={value.tag} onChange={(event) => update("tag", event.target.value)}>
          <option value="all">{t("filter.allTags")}</option>
          {tags.map((tag) => <option value={tag} key={tag}>{labelTag(tag)}</option>)}
        </select>
      </label>
      <button className="filter-reset" type="button" onClick={() => onChange({ domain: "all", language: "all", type: "all", tag: "all" })}>{t("filter.reset")}</button>
    </div>
  );
}
