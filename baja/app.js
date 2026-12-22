const FRAME_DIR =
  "watermark-removed-Exploded_view_of_off-road_buggy_ad971134_2K_upscaled-jpg-frames";
const TOTAL_FRAMES = 50;
const FRAME_INTERVAL_MS = 120;

function frameUrl(index) {
  const padded = String(index).padStart(3, "0");
  return `${FRAME_DIR}/ezgif-frame-${padded}.jpg?v=2`;
}

function preloadFrames() {
  for (let i = 1; i <= TOTAL_FRAMES; i += 1) {
    const img = new Image();
    img.src = frameUrl(i);
  }
}

/* 1. Mobile Navigation */
function initNavigation() {
  const toggleBtn = document.querySelector(".nav-toggle");
  const nav = document.getElementById("primary-nav");
  if (!toggleBtn || !nav) return;

  const setOpen = (open) => {
    nav.classList.toggle("is-open", open);
    toggleBtn.setAttribute("aria-expanded", String(open));
  };

  toggleBtn.addEventListener("click", () => {
    const isOpen = nav.classList.contains("is-open");
    setOpen(!isOpen);
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setOpen(false);
      toggleBtn.focus();
    }
  });
}

/* 2. Hero frame sequence */
function initHeroSequence() {
  const stage = document.getElementById("hero-stage");
  const vehicle = document.getElementById("hero-vehicle-3d");
  const heroImg = document.getElementById("hero-sequence-image");
  const timecodeEl = document.getElementById("hero-timecode");

  if (!stage || !vehicle || !heroImg) return;

  let currentFrame = 1;

  const renderFrame = (frameNum) => {
    currentFrame = ((frameNum - 1 + TOTAL_FRAMES) % TOTAL_FRAMES) + 1;
    heroImg.classList.remove("is-changed");
    heroImg.classList.add("is-changing");

    const nextImage = new Image();
    nextImage.onload = () => {
      heroImg.src = frameUrl(currentFrame);
      heroImg.classList.remove("is-changing");
      requestAnimationFrame(() => heroImg.classList.add("is-changed"));
    };
    nextImage.src = frameUrl(currentFrame);

    if (timecodeEl) {
      timecodeEl.textContent = `F${String(currentFrame).padStart(2, "0")}/${TOTAL_FRAMES}`;
    }
  };

  renderFrame(1);
  window.setInterval(() => renderFrame(currentFrame + 1), FRAME_INTERVAL_MS);

  stage.addEventListener("pointermove", (event) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = stage.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    vehicle.style.setProperty("--tilt-x", `${y * -5}deg`);
    vehicle.style.setProperty("--tilt-y", `${x * 8}deg`);
    vehicle.style.setProperty("--shift-x", `${x * 18}px`);
  });

  stage.addEventListener("pointerleave", () => {
    vehicle.style.setProperty("--tilt-x", "0deg");
    vehicle.style.setProperty("--tilt-y", "0deg");
    vehicle.style.setProperty("--shift-x", "0px");
  });
}

