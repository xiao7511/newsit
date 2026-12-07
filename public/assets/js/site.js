const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-nav");

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    navigation.classList.toggle("is-open", !isOpen);
  });
}

document.addEventListener("contextmenu", (event) => {
  if (!(event.target instanceof Element)) return;

  const imageContainer = event.target.closest("figure, a, .brand");
  if (imageContainer?.querySelector("img")) event.preventDefault();
});

document.addEventListener("dragstart", (event) => {
  if (event.target instanceof HTMLImageElement) event.preventDefault();
});

document.querySelectorAll("img").forEach((image) => {
  image.draggable = false;
});

document.querySelectorAll("[data-current-year]").forEach((element) => {
  element.textContent = String(new Date().getFullYear());
});

function revealGalleryImages(containers) {
  if (!containers.length || typeof IntersectionObserver !== "function"
    || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      observer.unobserve(target);

      const image = target.querySelector("img");
      const reveal = () => target.classList.add("image-reveal--visible");
      if (image.complete) reveal();
      else {
        image.addEventListener("load", reveal, { once: true });
        image.addEventListener("error", reveal, { once: true });
      }
    });
  }, { rootMargin: "0px 0px -24px 0px" });

  containers.forEach((container) => {
    container.classList.add("image-reveal");
    observer.observe(container);
  });
}

revealGalleryImages(document.querySelectorAll(".work-gallery .work-card, .project-cover, .project-gallery figure"));
