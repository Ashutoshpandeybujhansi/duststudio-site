(() => {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("primary-nav");
  if (!toggle || !nav) return;

  const desktopQuery = window.matchMedia("(min-width: 44rem)");

  function syncNav() {
    if (desktopQuery.matches) {
      nav.hidden = false;
      toggle.setAttribute("aria-expanded", "false");
    } else if (toggle.getAttribute("aria-expanded") !== "true") {
      nav.hidden = true;
    }
  }

  toggle.addEventListener("click", () => {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!isOpen));
    nav.hidden = isOpen;
  });

  nav.addEventListener("click", (event) => {
    if (!desktopQuery.matches && event.target.closest("a")) {
      toggle.setAttribute("aria-expanded", "false");
      nav.hidden = true;
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !desktopQuery.matches && toggle.getAttribute("aria-expanded") === "true") {
      toggle.setAttribute("aria-expanded", "false");
      nav.hidden = true;
      toggle.focus();
    }
  });

  desktopQuery.addEventListener("change", syncNav);
  syncNav();
})();