function initPageMotion() {
  const progress = document.getElementById("scroll-progress");
  const spotlight = document.getElementById("cursor-spotlight");
  const hero = document.querySelector(".hero-stage");

  if (spotlight && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    window.addEventListener("pointermove", (event) => {
      spotlight.style.setProperty("--spot-x", `${event.clientX}px`);
      spotlight.style.setProperty("--spot-y", `${event.clientY}px`);
      spotlight.classList.add("is-active");
    }, { passive: true });
  }

  const navLinks = [...document.querySelectorAll(".primary-nav .nav-link")];
  const sections = [...document.querySelectorAll("main section[id]")];
  const updateActiveNav = () => {
    const marker = window.innerHeight * 0.35;
    let activeId = "top";
    let closestDistance = Number.POSITIVE_INFINITY;

    sections.forEach((section) => {
      const distance = Math.abs(section.getBoundingClientRect().top - marker);
      if (distance < closestDistance) {
        closestDistance = distance;
        activeId = section.id;
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle("is-current", link.getAttribute("href") === `#${activeId}`);
    });
  };
  const updateProgress = () => {
    if (!progress) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const amount = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
    progress.style.setProperty("--progress", `${amount}%`);
  };
  updateProgress();
  updateActiveNav();

  let scrollFrame = null;
  const scrollScenes = document.querySelectorAll(".section, .overview-visual, .achievement-photo, .powertrain-panel, .sponsor-vehicle-banner");

  const updateScroll3D = () => {
    scrollFrame = null;
    const viewportCenter = window.innerHeight * 0.5;

    scrollScenes.forEach((scene) => {
      const rect = scene.getBoundingClientRect();
      const distance = (rect.top + rect.height * 0.5 - viewportCenter) / window.innerHeight;
      const depth = Math.max(-1, Math.min(1, distance));

      if (scene.classList.contains("section") || scene.classList.contains("powertrain-panel")) {
        scene.style.setProperty("--scroll-depth", `${depth * -18}px`);
        scene.style.setProperty("--scroll-tilt", `${depth * -1.8}deg`);
      } else {
        scene.style.setProperty("--scene-y", `${depth * -12}px`);
        scene.style.setProperty("--scene-scale", `${1 - Math.abs(depth) * 0.018}`);
      }

      const image = scene.querySelector("img");
      if (image && scene.classList.contains("overview-visual")) {
        image.style.transform = `translate3d(0, ${depth * -10}px, 24px) scale(1.055)`;
      }
    });

    updateProgress();
    updateActiveNav();

    if (hero) {
      const rect = hero.getBoundingClientRect();
      const distance = Math.max(-1, Math.min(1, (rect.bottom - window.innerHeight * 0.5) / window.innerHeight));
      hero.style.setProperty("--hero-scroll", `${distance * 18}px`);
      hero.style.setProperty("--hero-scale", `${1.01 - Math.min(Math.abs(distance), 1) * 0.025}`);
    }
  };

  window.addEventListener("scroll", () => {
    if (scrollFrame === null) {
      scrollFrame = window.requestAnimationFrame(updateScroll3D);
    }
  }, { passive: true });
  updateScroll3D();

  const revealItems = document.querySelectorAll(".section-header, .frame-card, .system-card, .achievement-photo, .contact-card, .powertrain-panel, .overview-body, .achievement-row");
  revealItems.forEach((item, index) => {
    item.classList.add("reveal-item");
    item.style.setProperty("--reveal-delay", `${Math.min(index % 5, 4) * 70}ms`);
    item.style.setProperty("--reveal-x", `${index % 2 === 0 ? -1 : 1} * 34px`);
  });

  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -7%" });
    revealItems.forEach((item) => observer.observe(item));
  }

  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".btn-primary, .btn-secondary").forEach((button) => {
      button.addEventListener("pointermove", (event) => {
        const rect = button.getBoundingClientRect();
        const x = event.clientX - rect.left - rect.width / 2;
        const y = event.clientY - rect.top - rect.height / 2;
        button.style.transform = `translate(${x * 0.08}px, ${y * 0.12}px)`;
      });
      button.addEventListener("pointerleave", () => {
        button.style.transform = "";
      });
    });

    document.querySelectorAll(".frame-card, .system-card, .contact-card").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty("--card-rx", `${y * -5}deg`);
        card.style.setProperty("--card-ry", `${x * 7}deg`);
        card.style.setProperty("--light-x", `${(x + 0.5) * 100}%`);
        card.style.setProperty("--light-y", `${(y + 0.5) * 100}%`);
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--card-rx", "0deg");
        card.style.setProperty("--card-ry", "0deg");
      });
    });
  }
}

function initScrollMotion() {
  const items = document.querySelectorAll(".section-header, .frame-card, .system-card, .achievement-gallery figure, .contact-card, .powertrain-panel, .overview-body");
  items.forEach((item) => item.classList.add("reveal-item"));

  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -8%" });

  items.forEach((item) => observer.observe(item));
}

