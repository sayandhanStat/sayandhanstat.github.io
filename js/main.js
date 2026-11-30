"use strict";

const byId = (id) => document.getElementById(id);
const profileLinkLabels = {
  googleScholar: "Google Scholar",
  github: "GitHub",
  linkedin: "LinkedIn",
  orcid: "ORCID",
  cv: "CV"
};
const profileIconPaths = {
  googleScholar: "M12 0 0 9.5l4.83 3.94a9 9 0 0 1 14.34 0L24 9.5 12 0Zm0 10a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z",
  github: "M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.2 11.39.6.11.82-.26.82-.58v-2.23c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.74.08-.74 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.3.76-1.6-2.67-.31-5.47-1.34-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.17 0 0 1.01-.32 3.3 1.23a11.53 11.53 0 0 1 6 0c2.29-1.55 3.29-1.23 3.29-1.23.66 1.65.25 2.87.12 3.17.77.84 1.23 1.91 1.23 3.22 0 4.6-2.8 5.62-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.69.83.57C20.57 21.8 24 17.3 24 12 24 5.37 18.63 0 12 0Z",
  linkedin: "M22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0ZM7.12 20.45H3.56V9H7.12v11.45ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12Zm15.11 13.02h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05a3.74 3.74 0 0 1 3.37-1.85c3.6 0 4.27 2.37 4.27 5.46v6.28Z",
  orcid: "M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24ZM7.5 4.75a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3Zm-.84 3.64h1.68v10.06H6.66V8.39Zm4.12 0h3.84a5.03 5.03 0 1 1 0 10.06h-3.84V8.39Zm1.68 1.6v6.86h2.08a3.43 3.43 0 1 0 0-6.86h-2.08Z"
};
const resourceLabels = {
  paper: "Paper",
  code: "Code",
  website: "Website",
  supplementary: "Supplementary Material",
  slides: "Slides"
};
const statusLabels = {
  accepted: "Accepted",
  preprint: "Preprint",
  submitted: "Submitted",
  "in-progress": "In progress"
};

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function linkUrl(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const url = new URL(value, document.baseURI);
    if (["http:", "https:"].includes(url.protocol)) return url.href;
    if (location.protocol === "file:" && url.protocol === "file:") return url.href;
  } catch {
    return "";
  }
  return "";
}

function link(label, url, className) {
  const anchor = element("a", label, className);
  anchor.href = url;
  return anchor;
}

