const BASE = new URL('.', document.currentScript.src).href;
const abs = (p) => new URL(p, BASE).href;
const contentEl = document.getElementById('page-content');

async function loadPage(url,addToHistory = true) {
    url = abs(url);
    contentEl.classList.add('fade-out');

    try{
        const res = await fetch(url);
        if (!res.ok) throw new Error('Page not found');
        const html = await res.text();

        await new Promise(r => setTimeout(r, 250));

        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const newContent = doc.getElementById('page-content');

        if (newContent){
            contentEl.className = newContent.className;
            contentEl.innerHTML = newContent.innerHTML;
        }

        document.title = doc.title;

        if (addToHistory){
            history.pushState({ url }, '', url);
        }

        contentEl.classList.remove('fade-out');
        contentEl.classList.add('fade-in');
        setTimeout(() => contentEl.classList.remove('fade-in'), 300);

        updateBurgerState();
        window.scrollTo(0, 0);
    } catch (err) {
        window.location.href = url;
    }
}

document.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (!link) return;

    const url = link.getAttribute('href');
    const isInternal = link.hostname === window.location.hostname;
    const isHtml = url && !url.startsWith('#') && !url.startsWith('mailto:');

    if (isInternal && isHtml && link.target !== '_blank') {
        e.preventDefault();
        loadPage(url);
    }
});

window.addEventListener('popstate', (e) =>{
    loadPage(window.location.href, false);
});

fetch(abs('bg-grid.html'))
    .then(response => response.text())
    .then(data => {
        document.getElementById('bg-placeholder').innerHTML = data;
    });

function updateBurgerState() {
    const burgerBtn = document.getElementById('burgerBtn');
    if (!burgerBtn) return; // хедер ещё не загружен

    const currentPage = window.location.pathname.split('/').pop();

    if (currentPage === 'menu.html') {
        burgerBtn.href = 'index.html';
        document.body.classList.add('menu-page');
    } else {
        burgerBtn.href = 'menu.html';
        document.body.classList.remove('menu-page');
    }
}

function setupHeader() {
    const placeholder = document.getElementById('header-placeholder');
    const header = placeholder.querySelector('header');
    if (!header) return;

    const syncHeight = () => {
        const top = parseFloat(getComputedStyle(header).top) || 0;
        placeholder.style.height = (header.offsetHeight + top) + 'px';
    };

    syncHeight();
    new ResizeObserver(syncHeight).observe(header);
    window.addEventListener('resize', syncHeight);
}

fetch(abs('header.html'))
    .then(response => {
        if (!response.ok) throw new Error('header.html: ' + response.status);
        return response.text();
    })
    .then(data => {
        const placeholder = document.getElementById('header-placeholder');
        placeholder.innerHTML = data;

        placeholder.querySelectorAll('img').forEach(img => {
            img.src = abs(img.getAttribute('src'));
        });

        setupHeader();
        updateBurgerState();
    })
    .catch(err => console.error('Header load failed:', err));

(function () {
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouchDevice) return;

    function initCursor() {
        const target = document.getElementById('cursorTarget');

        if (!target) {
            return setTimeout(initCursor, 50);
        }

        let mouseX = window.innerWidth / 2;
        let mouseY = window.innerHeight / 2;
        let posX = mouseX;
        let posY = mouseY;
        const speed = 0.07;

        window.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        });

        function animate() {
            posX += (mouseX - posX) * speed;
            posY += (mouseY - posY) * speed;
            target.style.transform = `translate(${posX}px, ${posY}px) translate(-50%, -50%)`;
            requestAnimationFrame(animate);
        }

        animate();
    }

    initCursor();

})();

document.addEventListener('mouseover', (e) =>{
    const link = e.target.closest('.menu-projects a');
    if (!link) return;
    const img = document.getElementById(link.dataset.img);
    if (img) img.style.opacity = 1;
});

document.addEventListener('mouseout', (e) =>{
    const link = e.target.closest('.menu-projects a');
    if (!link) return;
    const img = document.getElementById(link.dataset.img);
    if (img) img.style.opacity = 0;
});

document.addEventListener('DOMContentLoaded', () => {
    const counters = document.querySelectorAll('.counter');
    const duration = 1500; // speed numbers

    const animate = (el) => {
        const target = parseInt(el.dataset.target, 10) || 0;
        const start = performance.now();

        const tick = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(target * eased);
            if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animate(entry.target);
                obs.unobserve(entry.target);
            }
        });
    }, {threshold: 0.5});

    counters.forEach(c => observer.observe(c));
});