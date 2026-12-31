// ==========================================================================
// 1. FLOATING PILL NAVBAR & ACTIVE SPY
// ==========================================================================
const hamburger = document.getElementById("hamburger");
const navLinks = document.getElementById("nav-links");
const navItems = document.querySelectorAll(".nav-links a");
const sections = document.querySelectorAll("section[id]");

if (hamburger && navLinks) {
    hamburger.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("open");
        hamburger.setAttribute("aria-expanded", String(isOpen));
    });

    navItems.forEach(link => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("open");
            hamburger.setAttribute("aria-expanded", "false");
        });
    });
}

function updateActiveNav() {
    const scrollY = window.pageYOffset;
    sections.forEach(section => {
        const top = section.offsetTop - 130;
        const height = section.offsetHeight;
        const id = section.getAttribute("id");
        if (scrollY >= top && scrollY < top + height) {
            navItems.forEach(item => {
                item.classList.toggle("active", item.getAttribute("href") === `#${id}`);
            });
        }
    });
}

window.addEventListener("scroll", updateActiveNav, { passive: true });
updateActiveNav();

// ==========================================================================
// 2. BLUEPRINT-TO-UI SCROLL REVEAL
// ==========================================================================
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const bpElements = document.querySelectorAll(".bp-reveal");

if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    bpElements.forEach(el => el.classList.add("bp-ready"));
} else {
    const bpObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const target = entry.target;
            target.classList.add("bp-building");
            setTimeout(() => {
                target.classList.remove("bp-building");
                target.classList.add("bp-ready");
            }, 340);
            observer.unobserve(target);
        });
    }, {
        threshold: 0.1,
        rootMargin: "0px 0px -24px 0px"
    });

    bpElements.forEach(el => bpObserver.observe(el));
}

