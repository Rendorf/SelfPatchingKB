#!/usr/bin/env node

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDirectory, "..");
const languages = ["en", "az", "ru"];

const readText = (relativePath) => readFile(path.join(projectRoot, relativePath), "utf8");
const readJson = async (relativePath) => JSON.parse(await readText(relativePath));
const getPath = (object, key) => key.split(".").reduce((value, part) => value?.[part], object);

const [html, css, app, assessment, resources, recommendationMap, ...localeDocuments] = await Promise.all([
  readText("index.html"),
  readText("assets/styles.css"),
  readText("assets/app.js"),
  readJson("data/assessment.json"),
  readJson("data/resources.json"),
  readJson("data/recommendation-map.json"),
  ...languages.map((language) => readJson(`locales/${language}.json`)),
]);
const locales = Object.fromEntries(languages.map((language, index) => [language, localeDocuments[index]]));

const aliasMatch = app.match(/var I18N_ALIASES = \{([\s\S]*?)\n  \};/u);
assert(aliasMatch, "Could not locate the runtime translation aliases.");
const aliases = Object.create(null);
for (const match of aliasMatch[1].matchAll(/"([^"]+)":\s*"([^"]+)"/gu)) aliases[match[1]] = match[2];

const translationKeys = new Set();
for (const match of html.matchAll(/data-i18n(?:-placeholder|-aria)?="([^"]+)"/gu)) translationKeys.add(match[1]);
for (const match of app.matchAll(/translate\("([^"]+)"/gu)) translationKeys.add(match[1]);
for (const language of languages) {
  const missing = [...translationKeys].filter((key) => getPath(locales[language], key) === undefined
    && (!aliases[key] || getPath(locales[language], aliases[key]) === undefined)
    && getPath(locales[language], `offlineUi.${key}`) === undefined);
  assert.deepEqual(missing, [], `${language} is missing translations: ${missing.join(", ")}`);
}

const questions = assessment.questions;
assert.equal(questions.length, 30, "The reflection must contain exactly 30 questions.");
assert.equal(new Set(questions.map((question) => question.id)).size, 30, "Question ids must be unique.");
for (const domain of ["physical", "intellectual", "existential"]) {
  assert.equal(questions.filter((question) => question.domain === domain).length, 10, `${domain} must have 10 questions.`);
}
const mappings = recommendationMap.mappings ?? recommendationMap.recommendations ?? recommendationMap;
const mappedIds = new Set(Array.isArray(mappings) ? mappings.map((mapping) => mapping.questionId ?? mapping.id) : Object.keys(mappings));
assert.deepEqual(new Set(questions.map((question) => question.id)), mappedIds, "Every question must have one recommendation mapping.");

assert.equal(resources.resources.length, 79, "The curated library must contain 79 records.");
assert.equal(new Set(resources.resources.map((resource) => resource.id)).size, 79, "Resource ids must be unique.");
assert.equal(resources.resources.filter((resource) => resource.access === "local" || resource.access === "catalog-entry").length, 0,
  "Resource cards must not use local/catalog-entry links.");
assert.equal(resources.resources.filter((resource) => resource.access === "github").length, 70,
  "Exactly 70 repository-backed resources should open on GitHub.");
for (const resource of resources.resources) {
  for (const language of languages) {
    assert(resource.title?.[language]?.trim(), `${resource.id} needs a readable ${language} title.`);
    assert(resource.description?.[language]?.trim(), `${resource.id} needs a readable ${language} description.`);
  }
  if (resource.access === "github") {
    assert.match(resource.url, /^https:\/\/github\.com\/Rendorf\/SelfPatchingKB\/blob\/main\//u, `${resource.id} needs a repository blob URL.`);
  }
}

const musicTitles = Object.fromEntries(resources.resources.filter((resource) => resource.type === "music")
  .map((resource) => [resource.id, resource.title.en]));
for (const id of ["lovi-moment", "idi-do-kontsa", "canon-pachelbel", "nepokorennyy-dukh", "alive", "my-name-is-human"]) {
  assert.match(musicTitles[id], / — /u, `${id} must identify its creator or performer.`);
}

const groupFor = (resource) => resources.typeGroups.find((group) => group.types.includes(resource.type))?.id;
const matchCount = (pillar, typeGroup) => resources.resources.filter((resource) => {
  const pillarMatch = pillar === "all" || resource.pillar === "all" || resource.pillar === pillar;
  const typeMatch = typeGroup === "all" || groupFor(resource) === typeGroup;
  return pillarMatch && typeMatch;
}).length;
assert.equal(matchCount("all", "all"), 79);
assert.equal(matchCount("physical", "document"), 6);
assert.equal(matchCount("intellectual", "practice"), 6);
assert.equal(matchCount("existential", "video"), 6);
assert.equal(matchCount("physical", "course"), 0);

assert.match(app, /setupRandomResource\(\);/u, "The random-resource control must be initialized.");
assert.match(app, /contributorRequest:/u, "Contributor consent must be stored with pending suggestions.");
assert.match(app, /contributor\.approved !== true/u, "Only explicitly approved canonical contributors may render.");
assert.match(app, /delivery: "local-only"[\s\S]*sent: false/u, "Contact records must remain explicitly local-only.");
assert.equal(resources.resources.filter((resource) => resource.contributor !== undefined).length, 0,
  "Do not invent contributor attribution for existing resources.");
assert.doesNotMatch(`${html}\n${app}`, /\bfetch\s*\(|XMLHttpRequest|type="module"/u, "Runtime must stay file:// compatible.");

const strippedCss = css.replace(/\/\*[\s\S]*?\*\//gu, "").replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/gu, "");
const balance = (open, close) => [...strippedCss].reduce((count, character) => count + (character === open ? 1 : character === close ? -1 : 0), 0);
assert.equal(balance("{", "}"), 0, "CSS braces are unbalanced.");
assert.equal(balance("(", ")"), 0, "CSS parentheses are unbalanced.");

console.log(`Offline acceptance checks passed: 30 questions, 79 readable resources, ${translationKeys.size} translated runtime keys.`);
