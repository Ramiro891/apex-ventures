// =============================================
// IMPORTS FIREBASE
// =============================================
import { db, collection, getDocs,
    orderBy, query } from './firebase.js';

// =============================================
// CURSOR
// =============================================
const cursorDot  = document.querySelector('.cursor-dot');
const cursorRing = document.querySelector('.cursor-ring');

let mouseX = 0, mouseY = 0;
let ringX  = 0, ringY  = 0;

window.addEventListener('mousemove', (e) => {
mouseX = e.clientX;
mouseY = e.clientY;
cursorDot.style.left = mouseX + 'px';
cursorDot.style.top  = mouseY + 'px';
});

function animateCursor() {
ringX += (mouseX - ringX) * 0.12;
ringY += (mouseY - ringY) * 0.12;
cursorRing.style.left = ringX + 'px';
cursorRing.style.top  = ringY + 'px';
requestAnimationFrame(animateCursor);
}
animateCursor();

// =============================================
// NAVBAR
// =============================================
const navbar   = document.getElementById('navbar');
const menuBtn  = document.getElementById('menuBtn');
const navLinks = document.getElementById('navLinks');

window.addEventListener('scroll', () => {
navbar.classList.toggle('scrolled', window.scrollY > 50);
});

menuBtn.addEventListener('click', () => {
navLinks.classList.toggle('open');
menuBtn.textContent = navLinks.classList.contains('open') ? '✕' : '☰';
});

// =============================================
// SANITIZADOR
// =============================================
function sanitize(str) {
if (!str) return '';
const div = document.createElement('div');
div.textContent = String(str);
return div.innerHTML;
}

// =============================================
// CARGAR PROYECTOS DESDE FIREBASE
// =============================================
async function loadProjects() {
try {
const q        = query(collection(db, 'projects'), orderBy('createdAt', 'desc'));
const snapshot = await getDocs(q);
return snapshot.docs.map(d => ({ firestoreId: d.id, ...d.data() }));
} catch (e) {
console.error('Error cargando proyectos:', e);
return [];
}
}

