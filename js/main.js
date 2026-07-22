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
  initProductCardTilt();
  initReadingProgress();
  initLegalToc();
  initHeroTitleSwipe();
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

const WHATSAPP_NUMBER = "917003634890"; // +91 70036 34890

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

    const phone = form.querySelector("#phone");
    if (phone && phone.value && !/^[+\d][\d\s-]{6,}$/.test(phone.value.trim())) {
      valid = false;
    }

    status.classList.remove("success", "error", "show");
    if (!valid) {
      status.textContent = "Please fill in all required fields with a valid email and phone number.";
      status.classList.add("show", "error");
      return;
    }

    status.textContent = "Thanks, your message has been noted. Opening WhatsApp to send it to our team...";
    status.classList.add("show", "success");

    const waUrl = buildWhatsAppUrl(form);
    setTimeout(() => {
      window.open(waUrl, "_blank", "noopener");
    }, 700);

    form.reset();
  });
}

function buildWhatsAppUrl(form) {
  const get = (name) => (form.querySelector(`[name="${name}"]`)?.value || "").trim();

  const reasonSelect = form.querySelector("#reason");
  const reasonText = reasonSelect && reasonSelect.selectedIndex > 0
    ? reasonSelect.options[reasonSelect.selectedIndex].text
    : "";

  const lines = [
    "New inquiry from the PAPLIS website:",
    "",
    `Name: ${get("name")}`,
    `Email: ${get("email")}`,
    `Phone: ${get("phone")}`,
  ];
  if (get("company")) lines.push(`Company: ${get("company")}`);
  if (reasonText) lines.push(`Reason: ${reasonText}`);
  lines.push("", `Message: ${get("message")}`);

  const text = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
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

function initProductCardTilt() {
  const cards = document.querySelectorAll(".card-grid-dense .card");
  if (!cards.length) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (window.matchMedia("(hover: none), (pointer: coarse)").matches) return;

  const MAX_TILT_DEG = 8;
  const LIFT_PX = 10;

  cards.forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;

      card.style.setProperty("--rx", `${(px - 0.5) * MAX_TILT_DEG * 2}deg`);
      card.style.setProperty("--ry", `${(0.5 - py) * MAX_TILT_DEG * 2}deg`);
      card.style.setProperty("--lift", `-${LIFT_PX}px`);
      card.style.setProperty("--mx", `${px * 100}%`);
      card.style.setProperty("--my", `${py * 100}%`);
      card.classList.add("is-tilting");
    });

    card.addEventListener("mouseleave", () => {
      card.classList.remove("is-tilting");
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
      card.style.setProperty("--lift", "0px");
    });
  });
}

function initReadingProgress() {
  const bar = document.querySelector("#reading-progress");
  if (!bar) return;

  function update() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const pct = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    bar.style.width = pct + "%";
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
}

function initLegalToc() {
  const toc = document.querySelector(".legal-toc");
  if (!toc) return;

  const links = Array.from(toc.querySelectorAll("a"));
  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);
  const indicator = toc.querySelector(".legal-toc-indicator");

  function setActive(link) {
    if (!link) return;
    links.forEach((l) => l.classList.remove("active"));
    link.classList.add("active");
    if (indicator) {
      indicator.style.transform = `translateY(${link.offsetTop}px)`;
      indicator.style.height = link.offsetHeight + "px";
    }
  }

  links.forEach((link) => {
    link.addEventListener("click", () => setActive(link));
  });

  if (!("IntersectionObserver" in window) || !sections.length) {
    setActive(links[0]);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const match = links.find((l) => l.getAttribute("href") === `#${entry.target.id}`);
          if (match) setActive(match);
        }
      });
    },
    { rootMargin: "-110px 0px -70% 0px", threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
  setActive(links[0]);
}

function initHeroTitleSwipe() {
  const wrap = document.querySelector("#hero-title-swipe");
  if (!wrap) return;

  const lines = Array.from(wrap.querySelectorAll(".hero-title-line"));
  if (lines.length < 2) return;

  lines.forEach((line, i) => {
    line.classList.add(i === 0 ? "is-active" : "is-waiting");
  });

  function lockHeight() {
    const heights = lines.map((line) => {
      const prevPosition = line.style.position;
      line.style.position = "static";
      const h = line.getBoundingClientRect().height;
      line.style.position = prevPosition;
      return h;
    });
    wrap.style.minHeight = Math.max(...heights) + "px";
  }

  lockHeight();
  window.addEventListener("resize", lockHeight);

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const ROTATE_MS = 2000;
  const TRANSITION_MS = 650;
  let activeIndex = 0;

  setInterval(() => {
    const current = lines[activeIndex];
    const nextIndex = (activeIndex + 1) % lines.length;
    const next = lines[nextIndex];

    current.classList.remove("is-active");
    current.classList.add("is-leaving");

    next.classList.remove("is-waiting");
    next.classList.add("is-active");

    activeIndex = nextIndex;

    setTimeout(() => {
      current.classList.remove("is-leaving");
      current.classList.add("is-waiting");
    }, TRANSITION_MS);
  }, ROTATE_MS);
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
