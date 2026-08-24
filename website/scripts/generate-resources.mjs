import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const websiteDir = path.resolve(scriptDir, "..");
const repositoryDir = path.resolve(websiteDir, "..");
const resourcesDir = path.join(repositoryDir, "01-resources", "artifacts");
const outputFile = path.join(websiteDir, "app", "data", "resources.generated.json");
const repositoryUrl = "https://github.com/Rendorf/SelfPatchingKB";

const TYPE_MAP = {
  app: "tool",
  book: "book",
  course: "course",
  film: "film",
  music: "music",
  poetry: "other",
  topic: "other",
  video: "video",
  website: "article",
};

const DOMAIN_MAP = {
  "physical-awareness": "physical",
  "intellectual-awareness": "intellectual",
  "existential-awareness": "existential",
};

const ENGLISH_CREATOR_NAMES = {
  "Виктор Франкл": "Viktor E. Frankl",
  "Девид Синклер": "David Sinclair",
  "Джо Диспенза": "Joe Dispenza",
  "Джон Кабат-Зинн": "Jon Kabat-Zinn",
  "Зигмунд Фрейд": "Sigmund Freud",
  "Карл Юнг": "Carl Jung",
  "Марк Аврелий": "Marcus Aurelius",
  "Массимо Пильюччи": "Massimo Pigliucci",
  "Садхгуру": "Sadhguru",
  "Ханли У.Е.": "W. E. Henley",
  "харари": "Yuval Noah Harari",
};

function parseScalar(value) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).replace(/\\"/g, '"');
  }
  if (trimmed === "null" || trimmed === "~") return null;
  if (trimmed === "true") return true;
  if (trimmed === "false") return false;
  if (/^-?\d+$/.test(trimmed)) return Number(trimmed);
  return trimmed;
}

function parseFrontmatter(source, filePath) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) throw new Error(`Missing frontmatter: ${filePath}`);

  const data = {};
  let activeKey = null;
  for (const rawLine of match[1].split(/\r?\n/)) {
    const listMatch = rawLine.match(/^\s+-\s+(.+)$/);
    if (listMatch && activeKey) {
      data[activeKey].push(parseScalar(listMatch[1]));
      continue;
    }

    const fieldMatch = rawLine.match(/^([A-Za-z_][A-Za-z0-9_-]*):(?:\s*(.*))?$/);
    if (!fieldMatch) continue;
    const [, key, rawValue = ""] = fieldMatch;
    if (rawValue.trim()) {
      data[key] = parseScalar(rawValue);
      activeKey = null;
    } else {
      data[key] = [];
      activeKey = key;
    }
  }

  return { data, body: source.slice(match[0].length) };
}

function section(body, heading) {
  const pattern = new RegExp(
    `^## ${heading}\\s*\\r?\\n([\\s\\S]*?)(?=^## |\\Z)`,
    "mi",
  );
  const match = body.match(pattern);
  if (!match) return undefined;

  const value = match[1]
    .replace(/^>\s?/gm, "")
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, "$1")
    .replace(/[`*_]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return value || undefined;
}

function slugify(value) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "resource";
}

function normalizeImage(image) {
  if (typeof image !== "string" || !image) return undefined;
  if (image.startsWith("http://") || image.startsWith("https://")) return image;
  return "/resource-placeholder.svg";
}

function normalizeCreators(creators, language) {
  if (!Array.isArray(creators)) return [];
  if (language !== "en") return creators;
  return creators.map((creator) => ENGLISH_CREATOR_NAMES[creator] ?? creator);
}

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(absolute)));
    if (entry.isFile() && entry.name.endsWith(".md") && entry.name !== "README.md") {
      files.push(absolute);
    }
  }
  return files;
}

const files = await walk(resourcesDir);
const seenSlugs = new Set();
const resources = [];

for (const absolutePath of files) {
  const repositoryPath = path.relative(repositoryDir, absolutePath).split(path.sep).join("/");
  const source = await readFile(absolutePath, "utf8");
  const { data, body } = parseFrontmatter(source, repositoryPath);
  if (!data.id || !data.title || !data.type) continue;

  let slug = slugify(String(data.id).replace(/^resource\./, ""));
  let suffix = 2;
  while (seenSlugs.has(slug)) slug = `${slugify(String(data.id))}-${suffix++}`;
  seenSlugs.add(slug);

  const sourceDomains = Array.isArray(data.domains) ? data.domains : [];
  const mappedDomains = sourceDomains.map((domain) => DOMAIN_MAP[domain]).filter(Boolean);
  const whyItMatters = section(body, "Why it is here");
  const sourceNote = section(body, "Source note");
  const language = typeof data.language === "string" ? data.language : undefined;
  const creators = normalizeCreators(data.creators, language);

  resources.push({
    id: String(data.id),
    slug,
    title: String(data.title),
    creator: creators[0],
    creators,
    type: TYPE_MAP[data.type] ?? "other",
    sourceType: String(data.type),
    domains: mappedDomains,
    crossDomain: sourceDomains.includes("cross-domain"),
    tags: Array.isArray(data.tags) ? data.tags : [],
    image: normalizeImage(data.image),
    whyItMatters,
    sourceNote,
    sourceUrl: typeof data.url === "string"
      ? data.url
      : typeof data.isbn_url === "string"
        ? data.isbn_url
        : typeof data.amazon_url === "string"
          ? data.amazon_url
          : undefined,
    githubUrl: `${repositoryUrl}/blob/main/${repositoryPath}`,
    language,
    status: typeof data.status === "string" ? data.status : undefined,
    evidenceLevel: typeof data.evidence_level === "string" ? data.evidence_level : undefined,
    source: typeof data.source === "string" ? data.source : undefined,
  });
}

resources.sort((a, b) => {
  const preferredLanguage = Number(b.language === "en") - Number(a.language === "en");
  return preferredLanguage || a.title.localeCompare(b.title, "en");
});

await writeFile(outputFile, `${JSON.stringify(resources, null, 2)}\n`, "utf8");
console.log(`Generated ${resources.length} resources at ${path.relative(websiteDir, outputFile)}`);
