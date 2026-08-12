(function () {
  "use strict";

  var DATA = window.SP_DATA || {};
  var LOCALES = window.SP_LOCALES || {};
  var LANGUAGES = ["en", "az", "ru"];
  var MEMORY_STORE = Object.create(null);
  var STORAGE_KEYS = {
    language: "sp.language.v1",
    suggestions: "sp.resourceSuggestions.v1",
    leads: "sp.whitePaperLeads.v1",
    contactMessages: "sp.contactMessages.v1"
  };

  var I18N_ALIASES = {
    "a11y.menu": "navigation.openMenu",
    "nav.approach": "navigation.approach",
    "nav.test": "navigation.test",
    "nav.resources": "navigation.resources",
    "nav.contact": "navigation.contact",
    "nav.whitepaper": "navigation.whitePaper",
    "hero.eyebrow": "home.hero.eyebrow",
    "hero.title": "home.hero.title",
    "hero.lead": "home.hero.description",
    "hero.primaryCta": "home.hero.primaryCta",
    "hero.secondaryCta": "home.hero.secondaryCta",
    "approach.eyebrow": "approach.eyebrow",
    "approach.title": "approach.title",
    "approach.intro": "approach.intro",
    "cycle.eyebrow": "cycle.name",
    "cycle.title": "home.cycle.title",
    "cycle.intro": "cycle.description",
    "assessment.eyebrow": "assessment.eyebrow",
    "assessment.title": "assessment.title",
    "assessment.introBody": "assessment.intro",
    "assessment.disclaimer": "assessment.disclaimer",
    "assessment.start": "assessment.controls.start",
    "assessment.back": "assessment.controls.previous",
    "assessment.next": "assessment.controls.next",
    "assessment.finish": "assessment.controls.finish",
    "assessment.answerRequired": "assessment.unanswered",
    "results.eyebrow": "results.eyebrow",
    "results.title": "results.title",
    "results.disclaimer": "results.disclaimer",
    "results.nextEyebrow": "results.areasTitle",
    "results.nextTitle": "results.recommendationsTitle",
    "results.resourcesCta": "results.exploreResources",
    "results.restart": "results.retake",
    "results.exploreArea": "results.areasTitle",
    "resources.eyebrow": "resources.eyebrow",
    "resources.title": "resources.title",
    "resources.intro": "resources.intro",
    "resources.searchLabel": "resources.searchLabel",
    "resources.searchPlaceholder": "resources.searchPlaceholder",
    "resources.filterLabel": "resources.filterPillar",
    "resources.empty": "resources.noResults",
    "resources.clear": "resources.clearFilters",
    "resources.count": "resources.resultsCount",
    "resources.openGitHub": "resources.openGitHub",
    "suggest.eyebrow": "resources.suggest.eyebrow",
    "suggest.title": "resources.suggest.title",
    "suggest.intro": "resources.suggest.description",
    "suggest.fields.title": "resources.suggest.resourceTitle",
    "suggest.fields.pillar": "resources.suggest.pillar",
    "suggest.fields.type": "resources.suggest.type",
    "suggest.fields.description": "resources.suggest.descriptionLabel",
    "suggest.fields.url": "resources.suggest.url",
    "suggest.fields.tags": "resources.suggest.tags",
    "suggest.fields.why": "resources.suggest.whyUseful",
    "suggest.fields.email": "resources.suggest.email",
    "suggest.tagsPlaceholder": "resources.suggest.tagsPlaceholder",
    "suggest.chooseType": "resources.suggest.chooseType",
    "suggest.contributor.revealLabel": "resources.suggest.contributor.revealLabel",
    "suggest.contributor.revealHelp": "resources.suggest.contributor.revealHelp",
    "suggest.contributor.nameLabel": "resources.suggest.contributor.nameLabel",
    "suggest.contributor.namePlaceholder": "resources.suggest.contributor.namePlaceholder",
    "suggest.contributor.linkLabel": "resources.suggest.contributor.linkLabel",
    "suggest.contributor.linkPlaceholder": "resources.suggest.contributor.linkPlaceholder",
    "suggest.contributor.readerMessageLabel": "resources.suggest.contributor.readerMessageLabel",
    "suggest.contributor.readerMessagePlaceholder": "resources.suggest.contributor.readerMessagePlaceholder",
    "suggest.contributor.privacy": "resources.suggest.contributor.privacy",
    "suggest.contributor.nameRequired": "resources.suggest.contributor.nameRequired",
    "suggest.contributor.linkInvalid": "resources.suggest.contributor.linkInvalid",
    "suggest.submit": "resources.suggest.submit",
    "suggest.invalid": "resources.suggest.error",
    "suggest.success": "resources.suggest.success",
    "download.eyebrow": "whitePaper.eyebrow",
    "download.title": "whitePaper.title",
    "download.intro": "whitePaper.description",
    "download.emailLabel": "whitePaper.emailLabel",
    "download.emailPlaceholder": "whitePaper.emailPlaceholder",
    "download.submit": "whitePaper.submit",
    "download.privacy": "whitePaper.privacy",
    "download.ready": "whitePaper.successTitle",
    "download.downloadLink": "whitePaper.download",
    "download.invalid": "whitePaper.invalidEmail",
    "footer.boundary": "footer.boundary",
    "domains.all": "common.all",
    "domains.physical": "pillars.physical.name",
    "domains.intellectual": "pillars.intellectual.name",
    "domains.existential": "pillars.existential.name",
    "domains.physicalShort": "pillars.physical.shortName",
    "domains.intellectualShort": "pillars.intellectual.shortName",
    "domains.existentialShort": "pillars.existential.shortName"
  };

  var FALLBACK = {
    domain: {
      physical: "Physical Awareness",
      intellectual: "Intellectual Awareness",
      existential: "Existential Awareness"
    },
    domainShort: {
      physical: "Body",
      intellectual: "Mind",
      existential: "Meaning"
    },
    scale: {
      1: "Rarely true",
      2: "Occasionally true",
      3: "Sometimes true",
      4: "Usually true",
      5: "Consistently true"
    },
    cycle: {
      observe: ["Observe", "Notice patterns in thoughts, emotions, behavior, bodily states, and daily experience."],
      reflect: ["Reflect", "Turn what you noticed into structured understanding."],
      adjust: ["Adjust", "Choose a small, intentional and reversible change."],
      practice: ["Practice", "Try the patch repeatedly in real conditions."],
      review: ["Review", "Continue, revise, or stop based on what you learn."]
    }
  };

  var state = {
    language: "en",
    currentQuestion: 0,
    answers: Object.create(null),
    filter: "all",
    typeFilter: "all",
    search: "",
    randomPickId: "",
    lastRandomPickId: "",
    storageAvailable: false,
    toastTimer: null,
    reflectionVisible: false
  };

  function bySelector(selector, root) {
    return (root || document).querySelector(selector);
  }

  function all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function getPath(object, path) {
    if (!object || !path) return undefined;
    return path.split(".").reduce(function (value, key) {
      return value != null ? value[key] : undefined;
    }, object);
  }

  function localized(value, language) {
    if (typeof value === "string" || typeof value === "number") return String(value);
    if (!value || typeof value !== "object") return "";
    var lang = language || state.language;
    var selected = value[lang] != null ? value[lang] : value.en;
    if (typeof selected === "string" || typeof selected === "number") return String(selected);
    if (selected && typeof selected.text === "string") return selected.text;
    return "";
  }

  function translate(path, fallback) {
    var locale = LOCALES[state.language];
    var english = LOCALES.en;
    var active = getPath(locale, path);
    if (active == null && I18N_ALIASES[path]) active = getPath(locale, I18N_ALIASES[path]);
    if (active == null) active = getPath(locale, "offlineUi." + path);
    if (active == null) active = getPath(english, path);
    if (active == null && I18N_ALIASES[path]) active = getPath(english, I18N_ALIASES[path]);
    if (active == null) active = getPath(english, "offlineUi." + path);
    if (typeof active === "string" || typeof active === "number") return String(active);
    if (active && typeof active.text === "string") return active.text;
    return fallback == null ? path : fallback;
  }

  function replaceCount(template, count) {
    return String(template).replace(/\{count\}|\{n\}/g, String(count));
  }

  function storageProbe() {
    try {
      var key = "sp.storageProbe." + Date.now();
      window.localStorage.setItem(key, "1");
      window.localStorage.removeItem(key);
      return true;
    } catch (error) {
      return false;
    }
  }

  function reflectionSection() {
    return bySelector("#test");
  }

  function showReflectionSection() {
    var section = reflectionSection();
    if (!section || state.reflectionVisible) return false;
    section.hidden = false;
    section.setAttribute("aria-hidden", "false");
    state.reflectionVisible = true;
    var trigger = bySelector("[data-open-reflection]");
    if (trigger) trigger.setAttribute("aria-expanded", "true");
    return true;
  }

  function hideReflectionSection() {
    if (state.reflectionVisible) {
      var section = reflectionSection();
      if (section) {
        section.hidden = true;
        section.setAttribute("aria-hidden", "true");
      }
      state.reflectionVisible = false;
      var trigger = bySelector("[data-open-reflection]");
      if (trigger) trigger.setAttribute("aria-expanded", "false");
      return true;
    }
    return false;
  }

  function storeRead(key, fallback) {
    try {
      var raw = state.storageAvailable ? window.localStorage.getItem(key) : MEMORY_STORE[key];
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function storeWrite(key, value) {
    var raw = JSON.stringify(value);
    try {
      if (state.storageAvailable) {
        window.localStorage.setItem(key, raw);
      } else {
        MEMORY_STORE[key] = raw;
      }
      return true;
    } catch (error) {
      MEMORY_STORE[key] = raw;
      state.storageAvailable = false;
      renderStorageNotice();
      return false;
    }
  }

  function appendRecord(key, record) {
    var records = storeRead(key, []);
    if (!Array.isArray(records)) records = [];
    records.push(record);
    return storeWrite(key, records);
  }

  function makeId(prefix) {
    return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 9);
  }

  function safeUrl(value) {
    if (!value) return "";
    try {
      var url = new URL(value);
      var supported = url.protocol === "http:" || url.protocol === "https:";
      return supported && !url.username && !url.password ? url.href : "";
    } catch (error) {
      return "";
    }
  }

  function safeResourceUrl(value) {
    if (!value) return "";
    try {
      var url = new URL(value, window.location.href);
      var isHttp = url.protocol === "http:" || url.protocol === "https:";
      var isRelativeFile = url.protocol === "file:" && !/^[a-zA-Z][a-zA-Z\d+.-]*:/.test(String(value));
      return (isHttp && !url.username && !url.password) || isRelativeFile ? url.href : "";
    } catch (error) {
      return "";
    }
  }

  function dataQuestions() {
    var assessment = DATA.assessment || {};
    var questions = assessment.questions || assessment.items || [];
    if (Array.isArray(questions)) return questions;
    return Object.keys(questions).map(function (id) {
      var item = questions[id];
      if (typeof item === "string") return { id: id, text: item };
      return Object.assign({ id: id }, item);
    });
  }

  function dataResources() {
    var resources = DATA.resources || {};
    return Array.isArray(resources) ? resources : (resources.resources || resources.items || []);
  }

  function resourceTypeGroups() {
    var resources = DATA.resources || {};
    return Array.isArray(resources.typeGroups) ? resources.typeGroups : [];
  }

  function resourceSubmissionTypes() {
    var resources = DATA.resources || {};
    return Array.isArray(resources.submissionTypes)
      ? resources.submissionTypes
      : resourceTypeGroups().map(function (group) { return group.id; }).concat(["article", "other"]);
  }

  function resourceTypeLabel(type, groupLabel) {
    var path = groupLabel ? "resources.typeGroups." + type : "resources.types." + type;
    return translate(path, String(type).replace(/-/g, " "));
  }

  function resourceTypeGroup(resource) {
    var type = String(resource.type || "");
    var group = resourceTypeGroups().find(function (candidate) {
      return Array.isArray(candidate.types) && candidate.types.indexOf(type) >= 0;
    });
    return group ? group.id : "other";
  }

  function dataMappings() {
    var source = DATA.recommendationMap || DATA.recommendations || {};
    var mappings = source.mappings || source.recommendations || source.items || source;
    if (Array.isArray(mappings)) {
      return mappings.reduce(function (result, item) {
        if (item && item.id) result[item.id] = item;
        if (item && item.questionId) result[item.questionId] = item;
        return result;
      }, Object.create(null));
    }
    return mappings || {};
  }

  function questionId(question, index) {
    return question.id || question.questionId || (question.domain || "question") + "-" + String(index + 1).padStart(2, "0");
  }

  function questionDomain(question) {
    var domain = String(question.domain || question.pillar || "").toLowerCase();
    if (domain.indexOf("phys") === 0) return "physical";
    if (domain.indexOf("intel") === 0 || domain.indexOf("mind") === 0) return "intellectual";
    if (domain.indexOf("exist") === 0 || domain.indexOf("meaning") === 0) return "existential";
    return domain || "physical";
  }

  function questionText(question, index) {
    var id = questionId(question, index);
    var paths = [
      "assessment.questions." + id,
      "questions." + id,
      "inventory.questions." + id
    ];
    for (var i = 0; i < paths.length; i += 1) {
      var value = getPath(LOCALES[state.language], paths[i]) || getPath(LOCALES.en, paths[i]);
      var text = localized(value);
      if (text) return text;
    }
    return localized(question.text) || localized(question.question) || String(question.text || question.question || "");
  }

  function domainName(domain, short) {
    var suffix = domain.charAt(0).toUpperCase() + domain.slice(1);
    var paths = short
      ? ["pillars." + domain + ".shortName", "domains." + domain + "Short", "domains." + domain + ".short", "domainShort." + domain]
      : ["pillars." + domain + ".name", "domains." + domain, "domains." + domain + ".title", "domain." + domain];
    for (var i = 0; i < paths.length; i += 1) {
      var value = getPath(LOCALES[state.language], paths[i]);
      if (typeof value === "string") return value;
      if (value && typeof value.title === "string") return value.title;
    }
    return short ? FALLBACK.domainShort[domain] : (FALLBACK.domain[domain] || suffix);
  }

  function scaleLabel(value) {
    var candidates = [
      "assessment.scale." + value,
      "scale." + value,
      "assessment.scaleLabels." + value
    ];
    for (var i = 0; i < candidates.length; i += 1) {
      var label = getPath(LOCALES[state.language], candidates[i]);
      if (typeof label === "string") return label;
      if (label && typeof label.label === "string") return label.label;
    }
    var localizedScale = getPath(LOCALES[state.language], "assessment.scale") || [];
    if (Array.isArray(localizedScale)) {
      var localizedItem = localizedScale.find(function (entry) { return Number(entry.value) === Number(value); });
      if (localizedItem && localizedItem.label) return localizedItem.label;
    }
    var assessmentScale = (DATA.assessment || {}).scale || [];
    if (!Array.isArray(assessmentScale) && Array.isArray(assessmentScale.values)) assessmentScale = assessmentScale.values;
    if (Array.isArray(assessmentScale)) {
      var item = assessmentScale.find(function (entry) { return Number(entry.value) === Number(value); });
      if (item) return localized(item.label) || localized(item.text) || FALLBACK.scale[value];
    }
    return FALLBACK.scale[value];
  }

  function applyTranslations() {
    all("[data-i18n]").forEach(function (element) {
      var key = element.getAttribute("data-i18n");
      var current = element.textContent;
      element.textContent = translate(key, current);
    });
    all("[data-i18n-placeholder]").forEach(function (element) {
      var key = element.getAttribute("data-i18n-placeholder");
      element.setAttribute("placeholder", translate(key, element.getAttribute("placeholder") || ""));
    });
    all("[data-i18n-aria]").forEach(function (element) {
      var key = element.getAttribute("data-i18n-aria");
      element.setAttribute("aria-label", translate(key, element.getAttribute("aria-label") || ""));
    });
    document.documentElement.lang = state.language;
    var title = translate("meta.title", "Self-Patching — Notice. Adjust. Learn.");
    document.title = title;
    all("[data-language]").forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.getAttribute("data-language") === state.language));
    });
  }

  function frameworkPillars() {
    var framework = DATA.framework || {};
    var pillars = framework.pillars || framework.domains || [];
    if (Array.isArray(pillars)) return pillars;
    return ["physical", "intellectual", "existential"].map(function (id) {
      return Object.assign({ id: id }, pillars[id] || {});
    });
  }

  function pillarCopy(domain, field, source) {
    var canonicalField = field === "label" ? "shortName" : (field === "title" ? "name" : (field === "topics" ? "mainTopics" : field));
    var paths = [
      "approach.pillars." + domain + "." + field,
      "pillars." + domain + "." + canonicalField,
      "domains." + domain + "." + field
    ];
    for (var i = 0; i < paths.length; i += 1) {
      var value = getPath(LOCALES[state.language], paths[i]);
      if (typeof value === "string") {
        if (field === "topics") return value.split(/[·•]/).map(function (topic) { return topic.trim(); }).filter(Boolean);
        return value;
      }
      if (Array.isArray(value)) return value;
    }
    return localized(source && source[field]);
  }

  function renderPillars() {
    var root = bySelector("[data-pillar-grid]");
    if (!root) return;
    root.textContent = "";
    frameworkPillars().forEach(function (pillar, index) {
      var domain = String(pillar.id || pillar.domain || ["physical", "intellectual", "existential"][index]).toLowerCase();
      var article = document.createElement("article");
      article.className = "pillar-card reveal";
      article.setAttribute("data-domain", domain);

      var number = document.createElement("span");
      number.className = "pillar-number";
      number.setAttribute("aria-hidden", "true");
      number.textContent = String(index + 1).padStart(2, "0");

      var heading = document.createElement("h3");
      heading.textContent = pillarCopy(domain, "label", pillar) || domainName(domain, true);

      var formal = document.createElement("p");
      formal.className = "pillar-formal";
      formal.textContent = pillarCopy(domain, "title", pillar) || domainName(domain, false);

      var description = document.createElement("p");
      description.textContent = pillarCopy(domain, "description", pillar) || localized(pillar.summary);

      var topics = pillarCopy(domain, "topics", pillar) || pillar.topics || [];
      if (!Array.isArray(topics) && typeof topics === "object") topics = Object.values(topics);
      var list = document.createElement("ul");
      list.className = "topic-list";
      (topics || []).slice(0, 6).forEach(function (topic) {
        var item = document.createElement("li");
        item.textContent = localized(topic) || String(topic);
        list.appendChild(item);
      });

      article.append(number, heading, formal, description, list);
      root.appendChild(article);
    });
  }

  function frameworkStages() {
    var framework = DATA.framework || {};
    var cycle = framework.cycle || framework.awarenessGrowthSystem || framework.growthSystem || {};
    if (Array.isArray(cycle) && cycle.length) return cycle.slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    var stages = cycle.stages || framework.stages || [];
    if (Array.isArray(stages) && stages.length) return stages;
    if (stages && typeof stages === "object" && Object.keys(stages).length) {
      return Object.keys(stages).map(function (key) { return Object.assign({ id: key }, stages[key]); });
    }
    return ["observe", "reflect", "adjust", "practice", "review"].map(function (id) { return { id: id }; });
  }

  function stageCopy(stage, field) {
    var id = String(stage.id || stage.key || "").toLowerCase();
    var canonicalField = field === "title" ? "name" : field;
    var paths = ["cycle.steps." + id + "." + canonicalField, "cycle.stages." + id + "." + field, "stages." + id + "." + field];
    for (var i = 0; i < paths.length; i += 1) {
      var value = getPath(LOCALES[state.language], paths[i]);
      if (typeof value === "string") return value;
    }
    if (localized(stage[field])) return localized(stage[field]);
    var fallback = FALLBACK.cycle[id] || [id, ""];
    return fallback[field === "description" ? 1 : 0];
  }

  function renderCycle() {
    var track = bySelector("[data-cycle-track]");
    var mini = bySelector("[data-cycle-mini]");
    if (track) track.textContent = "";
    if (mini) mini.textContent = "";
    frameworkStages().slice(0, 5).forEach(function (stage, index) {
      var title = stageCopy(stage, "title");
      if (track) {
        var item = document.createElement("li");
        item.className = "cycle-stage";
        var number = document.createElement("span");
        number.className = "cycle-stage-number";
        number.setAttribute("aria-hidden", "true");
        number.textContent = String(index + 1).padStart(2, "0");
        var heading = document.createElement("h4");
        heading.textContent = title;
        var text = document.createElement("p");
        text.textContent = stageCopy(stage, "description");
        item.append(number, heading, text);
        track.appendChild(item);
      }
      if (mini) {
        var miniItem = document.createElement("li");
        miniItem.textContent = String(index + 1).padStart(2, "0") + " " + title;
        mini.appendChild(miniItem);
      }
    });
  }

  function resourceLink(resource) {
    var value = resource.path || resource.url || resource.href || "";
    return safeResourceUrl(value);
  }

  function resourceTitle(resource) {
    return localized(resource.title) || resource.titleKey && translate(resource.titleKey, resource.id) || resource.id;
  }

  function resourceDescription(resource) {
    return localized(resource.description) || resource.descriptionKey && translate(resource.descriptionKey, "") || "";
  }

  function resourceMatches(resource) {
    var pillar = String(resource.pillar || resource.domain || "all").toLowerCase();
    var pillarMatch = state.filter === "all" || pillar === "all" || pillar === state.filter || (Array.isArray(resource.pillars) && resource.pillars.indexOf(state.filter) >= 0);
    if (!pillarMatch) return false;
    if (state.typeFilter !== "all" && resourceTypeGroup(resource) !== state.typeFilter) return false;
    var haystack = [
      resourceTitle(resource),
      resourceDescription(resource),
      resource.type,
      resource.access,
      Array.isArray(resource.tags) ? resource.tags.join(" ") : resource.tags
    ].join(" ").toLocaleLowerCase(state.language);
    return !state.search || haystack.indexOf(state.search.toLocaleLowerCase(state.language)) >= 0;
  }

  function matchingResources() {
    return dataResources().filter(resourceMatches);
  }

  function clearRandomPick() {
    state.randomPickId = "";
    var status = bySelector("[data-random-status]");
    if (status) status.textContent = "";
  }

  function pickResource(candidates, randomUnit, previousId) {
    if (!Array.isArray(candidates) || !candidates.length) return null;
    var pool = candidates;
    if (candidates.length > 1 && previousId) {
      pool = candidates.filter(function (resource) { return String(resource.id || "") !== previousId; });
    }
    var unit = Number.isFinite(randomUnit) ? Math.max(0, Math.min(randomUnit, 0.999999999999)) : 0;
    return pool[Math.floor(unit * pool.length)] || pool[0];
  }

  function fillTemplate(container, template, token, node) {
    var parts = String(template).split(token);
    if (parts.length === 1) {
      container.append(document.createTextNode(String(template) + " "), node);
      return;
    }
    parts.forEach(function (part, index) {
      if (part) container.appendChild(document.createTextNode(part));
      if (index < parts.length - 1) container.appendChild(node.cloneNode(true));
    });
  }

  function approvedContributor(resource) {
    var contributor = resource && resource.contributor;
    if (!contributor || contributor.approved !== true || typeof contributor.name !== "string" || !contributor.name.trim()) return null;
    return contributor;
  }

  function contributorMessage(contributor) {
    if (!contributor) return "";
    if (typeof contributor.message === "string") return contributor.message.trim();
    if (contributor.message && typeof contributor.message.text === "string") return contributor.message.text.trim();
    return "";
  }

  function setContributorDisclosure(disclosure, open, pinned) {
    if (!disclosure) return;
    var trigger = bySelector("[data-contributor-trigger]", disclosure);
    var panel = bySelector("[data-contributor-panel]", disclosure);
    disclosure.classList.toggle("is-open", open);
    disclosure.setAttribute("data-pinned", open && pinned ? "true" : "false");
    if (trigger) trigger.setAttribute("aria-expanded", String(open));
    if (panel) panel.hidden = !open;
  }

  function closeContributorDisclosures(except) {
    all("[data-contributor-disclosure].is-open").forEach(function (disclosure) {
      if (disclosure !== except) setContributorDisclosure(disclosure, false, false);
    });
  }

  function setupContributorDisclosure(disclosure) {
    var trigger = bySelector("[data-contributor-trigger]", disclosure);
    if (!trigger) return;

    function open(pinned) {
      closeContributorDisclosures(disclosure);
      setContributorDisclosure(disclosure, true, pinned);
    }

    function closeIfIdle() {
      window.setTimeout(function () {
        var pinned = disclosure.getAttribute("data-pinned") === "true";
        if (!pinned && !disclosure.matches(":hover") && !disclosure.contains(document.activeElement)) {
          setContributorDisclosure(disclosure, false, false);
        }
      }, 80);
    }

    disclosure.addEventListener("pointerenter", function () { open(false); });
    disclosure.addEventListener("pointerleave", closeIfIdle);
    disclosure.addEventListener("focusin", function () {
      open(disclosure.getAttribute("data-pinned") === "true");
    });
    disclosure.addEventListener("focusout", closeIfIdle);
    trigger.addEventListener("click", function (event) {
      event.stopPropagation();
      var pinned = disclosure.getAttribute("data-pinned") === "true";
      if (pinned) setContributorDisclosure(disclosure, false, false);
      else open(true);
    });
    disclosure.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      trigger.focus();
      setContributorDisclosure(disclosure, false, false);
    });
  }

  function renderContributor(resource, index) {
    var contributor = approvedContributor(resource);
    if (!contributor) return null;
    var name = contributor.name.trim();
    var contributorUrl = safeUrl(contributor.url || "");
    var message = contributorMessage(contributor);
    var wrapper = document.createElement("div");
    wrapper.className = "resource-contributor";

    var credit = document.createElement("p");
    credit.className = "resource-contributor-credit";
    var nameNode = contributorUrl ? document.createElement("a") : document.createElement("span");
    nameNode.textContent = name;
    if (contributorUrl) {
      nameNode.href = contributorUrl;
      nameNode.target = "_blank";
      nameNode.rel = "noopener noreferrer ugc";
    }
    fillTemplate(credit, translate("resources.contributor.attribution", "Suggested by {name}"), "{name}", nameNode);
    wrapper.appendChild(credit);

    if (message) {
      var disclosure = document.createElement("div");
      disclosure.className = "contributor-disclosure";
      disclosure.setAttribute("data-contributor-disclosure", "");
      disclosure.setAttribute("data-pinned", "false");
      var panelId = "contributor-note-" + String(resource.id || index).replace(/[^a-zA-Z0-9_-]/g, "-");
      var trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "contributor-trigger";
      trigger.setAttribute("data-contributor-trigger", "");
      trigger.setAttribute("aria-controls", panelId);
      trigger.setAttribute("aria-expanded", "false");
      trigger.setAttribute("aria-label", translate("resources.contributor.trigger", "Contributor details for {name}").replace("{name}", name));
      var triggerMark = document.createElement("span");
      triggerMark.setAttribute("aria-hidden", "true");
      triggerMark.textContent = "✦";
      var triggerLabel = document.createElement("span");
      triggerLabel.textContent = translate("resources.contributor.messageLabel", "Contributor note");
      trigger.append(triggerMark, triggerLabel);

      var panel = document.createElement("div");
      panel.className = "contributor-panel";
      panel.id = panelId;
      panel.hidden = true;
      panel.setAttribute("data-contributor-panel", "");
      panel.setAttribute("role", "group");
      panel.setAttribute("aria-label", translate("resources.contributor.messageHeading", "A note from {name}").replace("{name}", name));
      var note = document.createElement("p");
      note.textContent = message;
      var messageLanguage = contributor.language || (contributor.message && contributor.message.language);
      if (messageLanguage && LANGUAGES.concat(["und"]).indexOf(String(messageLanguage)) >= 0) note.lang = String(messageLanguage);
      panel.appendChild(note);
      if (contributorUrl) {
        var visit = document.createElement("a");
        visit.href = contributorUrl;
        visit.target = "_blank";
        visit.rel = "noopener noreferrer ugc";
        visit.textContent = translate("resources.contributor.visitLink", "Visit contributor page") + " ↗";
        panel.appendChild(visit);
      }
      disclosure.append(trigger, panel);
      wrapper.appendChild(disclosure);
      setupContributorDisclosure(disclosure);
    }
    return wrapper;
  }

  function renderRandomControls(matched) {
    var button = bySelector("[data-random-resource]");
    var label = bySelector("[data-random-resource-label]");
    var status = bySelector("[data-random-status]");
    var selected = matched.find(function (resource) { return String(resource.id || "") === state.randomPickId; });
    if (state.randomPickId && !selected) state.randomPickId = "";
    if (button) {
      button.disabled = matched.length === 0;
      button.setAttribute("aria-label", translate("resources.random.ariaLabel", "Choose a random resource from the current results"));
    }
    if (label) {
      label.textContent = state.randomPickId
        ? translate("resources.random.buttonAgain", "Show another")
        : translate("resources.random.button", "Show a random resource");
    }
    if (status) {
      if (selected) {
        status.textContent = translate("resources.random.status", "Random resource selected: {title}")
          .replace("{title}", resourceTitle(selected));
      } else {
        status.textContent = matched.length ? "" : translate("resources.random.empty", "No resources are available for the current filters.");
      }
    }
  }

  function renderResources() {
    var root = bySelector("[data-resource-grid]");
    if (!root) return;
    root.textContent = "";
    var matched = matchingResources();
    matched.forEach(function (resource, index) {
      var id = String(resource.id || "resource-" + index);
      var picked = id === state.randomPickId;
      var card = document.createElement("article");
      card.className = "resource-card";
      card.setAttribute("data-resource-id", id);
      if (picked) {
        card.classList.add("is-random-pick");
        card.setAttribute("tabindex", "-1");
      }

      var top = document.createElement("div");
      top.className = "resource-card-top";
      var meta = document.createElement("div");
      meta.className = "resource-card-meta";
      var type = document.createElement("span");
      type.className = "resource-type";
      var rawType = String(resource.type || "resource");
      type.textContent = resourceTypeLabel(rawType, false);
      meta.appendChild(type);
      if (picked) {
        var pickBadge = document.createElement("span");
        pickBadge.className = "random-pick-badge";
        pickBadge.textContent = translate("resources.random.badge", "Random pick");
        meta.appendChild(pickBadge);
      }
      var language = document.createElement("span");
      language.className = "resource-language";
      language.textContent = Array.isArray(resource.language) ? resource.language.join(" · ").toUpperCase() : String(resource.language || "multi").toUpperCase();
      top.append(meta, language);

      var title = document.createElement("h3");
      title.textContent = resourceTitle(resource);
      var description = document.createElement("p");
      description.textContent = resourceDescription(resource);

      var tags = document.createElement("ul");
      tags.className = "resource-tags";
      (resource.tags || []).slice(0, 4).forEach(function (tag) {
        var item = document.createElement("li");
        item.textContent = String(tag).replace(/-/g, " ");
        tags.appendChild(item);
      });

      var href = resourceLink(resource);
      var link = document.createElement("a");
      link.className = "resource-link";
      link.href = href || "#resources";
      if (!href) {
        link.setAttribute("aria-disabled", "true");
        link.setAttribute("tabindex", "-1");
        link.addEventListener("click", function (event) { event.preventDefault(); });
      }
      if (resource.url || /^https?:/i.test(href)) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
      var access = resource.access || (resource.url ? "external" : "local");
      var labelKey = access === "github"
        ? "resources.openGitHub"
        : (access === "catalog" || String(resource.type).indexOf("catalog") >= 0
          ? "resources.viewCatalog"
          : (resource.url ? "resources.openExternal" : "resources.openLocal"));
      var linkLabel = document.createElement("span");
      linkLabel.textContent = translate(labelKey, access === "github" ? "Open on GitHub" : (resource.url ? "Open resource" : "Open local source"));
      var arrow = document.createElement("span");
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = resource.url ? "↗" : "→";
      link.append(linkLabel, arrow);

      card.append(top, title, description, tags);
      var contributor = renderContributor(resource, index);
      if (contributor) card.appendChild(contributor);
      card.appendChild(link);
      root.appendChild(card);
    });

    var count = bySelector("[data-resource-count]");
    if (count) count.textContent = replaceCount(translate("resources.count", "{count} resources"), matched.length);
    var empty = bySelector("[data-resource-empty]");
    if (empty) empty.hidden = matched.length !== 0;
    renderRandomControls(matched);
  }

  function renderStorageNotice() {
    var note = bySelector("[data-storage-note]");
    if (!note) return;
    note.textContent = state.storageAvailable
      ? translate("storage.local", "Local test mode: pending suggestions stay in this browser and at this file location.")
      : translate("storage.session", "Session-only mode: browser storage is unavailable, so pending entries disappear when this page closes.");

    var contactNote = bySelector("[data-contact-storage-note]");
    if (contactNote) {
      contactNote.textContent = state.storageAvailable
        ? translate("contact.storageLocal", "Local test mode: saved messages remain in this browser and are not transmitted.")
        : translate("contact.storageSession", "Session-only mode: browser storage is unavailable, so the message disappears when this page closes.");
    }
  }

  function renderResourceTypeControls() {
    var filter = bySelector("[data-resource-type-filter]");
    if (filter) {
      filter.textContent = "";
      var allOption = document.createElement("option");
      allOption.value = "all";
      allOption.textContent = translate("resources.allTypes", "All types");
      filter.appendChild(allOption);
      resourceTypeGroups().forEach(function (group) {
        var option = document.createElement("option");
        option.value = group.id;
        option.textContent = resourceTypeLabel(group.id, true);
        filter.appendChild(option);
      });
      filter.value = state.typeFilter;
    }

    var suggestionType = bySelector("[data-suggestion-type]");
    if (suggestionType) {
      var selected = suggestionType.value;
      suggestionType.textContent = "";
      var choose = document.createElement("option");
      choose.value = "";
      choose.textContent = translate("suggest.chooseType", "Choose a type");
      suggestionType.appendChild(choose);
      resourceSubmissionTypes().forEach(function (type) {
        var option = document.createElement("option");
        option.value = type;
        option.textContent = resourceTypeLabel(type, resourceTypeGroups().some(function (group) { return group.id === type; }));
        suggestionType.appendChild(option);
      });
      suggestionType.value = resourceSubmissionTypes().indexOf(selected) >= 0 ? selected : "";
    }
  }

  function setupResourceControls() {
    var search = bySelector("[data-resource-search]");
    var typeFilter = bySelector("[data-resource-type-filter]");
    if (search) {
      search.addEventListener("input", function () {
        state.search = search.value.trim();
        clearRandomPick();
        renderResources();
      });
    }
    all("[data-resource-filter]").forEach(function (button) {
      button.addEventListener("click", function () {
        state.filter = button.getAttribute("data-resource-filter");
        clearRandomPick();
        all("[data-resource-filter]").forEach(function (item) {
          var active = item === button;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-pressed", String(active));
        });
        renderResources();
      });
    });
    if (typeFilter) {
      typeFilter.addEventListener("change", function () {
        state.typeFilter = typeFilter.value;
        clearRandomPick();
        renderResources();
      });
    }
    var clear = bySelector("[data-clear-filters]");
    if (clear) {
      clear.addEventListener("click", function () {
        state.filter = "all";
        state.typeFilter = "all";
        state.search = "";
        clearRandomPick();
        if (search) search.value = "";
        if (typeFilter) typeFilter.value = "all";
        all("[data-resource-filter]").forEach(function (item) {
          var active = item.getAttribute("data-resource-filter") === "all";
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-pressed", String(active));
        });
        renderResources();
        if (search) search.focus();
      });
    }
    document.addEventListener("click", function (event) {
      if (!event.target.closest || !event.target.closest("[data-contributor-disclosure]")) {
        closeContributorDisclosures();
      }
    });
  }

  function setupRandomResource() {
    var button = bySelector("[data-random-resource]");
    if (!button) return;
    button.addEventListener("click", function () {
      var candidates = matchingResources();
      var picked = pickResource(candidates, Math.random(), state.lastRandomPickId);
      if (!picked) {
        renderRandomControls(candidates);
        return;
      }
      state.randomPickId = String(picked.id || "");
      state.lastRandomPickId = state.randomPickId;
      renderResources();
      window.setTimeout(function () {
        var card = all("[data-resource-id]").find(function (item) {
          return item.getAttribute("data-resource-id") === state.randomPickId;
        });
        if (!card) return;
        card.focus({ preventScroll: true });
        var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        card.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
      }, 0);
    });
  }

  function markInvalid(element, invalid) {
    if (!element) return;
    if (invalid) element.setAttribute("aria-invalid", "true");
    else element.removeAttribute("aria-invalid");
  }

  function syncContributorFields(form, clearWhenHidden) {
    var optIn = form && form.elements.contributorOptIn;
    var fields = bySelector("[data-contributor-fields]", form);
    if (!optIn || !fields) return;
    var visible = optIn.checked;
    fields.hidden = !visible;
    fields.disabled = !visible;
    optIn.setAttribute("aria-expanded", String(visible));
    form.elements.contributorName.required = visible;
    if (!visible && clearWhenHidden) {
      ["contributorName", "contributorUrl", "contributorMessage"].forEach(function (name) {
        var field = form.elements[name];
        if (!field) return;
        field.value = "";
        markInvalid(field, false);
      });
    }
  }

  function setupSuggestionForm() {
    var form = bySelector("[data-suggestion-form]");
    var status = bySelector("[data-suggestion-status]");
    if (!form) return;
    var optIn = form.elements.contributorOptIn;
    if (optIn) {
      optIn.addEventListener("change", function () { syncContributorFields(form, true); });
      syncContributorFields(form, false);
    }
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var fields = form.elements;
      var title = fields.title.value.trim();
      var pillar = fields.pillar.value;
      var type = fields.type.value;
      var description = fields.description.value.trim();
      var email = fields.email.value.trim();
      var rawUrl = fields.url.value.trim();
      var url = safeUrl(rawUrl);
      var contributorOptIn = Boolean(fields.contributorOptIn && fields.contributorOptIn.checked);
      var contributorName = contributorOptIn ? fields.contributorName.value.trim() : "";
      var rawContributorUrl = contributorOptIn ? fields.contributorUrl.value.trim() : "";
      var contributorUrl = safeUrl(rawContributorUrl);
      var contributorMessage = contributorOptIn ? fields.contributorMessage.value.trim() : "";
      var invalid = [];

      markInvalid(fields.title, !title);
      markInvalid(fields.pillar, !pillar);
      markInvalid(fields.type, !type);
      markInvalid(fields.description, !description);
      markInvalid(fields.url, Boolean(rawUrl && !url));
      markInvalid(fields.email, Boolean(email && !fields.email.checkValidity()));
      markInvalid(fields.contributorName, Boolean(contributorOptIn && !contributorName));
      markInvalid(fields.contributorUrl, Boolean(contributorOptIn && rawContributorUrl && !contributorUrl));
      if (!title) invalid.push(fields.title);
      if (!pillar) invalid.push(fields.pillar);
      if (!type) invalid.push(fields.type);
      if (!description) invalid.push(fields.description);
      if (rawUrl && !url) invalid.push(fields.url);
      if (email && !fields.email.checkValidity()) invalid.push(fields.email);
      if (contributorOptIn && !contributorName) invalid.push(fields.contributorName);
      if (contributorOptIn && rawContributorUrl && !contributorUrl) invalid.push(fields.contributorUrl);

      if (invalid.length) {
        if (invalid[0] === fields.contributorName) {
          status.textContent = translate("suggest.contributor.nameRequired", "Enter a display name to enable public attribution.");
        } else if (invalid[0] === fields.contributorUrl) {
          status.textContent = translate("suggest.contributor.linkInvalid", "Use a valid http or https URL.");
        } else {
          status.textContent = translate("suggest.invalid", "Complete the required fields and use a valid http or https URL.");
        }
        invalid[0].focus();
        return;
      }

      var createdAt = new Date().toISOString();
      var record = {
        id: makeId("suggestion"),
        status: "pending",
        language: state.language,
        createdAt: createdAt,
        title: title,
        pillar: pillar,
        type: type,
        description: description,
        url: url || null,
        tags: fields.tags.value.split(",").map(function (tag) { return tag.trim(); }).filter(Boolean),
        whyUseful: fields.why.value.trim() || null,
        email: email || null,
        contributorRequest: contributorOptIn ? {
          optedIn: true,
          name: contributorName,
          url: contributorUrl || null,
          message: contributorMessage || null,
          language: state.language,
          consentedAt: createdAt
        } : {
          optedIn: false
        }
      };
      appendRecord(STORAGE_KEYS.suggestions, record);
      form.reset();
      syncContributorFields(form, true);
      status.textContent = state.storageAvailable
        ? translate("suggest.success", "Saved as pending on this device. It has not been published.")
        : translate("suggest.successSession", "Saved for this session as pending. It has not been published.");
      showToast(status.textContent);
    });
  }

  function setupContactForm() {
    var form = bySelector("[data-contact-form]");
    var status = bySelector("[data-contact-status]");
    if (!form) return;

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var fields = form.elements;
      var name = fields.name.value.trim();
      var email = fields.email.value.trim();
      var reason = fields.reason.value;
      var message = fields.message.value.trim();
      var invalid = [];

      markInvalid(fields.name, !name);
      markInvalid(fields.email, !email || !fields.email.checkValidity());
      markInvalid(fields.reason, !reason);
      markInvalid(fields.message, !message);
      if (!name) invalid.push(fields.name);
      if (!email || !fields.email.checkValidity()) invalid.push(fields.email);
      if (!reason) invalid.push(fields.reason);
      if (!message) invalid.push(fields.message);

      if (invalid.length) {
        status.textContent = translate("contact.invalid", "Complete the required fields and enter a valid email address.");
        invalid[0].focus();
        return;
      }

      appendRecord(STORAGE_KEYS.contactMessages, {
        id: makeId("contact"),
        status: "pending",
        delivery: "local-only",
        sent: false,
        language: state.language,
        createdAt: new Date().toISOString(),
        name: name,
        email: email,
        reason: reason,
        organization: fields.organization.value.trim() || null,
        message: message
      });
      form.reset();
      status.textContent = state.storageAvailable
        ? translate("contact.successLocal", "Saved locally for testing. This message has not been sent.")
        : translate("contact.successSession", "Saved for this session only. This message has not been sent and will disappear when the page closes.");
      showToast(status.textContent);
    });
  }

  function showAssessmentView(view) {
    var intro = bySelector("[data-assessment-intro]");
    var quiz = bySelector("[data-quiz]");
    var results = bySelector("[data-results]");
    if (intro) intro.hidden = view !== "intro";
    if (quiz) quiz.hidden = view !== "quiz";
    if (results) results.hidden = view !== "results";
  }

  function renderQuestion() {
    var questions = dataQuestions();
    if (!questions.length) return;
    var index = Math.max(0, Math.min(state.currentQuestion, questions.length - 1));
    state.currentQuestion = index;
    var question = questions[index];
    var id = questionId(question, index);
    var domain = questionDomain(question);

    var domainLabel = bySelector("[data-domain-label]");
    var questionCount = bySelector("[data-question-count]");
    var progressCopy = bySelector("[data-progress-copy]");
    var progress = bySelector("[data-progress]");
    var questionTextNode = bySelector("[data-question-text]");
    var options = bySelector("[data-scale-options]");
    var previous = bySelector("[data-previous-question]");
    var next = bySelector("[data-next-question]");
    var error = bySelector("[data-quiz-error]");
    var percent = Math.round(((index + 1) / questions.length) * 100);

    if (domainLabel) domainLabel.textContent = domainName(domain, false);
    if (questionCount) questionCount.textContent = String(index + 1) + " / " + String(questions.length);
    if (progressCopy) progressCopy.textContent = replaceCount(translate("assessment.progress", "{count}% complete"), percent);
    if (progress) {
      progress.setAttribute("aria-valuenow", String(index + 1));
      progress.setAttribute("aria-label", translate("assessment.questionProgress", "Question {current} of {total}")
        .replace("{current}", String(index + 1))
        .replace("{total}", String(questions.length)));
      var progressBar = bySelector("span", progress);
      if (progressBar) progressBar.style.width = percent + "%";
    }
    if (questionTextNode) questionTextNode.textContent = questionText(question, index);
    if (previous) previous.disabled = index === 0;
    if (next) next.textContent = index === questions.length - 1
      ? translate("assessment.finish", "See my profile")
      : translate("assessment.next", "Next question");
    if (error) {
      error.textContent = "";
      error.hidden = true;
    }

    if (options) {
      options.textContent = "";
      for (var value = 1; value <= 5; value += 1) {
        var wrapper = document.createElement("div");
        wrapper.className = "scale-option";
        var input = document.createElement("input");
        input.type = "radio";
        input.name = "response";
        input.id = "response-" + value;
        input.value = String(value);
        input.checked = Number(state.answers[id]) === value;
        var label = document.createElement("label");
        label.setAttribute("for", input.id);
        var number = document.createElement("span");
        number.className = "scale-value";
        number.textContent = String(value);
        var labelText = document.createElement("span");
        labelText.className = "scale-label";
        labelText.textContent = scaleLabel(value);
        label.append(number, labelText);
        wrapper.append(input, label);
        options.appendChild(wrapper);
      }
    }
  }

  function selectedResponse() {
    var selected = bySelector('input[name="response"]:checked');
    return selected ? Number(selected.value) : 0;
  }

  function saveCurrentResponse() {
    var questions = dataQuestions();
    var question = questions[state.currentQuestion];
    var response = selectedResponse();
    if (!question || !response) return false;
    state.answers[questionId(question, state.currentQuestion)] = response;
    return true;
  }

  function scoreByDomain() {
    var result = { physical: 0, intellectual: 0, existential: 0 };
    dataQuestions().forEach(function (question, index) {
      var id = questionId(question, index);
      result[questionDomain(question)] += Number(state.answers[id] || 0);
    });
    return result;
  }

  function lowestTopics() {
    var questions = dataQuestions();
    var ranked = questions.map(function (question, index) {
      return {
        question: question,
        index: index,
        id: questionId(question, index),
        domain: questionDomain(question),
        value: Number(state.answers[questionId(question, index)] || 0)
      };
    }).sort(function (a, b) {
      return a.value - b.value || a.index - b.index;
    });

    var selected = [];
    ["physical", "intellectual", "existential"].forEach(function (domain) {
      var item = ranked.find(function (candidate) { return candidate.domain === domain; });
      if (item) selected.push(item);
    });
    ranked.some(function (item) {
      if (!selected.some(function (candidate) { return candidate.id === item.id; })) selected.push(item);
      return selected.length >= 4;
    });
    return selected;
  }

  function mappingFor(id) {
    var mappings = dataMappings();
    return mappings[id] || mappings[String(id).replace(/^(physical|intellectual|existential)-0/, "$1-")] || {};
  }

  function mappingText(mapping, kind, fallback) {
    var direct = mapping[kind] || mapping[kind + "Text"] || mapping[kind + "Label"];
    var text = localized(direct);
    if (text) return text;
    var key = mapping[kind + "Key"];
    if (key) {
      if (kind === "patch") {
        var patch = getPath(LOCALES[state.language], "recommendations.patches." + key) || getPath(LOCALES.en, "recommendations.patches." + key);
        if (patch && typeof patch.action === "string") return patch.action;
      }
      return translate((kind === "patch" ? "recommendations.patches." : "topics.") + key, translate(key, fallback));
    }
    return fallback;
  }

  function relevantResources(mapping, domain) {
    var tags = mapping.resourceTags || mapping.tags || [];
    if (!Array.isArray(tags)) tags = [tags];
    return dataResources().map(function (resource, index) {
      var resourceTags = resource.tags || [];
      var overlap = resourceTags.filter(function (tag) { return tags.indexOf(tag) >= 0; }).length;
      var sameDomain = resource.pillar === domain ? 1 : 0;
      return { resource: resource, rank: overlap * 10 + sameDomain, index: index };
    }).filter(function (item) {
      return item.rank > 0;
    }).sort(function (a, b) {
      return b.rank - a.rank || a.index - b.index;
    }).slice(0, 2).map(function (item) { return item.resource; });
  }

  function renderResults() {
    var scores = scoreByDomain();
    var scoreRoot = bySelector("[data-score-grid]");
    if (scoreRoot) {
      scoreRoot.textContent = "";
      ["physical", "intellectual", "existential"].forEach(function (domain) {
        var domainQuestionCount = dataQuestions().filter(function (question) { return questionDomain(question) === domain; }).length || 1;
        var meanScore = scores[domain] / domainQuestionCount;
        var card = document.createElement("article");
        card.className = "score-card";
        card.setAttribute("data-domain", domain);
        var top = document.createElement("div");
        top.className = "score-card-top";
        var heading = document.createElement("h4");
        heading.textContent = domainName(domain, false);
        var value = document.createElement("div");
        value.className = "score-value";
        value.textContent = meanScore.toFixed(1);
        var max = document.createElement("small");
        max.textContent = " / 5";
        value.appendChild(max);
        top.append(heading, value);
        var bar = document.createElement("div");
        bar.className = "score-bar";
        var fill = document.createElement("span");
        fill.style.width = Math.round((meanScore / 5) * 100) + "%";
        bar.appendChild(fill);
        var note = document.createElement("p");
        note.textContent = translate("results.scoreNote", "Average response · a reflection signal, not an awareness score");
        card.append(top, bar, note);
        scoreRoot.appendChild(card);
      });
    }

    var recommendationRoot = bySelector("[data-recommendations]");
    if (recommendationRoot) {
      recommendationRoot.textContent = "";
      lowestTopics().forEach(function (ranked) {
        var mapping = mappingFor(ranked.id);
        var card = document.createElement("article");
        card.className = "recommendation-card";
        var chip = document.createElement("span");
        chip.className = "domain-chip";
        chip.textContent = domainName(ranked.domain, false);
        var heading = document.createElement("h5");
        heading.textContent = mappingText(mapping, "topic", translate("results.exploreArea", "An area to explore"));
        var patch = document.createElement("p");
        patch.textContent = mappingText(mapping, "patch", translate("results.defaultPatch", "Notice one signal for seven days, try one small change, and review what you learn."));
        card.append(chip, heading, patch);

        var related = relevantResources(mapping, ranked.domain);
        if (related.length) {
          var links = document.createElement("div");
          links.className = "recommendation-links";
          related.forEach(function (resource) {
            var link = document.createElement("a");
            var href = resourceLink(resource);
            link.href = href || "#resources";
            if (!href) {
              link.setAttribute("aria-disabled", "true");
              link.setAttribute("tabindex", "-1");
              link.addEventListener("click", function (event) { event.preventDefault(); });
            }
            if (resource.url && href) {
              link.target = "_blank";
              link.rel = "noopener noreferrer";
            }
            link.textContent = resourceTitle(resource) + " →";
            links.appendChild(link);
          });
          card.appendChild(links);
        }
        recommendationRoot.appendChild(card);
      });
    }
  }

  function setupAssessment() {
    var start = bySelector("[data-start-assessment]");
    var optionalOpen = bySelector("[data-open-reflection]");
    var form = bySelector("[data-question-form]");
    var previous = bySelector("[data-previous-question]");
    var restart = bySelector("[data-restart-assessment]");
    if (start) {
      start.addEventListener("click", function () {
        showReflectionSection();
        state.currentQuestion = 0;
        state.answers = Object.create(null);
        showAssessmentView("quiz");
        renderQuestion();
        var legend = bySelector("[data-question-text]");
        if (legend) legend.focus && legend.focus();
      });
    }
    if (optionalOpen) {
      optionalOpen.addEventListener("click", function () {
        showReflectionSection();
        window.location.hash = "#test";
        var intro = bySelector("[data-assessment-intro]");
        if (intro) intro.scrollIntoView({ block: "start" });
      });
    }
    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var error = bySelector("[data-quiz-error]");
        if (!saveCurrentResponse()) {
          if (error) {
            error.textContent = translate("assessment.answerRequired", "Choose one response before continuing.");
            error.hidden = false;
          }
          var first = bySelector('input[name="response"]');
          if (first) first.focus();
          return;
        }
        if (state.currentQuestion >= dataQuestions().length - 1) {
          renderResults();
          showAssessmentView("results");
          var title = bySelector("#results-title");
          if (title) title.focus();
          return;
        }
        state.currentQuestion += 1;
        renderQuestion();
        var currentLegend = bySelector("[data-question-text]");
        if (currentLegend) {
          currentLegend.focus({ preventScroll: true });
          currentLegend.scrollIntoView({ block: "center" });
        }
      });
    }
    if (previous) {
      previous.addEventListener("click", function () {
        var response = selectedResponse();
        var questions = dataQuestions();
        if (response && questions[state.currentQuestion]) {
          state.answers[questionId(questions[state.currentQuestion], state.currentQuestion)] = response;
        }
        state.currentQuestion = Math.max(0, state.currentQuestion - 1);
        renderQuestion();
        var previousLegend = bySelector("[data-question-text]");
        if (previousLegend) previousLegend.focus();
      });
    }
    if (restart) {
      restart.addEventListener("click", function () {
        showReflectionSection();
        state.currentQuestion = 0;
        state.answers = Object.create(null);
        showAssessmentView("intro");
        var intro = bySelector("[data-assessment-intro]");
        if (intro) intro.scrollIntoView({ block: "center" });
      });
    }

    document.addEventListener("keydown", function (event) {
      var quiz = bySelector("[data-quiz]");
      if (!quiz || quiz.hidden || event.metaKey || event.ctrlKey || event.altKey) return;
      var target = event.target;
      if (target && /INPUT|TEXTAREA|SELECT/.test(target.tagName) && target.type !== "radio") return;
      if (/^[1-5]$/.test(event.key)) {
        var input = bySelector("#response-" + event.key);
        if (input) {
          input.checked = true;
          input.focus();
        }
      }
    });
  }

  function setupDownloadForm() {
    var form = bySelector("[data-download-form]");
    var status = bySelector("[data-download-status]");
    var ready = bySelector("[data-download-ready]");
    if (!form) return;
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var email = form.elements.email.value.trim();
      markInvalid(form.elements.email, !email || !form.elements.email.checkValidity());
      if (!email || !form.elements.email.checkValidity()) {
        status.textContent = translate("download.invalid", "Enter a valid email address to unlock the local PDF.");
        form.elements.email.focus();
        return;
      }
      appendRecord(STORAGE_KEYS.leads, {
        email: email,
        language: state.language,
        createdAt: new Date().toISOString()
      });
      status.textContent = "";
      form.hidden = true;
      ready.hidden = false;
      var link = bySelector("a", ready);
      if (link) {
        link.focus();
      }
    });
  }

  function showToast(message) {
    var toast = bySelector("[data-toast]");
    if (!toast) return;
    window.clearTimeout(state.toastTimer);
    toast.textContent = message;
    toast.classList.add("is-visible");
    state.toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 4200);
  }

  function setLanguage(language, persist) {
    if (LANGUAGES.indexOf(language) < 0 || !LOCALES[language]) language = "en";
    state.language = language;
    if (persist) storeWrite(STORAGE_KEYS.language, language);
    applyTranslations();
    renderPillars();
    renderCycle();
    renderResourceTypeControls();
    renderResources();
    renderStorageNotice();
    if (!bySelector("[data-quiz]").hidden) renderQuestion();
    if (!bySelector("[data-results]").hidden) renderResults();
    var menuToggle = bySelector("[data-menu-toggle]");
    var menuLabel = menuToggle && bySelector("[data-menu-label]", menuToggle);
    if (menuLabel) {
      var menuKey = menuToggle.getAttribute("aria-expanded") === "true" ? "navigation.closeMenu" : "navigation.openMenu";
      menuLabel.setAttribute("data-i18n", menuKey);
      menuLabel.textContent = translate(menuKey, menuKey === "navigation.closeMenu" ? "Close menu" : "Open menu");
    }
  }

  function setupLanguageSwitcher() {
    all("[data-language]").forEach(function (button) {
      button.addEventListener("click", function () {
        setLanguage(button.getAttribute("data-language"), true);
      });
    });
  }

  function setupNavigation() {
    var header = bySelector("[data-header]");
    var toggle = bySelector("[data-menu-toggle]");
    var nav = bySelector("[data-nav]");
    function setMenuState(open) {
      if (!toggle || !nav) return;
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
      var label = bySelector("[data-menu-label]", toggle);
      if (label) {
        var key = open ? "navigation.closeMenu" : "navigation.openMenu";
        label.setAttribute("data-i18n", key);
        label.textContent = translate(key, open ? "Close menu" : "Open menu");
      }
    }
    function closeMenu() {
      setMenuState(false);
    }
    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        var open = toggle.getAttribute("aria-expanded") === "true";
        setMenuState(!open);
      });
      all("a", nav).forEach(function (link) { link.addEventListener("click", closeMenu); });
      document.addEventListener("keydown", function (event) {
        if (event.key !== "Escape" || toggle.getAttribute("aria-expanded") !== "true") return;
        event.preventDefault();
        closeMenu();
        toggle.focus();
      });
      document.addEventListener("click", function (event) {
        if (toggle.getAttribute("aria-expanded") !== "true") return;
        if (nav.contains(event.target) || toggle.contains(event.target)) return;
        closeMenu();
      });
    }

    window.addEventListener("scroll", function () {
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 15);
    }, { passive: true });

    function updateRoute(focus) {
      var hash = window.location.hash || "#home";
      if (hash === "#test") {
        showReflectionSection();
      }
      all("[data-nav] a").forEach(function (link) {
        if (link.getAttribute("href") === hash) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
      if (focus) {
        var target = document.getElementById(hash.slice(1));
        if (target) window.setTimeout(function () { target.focus({ preventScroll: true }); }, 120);
      }
    }
    window.addEventListener("hashchange", function () { updateRoute(true); closeMenu(); });
    updateRoute(Boolean(window.location.hash));
  }

  function init() {
    if (!DATA.assessment || !DATA.resources || !DATA.framework || !Object.keys(LOCALES).length) {
      showToast("The local content bundle is missing. Run the static data builder and reload this file.");
    }
    state.storageAvailable = storageProbe();
    var storedLanguage = storeRead(STORAGE_KEYS.language, "");
    var browserLanguage = String(navigator.language || "en").slice(0, 2).toLowerCase();
    var initialLanguage = LANGUAGES.indexOf(storedLanguage) >= 0 ? storedLanguage : (LANGUAGES.indexOf(browserLanguage) >= 0 ? browserLanguage : "en");

    setupLanguageSwitcher();
    setupNavigation();
    setupResourceControls();
    setupRandomResource();
    setupSuggestionForm();
    setupContactForm();
    setupAssessment();
    setupDownloadForm();
    if (window.location.hash !== "#test") {
      hideReflectionSection();
    } else {
      showReflectionSection();
    }
    var year = bySelector("[data-current-year]");
    if (year) year.textContent = String(new Date().getFullYear());
    setLanguage(initialLanguage, false);
    showAssessmentView("intro");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
}());
