let currentLang = "es";
let currentFilter = "all";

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

  // Actualiza parámetro en URL sin recargar (útil para copiar y enviar el link en ese idioma)
  const url = new URL(window.location);
  url.searchParams.set("lang", lang);
  window.history.replaceState({}, "", url);

  document.getElementById("btn-es").classList.toggle("active", lang === "es");
  document.getElementById("btn-en").classList.toggle("active", lang === "en");

  renderPortfolio();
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
      renderProjects();
      renderPortfolio();
    };
    filterBar.appendChild(btn);
  });

  renderProjects();

  // Services
  document.getElementById("services-title").textContent = data.servicesSection.title;
  const servicesGrid = document.getElementById("services-grid");
  servicesGrid.innerHTML = data.servicesSection.items
    .map(
      (s) => `
      <div class="service-card">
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

function renderProjects() {
  const data = PORTFOLIO_DATA[currentLang];
  const grid = document.getElementById("projects-grid");

  const filtered =
    currentFilter === "all"
      ? data.projects
      : data.projects.filter((p) => p.category === currentFilter);

  grid.innerHTML = filtered
    .map((project) => {
      const thumbHtml = project.image
        ? `<img src="${project.image}" alt="${project.title}" loading="lazy" />`
        : `<span class="project-placeholder">${project.title}</span>`;

      const liveLink = project.liveUrl
        ? `<a href="${project.liveUrl}" target="_blank" rel="noopener">${data.projectsSection.viewLive}</a>`
        : "";

      const repoLink = project.repoUrl
        ? `<a href="${project.repoUrl}" target="_blank" rel="noopener">${data.projectsSection.viewCode}</a>`
        : "";

      return `
        <article class="project-card">
          <div class="project-thumb">${thumbHtml}</div>
          <div class="project-body">
            <span class="project-category">${project.categoryLabel}</span>
            <h3>${project.title}</h3>
            <p>${project.description}</p>
            <div class="tech-tags">
              ${project.tags.map((t) => `<span class="tag">${t}</span>`).join("")}
            </div>
            ${liveLink || repoLink ? `<div class="project-links">${liveLink}${repoLink}</div>` : ""}
          </div>
        </article>
      `;
    })
    .join("");
}

document.addEventListener("DOMContentLoaded", () => {
  setLanguage(detectInitialLanguage());
});
