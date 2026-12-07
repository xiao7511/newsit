const archiveHeader = document.querySelector("[data-archive-header]");

if (archiveHeader) {
  const menuToggle = archiveHeader.querySelector(".archive-menu-toggle");
  const pageContent = document.querySelectorAll("main, .site-footer");
  const mobile = window.matchMedia("(max-width: 799px)");
  let lastScroll = Math.max(0, window.scrollY);
  let scrollFrame = 0;

  const setMenu = (open) => {
    archiveHeader.classList.toggle("archive-header--menu-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    pageContent.forEach((element) => { element.inert = open; });
  };

  const updateHeader = () => {
    scrollFrame = 0;
    const scroll = Math.max(0, window.scrollY);
    const pastHeader = scroll >= archiveHeader.offsetHeight;
    archiveHeader.classList.toggle("archive-header--surface", pastHeader);

    if (!pastHeader) {
      archiveHeader.classList.remove("archive-header--hidden");
      lastScroll = scroll;
    } else if (Math.abs(scroll - lastScroll) >= 4) {
      archiveHeader.classList.toggle("archive-header--hidden", scroll > lastScroll);
      lastScroll = scroll;
    }
  };

  updateHeader();
  window.addEventListener("scroll", () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateHeader);
  }, { passive: true });

  menuToggle.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") !== "true"));
  archiveHeader.addEventListener("click", (event) => {
    if (event.target.closest(".archive-navigation a")) setMenu(false);
  });
  archiveHeader.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      menuToggle.focus();
    }
  });
  mobile.addEventListener("change", () => setMenu(false));
}

if (typeof ResizeObserver === "function") {
  const placeCover = (cover) => {
    cover.style.gridRowEnd = `span ${Math.max(1, Math.ceil(cover.getBoundingClientRect().height))}`;
  };
  const masonry = new ResizeObserver((entries) => {
    entries.forEach(({ target }) => placeCover(target));
  });

  document.querySelectorAll(".archive-gallery, .archive-images--masonry").forEach((gallery) => {
    gallery.classList.add("archive-gallery--masonry");
    gallery.querySelectorAll("figure").forEach((cover) => {
      placeCover(cover);
      masonry.observe(cover);
    });
  });
}

if (typeof IntersectionObserver === "function" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const showWhenLoaded = (figure) => {
    const image = figure.querySelector("img");
    const reveal = () => figure.classList.add("archive-reveal--visible");
    if (image.complete) reveal();
    else {
      image.addEventListener("load", reveal, { once: true });
      image.addEventListener("error", reveal, { once: true });
    }
  };

  const revealOnScroll = new IntersectionObserver((entries) => {
    entries.forEach(({ isIntersecting, target }) => {
      if (isIntersecting) {
        revealOnScroll.unobserve(target);
        showWhenLoaded(target);
      }
    });
  }, { rootMargin: "0px 0px -24px 0px" });

  document.querySelectorAll(".archive-gallery figure, .archive-images figure").forEach((figure) => {
    figure.classList.add("archive-reveal");
    revealOnScroll.observe(figure);
  });
}

const archiveVideo = document.querySelector("[data-archive-video]");

if (archiveVideo && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  archiveVideo.play().catch(() => {
    // Native controls remain available when the browser blocks autoplay.
  });
}

const lightbox = document.querySelector(".archive-lightbox");
const lightboxGallery = document.querySelector("[data-lightbox-gallery]");

if (lightbox && lightboxGallery && typeof lightbox.showModal === "function") {
  const slides = Array.from(lightboxGallery.querySelectorAll("figure img"));
  const image = lightbox.querySelector("img");
  const position = lightbox.querySelector(".archive-lightbox-position");
  const doublePressWindow = 500;
  const doublePressDistance = 24;
  let selected = 0;
  let opener;
  let previousTap;
  let lastTouchEnd = -Infinity;
  let lastMouseClick = -Infinity;

  const showImage = (index) => {
    previousTap = undefined;
    selected = (index + slides.length) % slides.length;
    const slide = slides[selected];
    image.src = slide.src;
    image.alt = slide.alt;
    position.textContent = `${selected + 1} / ${slides.length}`;
  };

  const showNextImage = () => showImage(selected + 1);

  lightboxGallery.querySelectorAll("[data-lightbox]").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const index = slides.indexOf(link.querySelector("img"));
      if (index < 0) return;
      event.preventDefault();
      opener = link;
      lastTouchEnd = -Infinity;
      lastMouseClick = -Infinity;
      showImage(index);
      lightbox.showModal();
    });
  });

  lightbox.querySelector(".archive-lightbox-previous").addEventListener("click", () => showImage(selected - 1));
  lightbox.querySelector(".archive-lightbox-next").addEventListener("click", showNextImage);

  const mouseDirection = (clientX) => {
    const bounds = image.getBoundingClientRect();
    return clientX < bounds.left + bounds.width / 2 ? -1 : 1;
  };

  const isTouchClick = (event) => event.pointerType === "touch" || event.sourceCapabilities?.firesTouchEvents
    || (!event.pointerType && performance.now() - lastTouchEnd <= doublePressWindow);

  image.addEventListener("click", (event) => {
    if (isTouchClick(event)) return;
    lastMouseClick = performance.now();
    showImage(selected + mouseDirection(event.clientX));
  });

  image.addEventListener("dblclick", (event) => {
    // Desktop browsers normally send both click events before the double-click.
    if (isTouchClick(event) || performance.now() - lastMouseClick <= doublePressWindow) return;
    showImage(selected + 2 * mouseDirection(event.clientX));
  });

  image.addEventListener("pointerup", ({ pointerType, isPrimary, clientX, clientY }) => {
    if (pointerType !== "touch" || !isPrimary) return;

    const time = performance.now();
    lastTouchEnd = time;
    if (previousTap && time - previousTap.time <= doublePressWindow
      && Math.hypot(clientX - previousTap.x, clientY - previousTap.y) <= doublePressDistance) {
      showNextImage();
    } else {
      previousTap = { time, x: clientX, y: clientY };
    }
  });

  image.addEventListener("pointercancel", () => { previousTap = undefined; });
  image.addEventListener("contextmenu", (event) => event.preventDefault());
  lightbox.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") showImage(selected - 1);
    else if (event.key === "ArrowRight") showNextImage();
    else return;
    event.preventDefault();
  });
  lightbox.addEventListener("close", () => {
    image.removeAttribute("src");
    opener?.focus();
  });
}
