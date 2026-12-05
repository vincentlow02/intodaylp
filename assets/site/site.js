const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const home = document.querySelector(".page-main--home");

if (home && !reducedMotion.matches) {
  const hero = home.querySelector("#hero");
  if (!location.hash && window.scrollY === 0) hero?.classList.add("home-hero-enter");

  if ("IntersectionObserver" in window) {
    const subjects = home.querySelectorAll(
      ".philosophy .artwork, .workflow-intro, .use-case, .closing-media"
    );
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("home-reveal");
        reveal.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -8% 0px" });
    subjects.forEach(subject => {
      if (subject.getBoundingClientRect().top >= window.innerHeight) reveal.observe(subject);
    });
    reducedMotion.addEventListener("change", event => {
      if (!event.matches) return;
      reveal.disconnect();
      hero?.classList.remove("home-hero-enter");
      subjects.forEach(subject => subject.classList.remove("home-reveal"));
    });
  }
}

const heroDemo = document.querySelector("[data-hero-demo]");
if (heroDemo) {
  const toggle = document.querySelector("[data-hero-motion]");
  const playIcon = toggle.querySelector("[data-hero-play]");
  const pauseIcon = toggle.querySelector("[data-hero-pause]");
  let wantsPlayback = !reducedMotion.matches;
  let inView = false;

  const updateToggle = () => {
    playIcon.hidden = !heroDemo.paused;
    pauseIcon.hidden = heroDemo.paused;
  };
  const syncPlayback = () => {
    if (wantsPlayback && inView) heroDemo.play().catch(updateToggle);
    else heroDemo.pause();
  };

  toggle.hidden = false;
  toggle.addEventListener("click", () => {
    wantsPlayback = heroDemo.paused;
    syncPlayback();
  });
  heroDemo.addEventListener("play", updateToggle);
  heroDemo.addEventListener("pause", updateToggle);
  reducedMotion.addEventListener("change", () => {
    wantsPlayback = !reducedMotion.matches;
    syncPlayback();
  });
  new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= 0.2;
    syncPlayback();
  }, { threshold: 0.2 }).observe(heroDemo);
}

const menu = document.querySelector(".menu-toggle");
const nav = document.getElementById("primary-nav");
const desktopNavigation = matchMedia("(min-width: 1024px)");

if (menu && nav) {
  const showNavigation = (expanded, restoreFocus = false) => {
    const desktop = desktopNavigation.matches;
    menu.hidden = desktop;
    menu.setAttribute("aria-expanded", String(!desktop && expanded));
    menu.setAttribute("aria-label", expanded ? menu.dataset.closeLabel : menu.dataset.openLabel);
    nav.hidden = !desktop && !expanded;
    if (restoreFocus && !desktop) menu.focus();
  };

  showNavigation(false);
  menu.addEventListener("click", () => {
    const expanded = menu.getAttribute("aria-expanded") !== "true";
    showNavigation(expanded);
    if (expanded) nav.querySelector("a")?.focus();
  });
  desktopNavigation.addEventListener("change", () => showNavigation(false, nav.contains(document.activeElement)));
  nav.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (!link || desktopNavigation.matches) return;
    showNavigation(false);
    const target = link.pathname === location.pathname && link.hash
      ? document.getElementById(link.hash.slice(1))
      : null;
    if (target) {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      showNavigation(false, true);
    }
  });
}

const languagePicker = document.querySelector(".language-picker");
if (languagePicker) {
  const trigger = languagePicker.querySelector("summary");
  const choices = languagePicker.querySelectorAll("a[hreflang]");
  const keepSection = () => {
    const hash = location.hash;
    for (const choice of choices) choice.hash = hash;
  };

  keepSection();
  window.addEventListener("hashchange", keepSection);
  document.addEventListener("click", event => {
    if (languagePicker.open && !languagePicker.contains(event.target)) languagePicker.open = false;
  });
  languagePicker.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !languagePicker.open) return;
    event.stopPropagation();
    languagePicker.open = false;
    trigger.focus();
  });
}

for (const widget of document.querySelectorAll("[data-workflow]")) {
  const tabList = widget.querySelector("[data-tab-list]");
  const tabs = [...tabList.querySelectorAll("a")];
  const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
  if (panels.some(panel => !panel)) continue;

  tabList.setAttribute("role", "tablist");
  const activate = (index, focus = false) => {
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    if (focus) tabs[index].focus();
  };

  tabs.forEach((tab, index) => {
    tab.id = `research-tab-${panels[index].id}`;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panels[index].id);
    panels[index].setAttribute("role", "tabpanel");
    panels[index].setAttribute("aria-labelledby", tab.id);
    panels[index].tabIndex = 0;
    tab.addEventListener("click", event => {
      event.preventDefault();
      activate(index);
    });
    tab.addEventListener("keydown", event => {
      const next = {
        ArrowRight: (index + 1) % tabs.length,
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
        " ": index,
        Enter: index
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      activate(next, true);
    });
  });

  const openLinkedTab = () => {
    const linked = panels.findIndex(panel => `#${panel.id}` === location.hash);
    if (linked >= 0) activate(linked);
  };
  activate(Math.max(0, panels.findIndex(panel => `#${panel.id}` === location.hash)));
  window.addEventListener("hashchange", openLinkedTab);
}
