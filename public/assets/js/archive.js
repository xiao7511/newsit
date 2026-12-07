const archiveGallery = document.querySelector(".archive-gallery");

if (archiveGallery && typeof ResizeObserver === "function") {
  const covers = archiveGallery.querySelectorAll("figure");
  const placeCover = (cover) => {
    const gap = parseFloat(getComputedStyle(cover).marginBottom);
    cover.style.gridRowEnd = `span ${Math.ceil(cover.getBoundingClientRect().height + gap)}`;
  };
  const observer = new ResizeObserver((entries) => {
    entries.forEach(({ target }) => placeCover(target));
  });

  archiveGallery.classList.add("archive-gallery--masonry");
  covers.forEach((cover) => {
    placeCover(cover);
    observer.observe(cover);
  });
}

const archiveVideo = document.querySelector("[data-archive-video]");

if (archiveVideo && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  archiveVideo.play().catch(() => {
    // Native controls remain available when the browser blocks autoplay.
  });
}

const lightbox = document.querySelector(".archive-lightbox");

if (lightbox && typeof lightbox.showModal === "function") {
  const links = Array.from(document.querySelectorAll("[data-lightbox]"));
  const image = lightbox.querySelector("img");
  const position = lightbox.querySelector(".archive-lightbox-position");
  let selected = 0;
  let opener;

  const showImage = (index) => {
    selected = (index + links.length) % links.length;
    const link = links[selected];
    image.src = link.href;
    image.alt = link.querySelector("img").alt;
    position.textContent = `${selected + 1} / ${links.length}`;
  };

  links.forEach((link, index) => {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      showImage(index);
      lightbox.showModal();
    });
  });

  lightbox.querySelector(".archive-lightbox-previous").addEventListener("click", () => showImage(selected - 1));
  lightbox.querySelector(".archive-lightbox-next").addEventListener("click", () => showImage(selected + 1));
  lightbox.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") showImage(selected - 1);
    else if (event.key === "ArrowRight") showImage(selected + 1);
    else return;
    event.preventDefault();
  });
  lightbox.addEventListener("close", () => {
    image.removeAttribute("src");
    opener?.focus();
  });
}
