const views = {
  home: document.querySelector('[data-app-view="home"]'),
  badminton: document.querySelector('[data-app-view="badminton"]'),
  learning: document.querySelector('[data-app-view="learning"]'),
};

const routeClasses = {
  home: "home-page",
  badminton: "badminton-page",
  learning: "learning-standalone-page",
};

const slides = [
  { color: "#7d1e28", kicker: "Sport Training", title: "羽球 · 赛场", description: "竞技训练，是理解行动与反馈的起点", route: "badminton" },
  { color: "#264f4b", kicker: "Study & Growth", title: "学习 · 思考", description: "运动训练 × 计算机科学", route: "learning" },
];

const hero = document.querySelector(".home-hero");
const artworks = [...document.querySelectorAll(".hero-art")];
const current = document.querySelector("#slide-current");
const total = document.querySelector("#slide-total");
const kicker = document.querySelector("#slide-kicker");
const title = document.querySelector("#slide-title");
const description = document.querySelector("#slide-description");
const entry = document.querySelector("#slide-link");

let activeIndex = 0;
let activeRoute = "home";
let carouselLocked = false;
let transitionLocked = false;

const renderSlide = () => {
  const slide = slides[activeIndex];
  hero.style.setProperty("--slide-color", slide.color);
  current.textContent = String(activeIndex + 1).padStart(2, "0");
  total.textContent = String(slides.length).padStart(2, "0");
  kicker.textContent = slide.kicker;
  title.textContent = slide.title;
  description.textContent = slide.description;
  entry.dataset.route = slide.route;

  artworks.forEach((artwork, index) => {
    const isActive = index === activeIndex;
    artwork.className = `hero-art ${isActive ? "is-center" : activeIndex === 0 ? "is-right" : "is-left"}`;
  });
};

const applyRoute = (route) => {
  activeRoute = views[route] ? route : "home";
  Object.entries(views).forEach(([name, view]) => { view.hidden = name !== activeRoute; });
  document.body.className = routeClasses[activeRoute];
  document.title = activeRoute === "badminton"
    ? "ZHUKEAHYEW | 羽毛球"
    : activeRoute === "learning"
      ? "ZHUKEAHYEW | 学习"
      : "ZHUKEAHYEW | 首页";
};

const characterFor = (route) => {
  if (route === "home") return artworks[activeIndex];
  if (route === "badminton") return document.querySelector(".badminton-athlete");
  if (route === "learning") return document.querySelector(".learning-athlete");
  return null;
};

const fittedImageRect = (container, image) => {
  if (!container || !image?.naturalWidth || !image?.naturalHeight) return container;
  const imageRatio = image.naturalWidth / image.naturalHeight;
  if (container.width / container.height > imageRatio) {
    const height = container.height;
    const width = height * imageRatio;
    return { left: container.left + (container.width - width) / 2, top: container.top, width, height };
  }
  const width = container.width;
  const height = width / imageRatio;
  return { left: container.left, top: container.bottom - height, width, height };
};

const releaseTransition = (surface, flight, destinationCharacter) => {
  surface?.remove();
  flight?.remove();
  if (destinationCharacter) {
    destinationCharacter.style.visibility = "";
    destinationCharacter.style.opacity = "";
  }
  document.body.classList.remove("is-spa-transitioning");
  document.body.classList.add("has-spa-navigation");
  transitionLocked = false;
};

