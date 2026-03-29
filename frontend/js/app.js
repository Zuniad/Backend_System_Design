/**
 * Frontend Controller for Node.js Auth System
 * Integrates GSAP for 3D cinematic animations representing Framer Motion equivalents.
 */

// Central state
const state = {
    csrfToken: '',
    accessToken: '',
    user: null, // { email, role, id }
};

// Automatically match exactly what the user typed in the browser to prevent
// Chrome from rejecting our cookies because '127.0.0.1' isn't literally 'localhost'.
const hostname = window.location.hostname;
const API_BASE = `http://${hostname}:8000/api/v1`;

// Setup Axios defaults
axios.defaults.withCredentials = true; // IMPORTANT for cookies (CSRF & Refresh Token)

// View Elements
const authView = document.getElementById('auth-view');
const dashboardView = document.getElementById('dashboard-view');

// ----------------------------------------------------------------------
// 1. INITIALIZATION & CSRF NEGOIATION
// ----------------------------------------------------------------------
async function init() {
    try {
        // Fetch CSRF token for secure POST requests
        const res = await axios.get(`${API_BASE}/auth/csrf-token`);
        state.csrfToken = res.data.csrfToken;
        axios.defaults.headers.common['X-CSRF-Token'] = state.csrfToken;
        
    } catch (err) {
        console.error("Failed to fetch CSRF token. Backend might be offline.", err);
        const errorEl = document.getElementById('login-error');
        errorEl.classList.remove('hidden');
        errorEl.innerText = "Warning: Cannot connect to Backend Auth Service (CORS/Offline)";
    } finally {
        // Setup initial GSAP entrance animations for the auth screen
        gsap.to('.auth-hero', { y: 0, opacity: 1, duration: 1.2, ease: "power3.out" });
        gsap.to('.auth-forms', { y: 0, opacity: 1, duration: 1.2, ease: "power3.out", delay: 0.2 });

        // Auto-redirect if already logged in via local storage cache
        const storedUser = localStorage.getItem('nexus_user');
        if (storedUser) {
            state.user = JSON.parse(storedUser);
            if (state.user && state.user.role) {
                handleRoleRedirect(state.user.role);
            }
        }
    }
}

document.addEventListener('DOMContentLoaded', init);


// ----------------------------------------------------------------------
// 2. AUTHENTICATION UI LOGIC (Tabs)
// ----------------------------------------------------------------------
const tabLogin = document.getElementById('tab-login');
const tabRegister = document.getElementById('tab-register');
const formLogin = document.getElementById('login-form');
const formRegister = document.getElementById('register-form');

tabLogin.addEventListener('click', () => {
    // Styling
    tabLogin.classList.replace('text-gray-500', 'text-white');
    tabLogin.classList.replace('border-transparent', 'border-blue-500');
    tabRegister.classList.replace('text-white', 'text-gray-500');
    tabRegister.classList.replace('border-blue-500', 'border-transparent');
    
    // Form toggle with soft GSAP transition
    gsap.to(formRegister, { opacity: 0, duration: 0.2, onComplete: () => {
        formRegister.classList.add('hidden');
        formLogin.classList.remove('hidden');
        gsap.fromTo(formLogin, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.3 });
    }});
});

tabRegister.addEventListener('click', () => {
    // Styling
    tabRegister.classList.replace('text-gray-500', 'text-white');
    tabRegister.classList.replace('border-transparent', 'border-blue-500');
    tabLogin.classList.replace('text-white', 'text-gray-500');
    tabLogin.classList.replace('border-blue-500', 'border-transparent');
    
    // Form toggle
    gsap.to(formLogin, { opacity: 0, duration: 0.2, onComplete: () => {
        formLogin.classList.add('hidden');
        formRegister.classList.remove('hidden');
        gsap.fromTo(formRegister, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.3 });
    }});
});


// ----------------------------------------------------------------------
// 3. API REQUEST LOGIC 
// ----------------------------------------------------------------------

// LOGIN
formLogin.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const errorEl = document.getElementById('login-error');
    
    try {
        const btn = formLogin.querySelector('button');
        const originalText = btn.innerText;
        btn.innerText = "Authenticating...";
        
        const res = await axios.post(`${API_BASE}/auth/login`, { email, password });
        
        state.accessToken = res.data.data.accessToken;
        state.user = res.data.data.user;
        localStorage.setItem('nexus_user', JSON.stringify(state.user));
        
        // Success -> Redirect visually
        transitionToDashboard();
        
    } catch (err) {
        errorEl.classList.remove('hidden');
        errorEl.innerText = err.response?.data?.message || 'Connection Error';
    } finally {
        formLogin.querySelector('button').innerText = "Authenticate Sequence";
    }
});

// REGISTER
formRegister.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fn = document.getElementById('reg-fn').value;
    const ln = document.getElementById('reg-ln').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    const msgEl = document.getElementById('register-message');
    
    msgEl.classList.remove('hidden', 'text-red-400');
    msgEl.classList.add('text-emerald-400');
    msgEl.innerText = "Processing...";
    
    try {
        await axios.post(`${API_BASE}/auth/register`, {
            email, password, firstName: fn, lastName: ln
        });
        
        msgEl.innerText = "Node Initialized! Please Login.";
        setTimeout(() => tabLogin.click(), 1500); // Route back to login
        
    } catch (err) {
        msgEl.classList.replace('text-emerald-400', 'text-red-400');
        msgEl.innerText = err.response?.data?.message || err.response?.data?.errors || 'Registration Failed';
    }
});

// Obsolete logout logic removed; handled in dashboard.js now.


// ----------------------------------------------------------------------
// 4. GSAP CINEMATIC ROUTING
// ----------------------------------------------------------------------

function handleRoleRedirect(role) {
    if (role === 'ADMIN') {
        window.location.href = 'admin.html';
    } else {
        window.location.href = 'dashboard.html';
    }
}

function transitionToDashboard() {
    // Zoom out the auth screen (3D effect) before redirecting
    gsap.to(authView, { 
        scale: 0.9, opacity: 0, duration: 0.8, ease: "power2.in",
        onComplete: () => handleRoleRedirect(state.user.role)
    });
}
// Cleared previous dashboard and mermaid UI code as they are moving to their own HTML files