function profileLink(key, label, url) {
  const iconPath = profileIconPaths[key];
  if (!iconPath) return link(label, url, "profile-cv");

  const anchor = link("", url, "profile-icon");
  anchor.setAttribute("aria-label", label);
  anchor.title = label;
  const namespace = "http://www.w3.org/2000/svg";
  const icon = document.createElementNS(namespace, "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("aria-hidden", "true");
  icon.setAttribute("focusable", "false");
  const path = document.createElementNS(namespace, "path");
  path.setAttribute("d", iconPath);
  icon.append(path);
  anchor.append(icon);
  return anchor;
}

function appendLine(parent, label, value) {
  if (!value) return;
  const paragraph = element("p");
  paragraph.append(element("strong", label), " ", value);
  parent.append(paragraph);
}

async function readData(name) {
  const embedded = byId("preview-data");
  if (embedded) return JSON.parse(embedded.textContent)[name];

  const response = await fetch(`./data/${name}.json`, {
    cache: "no-store"
});
  if (!response.ok) throw new Error(`${name}.json returned HTTP ${response.status}`);
  return response.json();
}

function reportLoadError(error) {
  console.error(error);
  const notice = byId("load-error");
  notice.textContent = "Some site content could not load. Open the site over HTTP and check the data files.";
  notice.hidden = false;
}

function renderProfile(profile) {
  const { name, position, department, institution, location, email, photo, education, links } = profile;
  byId("profile-name").textContent = name;
  byId("profile-position").textContent = position;
  byId("profile-department").textContent = department;
  byId("profile-institution").textContent = institution;
  byId("profile-location").textContent = location ? `, ${location}` : "";
  byId("profile-previous").textContent = education.filter((item) => item.previous)
    .map((item) => `${item.degree}, ${item.institution}`).join(" · ");

  const image = byId("profile-image");
  image.alt = photo.alt || "";
  const photoUrl = linkUrl(photo.src);
  const fallbackSrc = image.src;
  if (photoUrl && photoUrl !== fallbackSrc) {
    image.addEventListener("error", () => {
      image.src = fallbackSrc;
      image.alt = "";
    }, { once: true });
    image.src = photoUrl;
  }

  if (email) {
    const emailLine = byId("profile-email");
    emailLine.append(link(email, `mailto:${email}`));
    emailLine.hidden = false;
  }

  for (const [key, label] of Object.entries(profileLinkLabels)) {
    const url = linkUrl(links[key]);
    if (!url) continue;
    byId("profile-links").append(profileLink(key, label, url));
  }

  const cvUrl = linkUrl(links.cv);
  if (cvUrl) {
    const navLink = byId("cv-nav");
    navLink.href = cvUrl;
    navLink.hidden = false;
  }

  const scholarUrl = linkUrl(links.googleScholar);
  if (scholarUrl) {
    const scholar = byId("scholar-note");
    scholar.append("Find my publications on ", link("Google Scholar", scholarUrl), ".");
    scholar.hidden = false;
  }
}

function renderAbout({ about, supervisor }) {
  const container = byId("about-content");
  const intro = element("p");

  const name = supervisor.name;
  const url = linkUrl(supervisor.url);

  if (name && about.intro.includes(name)) {
    const index = about.intro.indexOf(name);
    const highlighted = element("strong");

    highlighted.append(url ? link(name, url) : name);

    intro.append(
      about.intro.slice(0, index),
      highlighted,
      about.intro.slice(index + name.length)
    );
  } else {
    intro.textContent = about.intro;
  }

  container.append(intro, element("p", about.currentResearch));

  const list = element("ul");

  for (const { topic, question } of about.directions) {
    const item = element("li");
    item.append(element("strong", topic), ": ", question);
    list.append(item);
  }

  container.append(list, element("p", about.previousEducation));
}

function renderResources(parent, links = {}) {
  const resources = element("div", "", "entry-links");
  for (const [key, label] of Object.entries(resourceLabels)) {
    const url = linkUrl(links[key]);
    if (url) resources.append(link(label, url, "resource-link"));
  }
  if (resources.childElementCount) parent.append(resources);
}

function renderAuthors(authors, owner) {
  const line = element("p");
  authors.forEach((author, index) => {
    if (index) line.append(", ");
    const isOwner = author.isSiteOwner === true || author.name.trim() === owner.trim();
    line.append(isOwner ? element("strong", author.name) : author.name);
    if (author.equalContribution) line.append(element("sup", "‡", "author-note"));
    if (author.corresponding) line.append(element("sup", "*", "author-note"));
  });
  return line;
}

function publicationEntry(paper, owner) {
  const article = element("article", "", "publication");
  article.append(element("h3", paper.title));
  if (paper.authors?.length) article.append(renderAuthors(paper.authors, owner));

  const metadata = [paper.venue, paper.year, statusLabels[paper.status]].filter(Boolean);
  if (metadata.length) {
    const venue = element("p");
    venue.append(element("em", metadata.join(" · ")));
    article.append(venue);
  }
  renderResources(article, paper.links);

  if (paper.bibtex) {
    const citation = element("details", "", "citation");
    const codeBlock = element("pre");
    codeBlock.append(element("code", paper.bibtex));
    citation.append(element("summary", "BibTeX"), codeBlock);
    article.append(citation);
  }
  return article;
}

function renderPaperList(panel, papers, owner, emptyMessage) {
  if (!papers.length) {
    panel.replaceChildren(element("p", emptyMessage));
    return;
  }
  panel.replaceChildren(...papers.map((paper) => publicationEntry(paper, owner)));
}

function renderPublications(data, owner) {
  const papers = data.publications
    .filter((paper) => ["published", "accepted"].includes(paper.status) || data.includeUnpublished === true)
    .sort((a, b) => (b.year || 0) - (a.year || 0));
  const selected = papers.filter((paper) => paper.selected === true);
  renderPaperList(byId("papers-selected"), selected, owner, "No selected publications are listed yet.");
  renderPaperList(byId("papers-all"), papers, owner, "No publications are listed yet.");

  const authors = papers.flatMap((paper) => paper.authors || []);
  const legend = [];
  if (authors.some((author) => author.equalContribution)) legend.push("‡ indicates equal contribution.");
  if (authors.some((author) => author.corresponding)) legend.push("* indicates a corresponding author.");
  byId("contribution-note").textContent = legend.join(" ");
  byId("contribution-note").hidden = !legend.length;
}

function setupPublicationTabs() {
  const tabs = [...document.querySelectorAll('[role="tab"]')];

  function selectTab(active) {
    for (const tab of tabs) {
      const selected = tab === active;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      byId(tab.getAttribute("aria-controls")).hidden = !selected;
    }
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", (event) => {
      const target = {
        ArrowRight: (index + 1) % tabs.length,
        ArrowLeft: (index - 1 + tabs.length) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      selectTab(tabs[target]);
      tabs[target].focus();
    });
  });
}

