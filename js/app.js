let currentLang = "es";
let currentFilter = "all";
const carouselState = {};

function detectInitialLanguage() {
  const params = new URLSearchParams(window.location.search);
  const urlLang = params.get("lang");
  if (urlLang === "en" || urlLang === "es") return urlLang;

  const saved = localStorage.getItem("portfolio_lang");
  if (saved === "en" || saved === "es") return saved;

  return "es";
}

function setLanguage(lang) {
  currentLang = lang;
  localStorage.setItem("portfolio_lang", lang);
  document.documentElement.lang = lang;

  const url = new URL(window.location);
  url.searchParams.set("lang", lang);
  window.history.replaceState({}, "", url);

  document.getElementById("btn-es").classList.toggle("active", lang === "es");
  document.getElementById("btn-en").classList.toggle("active", lang === "en");

  renderPortfolio();
}

function getProjectImages(project) {
  if (Array.isArray(project.images) && project.images.length > 0) {
    return project.images.filter(Boolean);
  }
  // Compatibilidad por si quedó algún proyecto antiguo con "image"
  if (project.image) return [project.image];
  return [];
}

function changeSlide(projectIndex, step) {
  const project = PORTFOLIO_DATA.projects[projectIndex];
  const imgs = getProjectImages(project);
  if (imgs.length <= 1) return;

  const current = carouselState[projectIndex] || 0;
  const next = (current + step + imgs.length) % imgs.length;
  carouselState[projectIndex] = next;

  const thumb = document.querySelector(`[data-carousel="${projectIndex}"]`);
  if (!thumb) return;

  const imgEl = thumb.querySelector("img");
  const counterEl = thumb.querySelector(".carousel-counter");

  if (imgEl) imgEl.src = imgs[next];
  if (counterEl) counterEl.textContent = `${next + 1} / ${imgs.length}`;
}

