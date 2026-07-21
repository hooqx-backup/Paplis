// PAPLIS shared site behaviour

initPageLoader();

document.addEventListener("DOMContentLoaded", () => {
  initNavToggle();
  initActiveNavLink();
  initContactForm();
  initRevealOnScroll();
  initCarousel();
  initFaqAccordion();
  initNewsletterForm();
  initBackToTop();
});

function initPageLoader() {
  const loader = document.querySelector("#page-loader");
  if (!loader) return;

  document.body.classList.add("is-loading");

  const MIN_VISIBLE_MS = 2200;
  const shownAt = Date.now();
  let hidden = false;

  function hideLoader() {
    if (hidden) return;
    hidden = true;
    const elapsed = Date.now() - shownAt;
    const wait = Math.max(0, MIN_VISIBLE_MS - elapsed);
    setTimeout(() => {
      loader.classList.add("loaded");
      document.body.classList.remove("is-loading");
    }, wait);
  }

  if (document.readyState === "complete") {
    hideLoader();
  } else {
    window.addEventListener("load", hideLoader);
  }

  // Safety net: never trap visitors behind the loader if something
  // (a slow/blocked asset) keeps the load event from firing.
  setTimeout(hideLoader, 8000);
}

function initNavToggle() {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  if (!header || !toggle) return;

  toggle.addEventListener("click", () => {
    header.classList.toggle("open");
    const expanded = header.classList.contains("open");
    toggle.setAttribute("aria-expanded", String(expanded));
    document.body.classList.toggle("nav-open", expanded);
  });

  document.querySelectorAll(".nav-links a").forEach((link) => {
    link.addEventListener("click", () => {
      header.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("nav-open");
    });
  });
}

function initActiveNavLink() {
  const current = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === current) {
      link.classList.add("active");
    }
  });
}

function initContactForm() {
  const form = document.querySelector("#contact-form");
  if (!form) return;

  const status = form.querySelector(".form-status");

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const required = form.querySelectorAll("[required]");
    let valid = true;
    required.forEach((field) => {
      if (!field.value.trim()) valid = false;
    });

    const email = form.querySelector("#email");
    if (email && email.value && !/^\S+@\S+\.\S+$/.test(email.value)) {
      valid = false;
    }

    status.classList.remove("success", "error", "show");
    if (!valid) {
      status.textContent = "Please fill in all required fields with a valid email.";
      status.classList.add("show", "error");
      return;
    }

    status.textContent = "Thanks, your message has been noted. Our team will get back to you shortly.";
    status.classList.add("show", "success");
    form.reset();
  });
}

function initCarousel() {
  const carousel = document.querySelector("#confidence-carousel");
  if (!carousel) return;

  const track = carousel.querySelector(".carousel-track");
  const slides = Array.from(carousel.querySelectorAll(".carousel-slide"));
  const dotsWrap = carousel.querySelector(".carousel-dots");
  const prevBtn = carousel.querySelector('[data-dir="-1"]');
  const nextBtn = carousel.querySelector('[data-dir="1"]');
  if (!track || !slides.length) return;

  let perView = getPerView();
  let index = 0;
  let autoplayTimer = null;

  function getPerView() {
    const w = window.innerWidth;
    if (w >= 1080) return 3;
    if (w >= 720) return 2;
    return 1;
  }

  function maxIndex() {
    return Math.max(0, slides.length - perView);
  }

  function buildDots() {
    dotsWrap.innerHTML = "";
    const count = maxIndex() + 1;
    for (let i = 0; i < count; i++) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "carousel-dot" + (i === index ? " active" : "");
      dot.setAttribute("aria-label", "Go to slide " + (i + 1));
      dot.addEventListener("click", () => goTo(i));
      dotsWrap.appendChild(dot);
    }
  }

  function update() {
    const slideWidth = slides[0].getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    track.style.transform = `translateX(-${index * (slideWidth + gap)}px)`;
    Array.from(dotsWrap.children).forEach((dot, i) => {
      dot.classList.toggle("active", i === index);
    });
  }

  function goTo(i) {
    index = Math.min(Math.max(i, 0), maxIndex());
    update();
    resetAutoplay();
  }

  function next() {
    index = index >= maxIndex() ? 0 : index + 1;
    update();
  }

  function resetAutoplay() {
    if (autoplayTimer) clearInterval(autoplayTimer);
    autoplayTimer = setInterval(next, 3000);
  }

  prevBtn.addEventListener("click", () => goTo(index - 1));
  nextBtn.addEventListener("click", () => goTo(index + 1));

  carousel.addEventListener("mouseenter", () => clearInterval(autoplayTimer));
  carousel.addEventListener("mouseleave", resetAutoplay);

  window.addEventListener("resize", () => {
    const newPerView = getPerView();
    if (newPerView !== perView) {
      perView = newPerView;
      index = Math.min(index, maxIndex());
      buildDots();
    }
    update();
  });

  buildDots();
  update();
  resetAutoplay();
}

function initFaqAccordion() {
  const items = document.querySelectorAll(".faq-item");
  if (!items.length) return;

  items.forEach((item) => {
    const question = item.querySelector(".faq-question");
    const answer = item.querySelector(".faq-answer");

    question.addEventListener("click", () => {
      const isActive = item.classList.contains("active");

      items.forEach((other) => {
        other.classList.remove("active");
        other.querySelector(".faq-question").setAttribute("aria-expanded", "false");
        other.querySelector(".faq-answer").style.maxHeight = null;
      });

      if (!isActive) {
        item.classList.add("active");
        question.setAttribute("aria-expanded", "true");
        answer.style.maxHeight = answer.scrollHeight + "px";
      }
    });
  });
}

function initNewsletterForm() {
  const form = document.querySelector("#newsletter-form");
  if (!form) return;

  const status = document.querySelector("#newsletter-status");

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const email = form.querySelector('input[type="email"]');
    status.classList.remove("success", "error", "show");

    if (!email || !/^\S+@\S+\.\S+$/.test(email.value)) {
      status.textContent = "Please enter a valid email address.";
      status.classList.add("show", "error");
      return;
    }

    status.textContent = "Thanks, you're on the list.";
    status.classList.add("show", "success");
    form.reset();
  });
}

function initBackToTop() {
  const btn = document.querySelector("#back-to-top");
  if (!btn) return;

  window.addEventListener("scroll", () => {
    btn.classList.toggle("show", window.scrollY > 500);
  });

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

function initRevealOnScroll() {
  const targets = Array.from(document.querySelectorAll("[data-animate]"));
  if (!targets.length) return;

  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    targets.forEach((el) => el.classList.add("in-view"));
    return;
  }

  const STAGGER_MS = 90;
  const MAX_STAGGER_STEPS = 7;
  const siblingIndex = new Map();

  targets.forEach((el) => {
    const parent = el.parentElement;
    const count = siblingIndex.get(parent) || 0;
    const delay = Math.min(count, MAX_STAGGER_STEPS) * STAGGER_MS;
    if (delay) el.style.transitionDelay = delay + "ms";
    siblingIndex.set(parent, count + 1);
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );

  targets.forEach((el) => observer.observe(el));
}