// =============================================
// PROYECTOS DE EJEMPLO
// =============================================
function getExampleProjects() {
return [
{
 firestoreId:  'ejemplo-1',
 name:         'Sistema de Gestión Escolar',
 description:  'Plataforma web completa para el control de alumnos, calificaciones, asistencias y generación de reportes automáticos en PDF.',
 purpose:      'Eliminar el uso de hojas de cálculo en instituciones educativas pequeñas, centralizando toda la información en un sistema accesible desde cualquier dispositivo.',
 category:     'Web App',
 technologies: ['React', 'Node.js', 'MySQL', 'Express'],
 price:        '$8,000 – $15,000 MXN',
 emoji:        '🎓',
 thumbBg:      'linear-gradient(135deg, #1a1530, #2d1f4e)',
 featured:     true,
 link:         '#',
 createdAt:    '2025-01-01',
},
{
 firestoreId:  'ejemplo-2',
 name:         'App de Inventario en Tiempo Real',
 description:  'Aplicación móvil Android para control de inventario con alertas automáticas cuando el stock baja del mínimo configurado.',
 purpose:      'Ayudar a pequeños negocios a dejar de perder ventas por falta de seguimiento a su inventario.',
 category:     'Mobile App',
 technologies: ['Flutter', 'Firebase', 'Dart'],
 price:        '$10,000 – $20,000 MXN',
 emoji:        '📦',
 thumbBg:      'linear-gradient(135deg, #15201a, #1a3020)',
 featured:     false,
 link:         '#',
 createdAt:    '2025-01-02',
},
{
 firestoreId:  'ejemplo-3',
 name:         'API REST para E-Commerce',
 description:  'Backend robusto con autenticación JWT, integración de pasarela de pagos y gestión de pedidos.',
 purpose:      'Proveer una base sólida y escalable para tiendas en línea que necesitan crecer sin cambiar de tecnología.',
 category:     'Backend',
 technologies: ['Node.js', 'MongoDB', 'JWT', 'Stripe'],
 price:        '$6,000 – $12,000 MXN',
 emoji:        '⚡',
 thumbBg:      'linear-gradient(135deg, #101520, #1a2535)',
 featured:     false,
 link:         '#',
 createdAt:    '2025-01-03',
},
{
 firestoreId:  'ejemplo-4',
 name:         'Sistema de Control de Acceso IoT',
 description:  'Sistema embebido para control de acceso con RFID, registro de entradas/salidas y dashboard web para administradores.',
 purpose:      'Modernizar el control de acceso en oficinas o laboratorios, reemplazando llaves físicas por tarjetas inteligentes.',
 category:     'IoT',
 technologies: ['Python', 'Raspberry Pi', 'MySQL', 'Flask'],
 price:        '$15,000 – $30,000 MXN',
 emoji:        '🔐',
 thumbBg:      'linear-gradient(135deg, #1a1010, #2e1818)',
 featured:     true,
 link:         '#',
 createdAt:    '2025-01-04',
},
{
 firestoreId:  'ejemplo-5',
 name:         'Bot de Automatización de Reportes',
 description:  'Script en Python que extrae datos de múltiples fuentes y genera reportes Excel y PDF automáticamente cada semana.',
 purpose:      'Ahorrar entre 4 y 8 horas semanales de trabajo manual en generación de reportes administrativos.',
 category:     'Automatización',
 technologies: ['Python', 'Pandas', 'OpenPyXL', 'Selenium'],
 price:        '$4,000 – $8,000 MXN',
 emoji:        '🤖',
 thumbBg:      'linear-gradient(135deg, #151520, #20203a)',
 featured:     false,
 link:         '#',
 createdAt:    '2025-01-05',
},
{
 firestoreId:  'ejemplo-6',
 name:         'Sistema Interno de RRHH',
 description:  'Plataforma web para gestión de empleados, control de vacaciones, nóminas y evaluaciones de desempeño.',
 purpose:      'Centralizar toda la información de recursos humanos en un sistema seguro y accesible solo para personal autorizado.',
 category:     'Sistema Interno',
 technologies: ['React', 'Python', 'Django', 'PostgreSQL'],
 price:        '$12,000 – $25,000 MXN',
 emoji:        '👥',
 thumbBg:      'linear-gradient(135deg, #1a1520, #2a1a30)',
 featured:     false,
 link:         '#',
 createdAt:    '2025-01-06',
},
];
}

// =============================================
// RENDER DE CARDS
// =============================================
let allProjects  = [];
let activeFilter = 'all';

function renderProjects(filter) {
const container = document.getElementById('projects-page-container');
const countEl   = document.getElementById('results-count');

const filtered = filter === 'all'
? allProjects
: allProjects.filter(p => p.category === filter);

countEl.innerHTML = `<span>${filtered.length}</span> proyecto${filtered.length !== 1 ? 's' : ''} encontrado${filtered.length !== 1 ? 's' : ''}`;

if (filtered.length === 0) {
container.innerHTML = `
 <div class="no-projects-filter">
   <p>No hay proyectos en esta categoría aún. 🚀</p>
 </div>`;
return;
}

container.innerHTML = filtered.map((p, i) => `
<div class="project-card reveal"
    style="animation-delay: ${i * 0.07}s"
    data-id="${sanitize(p.firestoreId || String(i))}"
    role="button"
    tabindex="0"
    aria-label="Ver detalles de ${sanitize(p.name)}">

 <div class="project-thumb"
      style="background: ${p.thumbBg || '#2A2018'}">
   ${p.image
     ? `<img src="${sanitize(p.image)}" alt="${sanitize(p.name)}" loading="lazy">`
     : `<span style="font-size:3.5rem">${p.emoji || '💻'}</span>`
   }
 </div>

 <div class="project-body">
   <div class="project-tags">
     <span class="ptag ptag-gold">${sanitize(p.category || 'Proyecto')}</span>
     ${p.featured ? '<span class="ptag ptag-rose">Destacado</span>' : ''}
   </div>

   <div class="project-title">${sanitize(p.name)}</div>
   <p class="project-desc">${sanitize(p.description)}</p>

   <div class="project-tech-list">
     ${(p.technologies || []).slice(0, 4).map(t =>
       `<span class="project-tech-tag">${sanitize(t)}</span>`
     ).join('')}
     ${p.technologies && p.technologies.length > 4
       ? `<span class="project-tech-tag">+${p.technologies.length - 4}</span>`
       : ''}
   </div>

   <div class="project-footer">
     <span class="project-price">${sanitize(p.price || 'Consultar')}</span>
     <button class="project-link">Ver detalles →</button>
   </div>
 </div>
</div>
`).join('');

// Eventos en las cards
container.querySelectorAll('.project-card').forEach(card => {
card.addEventListener('click', () => {
 const id      = card.dataset.id;
 const project = filtered.find((p, i) =>
   (p.firestoreId || String(i)) === id
 );
 if (project) openModal(project);
});

card.addEventListener('keydown', (e) => {
 if (e.key === 'Enter' || e.key === ' ') card.click();
});
});

// Scroll reveal
const revealObs = new IntersectionObserver((entries) => {
entries.forEach(e => {
 if (e.isIntersecting) e.target.classList.add('revealed');
});
}, { threshold: 0.1 });

container.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

// Cursor hover en cards
container.querySelectorAll('.project-card').forEach(el => {
el.addEventListener('mouseenter', () => {
 cursorDot.classList.add('hovering');
 cursorRing.classList.add('hovering');
});
el.addEventListener('mouseleave', () => {
 cursorDot.classList.remove('hovering');
 cursorRing.classList.remove('hovering');
});
});
}

