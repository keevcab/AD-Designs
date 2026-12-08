// AD.DESIGNS — interacciones de navegación y ventanas flotantes
const modals = [...document.querySelectorAll(".modal")];

function openModal(id, stack = false) {
  const modal = document.getElementById(id);
  if (!modal) return;
  if (!stack) modals.forEach(item => {
    item.classList.remove("is-open");
    item.setAttribute("aria-hidden", "true");
  });
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
}

function closeModal(modal) {
  if (!modal) return;
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  if (!document.querySelector(".modal.is-open")) {
    document.body.classList.remove("modal-open");
  }
}

document.querySelectorAll("[data-modal]").forEach(button => {
  button.addEventListener("click", () => openModal(button.dataset.modal));
});

document.querySelectorAll(".modal-close").forEach(button => {
  button.addEventListener("click", () => closeModal(button.closest(".modal")));
});

modals.forEach(modal => {
  modal.addEventListener("click", event => {
    if (event.target === modal) closeModal(modal);
  });
});

document.querySelectorAll("[data-open]").forEach(button => {
  button.addEventListener("click", () => openModal(button.dataset.open));
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    const open = document.querySelectorAll(".modal.is-open");
    closeModal(open[open.length - 1]);
  }
});

// Formulario de contacto — envío real con Web3Forms (https://web3forms.com), gratis.
// 1) Entrá a web3forms.com, escribí TU email y copiá el "Access Key" que te llega por correo.
// 2) Pegalo acá abajo. Los mensajes del formulario van a llegar a ese email.
const WEB3FORMS_KEY = "PASTE_YOUR_ACCESS_KEY_HERE";

const contactForm = document.getElementById("contact-form");
const formStatus = contactForm.querySelector(".form-status");
const sendBtn = contactForm.querySelector(".send-btn");

function setStatus(text, type) {
  formStatus.textContent = text;
  formStatus.className = "form-status" + (type ? " is-" + type : "");
}

contactForm.addEventListener("submit", async event => {
  event.preventDefault();
  const data = new FormData(contactForm);
  if (data.get("botcheck")) return; // campo trampa anti-spam: los bots lo completan
  if (WEB3FORMS_KEY.startsWith("PASTE_")) {
    setStatus("The contact form isn't connected yet.", "error");
    console.warn("Pegá tu Access Key de Web3Forms en WEB3FORMS_KEY (script.js).");
    return;
  }
  const label = sendBtn.querySelector("span");
  const original = label.textContent;
  sendBtn.disabled = true;
  label.textContent = "SENDING…";
  setStatus("");
  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: WEB3FORMS_KEY,
        subject: "New inquiry from AD.DESIGNS",
        from_name: "AD.DESIGNS website",
        name: data.get("name"),
        email: data.get("email"),
        message: data.get("message")
      })
    });
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json.message || "Request failed");
    contactForm.reset();
    setStatus("Message sent. Thank you — I'll get back to you soon.", "ok");
  } catch (err) {
    setStatus("Something went wrong. Please try again in a moment.", "error");
  } finally {
    sendBtn.disabled = false;
    label.textContent = original;
  }
});


/* ==========================================================
   VENTANA DE PROYECTO
   El contenido de cada proyecto vive en index.html, dentro de
   <template id="project-NN">. Acá solo se abre y se navega.
   ========================================================== */
const cards = [...document.querySelectorAll(".project-card")];
const projectModal = document.getElementById("project-modal");
const projectPanel = projectModal.querySelector(".modal-panel");
const projectContent = document.getElementById("project-content");
let currentProject = 0;
let lastCard = null;

const cardId = i => cards[i].dataset.project || String(i + 1).padStart(2, "0");
const cardLabel = i => cards[i].querySelector("b").textContent;

