// =============================================
// ADMIN — Firebase Firestore
// =============================================
import { db, auth,
    collection, addDoc, getDocs,
    updateDoc, deleteDoc,
    doc, orderBy, query,
    onAuthStateChanged }  from './firebase.js';

const COLLECTION = 'projects';

// =============================================
// SANITIZADOR XSS
// =============================================
function sanitize(str) {
if (!str) return '';
const div = document.createElement('div');
div.textContent = String(str);
return div.innerHTML;
}

// =============================================
// FIRESTORE — leer y guardar
// =============================================
async function getProjects() {
try {
const q        = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'));
const snapshot = await getDocs(q);
return snapshot.docs.map(d => ({ firestoreId: d.id, ...d.data() }));
} catch {
return [];
}
}

async function saveProject(project) {
return await addDoc(collection(db, COLLECTION), project);
}

async function updateProject(firestoreId, data) {
return await updateDoc(doc(db, COLLECTION, firestoreId), data);
}

async function deleteProject(firestoreId) {
return await deleteDoc(doc(db, COLLECTION, firestoreId));
}

// =============================================
// TABS
// =============================================
const tabTitles = {
projects: { title: 'Proyectos',        sub: 'Gestiona el catálogo de proyectos' },
add:      { title: 'Agregar Proyecto', sub: 'Completa el formulario para publicar' },
stats:    { title: 'Estadísticas',     sub: 'Resumen del catálogo actual' },
};

function switchTab(tabName) {
document.querySelectorAll('.sidebar-btn').forEach(b => b.classList.remove('active'));
document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));

const btn = document.querySelector(`[data-tab="${tabName}"]`);
const tab = document.getElementById('tab-' + tabName);

if (btn) btn.classList.add('active');
if (tab) tab.classList.add('active');

document.getElementById('panelTitle').textContent = tabTitles[tabName]?.title || '';
document.getElementById('panelSub').textContent   = tabTitles[tabName]?.sub   || '';

if (tabName === 'projects') renderAdminList();
if (tabName === 'stats')    renderStats();
}

// =============================================
// LISTA DE PROYECTOS
// =============================================
async function renderAdminList() {
const container = document.getElementById('adminProjectsList');
if (!container) return;

container.innerHTML = '<p style="color:var(--cream-muted);padding:1rem">Cargando proyectos...</p>';

const projects = await getProjects();

if (projects.length === 0) {
container.innerHTML = `
 <div class="admin-empty">
   <p>📁 No has agregado proyectos aún.</p>
   <p>Ve a <strong>Agregar Proyecto</strong> para empezar.</p>
 </div>`;
return;
}

container.innerHTML = projects.map((p) => `
<div class="admin-project-item">
 <div class="admin-project-thumb" style="background: ${p.thumbBg || '#2A2018'}">
   ${p.image
     ? `<img src="${sanitize(p.image)}" alt="${sanitize(p.name)}">`
     : `<span>${p.emoji || '💻'}</span>`}
 </div>
 <div class="admin-project-info">
   <div class="admin-project-name">${sanitize(p.name)}</div>
   <div class="admin-project-meta">
     <span class="ptag ptag-gold">${sanitize(p.category)}</span>
     ${p.featured ? '<span class="ptag ptag-rose">Destacado</span>' : ''}
     <span class="admin-project-price">${sanitize(p.price)}</span>
   </div>
   <div class="admin-project-tech">
     ${(p.technologies || []).map(t =>
       `<span class="project-tech-tag">${sanitize(t)}</span>`
     ).join('')}
   </div>
 </div>
 <div class="admin-project-actions">
   <button class="btn-edit" data-id="${sanitize(p.firestoreId)}">✏️ Editar</button>
   <button class="btn-del"  data-id="${sanitize(p.firestoreId)}">🗑️ Eliminar</button>
 </div>
</div>
`).join('');

container.querySelectorAll('.btn-del').forEach(btn => {
btn.addEventListener('click', () => {
 pendingDeleteId = btn.dataset.id;
 document.getElementById('confirmOverlay').classList.add('active');
});
});

container.querySelectorAll('.btn-edit').forEach(btn => {
btn.addEventListener('click', async () => {
 const all     = await getProjects();
 const project = all.find(p => p.firestoreId === btn.dataset.id);
 if (project) loadProjectIntoForm(project);
});
});
}

