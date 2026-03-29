// Protect the route immediately
const userStr = localStorage.getItem('nexus_user');
if (!userStr) {
    window.location.href = 'index.html'; // Kick out unauthenticated
}

const user = JSON.parse(userStr);

// UI Initialization
document.addEventListener('DOMContentLoaded', () => {
    // 1. Populate details
    document.getElementById('user-display-name').innerText = user.firstName 
        ? `${user.firstName} ${user.lastName}` 
        : user.email.split('@')[0].toUpperCase();
    
    document.getElementById('profile-email').innerText = user.email;
    document.getElementById('role-badge').innerText = user.role;

    // Admin visual changes
    if (user.role === 'ADMIN') {
        const badge = document.getElementById('role-badge');
        badge.classList.replace('text-blue-300', 'text-red-300');
        badge.classList.replace('bg-blue-500/20', 'bg-red-500/20');
        badge.classList.replace('border-blue-500/30', 'border-red-500/30');
    }

    // 2. Entrance Animation
    gsap.to('#dashboard-view', { y: 0, opacity: 1, duration: 1, ease: "power3.out" });
    gsap.from('.arch-node', { 
        scale: 0.8, opacity: 0, duration: 0.6, 
        stagger: 0.15, ease: "back.out(1.5)", delay: 0.2 
    });
    
    // Draw initial SVG lines
    gsap.from('path', { drawSVG: "0%", duration: 1.5, delay: 0.8, ease: "power2.inOut", stagger: 0.2 });
});

// Logical Flow Animation (Triggered by button)
document.getElementById('animate-flow-btn').addEventListener('click', (e) => {
    e.target.disabled = true;
    e.target.innerText = "Tracing Vector...";
    e.target.classList.replace('bg-blue-600', 'bg-blue-800');

    // Reset particles
    gsap.set(['#particle-1', '#particle-2', '#particle-3'], { opacity: 0 });

    const tl = gsap.timeline({
        onComplete: () => {
            e.target.disabled = false;
            e.target.innerText = "Trigger Flow Trace";
            e.target.classList.replace('bg-blue-800', 'bg-blue-600');
            // Flash the server node indicating success
            gsap.to('#node-server', { scale: 1.05, duration: 0.2, yoyo: true, repeat: 1 });
        }
    });

    // Animate browser -> node
    tl.to('#particle-1', { opacity: 1, duration: 0.1 })
      .fromTo('#particle-1', 
        { attr: { cx: 120, cy: 100 } },
        { attr: { cx: 450, cy: 100 }, duration: 0.8, ease: "power1.inOut" } // Simple cx animation for straight lines
      )
      .to('#particle-1', { opacity: 0, duration: 0.1 });

    // Flash Node.js
    tl.to('#node-server>div', { backgroundColor: 'rgba(59,130,246,0.4)', duration: 0.2, yoyo: true, repeat: 1 }, "-=0.1");

    // Split branch to Postgres & Redis
    tl.addLabel("split")
      // To Postgres
      .to('#particle-2', { opacity: 1, duration: 0.1 }, "split")
      .fromTo('#particle-2', 
        { attr: { cx: 550, cy: 100 } },
        { attr: { cx: 850, cy: 20 }, duration: 0.8, ease: "power1.inOut" }, "split"
      )
      .to('#particle-2', { opacity: 0, duration: 0.1 })
      // To Redis
      .to('#particle-3', { opacity: 1, duration: 0.1 }, "split")
      .fromTo('#particle-3', 
        { attr: { cx: 550, cy: 100 } },
        { attr: { cx: 850, cy: 180 }, duration: 0.8, ease: "power1.inOut" }, "split"
      )
      .to('#particle-3', { opacity: 0, duration: 0.1 });
    
    // Flash Databases
    tl.to('#node-db>div', { backgroundColor: 'rgba(16,185,129,0.3)', duration: 0.2, yoyo: true, repeat: 1 }, "-=0.2");
    tl.to('#node-redis>div', { backgroundColor: 'rgba(239,68,68,0.3)', duration: 0.2, yoyo: true, repeat: 1 }, "-=0.2");
});

// Logout
const hostname = window.location.hostname;
const API_BASE = `http://${hostname}:8000/api/v1`;
axios.defaults.withCredentials = true;

document.getElementById('logout-btn').addEventListener('click', async () => {
    try {
        await axios.post(`${API_BASE}/auth/logout`);
    } catch(err) {} 
    
    // ALWAYS clear local storage and kick out, even if API fails
    localStorage.removeItem('nexus_user');
    window.location.href = 'index.html';
});
