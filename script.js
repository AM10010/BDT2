
/* ============================================================
   CONFIG — edit the party date here
============================================================ */
const partyDate = new Date("2026-09-20T17:00:00");
/* ============================================================
   COUNTDOWN
============================================================ */
const el = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, "0");
const prev = { d: null, h: null, m: null, s: null };
function setNum(id, val, key) {
  const node = el(id);
  const str = pad(val);
  if (node.textContent !== str) {
    node.textContent = str;
    if (prev[key] !== null) {
      node.classList.remove("flip");
      void node.offsetWidth; // restart animation
      node.classList.add("flip");
    }
    prev[key] = val;
  }
}
function tick() {
  const now = new Date();
  let diff = partyDate - now;
  if (diff <= 0) {
    setNum("days", 0, "d"); setNum("hours", 0, "h");
    setNum("minutes", 0, "m"); setNum("seconds", 0, "s");
    if (!window.__partyStarted) {
      window.__partyStarted = true;
      const cd = document.getElementById("countdown");
      const msg = document.createElement("div");
      msg.className = "w-100 text-center mt-3 fw-bold";
      msg.style.fontFamily = "'Baloo 2', cursive";
      msg.style.fontSize = "1.5rem";
      msg.textContent = "🎉 The party has started! 🎉";
      cd.appendChild(msg);
      burstConfetti(180);
    }
    return;
  }
  const d = Math.floor(diff / 86400000); diff -= d*86400000;
  const h = Math.floor(diff / 3600000);  diff -= h*3600000;
  const m = Math.floor(diff / 60000);    diff -= m*60000;
  const s = Math.floor(diff / 1000);
  setNum("days", d, "d"); setNum("hours", h, "h");
  setNum("minutes", m, "m"); setNum("seconds", s, "s");
}
tick(); setInterval(tick, 1000);
/* ============================================================
   FLOATING BALLOONS + CONFETTI (hero + footer)
============================================================ */
const palette = ["#F4B942", "#FF6F59", "#6A2C70", "#FFE9A8", "#FFB199"];
function spawnBalloons(container, count) {
  for (let i = 0; i < count; i++) {
    const b = document.createElement("div");
    b.className = "balloon";
    b.style.left = Math.random() * 100 + "%";
    b.style.background = palette[i % palette.length];
    b.style.animationDuration = (8 + Math.random() * 10) + "s";
    b.style.animationDelay = (Math.random() * 8) + "s";
    const scale = 0.6 + Math.random() * 0.9;
    b.style.transform = `scale(${scale})`;
    container.appendChild(b);
  }
}
function spawnConfetti(container, count) {
  for (let i = 0; i < count; i++) {
    const c = document.createElement("div");
    c.className = "confetti";
    c.style.left = Math.random() * 100 + "%";
    c.style.background = palette[i % palette.length];
    c.style.animationDuration = (4 + Math.random() * 5) + "s";
    c.style.animationDelay = (Math.random() * 6) + "s";
    c.style.transform = `rotate(${Math.random()*360}deg)`;
    container.appendChild(c);
  }
}
const heroBg = document.querySelector(".hero .bg-anim");
const footerBg = document.querySelector(".footer-anim");
spawnBalloons(heroBg, 12);
spawnConfetti(heroBg, 40);
spawnBalloons(footerBg, 6);
spawnConfetti(footerBg, 25);
/* Confetti burst on submit / countdown end */
function burstConfetti(count = 120) {
  const layer = document.createElement("div");
  layer.style.cssText = "position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:9999;";
  document.body.appendChild(layer);
  for (let i = 0; i < count; i++) {
    const c = document.createElement("div");
    const size = 6 + Math.random()*8;
    c.style.cssText = `
      position:absolute;top:50%;left:50%;
      width:${size}px;height:${size*1.4}px;
      background:${palette[i % palette.length]};
      border-radius:2px;opacity:.95;
      transform:translate(-50%,-50%);
    `;
    const angle = Math.random() * Math.PI * 2;
    const dist = 200 + Math.random() * 500;
    const x = Math.cos(angle) * dist;
    const y = Math.sin(angle) * dist;
    c.animate(
      [
        { transform: "translate(-50%,-50%) rotate(0)", opacity: 1 },
        { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) rotate(${720*Math.random()}deg)`, opacity: 0 }
      ],
      { duration: 1400 + Math.random()*800, easing: "cubic-bezier(.15,.7,.3,1)", fill: "forwards" }
    );
  }
  setTimeout(() => layer.remove(), 2400);
}
/* ============================================================
   SCROLL REVEAL
============================================================ */
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add("visible");
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(n => io.observe(n));
/* ============================================================
   RSVP TOGGLE + FORM
============================================================ */
let choice = null;
document.querySelectorAll(".toggle-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".toggle-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    choice = btn.dataset.choice;
  });
});
const form = document.getElementById("rsvpForm");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = el("name").value.trim();
  const contact = el("contact").value.trim();
  const guests = el("guests").value;
  if (!name || !contact || !guests) {
    form.classList.add("was-validated");
    [...form.querySelectorAll("input")].forEach(i => {
      if (!i.value.trim()) i.classList.add("is-invalid"); else i.classList.remove("is-invalid");
    });
    return;
  }
  if (!choice) {
    alert("Please choose whether you'll join the celebration 🎈");
    return;
  }
  const msg = el("successMsg");
  msg.style.display = "block";
  msg.textContent = choice === "yes"
    ? `🎊 Yay ${name}! We can't wait to celebrate with you.`
    : `💜 Thanks ${name}, you'll be missed. We'll save you some cake!`;
  if (choice === "yes") burstConfetti(160);
  form.reset();
  document.querySelectorAll(".toggle-btn").forEach(b => b.classList.remove("active"));
  choice = null;
});
/* Year */
document.getElementById("year").textContent = new Date().getFullYear();

const lb = document.getElementById("lightbox");
const lbImg = document.getElementById("lightboxImg");
document.querySelectorAll(".gallery-item img").forEach(img => {
  img.addEventListener("click", () => {
    lbImg.src = img.src.replace(/w=\d+/, "w=1600");
    lbImg.alt = img.alt;
    lb.classList.add("open");
  });
});
document.getElementById("closeLb").addEventListener("click", () => lb.classList.remove("open"));
lb.addEventListener("click", (e) => { if (e.target === lb) lb.classList.remove("open"); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") lb.classList.remove("open"); });
