let editableData = JSON.parse(JSON.stringify(PORTFOLIO_DATA));
let activeLang = "es";

const iframe = document.getElementById("preview-frame");

function syncPreview() {
  const win = iframe.contentWindow;
  if (!win || !win.PORTFOLIO_DATA) return;

  win.PORTFOLIO_DATA = JSON.parse(JSON.stringify(editableData));
  if (typeof win.setLanguage === "function") {
    win.setLanguage(activeLang);
  }
}

iframe.addEventListener("load", syncPreview);

function switchEditLang(lang) {
  activeLang = lang;
  document.getElementById("edit-lang-es").classList.toggle("active", lang === "es");
  document.getElementById("edit-lang-en").classList.toggle("active", lang === "en");

  document.querySelectorAll(".lang-label").forEach((el) => {
    el.textContent = lang.toUpperCase();
  });

  populateForm();
  syncPreview();
}

function populateForm() {
  // Globales
  document.getElementById("global-whatsapp").value = editableData.contact.whatsappNumber;
  document.getElementById("global-email").value = editableData.contact.email;
  document.getElementById("global-github").value = editableData.contact.github;
  document.getElementById("global-stack").value = editableData.stack.join(", ");

  // Campos simples por idioma
  const langObj = editableData[activeLang];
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

/* --- Editor de Proyectos (Compartidos + Textos por idioma) --- */
function renderProjectsEditor() {
  const list = document.getElementById("projects-editor-list");
  const projects = editableData.projects;

  list.innerHTML = projects
    .map((p, idx) => {
      const localized = p[activeLang];
      return `
      <div class="sub-item">
        <div class="sub-item-header">
          <span>Proyecto #${idx + 1}: ${localized.title || "Sin título"}</span>
          <button type="button" class="btn-del" onclick="removeProject(${idx})">Eliminar (ambos idiomas)</button>
        </div>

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
        <input type="text" value="${escapeAttr(p.tags.join(", "))}" oninput="updateProjectTags(${idx}, this.value)" />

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

        <label>Ruta de imagen (Compartido, ej: assets/img/foto.png)</label>
        <input type="text" value="${escapeAttr(p.image)}" placeholder="Opcional" oninput="updateProjectShared(${idx}, 'image', this.value)" />
      </div>
    `;
    })
    .join("");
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
    category: "saas",
    tags: ["JavaScript", "Firebase"],
    liveUrl: "",
    repoUrl: "",
    image: "",
    es: {
      title: "Nuevo Proyecto",
      categoryLabel: "Sistema Web",
      description: "Descripción del proyecto en español..."
    },
    en: {
      title: "New Project",
      categoryLabel: "Web System",
      description: "Project description in English..."
    }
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
  const items = editableData[activeLang].servicesSection.items;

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

/* --- Controles de Preview y Descarga --- */
function setPreviewWidth(width, btn) {
  iframe.style.width = width;
  document.querySelectorAll(".device-btns button").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
}

function resetChanges() {
  if (!confirm("¿Descartar los cambios no descargados y volver al estado original?")) return;
  editableData = JSON.parse(JSON.stringify(PORTFOLIO_DATA));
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

document.addEventListener("DOMContentLoaded", populateForm);