const runTransition = (route) => {
  transitionLocked = true;
  const sourceView = views[activeRoute];
  const sourceCharacter = characterFor(activeRoute);
  const sourceImage = sourceCharacter?.querySelector("img");
  const sourceRect = fittedImageRect(sourceCharacter?.getBoundingClientRect(), sourceImage);
  const surface = document.createElement("div");
  surface.className = "spa-surface-fade";
  surface.style.background = getComputedStyle(document.body).backgroundColor;

  // The scene snapshot prevents the background from dropping to a flat color.
  const sceneSnapshot = sourceView?.cloneNode(true);
  if (sceneSnapshot) {
    sceneSnapshot.classList.add("spa-scene-snapshot");
    sceneSnapshot.removeAttribute("data-app-view");
    sceneSnapshot.removeAttribute("hidden");
    sceneSnapshot.style.color = getComputedStyle(sourceView).color;
    const snapshotCharacter = activeRoute === "home"
      ? sceneSnapshot.querySelector(`.hero-art[data-slide="${activeIndex}"]`)
      : sceneSnapshot.querySelector(activeRoute === "badminton" ? ".badminton-athlete" : ".learning-athlete");
    if (snapshotCharacter) snapshotCharacter.style.visibility = "hidden";
    surface.append(sceneSnapshot);
  }
  document.body.append(surface);

  applyRoute(route);
  document.body.classList.add("is-spa-transitioning");

  const destinationCharacter = characterFor(route);
  const destinationImage = destinationCharacter?.querySelector("img");
  const destinationRect = fittedImageRect(destinationCharacter?.getBoundingClientRect(), destinationImage);

  surface.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: 560,
    easing: "cubic-bezier(0.4, 0, 0.2, 1)",
    fill: "forwards",
  });

  if (!sourceRect || !sourceImage || !destinationRect || !destinationCharacter) {
    window.setTimeout(() => releaseTransition(surface, null, null), 560);
    return;
  }

  destinationCharacter.style.visibility = "hidden";
  const flight = document.createElement("figure");
  flight.className = "spa-character-flight";
  const flightImage = sourceImage.cloneNode();
  const transitionFilter = "none";
  flightImage.style.filter = transitionFilter;
  flight.append(flightImage);
  Object.assign(flight.style, {
    left: `${sourceRect.left}px`,
    top: `${sourceRect.top}px`,
    width: `${sourceRect.width}px`,
    height: `${sourceRect.height}px`,
  });
  document.body.append(flight);

  const deltaX = destinationRect.left - sourceRect.left;
  const deltaY = destinationRect.top - sourceRect.top;
  const scaleX = destinationRect.width / sourceRect.width;
  const scaleY = destinationRect.height / sourceRect.height;
  const animation = flight.animate([
    { transform: "translate3d(0, 0, 0) scale(1)", filter: transitionFilter },
    {
      transform: `translate3d(${deltaX}px, ${deltaY}px, 0) scale(${scaleX}, ${scaleY})`,
      filter: transitionFilter,
    },
  ], {
    duration: 600,
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    fill: "forwards",
  });

  animation.finished.finally(() => {
    animation.cancel();
    releaseTransition(surface, flight, destinationCharacter);
  });
};

const navigate = (route, push = true) => {
  if (!views[route] || route === activeRoute || transitionLocked) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) applyRoute(route);
  else runTransition(route);
  if (push) history.pushState({ route }, "", `#${route}`);
};

const moveSlide = (direction) => {
  if (carouselLocked || activeRoute !== "home" || transitionLocked) return;
  carouselLocked = true;
  activeIndex = direction === "next" ? (activeIndex + 1) % slides.length : (activeIndex + slides.length - 1) % slides.length;
  renderSlide();
  window.setTimeout(() => { carouselLocked = false; }, 650);
};

document.querySelector("#slide-prev").addEventListener("click", () => moveSlide("previous"));
document.querySelector("#slide-next").addEventListener("click", () => moveSlide("next"));
entry.addEventListener("click", () => navigate(entry.dataset.route));
document.querySelectorAll("[data-home-return]").forEach((button) => button.addEventListener("click", () => navigate("home")));
document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") moveSlide("previous");
  if (event.key === "ArrowRight") moveSlide("next");
});
window.addEventListener("popstate", () => navigate(location.hash.slice(1) || "home", false));

const stage = document.querySelector(".badminton-stage");
if (stage && window.matchMedia("(pointer: fine)").matches) {
  stage.addEventListener("pointermove", (event) => {
    if (transitionLocked) return;
    stage.style.setProperty("--pointer-x", `${(event.clientX / window.innerWidth - 0.5) * 14}px`);
    stage.style.setProperty("--pointer-y", `${(event.clientY / window.innerHeight - 0.5) * 10}px`);
  });
  stage.addEventListener("pointerleave", () => {
    if (transitionLocked) return;
    stage.style.setProperty("--pointer-x", "0px");
    stage.style.setProperty("--pointer-y", "0px");
  });
}

const sectionLinks = [...document.querySelectorAll("[data-section-link]")];
const sectionPanels = [...document.querySelectorAll("[data-section-panel]")];
const selectSection = (section) => {
  const target = sectionPanels.find((panel) => panel.dataset.sectionPanel === section) || sectionPanels[0];
  sectionPanels.forEach((panel) => {
    const isActive = panel === target;
    panel.hidden = !isActive;
    panel.classList.toggle("is-active", isActive);
  });
  sectionLinks.forEach((link) => link.classList.toggle("is-active", link.dataset.sectionLink === target.dataset.sectionPanel));
};
sectionLinks.forEach((link) => link.addEventListener("click", () => selectSection(link.dataset.sectionLink)));

const projectLinks = [...document.querySelectorAll("[data-project-link]")];
const projectPanels = [...document.querySelectorAll("[data-project-panel]")];
const selectProject = (project) => {
  const target = projectPanels.find((panel) => panel.dataset.projectPanel === project) || projectPanels[0];
  projectPanels.forEach((panel) => { panel.hidden = panel !== target; panel.classList.toggle("is-active", panel === target); });
  projectLinks.forEach((button) => button.classList.toggle("is-active", button.dataset.projectLink === target.dataset.projectPanel));
};
projectLinks.forEach((button) => button.addEventListener("click", () => selectProject(button.dataset.projectLink)));

document.querySelectorAll("img").forEach((image) => image.decode?.().catch(() => {}));
renderSlide();
selectSection("education");
selectProject("travel");
applyRoute(location.hash.slice(1) || "home");
