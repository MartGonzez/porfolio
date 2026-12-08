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

function addProject() {
  editableData.projects.push({
    featured: false,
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
