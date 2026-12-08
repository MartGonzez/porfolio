const FALLBACK_DATA = {
  contact: {
    whatsappNumber: "56946194626",
    email: "Martgonzez@gmail.com",
    github: "https://github.com/MartGonzez"
  },
  stack: [
    "JavaScript (ES6+)", "React", "HTML5 & CSS3", "Tailwind CSS",
    "Astro", "Firebase", "C#", "Git & GitHub", "Vercel"
  ],
  projects: [],
  es: {
    nav: { projects: "Proyectos", services: "Servicios", about: "Sobre mí", contact: "Contacto" },
    hero: {
      badge: "Disponible para desarrollo a medida y proyectos freelance",
      title: "Martín Garriga. Desarrollo sistemas web y apps para negocios reales.",
      subtitle: "Desarrollador Full-Stack especializado en plataformas de gestión (SaaS), sitios comerciales y herramientas web listas para operar.",
      ctaPrimary: "Explorar proyectos",
      ctaWhatsapp: "Contactar por WhatsApp",
      whatsappMessage: "Hola Martín, vi tu portafolio y me gustaría conversar sobre un proyecto."
    },
    projectsSection: {
      title: "Proyectos",
      subtitle: "Sistemas en producción, plataformas SaaS y aplicaciones web.",
      featuredTag: "DESTACADO",
      categories: { all: "Todos", saas: "Sistemas y SaaS", web: "Webs Comerciales", apps: "Apps y Utilidades" },
      viewLive: "Visitar sitio →",
      viewCode: "Repositorio"
    },
    servicesSection: { title: "Servicios", items: [] },
    aboutSection: { title: "Sobre mí", text: "" },
    contactSection: { title: "¿Conversamos sobre tu proyecto?", subtitle: "", whatsappBtn: "Escribir por WhatsApp", emailBtn: "Enviar Correo", githubBtn: "GitHub" },
    footer: "© 2026 Martín Garriga González"
  },
  en: {
    nav: { projects: "Projects", services: "Services", about: "About", contact: "Contact" },
    hero: {
      badge: "Available for custom software & freelance projects",
      title: "Martín Garriga. I build web systems and apps for real-world businesses.",
      subtitle: "Full-Stack Developer focused on management platforms (SaaS), commercial websites, and practical web tools.",
      ctaPrimary: "Explore projects",
      ctaWhatsapp: "Chat on WhatsApp",
      whatsappMessage: "Hi Martín, I saw your portfolio and would like to discuss a project."
    },
    projectsSection: {
      title: "Projects",
      subtitle: "Production systems, SaaS platforms, and web applications.",
      featuredTag: "FEATURED",
      categories: { all: "All", saas: "Systems & SaaS", web: "Business Websites", apps: "Apps & Utilities" },
      viewLive: "Visit live →",
      viewCode: "Repository"
    },
    servicesSection: { title: "Services", items: [] },
    aboutSection: { title: "About", text: "" },
    contactSection: { title: "Have a project in mind?", subtitle: "", whatsappBtn: "Message on WhatsApp", emailBtn: "Send Email", githubBtn: "GitHub" },
    footer: "© 2026 Martín Garriga González"
  }
};

const SOURCE_DATA = typeof PORTFOLIO_DATA !== "undefined" ? PORTFOLIO_DATA : FALLBACK_DATA;
let editableData = JSON.parse(JSON.stringify(SOURCE_DATA));
let activeLang = "es";

// Normaliza proyectos antiguos que usaban "image" a "images"
editableData.projects.forEach((p) => {
  if (!Array.isArray(p.images)) {
    p.images = p.image ? [p.image] : [];
    delete p.image;
  }
});

const iframe = document.getElementById("preview-frame");

function syncPreview() {
  const win = iframe?.contentWindow;
  if (!win) return;

  win.PORTFOLIO_DATA = JSON.parse(JSON.stringify(editableData));
  if (typeof win.setLanguage === "function") {
    win.setLanguage(activeLang);
  }
}

if (iframe) {
  iframe.addEventListener("load", syncPreview);
}

function switchEditLang(lang) {
  activeLang = lang;
  document.getElementById("edit-lang-es")?.classList.toggle("active", lang === "es");
  document.getElementById("edit-lang-en")?.classList.toggle("active", lang === "en");

  document.querySelectorAll(".lang-label").forEach((el) => {
    el.textContent = lang.toUpperCase();
  });

  populateForm();
  syncPreview();
}