// ==========================================================================
// 3. AMBIENT CYAN PARTICLE BACKGROUND
// ==========================================================================
const bgCanvas = document.getElementById("bgCanvas");
if (bgCanvas && !prefersReducedMotion) {
    const ctx = bgCanvas.getContext("2d");
    let particles = [];
    const COUNT = 42;

    function resizeBg() {
        bgCanvas.width = window.innerWidth;
        bgCanvas.height = window.innerHeight;
    }

    function initParticles() {
        particles = Array.from({ length: COUNT }, () => ({
            x: Math.random() * bgCanvas.width,
            y: Math.random() * bgCanvas.height,
            r: Math.random() * 1.8 + 0.6,
            vx: (Math.random() - 0.5) * 0.28,
            vy: -Math.random() * 0.35 - 0.08,
            alpha: Math.random() * 0.55 + 0.15
        }));
    }

    function drawBg() {
        ctx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
        for (const p of particles) {
            p.x += p.vx;
            p.y += p.vy;
            if (p.y < -10) {
                p.y = bgCanvas.height + 10;
                p.x = Math.random() * bgCanvas.width;
            }
            if (p.x < -10) p.x = bgCanvas.width + 10;
            if (p.x > bgCanvas.width + 10) p.x = -10;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(0, 217, 255, ${p.alpha})`;
            ctx.fill();
        }
        requestAnimationFrame(drawBg);
    }

    resizeBg();
    initParticles();
    drawBg();
    window.addEventListener("resize", () => {
        resizeBg();
        initParticles();
    });
}

// ==========================================================================
// 4. INTERACTIVE 3D PARTICLE ORB (CONTACT SECTION)
// ==========================================================================
const orbCanvas = document.getElementById("orbCanvas");
if (orbCanvas) {
    const octx = orbCanvas.getContext("2d");
    const W = orbCanvas.width;
    const H = orbCanvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const radius = 128;
    const numPoints = 96;
    const palette = ["#00D9FF", "#A5F3FC", "#007D9C", "#F5F7FA", "#38bdf8", "#0ea5e9"];

    // Fibonacci sphere points
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const spherePts = Array.from({ length: numPoints }, (_, i) => {
        const y = 1 - (i / (numPoints - 1)) * 2;
        const r = Math.sqrt(1 - y * y);
        const theta = goldenAngle * i;
        return {
            x: Math.cos(theta) * r,
            y,
            z: Math.sin(theta) * r,
            color: palette[i % palette.length],
            size: (i % 3) + 2.4
        };
    });

    let rotY = 0;
    let rotX = 0.25;
    let speedY = 0.008;
    let targetRotX = 0.25;

    orbCanvas.addEventListener("mousemove", (e) => {
        const rect = orbCanvas.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        speedY = 0.008 + nx * 0.025;
        targetRotX = ny * 0.8;
    });

    orbCanvas.addEventListener("mouseleave", () => {
        speedY = 0.008;
        targetRotX = 0.25;
    });

    function renderOrb() {
        octx.clearRect(0, 0, W, H);

        // Soft backdrop glow
        const grad = octx.createRadialGradient(cx, cy, 10, cx, cy, radius * 1.35);
        grad.addColorStop(0, "rgba(0, 217, 255, 0.2)");
        grad.addColorStop(0.6, "rgba(0, 125, 156, 0.1)");
        grad.addColorStop(1, "transparent");
        octx.fillStyle = grad;
        octx.fillRect(0, 0, W, H);

        if (!prefersReducedMotion) {
            rotY += speedY;
            rotX += (targetRotX - rotX) * 0.06;
        }

        const cosY = Math.cos(rotY);
        const sinY = Math.sin(rotY);
        const cosX = Math.cos(rotX);
        const sinX = Math.sin(rotX);

        const projected = spherePts.map(pt => {
            const x1 = pt.x * cosY - pt.z * sinY;
            const z1 = pt.z * cosY + pt.x * sinY;
            const y2 = pt.y * cosX - z1 * sinX;
            const z2 = z1 * cosX + pt.y * sinX;
            const scale = 2.4 / (2.8 - z2);
            return {
                px: cx + x1 * radius * scale * 0.72,
                py: cy + y2 * radius * scale * 0.72,
                z: z2,
                scale,
                color: pt.color,
                size: pt.size
            };
        }).sort((a, b) => a.z - b.z);

        for (const p of projected) {
            const alpha = Math.max(0.25, Math.min(1, (p.z + 1.2) / 2));
            octx.beginPath();
            octx.arc(p.px, p.py, p.size * p.scale, 0, Math.PI * 2);
            octx.fillStyle = p.color;
            octx.globalAlpha = alpha;
            octx.shadowColor = p.color;
            octx.shadowBlur = 12;
            octx.fill();
        }
        octx.globalAlpha = 1;
        octx.shadowBlur = 0;

        if (!prefersReducedMotion) {
            requestAnimationFrame(renderOrb);
        }
    }

    renderOrb();
}

// ==========================================================================
// 5. PROJECT DETAIL MODAL
// ==========================================================================
const modal = document.getElementById("projectModal");
const modalBackdrop = document.getElementById("modalBackdrop");
const modalClose = document.getElementById("modalClose");
const modalImg = document.getElementById("modalImg");
const modalCategory = document.getElementById("modalCategory");
const modalTitle = document.getElementById("modalTitle");
const modalDesc = document.getElementById("modalDesc");
const modalTags = document.getElementById("modalTags");
const modalLink = document.getElementById("modalLink");

function openProjectModal(card) {
    if (!modal || !card.dataset.title) return;
    modalImg.src = card.dataset.img || "";
    modalImg.alt = card.dataset.title;
    modalCategory.textContent = card.dataset.category || "PROJECT";
    modalTitle.textContent = card.dataset.title;
    modalDesc.textContent = card.dataset.desc || "";

    modalTags.innerHTML = "";
    (card.dataset.tags || "").split(",").filter(Boolean).forEach(tag => {
        const span = document.createElement("span");
        span.textContent = tag.trim();
        modalTags.appendChild(span);
    });

    if (card.dataset.link) {
        modalLink.href = card.dataset.link;
        modalLink.style.display = "inline-flex";
    } else {
        modalLink.style.display = "none";
    }

    modal.hidden = false;
    document.body.style.overflow = "hidden";
}

function closeProjectModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
}

document.querySelectorAll(".work-card[data-title]").forEach(card => {
    card.addEventListener("click", () => openProjectModal(card));
    card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openProjectModal(card);
        }
    });
});

if (modalClose) modalClose.addEventListener("click", closeProjectModal);
if (modalBackdrop) modalBackdrop.addEventListener("click", closeProjectModal);
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) closeProjectModal();
});

// ==========================================================================
// 6. COPY EMAIL & CONTACT FORM FEEDBACK
// ==========================================================================
const copyEmailBtn = document.getElementById("copyEmailBtn");
if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText("karthickrajam05@gmail.com");
            copyEmailBtn.textContent = "Copied!";
            setTimeout(() => {
                copyEmailBtn.textContent = "Copy";
            }, 1800);
        } catch {
            copyEmailBtn.textContent = "karthickrajam05@gmail.com";
        }
    });
}

const EMAILJS_SERVICE_ID = "service_2oox17k";
const EMAILJS_TEMPLATE_ID = "template_kgpr84b";
const EMAILJS_PUBLIC_KEY = "mDtYzs73A1RZbsiI5";

if (window.emailjs) {
    emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
}

const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const submitBtn = document.getElementById("submitBtn");
const submitToast = document.getElementById("submitToast");
let toastTimer;

if (contactForm) {
    contactForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const message = document.getElementById("message").value.trim();
        const honeypot = contactForm.querySelector('input[name="_honeypot"]');

        const setStatus = (text, type) => {
            if (formStatus) {
                formStatus.textContent = text;
                formStatus.className = `form-status ${type}`;
            }
        };

        if (honeypot && honeypot.value.trim() !== "") {
            return;
        }

        if (!name || !email || !message) {
            setStatus("Please fill in your name, email, and message.", "error");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setStatus("Please enter a valid email address.", "error");
            return;
        }

        if (!window.emailjs) {
            setStatus("Email service failed to load. Please email karthickrajam05@gmail.com directly.", "error");
            return;
        }

        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = "Sending...";
        }
        setStatus("Sending message...", "success");

        const templateParams = {
            title: `Portfolio Inquiry from ${name}`,
            name,
            email,
            message,
            time: new Date().toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short"
            })
        };

        try {
            await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams);
            contactForm.reset();
            setStatus("Message sent successfully! Thank you for reaching out.", "success");
            if (submitToast) {
                clearTimeout(toastTimer);
                submitToast.hidden = false;
                toastTimer = setTimeout(() => {
                    submitToast.hidden = true;
                }, 5000);
            }
        } catch (error) {
            console.error("EmailJS error:", error);
            setStatus("Failed to send message. Please try again or email karthickrajam05@gmail.com directly.", "error");
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = "Send message";
            }
        }
    });
}
