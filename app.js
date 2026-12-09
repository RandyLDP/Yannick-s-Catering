document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {
  /* ---------- Mobiel menu ---------- */
  const toggle = document.getElementById("mobile-menu");
  const navMenu = document.getElementById("nav-menu");

  const setMenu = (open) => {
    navMenu.classList.toggle("active", open);
    toggle.classList.toggle("active", open);
    document.body.classList.toggle("menu-open", open);
    if (open) document.getElementById("navbar").classList.remove("nav-hidden");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Menu sluiten" : "Menu openen");
  };

  toggle.addEventListener("click", () =>
    setMenu(!navMenu.classList.contains("active"))
  );
  navMenu.querySelectorAll("a").forEach((link) =>
    link.addEventListener("click", () => setMenu(false))
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });

  /* ---------- Navbar bij scrollen ---------- */
  const navbar = document.getElementById("navbar");
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    navbar.classList.toggle("nav-scrolled", y > 40);
    const hide =
      y > lastY && y > 300 && !navMenu.classList.contains("active");
    navbar.classList.toggle("nav-hidden", hide);
    lastY = Math.max(0, y);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Reveal-animaties ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Galerij, dienst-knoppen en formulier (alleen op de homepage) ---------- */
  const gallery = document.getElementById("gallery");
  const form = document.getElementById("contactForm");
  if (gallery && form) {
    /* ---------- Galerij-dots (mobiel) ---------- */
    const dotsWrap = document.getElementById("gallery-dots");
    const items = [...gallery.children];
    items.forEach(() => dotsWrap.appendChild(document.createElement("span")));
    const dots = [...dotsWrap.children];

    const updateDots = () => {
      const step = items[1].offsetLeft - items[0].offsetLeft || 1;
      const maxScroll = gallery.scrollWidth - gallery.clientWidth;
      let index = Math.round(gallery.scrollLeft / step);
      if (gallery.scrollLeft >= maxScroll - 4) index = items.length - 1;
      dots.forEach((d, i) => d.classList.toggle("active", i === index));
    };
    gallery.addEventListener("scroll", updateDots, { passive: true });
    updateDots();

    /* ---------- Dienst-knop vult formulier voor ---------- */
    const serviceSelect = document.getElementById("service");
    document.querySelectorAll("[data-service]").forEach((btn) =>
      btn.addEventListener("click", () => {
        serviceSelect.value = btn.dataset.service;
      })
    );

    /* ---------- Formulier versturen zonder pagina te verlaten ---------- */
    const status = document.createElement("p");
    status.className = "form-status";
    status.setAttribute("role", "status");
    form.appendChild(status);

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const button = form.querySelector('button[type="submit"]');
      button.disabled = true;
      status.className = "form-status";
      status.textContent = "Bezig met versturen…";

      try {
        const res = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });
        if (!res.ok) throw new Error("Request failed");
        form.reset();
        status.classList.add("success");
        status.textContent =
          "Bedankt! Je aanvraag is verstuurd. We nemen zo snel mogelijk contact met je op.";
      } catch {
        status.classList.add("error");
        status.textContent =
          "Er ging iets mis. Probeer het opnieuw of bel/WhatsApp ons op 06 19 02 23 99.";
      } finally {
        button.disabled = false;
      }
    });
  }

  /* ---------- Jaartal footer ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
});