function renderNews(entries) {
  const container = byId("news-content");
  if (!entries.length) {
    container.append(element("p", "No news items are listed yet."));
    return;
  }

  const monthYear = new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" });
  const list = element("ul", "", "news-list");
  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));
  for (const { date, description, url, linkLabel } of sorted) {
    const item = element("li");
    const stamp = element("time", monthYear.format(new Date(`${date}-01T00:00:00Z`)));
    stamp.dateTime = date;
    item.append(stamp, " – ", description);
    const href = linkUrl(url);
    if (href) item.append(" ", link(linkLabel || "Details", href));
    list.append(item);
  }
  container.append(list);
}

function renderProjects(projects) {
  const container = byId("projects-content");
  for (const project of projects) {
    const entry = element("article", "", "project");
    entry.append(element("h3", project.name));
    if (project.description) entry.append(element("p", project.description));
    renderResources(entry, project.links);
    container.append(entry);
  }
  byId("research-projects").hidden = false;
  byId("projects-nav").hidden = false;
}

function renderSimpleSection(sectionId, contentId, entries) {
  const container = byId(contentId);
  if (entries.length) {
    const list = element("ul");
    for (const { title, details, url } of entries) {
      const item = element("li");
      const href = linkUrl(url);
      item.append(href ? link(title, href) : element("strong", title));
      if (details) item.append(" · ", details);
      list.append(item);
    }
    container.append(list);
  } else {
    container.append(element("p", "No entries are listed yet."));
  }
  byId(sectionId).hidden = false;
}

function renderReadingList(groups) {
  const container = byId("reading-content");
  if (!groups.length) container.append(element("p", "No readings are listed yet."));
  for (const { year, items } of [...groups].sort((a, b) => b.year - a.year)) {
    const group = element("div");
    const list = element("ol", "", "reading-list");
    for (const { title, author, url } of items) {
      const item = element("li");
      const href = linkUrl(url);
      item.append(href ? link(title, href) : title);
      if (author) item.append(" by ", author);
      list.append(item);
    }
    group.append(element("h3", String(year), "reading-year"), list);
    container.append(group);
  }
  byId("reading-list").hidden = false;
  byId("reading-nav").hidden = false;
}

async function initialize() {
  setupPublicationTabs();

  const profileRequest = readData("profile").catch(reportLoadError);
  const papersRequest = readData("publications").catch(reportLoadError);
  const newsRequest = readData("news").then(renderNews).catch(reportLoadError);

  const profile = await profileRequest;
  if (profile) {
    renderProfile(profile);
    renderAbout(profile);

    if (profile.sections.education) {
      const education = profile.education.map(({ degree, institution, dates, url }) => ({
        title: degree,
        details: [institution, dates].filter(Boolean).join(" · "),
        url
      }));
      renderSimpleSection("education", "education-content", education);
    }
    if (profile.sections.teaching) {
      renderSimpleSection("teaching", "teaching-content", profile.teaching);
    }
    if (profile.sections.academicActivities) {
      renderSimpleSection("academic-activities", "activities-content", profile.academicActivities);
    }
    if (profile.sections.readingList) {
      await readData("reading-list").then(renderReadingList).catch(reportLoadError);
    }
  }

  const bibliography = await papersRequest;
  if (bibliography) {
    renderPublications(bibliography, profile?.name || byId("profile-name").textContent);
    if (profile?.sections.researchProjects) renderProjects(bibliography.projects);
  }

  await newsRequest;
}

initialize().catch(reportLoadError);
