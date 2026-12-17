(() => {
  "use strict";

  const PHOTOS = [
    "photos/1.jpg",
    "photos/2.jpg",
    "photos/3.jpg",
    "photos/4.jpg",
    "photos/5.jpg",
    "photos/6.jpg",
    "photos/7.jpg",
    "photos/8.jpg",
    "photos/9.jpg",
    "photos/10.jpg",
    "photos/11.jpg",
  ];

  let currentIndex = 0;
  let lbIndex = 0;

  const $ = (sel) => document.querySelector(sel);

  function renderSlider() {
    const track = $("#slider-track");
    const thumbs = $("#thumbs-strip");
    if (!track || !thumbs) return;

    track.innerHTML = "";
    thumbs.innerHTML = "";

    PHOTOS.forEach((src, idx) => {
      const slide = document.createElement("div");
      slide.className = "slider-slide";
      const img = document.createElement("img");
      img.src = src;
      img.alt = `Фото ${idx + 1}`;
      img.loading = idx < 2 ? "eager" : "lazy";
      slide.appendChild(img);
      slide.addEventListener("click", () => {
        if ($("#slider-stage")?.dataset.swiped === "1") return;
        openLightbox(idx);
      });
      track.appendChild(slide);

      const thumb = document.createElement("button");
      thumb.type = "button";
      thumb.className = "thumb-btn";
      thumb.setAttribute("aria-label", `Фото ${idx + 1}`);
      thumb.innerHTML = `<img src="${src}" alt="" loading="lazy" />`;
      thumb.addEventListener("click", () => goToSlide(idx));
      thumbs.appendChild(thumb);
    });

    updateSlider();
  }

  function updateSlider() {
    const track = $("#slider-track");
    const bg = $("#slider-ambient-bg");
    const counter = $("#stage-counter");

    if (track) {
      track.style.transform = `translate3d(-${currentIndex * 100}%, 0, 0)`;
    }
    if (bg) {
      bg.style.backgroundImage = `url("${PHOTOS[currentIndex]}")`;
    }
    if (counter) {
      counter.textContent = `${currentIndex + 1} / ${PHOTOS.length}`;
    }

    const thumbButtons = document.querySelectorAll("#thumbs-strip .thumb-btn");
    thumbButtons.forEach((btn, idx) => {
      const active = idx === currentIndex;
      btn.classList.toggle("is-active", active);
      if (active) {
        btn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
      }
    });
  }

  function goToSlide(nextIndex) {
    const len = PHOTOS.length;
    currentIndex = ((nextIndex % len) + len) % len;
    updateSlider();
  }

  function openLightbox(idx) {
    const lb = $("#lightbox");
    if (!lb) return;
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    setLightboxIndex(idx);
  }

  function closeLightbox() {
    const lb = $("#lightbox");
    if (!lb || lb.hidden) return;
    lb.hidden = true;
    document.body.style.overflow = "";
  }

  function setLightboxIndex(nextIdx) {
    const len = PHOTOS.length;
    lbIndex = ((nextIdx % len) + len) % len;
    const img = $("#lb-img");
    const counter = $("#lb-counter");
    if (img) {
      img.src = PHOTOS[lbIndex];
      img.alt = `Фото ${lbIndex + 1}`;
    }
    if (counter) {
      counter.textContent = `${lbIndex + 1} / ${len}`;
    }
  }

  function initSwipe() {
    const stage = $("#slider-stage");
    const track = $("#slider-track");
    if (!stage || !track) return;

    let startX = 0;
    let startY = 0;
    let deltaX = 0;
    let dragging = false;
    let pointerId = null;

    stage.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      deltaX = 0;
      dragging = true;
      stage.dataset.swiped = "0";
      track.classList.add("is-dragging");
    });

    stage.addEventListener("pointermove", (e) => {
      if (!dragging || e.pointerId !== pointerId) return;
      deltaX = e.clientX - startX;
      const deltaY = e.clientY - startY;
      if (Math.abs(deltaY) > Math.abs(deltaX) && Math.abs(deltaX) < 12) return;
      if (Math.abs(deltaX) > 8) stage.dataset.swiped = "1";
      const base = -currentIndex * 100;
      const offset = (deltaX / Math.max(1, stage.clientWidth)) * 100;
      track.style.transform = `translate3d(${base + offset}%, 0, 0)`;
    });

    const end = (e) => {
      if (!dragging || e.pointerId !== pointerId) return;
      dragging = false;
      track.classList.remove("is-dragging");
      if (Math.abs(deltaX) > 45) {
        goToSlide(deltaX < 0 ? currentIndex + 1 : currentIndex - 1);
      } else {
        updateSlider();
      }
      deltaX = 0;
      pointerId = null;
      setTimeout(() => {
        stage.dataset.swiped = "0";
      }, 60);
    };

    stage.addEventListener("pointerup", end);
    stage.addEventListener("pointercancel", end);
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderSlider();
    initSwipe();

    $("#slider-prev")?.addEventListener("click", () => goToSlide(currentIndex - 1));
    $("#slider-next")?.addEventListener("click", () => goToSlide(currentIndex + 1));

    $("#lb-close")?.addEventListener("click", closeLightbox);
    $("#lb-backdrop")?.addEventListener("click", closeLightbox);
    $("#lb-prev")?.addEventListener("click", () => setLightboxIndex(lbIndex - 1));
    $("#lb-next")?.addEventListener("click", () => setLightboxIndex(lbIndex + 1));

    document.addEventListener("keydown", (e) => {
      const lb = $("#lightbox");
      const lbOpen = lb && !lb.hidden;
      if (lbOpen) {
        if (e.key === "Escape") closeLightbox();
        else if (e.key === "ArrowLeft") setLightboxIndex(lbIndex - 1);
        else if (e.key === "ArrowRight") setLightboxIndex(lbIndex + 1);
        return;
      }
      if (e.key === "ArrowLeft") goToSlide(currentIndex - 1);
      else if (e.key === "ArrowRight") goToSlide(currentIndex + 1);
    });
  });
})();