/* 3. Anatomy Diagram <-> System Cards Sync */
function initAnatomySync() {
  const chips = Array.from(document.querySelectorAll(".callout-chip"));
  const cards = Array.from(document.querySelectorAll(".system-card"));
  const groups = Array.from(document.querySelectorAll(".leader-group"));

  let pinnedSystem = null;

  const applyHighlight = (systemKey) => {
    chips.forEach((chip) => {
      const match = chip.dataset.system === systemKey;
      chip.classList.toggle("is-active", match);
      chip.setAttribute("aria-pressed", String(match && pinnedSystem === systemKey));
    });

    cards.forEach((card) => {
      card.classList.toggle("is-active", card.dataset.system === systemKey);
    });

    groups.forEach((group) => {
      group.classList.toggle("is-active", group.dataset.system === systemKey);
    });
  };

  chips.forEach((chip) => {
    const key = chip.dataset.system;
    chip.addEventListener("click", () => {
      pinnedSystem = pinnedSystem === key ? null : key;
      applyHighlight(pinnedSystem);
    });
    chip.addEventListener("mouseenter", () => {
      if (!pinnedSystem) applyHighlight(key);
    });
    chip.addEventListener("mouseleave", () => {
      if (!pinnedSystem) applyHighlight(null);
    });
  });

  cards.forEach((card) => {
    const key = card.dataset.system;
    const toggleCard = () => {
      pinnedSystem = pinnedSystem === key ? null : key;
      applyHighlight(pinnedSystem);
    };

    card.addEventListener("click", toggleCard);
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleCard();
      }
    });
    card.addEventListener("mouseenter", () => {
      if (!pinnedSystem) applyHighlight(key);
    });
    card.addEventListener("mouseleave", () => {
      if (!pinnedSystem) applyHighlight(null);
    });
  });
}

/* 4. Media Section 50-Frame Exploded-View Scrubber */
function initSequenceInspector() {
  const img = document.getElementById("sequence-image");
  const readout = document.getElementById("seq-frame-readout");
  const slider = document.getElementById("seq-slider");
  const prevBtn = document.getElementById("seq-prev-btn");
  const playBtn = document.getElementById("seq-play-btn");
  const nextBtn = document.getElementById("seq-next-btn");
  const resetBtn = document.getElementById("seq-reset-btn");

  if (!img || !readout || !slider || !prevBtn || !playBtn || !nextBtn || !resetBtn) {
    return;
  }

  let currentFrame = 1;
  let timer = null;

  const setFrame = (frameNum) => {
    currentFrame = ((frameNum - 1 + TOTAL_FRAMES) % TOTAL_FRAMES) + 1;
    img.src = frameUrl(currentFrame);
    slider.value = String(currentFrame);
    readout.textContent = `FRAME ${String(currentFrame).padStart(2, "0")} / ${TOTAL_FRAMES}`;
  };

  const stop = () => {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
    playBtn.setAttribute("aria-pressed", "false");
    playBtn.textContent = "Play sequence";
  };

  const start = () => {
    if (timer !== null) return;
    playBtn.setAttribute("aria-pressed", "true");
    playBtn.textContent = "Pause sequence";
    timer = window.setInterval(() => {
      setFrame(currentFrame + 1);
    }, FRAME_INTERVAL_MS);
  };

  prevBtn.addEventListener("click", () => {
    stop();
    setFrame(currentFrame - 1);
  });

  nextBtn.addEventListener("click", () => {
    stop();
    setFrame(currentFrame + 1);
  });

  resetBtn.addEventListener("click", () => {
    stop();
    setFrame(1);
  });

  playBtn.addEventListener("click", () => {
    if (timer !== null) {
      stop();
    } else {
      start();
    }
  });

  slider.addEventListener("input", () => {
    stop();
    setFrame(Number(slider.value));
  });
}

