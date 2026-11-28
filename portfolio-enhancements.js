(() => {
  "use strict";

  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  // Scroll progress bar and active menu item
  const progress = document.querySelector(".progress");
  const sections = $$("section[id], footer[id]");
  const links = $$(".main-nav a");
  const nav = document.querySelector(".main-nav");
  let lastActive = "";

  function onScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    progress.style.transform = `scaleX(${ratio})`;

    let active = "";
    sections.forEach((s) => {
      if (s.getBoundingClientRect().top < 160) active = s.id;
    });
    if (max > 0 && window.scrollY >= max - 2) active = "contact";

    links.forEach((a) => {
      const on = a.getAttribute("href") === `#${active}`;
      a.setAttribute("aria-current", String(on));
      // On phones the menu scrolls sideways: keep the active item visible.
      if (on && active !== lastActive) {
        nav.scrollTo({ left: a.offsetLeft - nav.offsetLeft - 24, behavior: "auto" });
      }
    });
    if (active === "home" && lastActive !== "home") nav.scrollTo({ left: 0 });
    lastActive = active;
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  // Sections slide in when they reach the screen
  if (!reduceMotion && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove("pending");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.05 });

    $$(".reveal").forEach((el) => {
      if (el.getBoundingClientRect().top > window.innerHeight) {
        el.classList.add("pending");
        observer.observe(el);
      }
    });
  }

  if (!finePointer) return;

  // Light that follows the cursor
  const glow = document.querySelector(".glow");
  window.addEventListener("pointermove", (e) => {
    glow.style.setProperty("--px", `${e.pageX}px`);
    glow.style.setProperty("--py", `${e.pageY}px`);
  }, { passive: true });

  // 3D tilt on cards
  $$(".tilt").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const box = card.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width;
      const y = (e.clientY - box.top) / box.height;
      // Wide or tall cards tilt less, so that they do not look warped.
      const strength = Math.max(box.width, box.height) > 600 ? 2 : 5;
      card.style.setProperty("--mx", `${x * 100}%`);
      card.style.setProperty("--my", `${y * 100}%`);
      if (reduceMotion) return;
      card.style.setProperty("--rx", `${(0.5 - y) * strength}deg`);
      card.style.setProperty("--ry", `${(x - 0.5) * strength}deg`);
    });
    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });
})();