function populateForm() {
  document.getElementById("global-whatsapp").value = editableData.contact?.whatsappNumber ?? "";
  document.getElementById("global-email").value = editableData.contact?.email ?? "";
  document.getElementById("global-github").value = editableData.contact?.github ?? "";
  document.getElementById("global-stack").value = (editableData.stack ?? []).join(", ");

  const langObj = editableData[activeLang] || {};
  document.querySelectorAll("[data-path]").forEach((input) => {
    const keys = input.dataset.path.split(".");
    let val = langObj;
    keys.forEach((k) => (val = val?.[k]));
    input.value = val ?? "";
  });

  renderProjectsEditor();
  renderServicesEditor();
}

function updateGlobal(key, value) {
  editableData.contact[key] = value;
  syncPreview();
}

function updateStack(value) {
  editableData.stack = value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  syncPreview();
}

function updateField(input) {
  const keys = input.dataset.path.split(".");
  let obj = editableData[activeLang];
  for (let i = 0; i < keys.length - 1; i++) {
    obj = obj[keys[i]];
  }
  obj[keys[keys.length - 1]] = input.value;
  syncPreview();
}

/* --- Editor de Proyectos y Galería de Imágenes --- */
function renderProjectsEditor() {
  const list = document.getElementById("projects-editor-list");
  if (!list) return;
  const projects = editableData.projects || [];

  list.innerHTML = projects
    .map((p, idx) => {
      const localized = p[activeLang] || { title: "", categoryLabel: "", description: "" };
      const imgs = p.images || [];

      const imagesHtml = imgs
        .map(
          (imgPath, imgIdx) => `
          <div style="display:flex;gap:0.35rem;align-items:center;margin-top:0.35rem;">
            <span style="font-size:0.72rem;min-width:58px;color:${imgIdx === 0 ? "#f59e0b" : "#94a3b8"};font-weight:700;">
              ${imgIdx === 0 ? "★ Portada" : `Img #${imgIdx + 1}`}
            </span>
            <input type="text" value="${escapeAttr(imgPath)}" placeholder="assets/img/captura.png" oninput="updateProjectImage(${idx}, ${imgIdx}, this.value)" />
            ${
              imgIdx > 0
                ? `<button type="button" class="btn-del" style="background:rgba(245,158,11,0.18);color:#fcd34d;" title="Hacer portada" onclick="makeCoverImage(${idx}, ${imgIdx})">★</button>`
                : ""
            }
            <button type="button" class="btn-del" title="Quitar imagen" onclick="removeProjectImage(${idx}, ${imgIdx})">✕</button>
          </div>
        `
        )
        .join("");

      return `
      <div class="sub-item">
        <div class="sub-item-header">
          <span>Proyecto #${idx + 1}: ${localized.title || "Sin título"}</span>
          <button type="button" class="btn-del" onclick="removeProject(${idx})">Eliminar</button>
        </div>

        <label style="display:flex;align-items:center;gap:0.45rem;cursor:pointer;color:#f59e0b;">
          <input type="checkbox" style="width:auto;" ${p.featured ? "checked" : ""} onchange="updateProjectShared(${idx}, 'featured', this.checked)" />
          Destacar en grande arriba (Compartido)
        </label>

        <div class="row-2">
          <div>
            <label>Nombre (${activeLang.toUpperCase()})</label>
            <input type="text" value="${escapeAttr(localized.title)}" oninput="updateProjectText(${idx}, 'title', this.value)" />
          </div>
          <div>
            <label>Categoría filtro (Compartido)</label>
            <select onchange="updateProjectShared(${idx}, 'category', this.value)">
              <option value="saas" ${p.category === "saas" ? "selected" : ""}>Sistemas y SaaS</option>
              <option value="web" ${p.category === "web" ? "selected" : ""}>Webs Comerciales</option>
              <option value="apps" ${p.category === "apps" ? "selected" : ""}>Apps y Utilidades</option>
            </select>
          </div>
        </div>

        <label>Subtítulo de categoría (${activeLang.toUpperCase()})</label>
        <input type="text" value="${escapeAttr(localized.categoryLabel)}" oninput="updateProjectText(${idx}, 'categoryLabel', this.value)" />

        <label>Descripción (${activeLang.toUpperCase()})</label>
        <textarea rows="3" oninput="updateProjectText(${idx}, 'description', this.value)">${localized.description}</textarea>

        <label>Etiquetas / Tecnologías (Compartido, separadas por coma)</label>
        <input type="text" value="${escapeAttr((p.tags || []).join(", "))}" oninput="updateProjectTags(${idx}, this.value)" />

        <div class="row-2">
          <div>
            <label>Enlace en vivo (Compartido)</label>
            <input type="text" value="${escapeAttr(p.liveUrl)}" placeholder="https://..." oninput="updateProjectShared(${idx}, 'liveUrl', this.value)" />
          </div>
          <div>
            <label>Enlace Código / Repo (Compartido)</label>
            <input type="text" value="${escapeAttr(p.repoUrl)}" placeholder="https://github.com/..." oninput="updateProjectShared(${idx}, 'repoUrl', this.value)" />
          </div>
        </div>

        <div style="margin-top:0.35rem;">
          <label>Imágenes del carrusel (Compartido — la #1 es la portada)</label>
          ${imagesHtml}
          <button type="button" class="btn btn-add" style="padding:0.35rem;font-size:0.78rem;" onclick="addProjectImage(${idx})">+ Agregar imagen</button>
        </div>
      </div>
    `;
    })
    .join("");
}

function addProjectImage(projectIdx) {
  if (!Array.isArray(editableData.projects[projectIdx].images)) {
    editableData.projects[projectIdx].images = [];
  }
  editableData.projects[projectIdx].images.push("assets/img/");
  renderProjectsEditor();
  syncPreview();
}

function updateProjectImage(projectIdx, imgIdx, value) {
  editableData.projects[projectIdx].images[imgIdx] = value;
  syncPreview();
}

function makeCoverImage(projectIdx, imgIdx) {
  const imgs = editableData.projects[projectIdx].images;
  const [selected] = imgs.splice(imgIdx, 1);
  imgs.unshift(selected);
  renderProjectsEditor();
  syncPreview();
}

function removeProjectImage(projectIdx, imgIdx) {
  editableData.projects[projectIdx].images.splice(imgIdx, 1);
  renderProjectsEditor();
  syncPreview();
}

function updateProjectText(index, field, value) {
  editableData.projects[index][activeLang][field] = value;
  syncPreview();
}

function updateProjectShared(index, field, value) {
  editableData.projects[index][field] = value;
  syncPreview();
}

function updateProjectTags(index, value) {
  editableData.projects[index].tags = value
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  syncPreview();
}

function addProject() {
  editableData.projects.push({
    featured: false,
    category: "saas",
    tags: ["JavaScript", "Firebase"],
    liveUrl: "",
    repoUrl: "",
    images: [],
    es: { title: "Nuevo Proyecto", categoryLabel: "Sistema Web", description: "Descripción del proyecto en español..." },
    en: { title: "New Project", categoryLabel: "Web System", description: "Project description in English..." }
  });
  renderProjectsEditor();
  syncPreview();
}

function removeProject(index) {
  editableData.projects.splice(index, 1);
  renderProjectsEditor();
  syncPreview();
}

/* --- Editor de Servicios --- */
function renderServicesEditor() {
  const list = document.getElementById("services-editor-list");
  if (!list) return;
  const items = editableData[activeLang]?.servicesSection?.items || [];

  list.innerHTML = items
    .map(
      (s, idx) => `
      <div class="sub-item">
        <div class="sub-item-header">
          <span>Servicio #${idx + 1}</span>
          <button type="button" class="btn-del" onclick="removeService(${idx})">Eliminar</button>
        </div>
        <label>Título</label>
        <input type="text" value="${escapeAttr(s.title)}" oninput="updateService(${idx}, 'title', this.value)" />
        <label>Descripción</label>
        <textarea rows="2" oninput="updateService(${idx}, 'description', this.value)">${s.description}</textarea>
      </div>
    `
    )
    .join("");
}

function updateService(index, field, value) {
  editableData[activeLang].servicesSection.items[index][field] = value;
  syncPreview();
}

function addService() {
  editableData[activeLang].servicesSection.items.push({
    title: activeLang === "es" ? "Nuevo Servicio" : "New Service",
    description: activeLang === "es" ? "Detalle del servicio..." : "Service details..."
  });
  renderServicesEditor();
  syncPreview();
}

function removeService(index) {
  editableData[activeLang].servicesSection.items.splice(index, 1);
  renderServicesEditor();
  syncPreview();
}

/* --- Preview y Descarga --- */
function setPreviewWidth(width, btn) {
  iframe.style.width = width;
  document.querySelectorAll(".device-btns button").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
}

function resetChanges() {
  if (!confirm("¿Descartar los cambios no descargados y volver al estado original?")) return;
  editableData = JSON.parse(JSON.stringify(SOURCE_DATA));
  populateForm();
  syncPreview();
}

function downloadDataFile() {
  const fileContent = `const PORTFOLIO_DATA = ${JSON.stringify(editableData, null, 2)};\n`;
  const blob = new Blob([fileContent], { type: "application/javascript;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "data.js";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function escapeAttr(str) {
  return String(str ?? "").replace(/"/g, "&quot;");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", populateForm);
} else {
  populateForm();
}