function renderPortfolio() {
  const data = PORTFOLIO_DATA[currentLang];
  const { whatsappNumber, email, github } = PORTFOLIO_DATA.contact;

  // Navbar
  document.querySelector('[data-i18n="nav.projects"]').textContent = data.nav.projects;
  document.querySelector('[data-i18n="nav.services"]').textContent = data.nav.services;
  document.querySelector('[data-i18n="nav.about"]').textContent = data.nav.about;
  document.querySelector('[data-i18n="nav.contact"]').textContent = data.nav.contact;

  // Hero
  document.getElementById("hero-badge").textContent = data.hero.badge;
  document.getElementById("hero-title").textContent = data.hero.title;
  document.getElementById("hero-subtitle").textContent = data.hero.subtitle;
  document.getElementById("hero-cta-primary").textContent = data.hero.ctaPrimary;

  const waUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(data.hero.whatsappMessage)}`;
  const heroWa = document.getElementById("hero-whatsapp");
  heroWa.textContent = data.hero.ctaWhatsapp;
  heroWa.href = waUrl;

  // Projects Header & Filters
  document.getElementById("projects-title").textContent = data.projectsSection.title;
  document.getElementById("projects-subtitle").textContent = data.projectsSection.subtitle;

  const filterBar = document.getElementById("filter-bar");
  filterBar.innerHTML = "";
  Object.entries(data.projectsSection.categories).forEach(([key, label]) => {
    const btn = document.createElement("button");
    btn.className = `filter-btn ${currentFilter === key ? "active" : ""}`;
    btn.textContent = label;
    btn.onclick = () => {
      currentFilter = key;
      renderPortfolio();
    };
    filterBar.appendChild(btn);
  });

  renderProjects();

  // Services
  document.getElementById("services-title").textContent = data.servicesSection.title;
  document.getElementById("services-grid").innerHTML = data.servicesSection.items
    .map(
      (s, i) => `
      <div class="service-card">
        <span class="service-num">0${i + 1}</span>
        <h3>${s.title}</h3>
        <p>${s.description}</p>
      </div>
    `
    )
    .join("");

  // About
  document.getElementById("about-title").textContent = data.aboutSection.title;
  document.getElementById("about-text").textContent = data.aboutSection.text;
  document.getElementById("tech-stack").innerHTML = PORTFOLIO_DATA.stack
    .map((tech) => `<span class="tag">${tech}</span>`)
    .join("");

  // Contact
  document.getElementById("contact-title").textContent = data.contactSection.title;
  document.getElementById("contact-subtitle").textContent = data.contactSection.subtitle;
  document.getElementById("contact-links").innerHTML = `
    <a href="${waUrl}" target="_blank" rel="noopener" class="btn btn-primary">${data.contactSection.whatsappBtn}</a>
    <a href="mailto:${email}" class="btn btn-outline">${data.contactSection.emailBtn}</a>
    <a href="${github}" target="_blank" rel="noopener" class="btn btn-outline">${data.contactSection.githubBtn}</a>
  `;

  // Footer
  document.getElementById("footer-text").textContent = data.footer;
}

function buildProjectCard(project, projectIndex, isFeatured) {
  const labels = PORTFOLIO_DATA[currentLang].projectsSection;
  const text = project[currentLang];
  const imgs = getProjectImages(project);

  if (!carouselState[projectIndex] || carouselState[projectIndex] >= imgs.length) {
    carouselState[projectIndex] = 0;
  }
  const activeIdx = carouselState[projectIndex];

  let thumbHtml = `<span class="project-placeholder">${text.title}</span>`;
  if (imgs.length > 0) {
    const controlsHtml =
      imgs.length > 1
        ? `
          <button type="button" class="carousel-btn carousel-prev" aria-label="Anterior" onclick="changeSlide(${projectIndex}, -1)">‹</button>
          <button type="button" class="carousel-btn carousel-next" aria-label="Siguiente" onclick="changeSlide(${projectIndex}, 1)">›</button>
          <span class="carousel-counter">${activeIdx + 1} / ${imgs.length}</span>
        `
        : "";

    thumbHtml = `
      <img src="${imgs[activeIdx]}" alt="${text.title}" loading="lazy" />
      ${controlsHtml}
    `;
  }

  const liveLink = project.liveUrl
    ? `<a href="${project.liveUrl}" target="_blank" rel="noopener">${labels.viewLive}</a>`
    : "";

  const repoLink = project.repoUrl
    ? `<a href="${project.repoUrl}" target="_blank" rel="noopener">${labels.viewCode}</a>`
    : "";

  return `
    <article class="project-card ${isFeatured ? "is-featured" : ""}">
      <div class="project-thumb" data-carousel="${projectIndex}">${thumbHtml}</div>
      <div class="project-body">
        ${isFeatured ? `<span class="featured-badge">${labels.featuredTag || "DESTACADO"}</span>` : ""}
        <div class="project-meta">
          <span class="project-category">${text.categoryLabel}</span>
        </div>
        <h3>${text.title}</h3>
        <p>${text.description}</p>
        <div class="tech-tags">
          ${project.tags.map((t) => `<span class="tag">${t}</span>`).join("")}
        </div>
        ${liveLink || repoLink ? `<div class="project-links">${liveLink}${repoLink}</div>` : ""}
      </div>
    </article>
  `;
}

function renderProjects() {
  const featuredGrid = document.getElementById("featured-grid");
  const regularGrid = document.getElementById("projects-grid");

  const indexedProjects = PORTFOLIO_DATA.projects.map((p, idx) => ({ project: p, idx }));

  const filtered =
    currentFilter === "all"
      ? indexedProjects
      : indexedProjects.filter((item) => item.project.category === currentFilter);

  const featured = filtered.filter((item) => item.project.featured);
  const regular = filtered.filter((item) => !item.project.featured);

  featuredGrid.innerHTML = featured.map((item) => buildProjectCard(item.project, item.idx, true)).join("");
  regularGrid.innerHTML = regular.map((item) => buildProjectCard(item.project, item.idx, false)).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  setLanguage(detectInitialLanguage());
});
