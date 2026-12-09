/* ITPRF Andalucía · microinteracciones ligeras
   Solo presentación: no modifica formularios, permisos ni datos. */
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const path = location.pathname.split("/").pop() || "index.html";

  document.querySelectorAll(".nav-links a").forEach(link => {
    const target = (link.getAttribute("href") || "").split("#")[0];
    if (target && target === path) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });

  if (reduceMotion) return;

  const revealTargets = [
    ".service-choice", ".tile", ".all-service", ".calculator-tile",
    ".premium-card", ".detail-panel", ".detail-aside", ".premium-extranjeria",
    ".premium-procedure", ".legal-section", ".legal-stat", ".account-tools",
    ".membership-shop", ".home-itp-quick", ".home-calculator-banner",
    ".account-panel", ".premium-hero", ".all-services-hero"
  ].join(",");

  const items = [...document.querySelectorAll(revealTargets)];
  if ("IntersectionObserver" in window && items.length) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -35px 0px" });

    items.forEach((item, index) => {
      item.classList.add("ui-reveal");
      item.style.setProperty("--reveal-delay", `${Math.min(index % 6, 5) * 55}ms`);
      observer.observe(item);
    });
  }

  const progress = document.createElement("div");
  progress.className = "reading-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.appendChild(progress);
  let queued = false;
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const value = max > 0 ? Math.min(100, Math.max(0, window.scrollY / max * 100)) : 0;
    progress.style.transform = `scaleX(${value / 100})`;
    queued = false;
  };
  window.addEventListener("scroll", () => {
    if (!queued) {
      queued = true;
      window.requestAnimationFrame(updateProgress);
    }
  }, { passive: true });
  updateProgress();
})();