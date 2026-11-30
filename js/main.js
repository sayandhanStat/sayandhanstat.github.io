"use strict";

const byId = (id) => document.getElementById(id);
const profileLinkLabels = {
  googleScholar: "Google Scholar",
  github: "GitHub",
  orcid: "ORCID",
  linkedin: "LinkedIn",
  cv: "CV"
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

function appendLine(parent, label, value) {
  if (!value) return;
  const paragraph = element("p");
  paragraph.append(element("strong", label), " ", value);
  parent.append(paragraph);
}

async function readData(name) {
  const embedded = byId("preview-data");
  if (embedded) return JSON.parse(embedded.textContent)[name];

  const response = await fetch(`./data/${name}.json`);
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
    const className = key === "cv" ? "profile-cv" : "";
    byId("profile-links").append(link(label, url, className));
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
  const intro = element("p", about.intro);
  if (supervisor.name) {
    const url = linkUrl(supervisor.url);
    intro.append(" My Ph.D. supervisor is ", url ? link(supervisor.name, url) : supervisor.name, ".");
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