// =============================================
// FILTROS
// =============================================
document.querySelectorAll('.filter-btn').forEach(btn => {
btn.addEventListener('click', () => {
document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
btn.classList.add('active');
activeFilter = btn.dataset.filter;
renderProjects(activeFilter);
});
});

// =============================================
// MODAL
// =============================================
function openModal(project) {
const modal = document.getElementById('projectModal');

const thumb = document.getElementById('modalThumb');
thumb.style.background = project.thumbBg || '#2A2018';
thumb.innerHTML = project.image
? `<img src="${sanitize(project.image)}" alt="${sanitize(project.name)}">`
: `<span style="font-size:5rem">${project.emoji || '💻'}</span>`;

document.getElementById('modalTags').innerHTML = `
<span class="ptag ptag-gold">${sanitize(project.category || 'Proyecto')}</span>
${project.featured ? '<span class="ptag ptag-rose">Destacado</span>' : ''}
`;

document.getElementById('modal-title').textContent      = project.name;
document.getElementById('modalDescription').textContent = project.description;
document.getElementById('modalPurpose').textContent     = project.purpose || 'Información no disponible.';
document.getElementById('modalPrice').textContent       = project.price || 'Consultar';

document.getElementById('modalTech').innerHTML = (project.technologies || [])
.map(t => `<span class="tech-pill">${sanitize(t)}</span>`)
.join('');

const link = document.getElementById('modalLink');
if (project.link && project.link !== '#') {
link.href          = sanitize(project.link);
link.style.display = 'inline-block';
} else {
link.style.display = 'none';
}

modal.classList.add('active');
document.body.style.overflow = 'hidden';
}

function closeModal() {
document.getElementById('projectModal').classList.remove('active');
document.body.style.overflow = '';
}

document.getElementById('modalClose').addEventListener('click', closeModal);

document.getElementById('projectModal').addEventListener('click', (e) => {
if (e.target === document.getElementById('projectModal')) closeModal();
});

document.addEventListener('keydown', (e) => {
if (e.key === 'Escape') closeModal();
});

// =============================================
// INIT
// =============================================
async function init() {
const container = document.getElementById('projects-page-container');
const countEl   = document.getElementById('results-count');

countEl.innerHTML = 'Cargando proyectos...';
container.innerHTML = `
<div class="no-projects-filter">
 <p>Cargando... ✨</p>
</div>`;

const firebaseProjects = await loadProjects();

// Si hay proyectos reales los muestra
// Si no hay muestra los ejemplos
const categoriasReales = new Set(firebaseProjects.map(p => p.category));

const ejemplosFaltantes = getExampleProjects().filter(
  p => !categoriasReales.has(p.category)
);

allProjects = [...firebaseProjects, ...ejemplosFaltantes];

renderProjects('all');
}

init();