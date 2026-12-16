// Project cards: auto-crossfade image galleries (faster on hover) and reveal cards on scroll.
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canObserve = "IntersectionObserver" in window;

  function initGallery(media) {
    const slides = media.querySelectorAll(".pc-slide");
    const dots = media.querySelectorAll(".pc-dot");
    if (slides.length < 2) return;
    const base = parseInt(media.dataset.interval, 10) || 3500;
    let idx = 0;
    let timer = null;
    let visible = !canObserve;
    let hover = false;

    function show(n) {
      slides[idx].classList.remove("is-active");
      if (dots[idx]) dots[idx].classList.remove("is-active");
      idx = (n + slides.length) % slides.length;
      slides[idx].classList.add("is-active");
      if (dots[idx]) dots[idx].classList.add("is-active");
    }

    function schedule() {
      clearInterval(timer);
      timer = null;
      if (reduce && !hover) return;
      if (!visible && !hover) return;
      timer = setInterval(() => show(idx + 1), hover ? Math.max(1200, base / 2) : base);
    }

    const link = media.closest("a") || media;
    link.addEventListener("mouseenter", () => {
      hover = true;
      show(idx + 1);
      schedule();
    });
    link.addEventListener("mouseleave", () => {
      hover = false;
      schedule();
    });

    if (canObserve) {
      new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            visible = en.isIntersecting;
            schedule();
          });
        },
        { threshold: 0.35 }
      ).observe(media);
    } else {
      schedule();
    }
  }

  function initReveal() {
    const cols = document.querySelectorAll(".project-col");
    if (reduce || !canObserve || !cols.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          const el = en.target;
          const siblings = Array.from(el.parentElement.children);
          el.style.transitionDelay = (siblings.indexOf(el) % 3) * 0.12 + "s";
          el.classList.add("is-visible");
          io.unobserve(el);
        });
      },
      { threshold: 0.12 }
    );
    cols.forEach((c) => {
      c.classList.add("pc-reveal");
      io.observe(c);
    });
  }

  function init() {
    document.querySelectorAll(".pc-media").forEach(initGallery);
    initReveal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