// =============================================
// ELIMINAR
// =============================================
let pendingDeleteId = null;

function initConfirmModal() {
document.getElementById('confirmCancel').addEventListener('click', () => {
pendingDeleteId = null;
document.getElementById('confirmOverlay').classList.remove('active');
});

document.getElementById('confirmDelete').addEventListener('click', async () => {
if (!pendingDeleteId) return;
await deleteProject(pendingDeleteId);
pendingDeleteId = null;
document.getElementById('confirmOverlay').classList.remove('active');
renderAdminList();
showToast('Proyecto eliminado.');
});
}

// =============================================
// FORMULARIO
// =============================================
let editingId = null;

function loadProjectIntoForm(project) {
    // Guarda el ID de Firestore para usarlo al actualizar
    editingId = project.firestoreId;
    console.log('Editando proyecto ID:', editingId);
  
    document.getElementById('pName').value        = project.name        || '';
    document.getElementById('pCategory').value    = project.category    || '';
    document.getElementById('pDescription').value = project.description || '';
    document.getElementById('pPurpose').value     = project.purpose     || '';
    document.getElementById('pTech').value        = (project.technologies || []).join(', ');
    document.getElementById('pPrice').value       = project.price       || '';
    document.getElementById('pEmoji').value       = project.emoji       || '';
    document.getElementById('pLink').value        = project.link !== '#' ? project.link : '';
    document.getElementById('pFeatured').checked  = project.featured    || false;
  
    updateCharCount('pDescription', 'descCount');
    updateCharCount('pPurpose', 'purposeCount');
  
    if (project.image) {
      document.getElementById('imagePreview').src               = project.image;
      document.getElementById('imagePreview').style.display     = 'block';
      document.getElementById('imagePlaceholder').style.display = 'none';
      document.getElementById('removeImage').style.display      = 'block';
    } else {
      document.getElementById('imagePreview').src               = '';
      document.getElementById('imagePreview').style.display     = 'none';
      document.getElementById('imagePlaceholder').style.display = 'flex';
      document.getElementById('removeImage').style.display      = 'none';
    }
  
    document.getElementById('saveProjectBtn').textContent = 'Actualizar proyecto';
    switchTab('add');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

function updateCharCount(inputId, countId) {
const input = document.getElementById(inputId);
const count = document.getElementById(countId);
if (input && count) count.textContent = `${input.value.length} / ${input.maxLength}`;
}

function clearForm() {
editingId = null;
['pName','pTech','pPrice','pEmoji','pLink'].forEach(id => {
const el = document.getElementById(id);
if (el) el.value = '';
});
['pDescription','pPurpose'].forEach(id => {
const el = document.getElementById(id);
if (el) el.value = '';
});
const cat  = document.getElementById('pCategory');
const feat = document.getElementById('pFeatured');
const err  = document.getElementById('formError');
const btn  = document.getElementById('saveProjectBtn');
if (cat)  cat.value      = '';
if (feat) feat.checked   = false;
if (err)  err.textContent = '';
if (btn)  btn.textContent = 'Guardar proyecto';

document.getElementById('imagePreview').src               = '';
document.getElementById('imagePreview').style.display     = 'none';
document.getElementById('imagePlaceholder').style.display = 'flex';
document.getElementById('removeImage').style.display      = 'none';
document.getElementById('pImage').value                   = '';

updateCharCount('pDescription', 'descCount');
updateCharCount('pPurpose', 'purposeCount');
}

function isValidURL(str) {
try {
const url = new URL(str);
return url.protocol === 'https:' || url.protocol === 'http:';
} catch { return false; }
}

function initForm() {
document.getElementById('pDescription').addEventListener('input', () => updateCharCount('pDescription', 'descCount'));
document.getElementById('pPurpose').addEventListener('input',     () => updateCharCount('pPurpose', 'purposeCount'));

const area        = document.getElementById('imageUploadArea');
const input       = document.getElementById('pImage');
const preview     = document.getElementById('imagePreview');
const placeholder = document.getElementById('imagePlaceholder');
const removeBtn   = document.getElementById('removeImage');

area.addEventListener('click',    () => input.click());
area.addEventListener('dragover', (e) => { e.preventDefault(); area.classList.add('dragover'); });
area.addEventListener('dragleave',() => area.classList.remove('dragover'));
area.addEventListener('drop',     (e) => {
e.preventDefault();
area.classList.remove('dragover');
if (e.dataTransfer.files[0]) handleImageFile(e.dataTransfer.files[0]);
});

input.addEventListener('change', () => {
if (input.files[0]) handleImageFile(input.files[0]);
});

removeBtn.addEventListener('click', (e) => {
e.stopPropagation();
preview.src = ''; preview.style.display     = 'none';
placeholder.style.display = 'flex';
removeBtn.style.display   = 'none';
input.value               = '';
});

document.getElementById('clearFormBtn').addEventListener('click', clearForm);
document.getElementById('saveProjectBtn').addEventListener('click', handleSaveProject);
}

function handleImageFile(file) {
const err = document.getElementById('formError');
if (!['image/jpeg','image/png','image/webp'].includes(file.type)) {
err.textContent = 'Solo JPG, PNG o WebP.'; return;
}
if (file.size > 2 * 1024 * 1024) {
err.textContent = 'La imagen no puede superar 2MB.'; return;
}
err.textContent = '';
const reader = new FileReader();
reader.onload = (e) => {
document.getElementById('imagePreview').src               = e.target.result;
document.getElementById('imagePreview').style.display     = 'block';
document.getElementById('imagePlaceholder').style.display = 'none';
document.getElementById('removeImage').style.display      = 'block';
};
reader.readAsDataURL(file);
}

async function handleSaveProject() {
    const err = document.getElementById('formError');
    err.textContent = '';
  
    const name        = document.getElementById('pName')?.value.trim()        || '';
    const category    = document.getElementById('pCategory')?.value            || '';
    const description = document.getElementById('pDescription')?.value.trim() || '';
    const purpose     = document.getElementById('pPurpose')?.value.trim()      || '';
    const techRaw     = document.getElementById('pTech')?.value.trim()         || '';
    const price       = document.getElementById('pPrice')?.value.trim()        || '';
    const emoji       = document.getElementById('pEmoji')?.value.trim()        || '';
    const link        = document.getElementById('pLink')?.value.trim()         || '';
    const featured    = document.getElementById('pFeatured')?.checked          || false;
    const preview     = document.getElementById('imagePreview');
    const image       = preview?.style.display !== 'none' ? (preview?.src || '') : '';
  
    // Validaciones
    if (!name)        { err.textContent = 'El nombre es obligatorio.';           return; }
    if (!category)    { err.textContent = 'Selecciona una categoría.';           return; }
    if (!description) { err.textContent = 'La descripción es obligatoria.';     return; }
    if (!purpose)     { err.textContent = 'El propósito es obligatorio.';       return; }
    if (!techRaw)     { err.textContent = 'Agrega al menos una tecnología.';    return; }
    if (!price)       { err.textContent = 'El rango de precio es obligatorio.'; return; }
    if (link && !isValidURL(link)) { err.textContent = 'URL inválida.';         return; }
  
    const technologies = techRaw.split(',').map(t => t.trim()).filter(Boolean).slice(0, 15);
  
    const thumbBgs = {
      'Web App':         'linear-gradient(135deg, #1a1530, #2d1f4e)',
      'Mobile App':      'linear-gradient(135deg, #15201a, #1a3020)',
      'Backend':         'linear-gradient(135deg, #101520, #1a2535)',
      'Sistema Interno': 'linear-gradient(135deg, #1a1520, #2a1a30)',
      'IoT':             'linear-gradient(135deg, #1a1010, #2e1818)',
      'Automatización':  'linear-gradient(135deg, #151520, #20203a)',
    };
  
    const project = {
      name, category, description, purpose,
      technologies, price,
      emoji:    emoji || '💻',
      link:     link  || '#',
      featured,
      image,
      thumbBg:  thumbBgs[category] || '#2A2018',
      updatedAt: new Date().toISOString(),
    };
  
    const saveBtn = document.getElementById('saveProjectBtn');
    saveBtn.disabled    = true;
    saveBtn.textContent = 'Guardando...';
  
    try {
      // Verifica que editingId tenga valor antes de actualizar
      if (editingId) {
        console.log('Actualizando proyecto con ID:', editingId);
        await updateProject(editingId, project);
        showToast('✅ Proyecto actualizado.');
      } else {
        // Es nuevo — agrega createdAt
        project.createdAt = new Date().toISOString();
        await saveProject(project);
        showToast('✅ Proyecto guardado.');
      }
  
      clearForm();
      switchTab('projects');
  
    } catch (e) {
      console.error('Error al guardar:', e);
      err.textContent     = 'Error al guardar. Revisa la consola.';
      saveBtn.disabled    = false;
      saveBtn.textContent = editingId ? 'Actualizar proyecto' : 'Guardar proyecto';
    }
  }

// =============================================
// ESTADÍSTICAS
// =============================================
async function renderStats() {
const projects = await getProjects();
const featured = projects.filter(p => p.featured).length;
const cats     = [...new Set(projects.map(p => p.category))];

document.getElementById('totalProjects').textContent    = projects.length;
document.getElementById('featuredProjects').textContent = featured;
document.getElementById('totalCategories').textContent  = cats.length;

const breakdown = document.getElementById('statsBreakdown');
if (!breakdown) return;

if (projects.length === 0) {
breakdown.innerHTML = '<p style="color:var(--cream-muted);padding:1rem">No hay proyectos aún.</p>';
return;
}

const catCounts = {};
projects.forEach(p => { catCounts[p.category] = (catCounts[p.category] || 0) + 1; });

breakdown.innerHTML = `
<h3 style="font-family:var(--font-title);font-size:1rem;color:var(--cream);margin-bottom:1rem">
 Por categoría
</h3>
${Object.entries(catCounts).map(([cat, count]) => `
 <div class="breakdown-row">
   <span class="breakdown-label">${sanitize(cat)}</span>
   <div class="breakdown-bar-wrap">
     <div class="breakdown-bar" style="width:${Math.round((count / projects.length) * 100)}%"></div>
   </div>
   <span class="breakdown-count">${count}</span>
 </div>
`).join('')}
`;
}

// =============================================
// TOAST
// =============================================
function showToast(message) {
const existing = document.querySelector('.toast');
if (existing) existing.remove();
const toast       = document.createElement('div');
toast.className   = 'toast';
toast.textContent = message;
document.body.appendChild(toast);
setTimeout(() => toast.classList.add('toast-visible'), 10);
setTimeout(() => {
toast.classList.remove('toast-visible');
setTimeout(() => toast.remove(), 300);
}, 2500);
}

// =============================================
// INIT
// =============================================
document.addEventListener('DOMContentLoaded', () => {
document.querySelectorAll('.sidebar-btn').forEach(btn => {
btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});
initForm();
initConfirmModal();
renderAdminList();
});