/* 5. Subtle Custom Cursor (Mouse / Fine Pointer Only) */
function initRamIntro() {
  const intro = document.getElementById("ram-intro");
  const canvas = document.getElementById("ram-canvas");
  const video = document.getElementById("ram-intro-video");
  const status = document.getElementById("ram-status");
  const skip = document.getElementById("ram-intro-skip");
  if (!intro || !canvas) return;

  const context = canvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = 0;
  let startTime = performance.now();
  let closing = false;
  let impactTriggered = false;

  const closeIntro = () => {
    if (closing) return;
    closing = true;
    intro.classList.add("is-closing");
    window.setTimeout(() => {
      intro.hidden = true;
      document.body.classList.remove("intro-lock");
      document.body.classList.add("site-revealing");
      window.setTimeout(() => document.body.classList.remove("site-revealing"), 1800);
      cancelAnimationFrame(rafId);
    }, reducedMotion ? 180 : 900);
  };

  document.body.classList.add("intro-lock");

  if (video) {
    canvas.hidden = true;
    if (status) status.textContent = "APPROACHING";

    video.addEventListener("ended", closeIntro);
    video.addEventListener("error", () => {
      canvas.hidden = false;
    }, { once: true });

    const handleVideoTime = () => {
      if (!status) return;

      if (!impactTriggered && video.currentTime >= 5.18) {
        impactTriggered = true;
        status.textContent = "HORN IMPACT";
        intro.classList.add("is-impact");
        window.setTimeout(closeIntro, 520);
        return;
      }

      status.textContent = video.currentTime > 1.5 ? "CHARGE" : "APPROACHING";
    };
    video.addEventListener("timeupdate", handleVideoTime);

    if (!reducedMotion) {
      video.playbackRate = 0.82;
      video.play().catch(() => closeIntro());
    } else {
      intro.classList.add("is-reduced");
      closeIntro();
    }

    if (skip) skip.addEventListener("click", closeIntro);
  }

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const easeInOut = (value) => value < 0.5
    ? 4 * value * value * value
    : 1 - Math.pow(-2 * value + 2, 3) / 2;

  const drawMountain = () => {
    const horizon = height * 0.62;
    context.fillStyle = "#090b0c";
    context.beginPath();
    context.moveTo(0, height);
    context.lineTo(0, horizon + height * 0.06);
    context.lineTo(width * 0.16, height * 0.42);
    context.lineTo(width * 0.34, horizon);
    context.lineTo(width * 0.52, height * 0.36);
    context.lineTo(width * 0.67, horizon);
    context.lineTo(width * 0.84, height * 0.44);
    context.lineTo(width, horizon - height * 0.02);
    context.lineTo(width, height);
    context.closePath();
    context.fill();

    const ground = context.createLinearGradient(0, horizon, 0, height);
    ground.addColorStop(0, "#25231e");
    ground.addColorStop(0.25, "#171816");
    ground.addColorStop(1, "#080909");
    context.fillStyle = ground;
    context.fillRect(0, horizon, width, height - horizon);

    context.strokeStyle = "rgba(255,255,255,.055)";
    context.lineWidth = 1;
    for (let line = 0; line < 10; line += 1) {
      const y = horizon + 18 + line * ((height - horizon) / 10);
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(width, y - line * 2);
      context.stroke();
    }
  };

  const drawHorn = (direction, phase) => {
    context.save();
    context.scale(direction, 1);
    context.lineCap = "round";
    context.lineWidth = Math.max(8, width * 0.012);
    context.strokeStyle = "#a99d82";
    context.beginPath();
    context.moveTo(28, -42);
    context.bezierCurveTo(72, -78, 126, -88, 150, -28);
    context.bezierCurveTo(164, 8, 138, 48, 92, 56);
    context.stroke();

    context.lineWidth = 2;
    context.strokeStyle = "rgba(255,255,255,.5)";
    context.beginPath();
    context.moveTo(32, -45);
    context.bezierCurveTo(74, -75, 120, -82, 142, -28);
    context.stroke();

    for (let groove = 0; groove < 5; groove += 1) {
      const gx = 48 + groove * 20;
      const gy = -58 + groove * 23;
      context.beginPath();
      context.moveTo(gx, gy);
      context.quadraticCurveTo(gx + 12, gy + 5, gx + 18, gy + 18);
      context.stroke();
    }
    context.restore();
  };

  const drawRam = (x, y, scale, direction, phase, impact) => {
    context.save();
    context.translate(x, y);
    context.scale(direction * scale, scale);

    const shadow = context.createRadialGradient(0, 74, 5, 0, 74, 150);
    shadow.addColorStop(0, "rgba(0,0,0,.68)");
    shadow.addColorStop(1, "rgba(0,0,0,0)");
    context.save();
    context.scale(direction < 0 ? -1 : 1, 0.35);
    context.fillStyle = shadow;
    context.beginPath();
    context.ellipse(0, 210, 150, 48, 0, 0, Math.PI * 2);
    context.fill();
    context.restore();

    context.lineCap = "round";
    const legSwing = Math.sin(phase * 2.5) * 10;
    context.strokeStyle = "#171514";
    context.lineWidth = 24;
    [-58, 58].forEach((legX, index) => {
      const swing = index === 0 ? legSwing : -legSwing;
      context.beginPath();
      context.moveTo(legX, 22);
      context.lineTo(legX - swing * 0.7, 82);
      context.lineTo(legX - swing, 118);
      context.stroke();
      context.strokeStyle = "#77705f";
      context.lineWidth = 8;
      context.beginPath();
      context.moveTo(legX - swing, 118);
      context.lineTo(legX - swing - 12, 118);
      context.stroke();
      context.strokeStyle = "#171514";
      context.lineWidth = 24;
    });

    const bodyGradient = context.createLinearGradient(-100, -60, 100, 70);
    bodyGradient.addColorStop(0, "#8a806c");
    bodyGradient.addColorStop(0.48, "#4b473e");
    bodyGradient.addColorStop(1, "#151718");
    context.fillStyle = bodyGradient;
    context.beginPath();
    context.ellipse(0, 0, 116, 72, -0.06, 0, Math.PI * 2);
    context.fill();

    context.strokeStyle = "rgba(220,210,182,.28)";
    context.lineWidth = 3;
    for (let curl = -84; curl < 82; curl += 24) {
      context.beginPath();
      context.arc(curl, -5 + Math.sin(curl) * 8, 18, 0, Math.PI * 1.45);
      context.stroke();
    }

    context.save();
    context.translate(impact ? 15 : 96, impact ? -18 : -14);
    const neck = context.createLinearGradient(-20, -60, 50, 45);
    neck.addColorStop(0, "#77705f");
    neck.addColorStop(1, "#262724");
    context.fillStyle = neck;
    context.beginPath();
    context.ellipse(0, 0, 52, 64, -0.18, 0, Math.PI * 2);
    context.fill();

    context.translate(42, -54);
    context.fillStyle = "#34342f";
    context.beginPath();
    context.ellipse(0, 0, 48, 38, 0.12, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#111313";
    context.beginPath();
    context.moveTo(-36, 18);
    context.quadraticCurveTo(-10, 48, 28, 16);
    context.quadraticCurveTo(12, 8, -36, 18);
    context.fill();

    context.fillStyle = "#d8c58c";
    context.beginPath();
    context.arc(18, -8, 5, 0, Math.PI * 2);
    context.fill();

    context.translate(-12, -4);
    drawHorn(direction, phase);
    context.restore();

    context.restore();
  };

  const drawDust = (time, impact) => {
    const count = impact ? 34 : 18;
    for (let i = 0; i < count; i += 1) {
      const seed = i * 47.31;
      const life = (time * 0.00018 + (seed % 1)) % 1;
      const center = impact ? width / 2 : (i % 2 ? width * 0.22 : width * 0.78);
      const spread = impact ? 220 : 260;
      const x = center + Math.sin(seed) * spread * life;
      const y = height * 0.69 - life * (impact ? 130 : 80);
      const radius = 18 + life * (impact ? 58 : 42);
      context.globalAlpha = (1 - life) * (impact ? 0.28 : 0.12);
      context.fillStyle = "#d2c4a5";
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  };

  const draw = (time) => {
    const elapsed = reducedMotion ? 900 : time - startTime;
    const runDuration = reducedMotion ? 420 : 2600;
    const progress = Math.min(elapsed / runDuration, 1);
    const running = progress < 0.82;

    context.clearRect(0, 0, width, height);

    const sky = context.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#bcc8cc");
    sky.addColorStop(0.48, "#7a8382");
    sky.addColorStop(1, "#292820");
    context.fillStyle = sky;
    context.fillRect(0, 0, width, height);

    drawMountain();

    const baseY = height * 0.69;
    const scale = Math.max(0.68, Math.min(1.18, width / 1180));
    const runway = easeInOut(Math.min(progress / 0.82, 1));
    const leftStart = -width * 0.18;
    const rightStart = width * 1.18;
    const leftEnd = width * 0.43;
    const rightEnd = width * 0.57;
    const leftX = leftStart + (leftEnd - leftStart) * runway;
    const rightX = rightStart + (rightEnd - rightStart) * runway;

    drawDust(time, !running);

    context.save();
    if (!running) {
      const shake = Math.sin(elapsed * 0.06) * (1 - progress) * 18;
      context.translate(shake, Math.sin(elapsed * 0.09) * 4);
    }
    drawRam(leftX, baseY, scale, 1, elapsed * 0.001, !running);
    drawRam(rightX, baseY, scale, -1, elapsed * 0.001, !running);
    context.restore();

    if (!running) {
      const impactProgress = Math.min((progress - 0.82) / 0.18, 1);
      const ringRadius = 30 + impactProgress * Math.min(width, height) * 0.34;
      context.strokeStyle = `rgba(255, 224, 170, ${Math.max(0, 1 - impactProgress)})`;
      context.lineWidth = 12 * (1 - impactProgress) + 2;
      context.beginPath();
      context.arc(width / 2, baseY - height * 0.08, ringRadius, 0, Math.PI * 2);
      context.stroke();

      context.fillStyle = `rgba(255, 238, 190, ${Math.max(0, 0.28 - impactProgress * 0.28)})`;
      context.beginPath();
      context.arc(width / 2, baseY - height * 0.08, ringRadius * 0.18, 0, Math.PI * 2);
      context.fill();

      if (status) status.textContent = "HORN IMPACT";
    } else if (status) {
      status.textContent = progress < 0.45 ? "APPROACHING" : "CHARGE";
    }

    if (progress >= 1) closeIntro();
    else rafId = requestAnimationFrame(draw);
  };

  resize();
  window.addEventListener("resize", resize);
  if (skip) skip.addEventListener("click", closeIntro);

  if (reducedMotion) {
    intro.classList.add("is-reduced");
  }
  rafId = requestAnimationFrame(draw);
}

/* 6. Ram impact opening */
function initRaceLoader() {
  const loader = document.getElementById("race-loader");
  const progress = document.getElementById("race-loader-progress");
  const count = document.getElementById("race-loader-count");
  const status = document.getElementById("race-loader-status");
  const speed = document.getElementById("race-speed");
  const rpm = document.getElementById("race-rpm");
  const gear = document.getElementById("race-gear");
  const gForce = document.getElementById("race-g");
  const gauge = document.getElementById("race-gauge");
  const skip = document.getElementById("race-loader-skip");
  if (!loader) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let closing = false;
  let timer = null;
  let completionTimer = null;
  const duration = reducedMotion ? 300 : 3600;
  const started = Date.now();

  document.body.classList.add("intro-lock");

  const closeLoader = () => {
    if (closing) return;
    closing = true;
    if (timer) window.clearInterval(timer);
    loader.classList.add("is-closing");
    document.body.classList.add("site-revealing");

    window.setTimeout(() => {
      loader.hidden = true;
      document.body.classList.remove("intro-lock");
      window.setTimeout(() => document.body.classList.remove("site-revealing"), 1800);
    }, reducedMotion ? 180 : 1250);
  };

  const animate = () => {
    const raw = Math.min((Date.now() - started) / duration, 1);
    const eased = 1 - Math.pow(1 - raw, 3);
    const value = Math.round(eased * 100);

    if (progress) progress.style.width = `${value}%`;
    if (count) count.textContent = String(value).padStart(3, "0");
    if (speed) speed.textContent = String(Math.round(eased * 118)).padStart(3, "0");
    if (rpm) rpm.textContent = String(Math.round(1800 + eased * 6200)).padStart(4, "0");
    if (gear) gear.textContent = value < 18 ? "N" : value < 36 ? "1" : value < 54 ? "2" : value < 72 ? "3" : value < 88 ? "4" : "5";
    if (gForce) gForce.textContent = (eased * 2.8).toFixed(1);
    if (gauge) gauge.style.transform = `scaleX(${0.08 + eased * 0.92})`;

    if (status) {
      status.textContent = value < 20 ? "SYSTEM CHECK"
        : value < 48 ? "IGNITION"
        : value < 76 ? "FULL THROTTLE"
        : "TRACK READY";
    }

    if (raw >= 1) {
      window.clearInterval(timer);
      timer = null;
      completionTimer = window.setTimeout(closeLoader, reducedMotion ? 80 : 520);
    }
  };

  if (skip) {
    skip.addEventListener("click", () => {
      if (timer) window.clearInterval(timer);
      if (completionTimer) window.clearTimeout(completionTimer);
      closeLoader();
    });
  }

  timer = window.setInterval(animate, 32);
  animate();
}

/* 7. Custom cursor */
function initCustomCursor() {
  const cursorEl = document.getElementById("custom-cursor");
  const ringEl = document.getElementById("custom-cursor-ring");
  const dotEl = document.getElementById("custom-cursor-dot");
  if (!cursorEl || !ringEl) return;

  const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  const INTERACTIVE_SELECTOR = 'a, button, [role="button"], .system-card, input[type="range"], label';
  const TEXT_SELECTOR = 'input:not([type="range"]), textarea, select, [contenteditable="true"]';

  let enabled = false;
  let initializedPos = false;
  let targetX = 0;
  let targetY = 0;
  let ringX = 0;
  let ringY = 0;
  let rafId = null;

  const disableCursor = () => {
    enabled = false;
    initializedPos = false;
    document.documentElement.classList.remove("has-custom-cursor");
    cursorEl.classList.remove("is-active", "is-hidden", "is-interactive", "is-text");
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const renderFrame = () => {
    rafId = null;
    if (!enabled) return;

    cursorEl.style.transform = `translate3d(${targetX - 20}px, ${targetY - 20}px, 0)`;

    if (dotEl) dotEl.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;

    if (reducedMotionQuery.matches) {
      ringX = targetX;
      ringY = targetY;
      ringEl.style.transform = `rotate(64deg)`;
      return;
    }

    const dx = targetX - ringX;
    const dy = targetY - ringY;
    if (Math.abs(dx) < 0.25 && Math.abs(dy) < 0.25) {
      ringX = targetX;
      ringY = targetY;
      ringEl.style.transform = `rotate(64deg)`;
      return;
    }

    ringX += dx * 0.28;
    ringY += dy * 0.28;
    ringEl.style.transform = `rotate(${64 + ringX * 0.018}deg)`;
    rafId = window.requestAnimationFrame(renderFrame);
  };

  const scheduleRender = () => {
    if (rafId === null) {
      rafId = window.requestAnimationFrame(renderFrame);
    }
  };

  const updateContextState = (target) => {
    if (!(target instanceof Element)) {
      cursorEl.classList.remove("is-interactive", "is-text");
      return;
    }
    const isText = Boolean(target.closest(TEXT_SELECTOR));
    const isInteractive = !isText && Boolean(target.closest(INTERACTIVE_SELECTOR));
    cursorEl.classList.toggle("is-text", isText);
    cursorEl.classList.toggle("is-interactive", isInteractive);
  };

  document.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || !finePointerQuery.matches) {
      if (event.pointerType === "touch") disableCursor();
      return;
    }

    targetX = event.clientX;
    targetY = event.clientY;

    if (!enabled) {
      enabled = true;
      document.documentElement.classList.add("has-custom-cursor");
      cursorEl.classList.add("is-active");
    }

    if (!initializedPos) {
      ringX = targetX;
      ringY = targetY;
      initializedPos = true;
    }

    cursorEl.classList.remove("is-hidden");
    updateContextState(event.target);
    scheduleRender();
  });

  document.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch") {
      disableCursor();
    }
  });

  document.addEventListener("mouseleave", () => {
    if (enabled) cursorEl.classList.add("is-hidden");
  });

  window.addEventListener("blur", () => {
    if (enabled) cursorEl.classList.add("is-hidden");
  });

  finePointerQuery.addEventListener("change", (event) => {
    if (!event.matches) disableCursor();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initRaceLoader();
  preloadFrames();
  initNavigation();
  initHeroSequence();
  initAnatomySync();
  initPageMotion();
  initCustomCursor();
});
