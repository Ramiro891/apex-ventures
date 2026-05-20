// =============================================
// IMPORTS FIREBASE
// =============================================
import { db, collection, getDocs,
    orderBy, query } from './firebase.js';

// =============================================
// CURSOR PERSONALIZADO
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

document.querySelectorAll('a, button, .tech-pill, .service-card, .project-card')
.forEach(el => {
el.addEventListener('mouseenter', () => {
 cursorDot.classList.add('hovering');
 cursorRing.classList.add('hovering');
});
el.addEventListener('mouseleave', () => {
 cursorDot.classList.remove('hovering');
 cursorRing.classList.remove('hovering');
});
});

// =============================================
// NAVBAR
// =============================================
const navbar   = document.getElementById('navbar');
const menuBtn  = document.getElementById('menuBtn');
const navLinks = document.getElementById('navLinks');

window.addEventListener('scroll', () => {
navbar.classList.toggle('scrolled', window.scrollY > 50);
updateActiveLink();
});

menuBtn.addEventListener('click', () => {
navLinks.classList.toggle('open');
menuBtn.textContent = navLinks.classList.contains('open') ? '✕' : '☰';
});

navLinks.querySelectorAll('a').forEach(link => {
link.addEventListener('click', () => {
navLinks.classList.remove('open');
menuBtn.textContent = '☰';
});
});

function updateActiveLink() {
const sections = document.querySelectorAll('section[id], div[id]');
const links    = document.querySelectorAll('.nav-links a');
let current    = '';

sections.forEach(section => {
const top = section.offsetTop - 120;
if (window.scrollY >= top) current = section.getAttribute('id');
});

links.forEach(link => {
link.classList.remove('active');
if (link.getAttribute('href') === '#' + current) link.classList.add('active');
});
}

// =============================================
// PARTÍCULAS
// =============================================
const canvas = document.getElementById('particles-canvas');
const ctx    = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
canvas.width  = window.innerWidth;
canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const PARTICLE_COLORS = [
'rgba(201, 168, 76,',
'rgba(212, 129, 154,',
'rgba(245, 237, 214,',
];

function createParticle() {
const color = PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)];
return {
x:         Math.random() * canvas.width,
y:         Math.random() * canvas.height,
size:      Math.random() * 2.5 + 0.5,
speedX:    (Math.random() - 0.5) * 0.4,
speedY:    (Math.random() - 0.5) * 0.4,
opacity:   Math.random() * 0.5 + 0.1,
color:     color,
isDiamond: Math.random() > 0.7,
};
}

for (let i = 0; i < 80; i++) particles.push(createParticle());

function drawParticle(p) {
ctx.save();
ctx.globalAlpha = p.opacity;
ctx.fillStyle   = p.color + p.opacity + ')';
if (p.isDiamond) {
ctx.translate(p.x, p.y);
ctx.rotate(Math.PI / 4);
ctx.fillRect(-p.size, -p.size, p.size * 2, p.size * 2);
} else {
ctx.beginPath();
ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
ctx.fill();
}
ctx.restore();
}

function animateParticles() {
ctx.clearRect(0, 0, canvas.width, canvas.height);
particles.forEach(p => {
p.x += p.speedX;
p.y += p.speedY;
if (p.x < 0 || p.x > canvas.width)  p.speedX *= -1;
if (p.y < 0 || p.y > canvas.height) p.speedY *= -1;
p.opacity += (Math.random() - 0.5) * 0.01;
p.opacity  = Math.max(0.05, Math.min(0.6, p.opacity));
drawParticle(p);
});
requestAnimationFrame(animateParticles);
}
animateParticles();

// =============================================
// TYPEWRITER
// =============================================
const typewriterEl = document.querySelector('.typewriter');

const phrases = [
'The sky is not the limit',
'We build your ideas',
'Code that drives business',
'Your vision, our mission',
];

let phraseIndex = 0;
let charIndex   = 0;
let isDeleting  = false;
let typeDelay   = 120;

function typeEffect() {
const current = phrases[phraseIndex];
if (!isDeleting) {
typewriterEl.textContent = current.substring(0, charIndex + 1);
charIndex++;
if (charIndex === current.length) {
 isDeleting = true;
 typeDelay  = 2000;
} else {
 typeDelay = 100;
}
} else {
typewriterEl.textContent = current.substring(0, charIndex - 1);
charIndex--;
if (charIndex === 0) {
 isDeleting  = false;
 phraseIndex = (phraseIndex + 1) % phrases.length;
 typeDelay   = 400;
} else {
 typeDelay = 55;
}
}
setTimeout(typeEffect, typeDelay);
}
setTimeout(typeEffect, 1200);

// =============================================
// PARALLAX
// =============================================
const heroContent  = document.querySelector('.hero-content');
const heroDiamonds = document.querySelectorAll('.hero-diamond');

