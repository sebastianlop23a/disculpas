(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = document.querySelector(".hero");
  const enterLink = document.querySelector("[data-enter]");
  const menuToggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector("#primary-navigation");
  const progressBar = document.querySelector(".scroll-progress");

  if (menuToggle && navigation) {
    const closeMenu = () => {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Abrir navegación");
      navigation.classList.remove("is-open");
    };

    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Abrir navegación" : "Cerrar navegación");
      navigation.classList.toggle("is-open", !isOpen);
    });

    navigation.addEventListener("click", (event) => {
      if (event.target instanceof HTMLAnchorElement) closeMenu();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }

  if (enterLink && hero) {
    enterLink.addEventListener("click", (event) => {
      if (reducedMotion) return;
      event.preventDefault();
      hero.classList.add("is-entering");
      window.setTimeout(() => {
        document.querySelector("#artist").scrollIntoView({ behavior: "smooth" });
        history.replaceState(null, "", "#artist");
        hero.classList.remove("is-entering");
      }, 420);
    });
  }

  if (progressBar) {
    let ticking = false;
    const updateProgress = () => {
      const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0;
      progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
      ticking = false;
    };

    window.addEventListener("scroll", () => {
      if (!ticking) {
        window.requestAnimationFrame(updateProgress);
        ticking = true;
      }
    }, { passive: true });
    updateProgress();
  }

  const revealTargets = document.querySelectorAll(
    ".artist-heading, .artist-story, .artist-facts, .live-copy > *, .music-card, .universe-card, .timeline-stop, .gallery-heading, .photo, .finale-content"
  );

  if (!reducedMotion && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -36px 0px" });

    document.documentElement.classList.add("js-ready");
    revealTargets.forEach((element, index) => {
      element.classList.add("reveal");
      element.style.setProperty("--reveal-delay", `${(index % 4) * 65}ms`);
      revealObserver.observe(element);
    });
  }

  const particleCanvas = document.querySelector(".particle-field");
  const particleContext = particleCanvas?.getContext("2d");

  if (particleCanvas && particleContext) {
    const context = particleContext;
    const pointer = { x: -1000, y: -1000 };
    let particles = [];
    let width = 0;
    let height = 0;
    let frameId = 0;
    let heroIsVisible = true;
    let lastFrame = 0;

    const makeParticles = () => {
      const count = Math.min(68, Math.max(24, Math.round(width / 19)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: .5 + Math.random() * 1.5,
        speed: .06 + Math.random() * .24,
        drift: (Math.random() - .5) * .17,
        phase: Math.random() * Math.PI * 2,
        tint: Math.random() > .83 ? 1 : 0
      }));
    };

    const resizeCanvas = () => {
      const bounds = particleCanvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = bounds.width;
      height = bounds.height;
      particleCanvas.width = Math.round(width * ratio);
      particleCanvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      makeParticles();
      if (reducedMotion) drawParticles(0, false);
    };

    const drawParticles = (time, animate) => {
      context.clearRect(0, 0, width, height);
      const points = [];

      particles.forEach((particle) => {
        if (animate) {
          particle.y -= particle.speed;
          particle.x += particle.drift + Math.sin(time / 1600 + particle.phase) * .12;
          if (particle.y < -4) {
            particle.y = height + 4;
            particle.x = Math.random() * width;
          }
        }

        const pointerDistance = Math.hypot(particle.x - pointer.x, particle.y - pointer.y);
        const influence = Math.max(0, 1 - pointerDistance / 190);
        const alpha = .2 + (Math.sin(time / 900 + particle.phase) + 1) * .18 + influence * .55;
        const color = particle.tint ? "242, 75, 184" : "105, 226, 255";
        context.beginPath();
        context.fillStyle = `rgba(${color}, ${alpha})`;
        context.shadowBlur = influence * 12;
        context.shadowColor = `rgba(${color}, .75)`;
        context.arc(particle.x, particle.y, particle.radius + influence * 1.3, 0, Math.PI * 2);
        context.fill();
        points.push({ x: particle.x, y: particle.y, color });
      });

      context.shadowBlur = 0;
      for (let first = 0; first < points.length; first += 1) {
        for (let second = first + 1; second < points.length; second += 1) {
          const distance = Math.hypot(points[first].x - points[second].x, points[first].y - points[second].y);
          if (distance < 92) {
            context.beginPath();
            context.strokeStyle = `rgba(117, 170, 255, ${(1 - distance / 92) * .12})`;
            context.lineWidth = .6;
            context.moveTo(points[first].x, points[first].y);
            context.lineTo(points[second].x, points[second].y);
            context.stroke();
          }
        }
      }
    };

    const animateParticles = (time) => {
      frameId = 0;
      if (!heroIsVisible || document.hidden) return;
      if (time - lastFrame > 30) {
        drawParticles(time, true);
        lastFrame = time;
      }
      frameId = window.requestAnimationFrame(animateParticles);
    };

    const startParticles = () => {
      if (!reducedMotion && heroIsVisible && !document.hidden && !frameId) {
        frameId = window.requestAnimationFrame(animateParticles);
      }
    };

    particleCanvas.addEventListener("pointermove", (event) => {
      const bounds = particleCanvas.getBoundingClientRect();
      pointer.x = event.clientX - bounds.left;
      pointer.y = event.clientY - bounds.top;
    }, { passive: true });

    particleCanvas.addEventListener("pointerleave", () => {
      pointer.x = -1000;
      pointer.y = -1000;
    });

    window.addEventListener("resize", resizeCanvas, { passive: true });
    document.addEventListener("visibilitychange", startParticles);
    resizeCanvas();

    if ("IntersectionObserver" in window) {
      const heroObserver = new IntersectionObserver(([entry]) => {
        heroIsVisible = entry.isIntersecting;
        if (!heroIsVisible && frameId) {
          window.cancelAnimationFrame(frameId);
          frameId = 0;
        } else {
          startParticles();
        }
      });
      heroObserver.observe(hero);
    }

    startParticles();
  }

  const photoFigures = Array.from(document.querySelectorAll(".photo"));
  const lightbox = document.querySelector("#lightbox");

  if (lightbox && photoFigures.length) {
    const lightboxImage = lightbox.querySelector(".lightbox-image");
    const caption = lightbox.querySelector(".lightbox-caption");
    const count = lightbox.querySelector(".lightbox-count");
    const closeButton = lightbox.querySelector(".lightbox-close");
    const previousButton = lightbox.querySelector(".lightbox-prev");
    const nextButton = lightbox.querySelector(".lightbox-next");
    let currentIndex = 0;
    let returnFocus = null;
    let previousOverflow = "";

    const renderPhoto = () => {
      const figure = photoFigures[currentIndex];
      const image = figure.querySelector("img");
      const description = figure.querySelector("figcaption")?.textContent?.trim() || image.alt;
      lightboxImage.src = image.currentSrc || image.src;
      lightboxImage.alt = image.alt;
      caption.textContent = description;
      count.textContent = `${String(currentIndex + 1).padStart(2, "0")} / ${String(photoFigures.length).padStart(2, "0")}`;
    };

    const openLightbox = (index, trigger) => {
      currentIndex = index;
      returnFocus = trigger;
      previousOverflow = document.body.style.overflow;
      renderPhoto();
      lightbox.hidden = false;
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      closeButton.focus();
    };

    const closeLightbox = () => {
      lightbox.hidden = true;
      lightbox.setAttribute("aria-hidden", "true");
      lightboxImage.removeAttribute("src");
      document.body.style.overflow = previousOverflow;
      returnFocus?.focus();
    };

    const moveLightbox = (direction) => {
      currentIndex = (currentIndex + direction + photoFigures.length) % photoFigures.length;
      renderPhoto();
    };

    photoFigures.forEach((figure, index) => {
      figure.tabIndex = 0;
      figure.setAttribute("role", "button");
      figure.setAttribute("aria-label", `Abrir foto ${index + 1} de ${photoFigures.length}`);
      figure.addEventListener("click", () => openLightbox(index, figure));
      figure.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openLightbox(index, figure);
        }
      });
    });

    closeButton.addEventListener("click", closeLightbox);
    previousButton.addEventListener("click", () => moveLightbox(-1));
    nextButton.addEventListener("click", () => moveLightbox(1));
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", (event) => {
      if (lightbox.hidden) return;
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") moveLightbox(-1);
      if (event.key === "ArrowRight") moveLightbox(1);
      if (event.key === "Tab") {
        const focusable = [closeButton, previousButton, nextButton];
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  if (!reducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".music-card, .universe-card").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const bounds = card.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width;
        const y = (event.clientY - bounds.top) / bounds.height;
        card.style.setProperty("--tilt-x", `${(0.5 - y) * 2.4}deg`);
        card.style.setProperty("--tilt-y", `${(x - 0.5) * 3.2}deg`);
      });

      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--tilt-x", "0deg");
        card.style.setProperty("--tilt-y", "0deg");
      });
    });
  }
})();