function renderProject(i) {
  currentProject = i;
  const tpl = document.getElementById("project-" + cardId(i));
  let view;
  if (tpl) view = tpl.content.cloneNode(true);
  else {
    view = document.createElement("div");
    view.className = "pj";
    view.textContent = "Missing <template id=\"project-" + cardId(i) + "\"> for this project in index.html.";
  }
  projectContent.replaceChildren(view);
  const mk = (step, text) => {
    const b = document.createElement("button");
    b.textContent = text;
    b.dataset.step = step;
    return b;
  };
  const n = cards.length, nav = document.createElement("div");
  nav.className = "pj-nav";
  const all = mk(0, "ALL PROJECTS");
  all.className = "pj-all";
  nav.append(mk(-1, "← " + cardLabel((i - 1 + n) % n)), all, mk(1, cardLabel((i + 1) % n) + " →"));
  (projectContent.querySelector(".pj") || projectContent).appendChild(nav);
  projectPanel.scrollTop = 0;
}

function openProject(i) {
  renderProject(i);
  openModal("project-modal", true);
  projectModal.querySelector(".modal-close").focus({ preventScroll: true });
}

cards.forEach((card, i) => {
  card.addEventListener("click", event => {
    event.preventDefault();
    lastCard = card;
    openProject(i);
  });
});

projectContent.addEventListener("click", event => {
  const btn = event.target.closest("[data-step]");
  if (!btn) return;
  const step = Number(btn.dataset.step);
  if (step === 0) { closeModal(projectModal); if (lastCard) lastCard.focus({ preventScroll: true }); return; }
  renderProject((currentProject + step + cards.length) % cards.length);
});

// Flechas del teclado: proyecto anterior / siguiente
document.addEventListener("keydown", e => {
  if (!projectModal.classList.contains("is-open") || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
  renderProject((currentProject + (e.key === "ArrowRight" ? 1 : -1) + cards.length) % cards.length);
});

// Al cerrar el proyecto, el foco vuelve a la tarjeta (el portfolio sigue abierto debajo).
projectModal.querySelector(".modal-close").addEventListener("click", () => lastCard && lastCard.focus({ preventScroll: true }));

/* ==========================================================
   PARTÍCULAS — fondo futurista (canvas)
   Ajustá cantidad, velocidad y color acá.
   ========================================================== */
(() => {
  const cv = document.getElementById("particles");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const BLUE = "0,160,228", LINK = 120, REACH = 160;
  let w, h, ps = [], raf = 0, timer;
  const mouse = { x: -999, y: -999 };

  function setup() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = cv.clientWidth; h = cv.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(110, (w * h) / 14000));
    ps = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3 - .05,
      r: Math.random() * 1.4 + .4, c: Math.random() < .7 ? BLUE : "235,245,255"
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = .6;
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i];
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < REACH && d > 0) {
        if (d < 110) { p.x += (dx / d) * .5; p.y += (dy / d) * .5; }
        ctx.strokeStyle = `rgba(${BLUE},${(1 - d / REACH) * .6})`;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
      p.x += p.vx; p.y += p.vy;
      if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10;
      if (p.y < -10) p.y = h + 10; else if (p.y > h + 10) p.y = -10;
      ctx.fillStyle = `rgba(${p.c},.85)`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      for (let j = i + 1; j < ps.length; j++) {
        const q = ps[j], l = Math.hypot(p.x - q.x, p.y - q.y);
        if (l < LINK) {
          ctx.strokeStyle = `rgba(${BLUE},${(1 - l / LINK) * .24})`;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
    }
  }

  const loop = () => { draw(); raf = requestAnimationFrame(loop); };
  const start = () => { if (reduce) draw(); else if (!raf) loop(); };

  window.addEventListener("pointermove", e => {
    const r = cv.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  document.addEventListener("pointerleave", () => { mouse.x = mouse.y = -999; });
  window.addEventListener("resize", () => { clearTimeout(timer); timer = setTimeout(() => { setup(); if (reduce) draw(); }, 150); });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else start();
  });

  setup(); start();
})();