document.addEventListener('mousemove', (e) => {
const x = (e.clientX / window.innerWidth  - 0.5) * 20;
const y = (e.clientY / window.innerHeight - 0.5) * 20;
if (heroContent) {
heroContent.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
}
heroDiamonds.forEach((d, i) => {
const factor = (i + 1) * 0.4;
d.style.transform = `rotate(45deg) translate(${x * factor}px, ${y * factor}px)`;
});
});

// =============================================
// SCROLL REVEAL
// =============================================
const revealObserver = new IntersectionObserver((entries) => {
entries.forEach(entry => {
if (entry.isIntersecting) entry.target.classList.add('revealed');
});
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// =============================================
// CONTADORES STATS
// =============================================
const statsSection = document.getElementById('stats');
let   statsCounted = false;

const statsObserver = new IntersectionObserver((entries) => {
if (entries[0].isIntersecting && !statsCounted) {
statsCounted = true;
animateCounter('stat-proyectos', 12, 1500);
animateCounter('stat-clientes',   8, 1500);
animateCounter('stat-tech',       20, 1500);
animateCounter('stat-años',       2, 1000);
}
}, { threshold: 0.5 });

statsObserver.observe(statsSection);

function animateCounter(id, target, duration) {
const el       = document.getElementById(id);
const steps    = 40;
const interval = duration / steps;
let   current  = 0;

const timer = setInterval(() => {
current += target / steps;
if (current >= target) {
 current = target;
 clearInterval(timer);
}
el.textContent = Math.round(current) + (target >= 10 ? '+' : '');
}, interval);
}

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
// PROYECTOS EN HOME — lee de Firebase
// =============================================
async function renderHomeProjects() {
const container = document.getElementById('projects-home-container');
if (!container) return;

container.innerHTML = `
<div class="no-projects">
 <p>Cargando proyectos... ✨</p>
</div>`;

try {
const q        = query(collection(db, 'projects'), orderBy('createdAt', 'desc'));
const snapshot = await getDocs(q);
let projects   = snapshot.docs.map(d => ({ firestoreId: d.id, ...d.data() }));

// Si no hay proyectos reales muestra ejemplos
if (projects.length === 0) projects = getExampleProjects();

// Solo los 3 más recientes
const recent = projects.slice(0, 3);

container.innerHTML = recent.map(p => `
 <div class="project-card reveal">
   <div class="project-thumb" style="background: ${p.thumbBg || '#2A2018'}">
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
     <div class="project-footer">
       <span class="project-price">${sanitize(p.price || 'Consultar')}</span>
       <a href="proyectos.html" class="project-link">Ver más →</a>
     </div>
   </div>
 </div>
`).join('');

// Activa reveal en las nuevas cards
container.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

} catch (error) {
console.error('Error cargando proyectos:', error);
// Si falla Firebase muestra ejemplos
const projects = getExampleProjects();
container.innerHTML = projects.map(p => `
 <div class="project-card reveal">
   <div class="project-thumb" style="background: ${p.thumbBg || '#2A2018'}">
     <span style="font-size:3.5rem">${p.emoji || '💻'}</span>
   </div>
   <div class="project-body">
     <div class="project-tags">
       <span class="ptag ptag-gold">${sanitize(p.category || 'Proyecto')}</span>
       ${p.featured ? '<span class="ptag ptag-rose">Destacado</span>' : ''}
     </div>
     <div class="project-title">${sanitize(p.name)}</div>
     <p class="project-desc">${sanitize(p.description)}</p>
     <div class="project-footer">
       <span class="project-price">${sanitize(p.price || 'Consultar')}</span>
       <a href="proyectos.html" class="project-link">Ver más →</a>
     </div>
   </div>
 </div>
`).join('');
container.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
}
}

// =============================================
// PROYECTOS DE EJEMPLO
// =============================================
function getExampleProjects() {
return [
{
 name:         'Sistema de Gestión Escolar',
 description:  'Plataforma web para control de alumnos, calificaciones y reportes. Desarrollada con React y Node.js.',
 category:     'Web App',
 price:        '$8,000 – $15,000 MXN',
 emoji:        '🎓',
 thumbBg:      'linear-gradient(135deg, #1a1530, #2d1f4e)',
 featured:     true,
 technologies: ['React', 'Node.js', 'MySQL'],
},
{
 name:         'App de Inventario',
 description:  'Aplicación móvil para control de inventario en tiempo real con alertas automáticas de stock.',
 category:     'Mobile App',
 price:        '$10,000 – $20,000 MXN',
 emoji:        '📦',
 thumbBg:      'linear-gradient(135deg, #15201a, #1a3020)',
 featured:     false,
 technologies: ['Flutter', 'Firebase'],
},
{
 name:         'API REST para E-Commerce',
 description:  'Backend completo con autenticación, pasarela de pagos y gestión de pedidos.',
 category:     'Backend',
 price:        '$6,000 – $12,000 MXN',
 emoji:        '⚡',
 thumbBg:      'linear-gradient(135deg, #101520, #1a2535)',
 featured:     false,
 technologies: ['Node.js', 'MongoDB'],
},
];
}

// =============================================
// INIT
// =============================================
renderHomeProjects();