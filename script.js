// Shared behaviour for every page
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Footer year
document.querySelectorAll(".year").forEach(e => (e.textContent = new Date().getFullYear()));

// Fade cards and sections in as they scroll into view
const revealItems = document.querySelectorAll(".reveal");
if (reduceMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach(e => e.classList.add("in"));
} else {
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach(e => io.observe(e));
}

// Count numbers up from 0 (e.g. the stats on the home page)
document.querySelectorAll("[data-count]").forEach(el => {
  const target = Number(el.dataset.count);
  const start = Number(el.dataset.from || 0);
  if (reduceMotion) { el.textContent = target; return; }
  const duration = 1200;
  let t0;
  const step = t => {
    t0 ??= t;
    const p = Math.min((t - t0) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(start + (target - start) * eased);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
});

// Typing effect for the rotating roles in the home page hero
const typed = document.getElementById("typed");
if (typed) {
  const roles = JSON.parse(typed.dataset.roles);
  if (reduceMotion) {
    typed.textContent = roles[0];
  } else {
    let r = 0, i = 0, deleting = false;
    const tick = () => {
      const word = roles[r];
      i += deleting ? -1 : 1;
      typed.textContent = word.slice(0, i);
      let delay = deleting ? 35 : 70;
      if (!deleting && i === word.length) { deleting = true; delay = 1800; }
      else if (deleting && i === 0) { deleting = false; r = (r + 1) % roles.length; delay = 350; }
      setTimeout(tick, delay);
    };
    tick();
  }
}

// Copy email button on the contact page
const copyBtn = document.getElementById("copyEmail");
if (copyBtn) {
  copyBtn.addEventListener("click", async () => {
    const msg = document.getElementById("copied");
    try {
      await navigator.clipboard.writeText(copyBtn.dataset.email);
      msg.textContent = "✓ Copied to clipboard";
    } catch {
      msg.textContent = "Couldn't copy. Please copy it from above.";
    }
    setTimeout(() => (msg.textContent = ""), 2500);
  });
}
