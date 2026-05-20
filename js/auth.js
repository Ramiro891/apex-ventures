// =============================================
// AUTH — Firebase Authentication
// =============================================
import { auth,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged } from './firebase.js';

// =============================================
// CONTROL DE INTENTOS — sigue en localStorage
// =============================================
const MAX_ATTEMPTS  = 3;
const LOCKOUT_TIME  = 5 * 60 * 1000;
const ATTEMPTS_KEY  = 'apex_login_attempts';
const LOCKOUT_KEY   = 'apex_lockout_until';

function isLockedOut() {
const lockUntil = localStorage.getItem(LOCKOUT_KEY);
if (!lockUntil) return false;
if (Date.now() < parseInt(lockUntil)) return true;
localStorage.removeItem(LOCKOUT_KEY);
localStorage.removeItem(ATTEMPTS_KEY);
return false;
}

function getLockoutRemaining() {
const lockUntil = parseInt(localStorage.getItem(LOCKOUT_KEY) || '0');
return Math.ceil((lockUntil - Date.now()) / 1000 / 60);
}

function getAttempts() {
return parseInt(localStorage.getItem(ATTEMPTS_KEY) || '0');
}

function registerFailedAttempt() {
const attempts = getAttempts() + 1;
localStorage.setItem(ATTEMPTS_KEY, attempts);
if (attempts >= MAX_ATTEMPTS) {
localStorage.setItem(LOCKOUT_KEY, Date.now() + LOCKOUT_TIME);
localStorage.setItem(ATTEMPTS_KEY, '0');
}
return attempts;
}

function clearAttempts() {
localStorage.removeItem(ATTEMPTS_KEY);
localStorage.removeItem(LOCKOUT_KEY);
}

// =============================================
// MOSTRAR PANEL O LOGIN
// =============================================
function showPanel() {
document.getElementById('loginScreen').style.display = 'none';
document.getElementById('adminPanel').style.display  = 'flex';
}

function showLogin() {
document.getElementById('loginScreen').style.display = 'flex';
document.getElementById('adminPanel').style.display  = 'none';
}

// =============================================
// LOGIN CON FIREBASE
// =============================================
async function attemptLogin() {
const loginBtn  = document.getElementById('loginBtn');
const errorEl   = document.getElementById('loginError');
const attBar    = document.getElementById('attemptsBar');
const attText   = document.getElementById('attemptsText');
const passInput = document.getElementById('adminPass');

errorEl.textContent = '';

if (isLockedOut()) {
errorEl.textContent = `Demasiados intentos. Espera ${getLockoutRemaining()} minuto(s).`;
passInput.value = '';
return;
}

const password = passInput.value;

if (!password || password.length < 6) {
errorEl.textContent = 'Ingresa tu contraseña.';
return;
}

loginBtn.disabled    = true;
loginBtn.textContent = 'Verificando...';

try {
// Correo genérico del admin — el que creaste en Firebase Auth
await signInWithEmailAndPassword(auth, 'admin@apexventures.dev', password);
clearAttempts();
passInput.value = '';
showPanel();

} catch (error) {
const attempts  = registerFailedAttempt();
passInput.value = '';

if (isLockedOut()) {
 errorEl.textContent  = `Bloqueado por ${LOCKOUT_TIME / 60000} minutos.`;
 attBar.style.display = 'none';
} else {
 const remaining     = MAX_ATTEMPTS - attempts;
 errorEl.textContent = 'Contraseña incorrecta.';
 if (remaining > 0) {
   attBar.style.display = 'block';
   attText.textContent  = `Te quedan ${remaining} intento(s).`;
 }
}

loginBtn.disabled    = false;
loginBtn.textContent = 'Ingresar al panel';
}
}

// =============================================
// LOGOUT
// =============================================
async function logout() {
await signOut(auth);
showLogin();
}

// =============================================
// INIT
// =============================================
document.addEventListener('DOMContentLoaded', () => {

// Verifica si ya hay sesión activa
onAuthStateChanged(auth, (user) => {
if (user) {
 showPanel();
} else {
 showLogin();
}
});

document.getElementById('loginBtn').addEventListener('click', attemptLogin);

document.getElementById('adminPass').addEventListener('keydown', (e) => {
if (e.key === 'Enter') attemptLogin();
});

document.getElementById('togglePass').addEventListener('click', () => {
const input = document.getElementById('adminPass');
input.type  = input.type === 'password' ? 'text' : 'password';
});

document.getElementById('logoutBtn').addEventListener('click', logout);

// Cursor
const dot  = document.querySelector('.cursor-dot');
const ring = document.querySelector('.cursor-ring');

if (dot && ring) {
let mx = 0, my = 0, rx = 0, ry = 0;

document.addEventListener('mousemove', (e) => {
 mx = e.clientX; my = e.clientY;
 dot.style.left = mx + 'px';
 dot.style.top  = my + 'px';
});

(function animRing() {
 rx += (mx - rx) * 0.12;
 ry += (my - ry) * 0.12;
 ring.style.left = rx + 'px';
 ring.style.top  = ry + 'px';
 requestAnimationFrame(animRing);
})();

document.querySelectorAll('a, button, input, select, textarea').forEach(el => {
 el.addEventListener('mouseenter', () => {
   dot.classList.add('hovering');
   ring.classList.add('hovering');
 });
 el.addEventListener('mouseleave', () => {
   dot.classList.remove('hovering');
   ring.classList.remove('hovering');
 });
});
}
});