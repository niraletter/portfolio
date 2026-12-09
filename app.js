/* ==========================================================================
   niraletter.tech — Core UI, Theme, Search Palette, WIP Game,
   Background-Reactive Custom Pointer & Real-Time Live Visitor Cursors
   ========================================================================== */

(function () {
  "use strict";

  const siteRoot = document.getElementById("site-root");

  /* ------------------------------------------------------------------------
     1. Dark / Light Theme System
     ------------------------------------------------------------------------ */
  const themeLabel = document.getElementById("theme-label");

  function getTheme() {
    return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  }

  function setTheme(next) {
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("niraletter-theme", next);
    } catch (e) {}
    if (themeLabel) {
      themeLabel.textContent = next.toUpperCase();
    }
    window.dispatchEvent(new CustomEvent("themechange", { detail: { theme: next } }));
  }

  function toggleTheme() {
    setTheme(getTheme() === "dark" ? "light" : "dark");
  }

  setTheme(getTheme());

  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", toggleTheme);
  });

  /* ------------------------------------------------------------------------
     2. Header Scroll Border + Scrollspy (Left Sidebar, Top Bar, Right TOC)
     ------------------------------------------------------------------------ */
  window.addEventListener(
    "scroll",
    () => {
      if (!siteRoot) return;
      if (window.scrollY > 8) {
        siteRoot.setAttribute("data-scrolled", "");
      } else {
        siteRoot.removeAttribute("data-scrolled");
      }
    },
    { passive: true }
  );

  // Mobile sidebar dropdown toggle
  const mobileNavToggle = document.getElementById("mobile-nav-toggle");
  const sidebarNav = document.getElementById("sidebar-nav");
  const mobileNavCurrent = document.getElementById("mobile-nav-current");

  if (mobileNavToggle && sidebarNav) {
    mobileNavToggle.addEventListener("click", () => {
      const open = sidebarNav.classList.toggle("is-open");
      mobileNavToggle.setAttribute("aria-expanded", String(open));
    });
    sidebarNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        sidebarNav.classList.remove("is-open");
        mobileNavToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Smooth jump helper
  document.querySelectorAll("[data-scroll-to]").forEach((el) => {
    el.addEventListener("click", () => {
      const target = document.querySelector(el.getAttribute("data-scroll-to"));
      if (target) target.scrollIntoView({ behavior: "smooth" });
    });
  });

  // Scrollspy across main sections & subsections
  const spyIds = [
    "intro",
    "playground-3d",
    "tech-stack",
    "stack-frontend",
    "stack-backend",
    "stack-systems",
    "projects",
    "live-cursors",
    "cursor-settings",
    "contact",
  ];

  const topGroupMap = {
    intro: "intro",
    "playground-3d": "playground-3d",
    "tech-stack": "tech-stack",
    "stack-frontend": "tech-stack",
    "stack-backend": "tech-stack",
    "stack-systems": "tech-stack",
    projects: "projects",
    "live-cursors": "live-cursors",
    "cursor-settings": "live-cursors",
    contact: "live-cursors",
  };

  function setActiveSection(id) {
    // Left sidebar
    document.querySelectorAll("[data-nav-id]").forEach((a) => {
      if (a.getAttribute("data-nav-id") === id) {
        a.setAttribute("aria-current", "page");
        if (mobileNavCurrent) {
          const label = a.querySelector("[data-slot='label']");
          mobileNavCurrent.textContent = `[-] ${label ? label.textContent : id}`;
        }
      } else {
        a.removeAttribute("aria-current");
      }
    });

    // Right TOC
    document.querySelectorAll("[data-toc-id]").forEach((a) => {
      if (a.getAttribute("data-toc-id") === id) {
        a.setAttribute("aria-current", "location");
      } else {
        a.removeAttribute("aria-current");
      }
    });

    // Top tabs
    const topId = topGroupMap[id] || "intro";
    document.querySelectorAll("[data-top-link]").forEach((a) => {
      if (a.getAttribute("data-top-link") === topId) {
        a.setAttribute("aria-current", "page");
      } else {
        a.removeAttribute("aria-current");
      }
    });
  }

  const spyElements = spyIds.map((id) => document.getElementById(id)).filter(Boolean);
  if ("IntersectionObserver" in window && spyElements.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-14% 0px -68% 0px", threshold: 0 }
    );
    spyElements.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     3. OpenCode-style CLI Tabbed Command Box
     ------------------------------------------------------------------------ */
  const cliCommands = {
    whoami: 'curl -fsSL https://niraletter.tech/ | grep "Full Stack Engineer"',
    stack: "ts · react · nextjs · node · python · go · rust · postgres · docker · arch",
    github: "git clone https://github.com/niraletter/portfolio.git",
    domain: "dig +short A niraletter.tech  # hosted via GitHub Pages",
    contact: "mailto:niraletter0@gmail.com  # Kathmandu, Nepal (UTC+5:45)",
  };

  const cliDisplay = document.getElementById("cli-code-display");
  const cliCopyBtn = document.getElementById("cli-copy-btn");
  let activeCliTab = "whoami";

  document.querySelectorAll("[data-tab]").forEach((tab) => {
    tab.addEventListener("click", () => {
      activeCliTab = tab.getAttribute("data-tab");
      document.querySelectorAll("[data-tab]").forEach((t) => t.setAttribute("aria-selected", "false"));
      tab.setAttribute("aria-selected", "true");
      if (cliDisplay) {
        cliDisplay.textContent = cliCommands[activeCliTab] || "";
      }
    });
  });

  if (cliCopyBtn) {
    cliCopyBtn.addEventListener("click", async () => {
      const text = cliCommands[activeCliTab] || "";
      try {
        await navigator.clipboard.writeText(text);
        cliCopyBtn.textContent = "Copied";
        setTimeout(() => (cliCopyBtn.textContent = "Copy"), 1400);
      } catch (e) {
        cliCopyBtn.textContent = "Copied";
        setTimeout(() => (cliCopyBtn.textContent = "Copy"), 1400);
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Ctrl+K Quick Search & Action Palette
     ------------------------------------------------------------------------ */
  const searchModal = document.getElementById("search-modal");
  const paletteInput = document.getElementById("palette-input");
  const paletteResults = document.getElementById("palette-results");

  const paletteActions = [
    { label: "Intro — Full Stack Engineer", group: "Section", run: () => jumpTo("#intro") },
    { label: "3D Playground — Interactive WebGL", group: "Section", run: () => jumpTo("#playground-3d") },
    { label: "Tech Stack — Languages & Tools", group: "Section", run: () => jumpTo("#tech-stack") },
    { label: "Projects — Working on it (Bug Squash)", group: "Section", run: () => jumpTo("#projects") },
    { label: "Live Cursors — Multi-visitor Mouse Room", group: "Section", run: () => jumpTo("#live-cursors") },
    { label: "Contact — GitHub & Email", group: "Section", run: () => jumpTo("#contact") },
    { label: "Toggle Dark / Light Mode", group: "Action", run: toggleTheme },
    { label: "3D Mode: Icosahedron", group: "3D Lab", run: () => { jumpTo("#playground-3d"); window.Portfolio3D?.setMode("icosahedron"); } },
    { label: "3D Mode: Torus Knot", group: "3D Lab", run: () => { jumpTo("#playground-3d"); window.Portfolio3D?.setMode("torus"); } },
    { label: "3D Mode: Architectural Lattice", group: "3D Lab", run: () => { jumpTo("#playground-3d"); window.Portfolio3D?.setMode("lattice"); } },
    { label: "3D Mode: Particle Galaxy", group: "3D Lab", run: () => { jumpTo("#playground-3d"); window.Portfolio3D?.setMode("galaxy"); } },
    { label: "Reroll My Fun Visitor Name", group: "Cursors", run: () => document.getElementById("reroll-name-btn")?.click() },
    { label: "Spawn / Toggle Phantom Visitor Cursor", group: "Cursors", run: () => document.getElementById("toggle-phantom-btn")?.click() },
  ];

  let selectedPaletteIdx = 0;
  let filteredPalette = paletteActions.slice();

  function jumpTo(selector) {
    const el = document.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }

  function renderPalette() {
    if (!paletteResults) return;
    paletteResults.innerHTML = "";
    filteredPalette.forEach((item, idx) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "palette-item";
      btn.setAttribute("aria-selected", String(idx === selectedPaletteIdx));
      btn.innerHTML = `<span>${item.label}</span><span class="palette-group">${item.group}</span>`;
      btn.addEventListener("click", () => {
        closePalette();
        item.run();
      });
      li.appendChild(btn);
      paletteResults.appendChild(li);
    });
  }

  function openPalette() {
    if (!searchModal) return;
    searchModal.hidden = false;
    filteredPalette = paletteActions.slice();
    selectedPaletteIdx = 0;
    renderPalette();
    if (paletteInput) {
      paletteInput.value = "";
      paletteInput.focus();
    }
  }

  function closePalette() {
    if (!searchModal) return;
    searchModal.hidden = true;
  }

  document.querySelectorAll("[data-search-open]").forEach((btn) => {
    btn.addEventListener("click", openPalette);
  });

  if (searchModal) {
    searchModal.addEventListener("click", (e) => {
      if (e.target === searchModal) closePalette();
    });
  }

  if (paletteInput) {
    paletteInput.addEventListener("input", () => {
      const q = paletteInput.value.trim().toLowerCase();
      filteredPalette = paletteActions.filter(
        (a) => a.label.toLowerCase().includes(q) || a.group.toLowerCase().includes(q)
      );
      selectedPaletteIdx = 0;
      renderPalette();
    });

    paletteInput.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        selectedPaletteIdx = Math.min(selectedPaletteIdx + 1, Math.max(0, filteredPalette.length - 1));
        renderPalette();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        selectedPaletteIdx = Math.max(0, selectedPaletteIdx - 1);
        renderPalette();
      } else if (e.key === "Enter" && filteredPalette[selectedPaletteIdx]) {
        e.preventDefault();
        const action = filteredPalette[selectedPaletteIdx];
        closePalette();
        action.run();
      } else if (e.key === "Escape") {
        closePalette();
      }
    });
  }

  document.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    const inInput = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (searchModal && !searchModal.hidden) closePalette();
      else openPalette();
      return;
    }

    if (e.key === "Escape" && searchModal && !searchModal.hidden) {
      closePalette();
      return;
    }

    if (!inInput && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === "t") {
      toggleTheme();
    }
  });

  /* ------------------------------------------------------------------------
     5. Projects Section: "Working on it" Fun Interactive Bug-Squash Arena
     ------------------------------------------------------------------------ */
  const wipField = document.getElementById("wip-bug-field");
  const wipStatusText = document.getElementById("wip-status-text");
  const wipTaskLabel = document.getElementById("wip-task-label");
  const wipPct = document.getElementById("wip-pct");
  const bugScoreEl = document.getElementById("bug-score");
  const spawnBugBtn = document.getElementById("spawn-bug-btn");

  const cheekyLogs = [
    ["compiling portfolio-projects...", "task: shipping cool stuff", "99%"],
    ["centering a div for the 4th time...", "task: pixel perfection", "99.4%"],
    ["brewing extra Kathmandu coffee...", "task: caffeine injection", "99.7%"],
    ["fixing a bug that wasn't there 5m ago...", "task: blaming cache", "98.9%"],
    ["git push --force-with-lease...", "task: deploying to niraletter.tech", "99.9%"],
  ];

  let logIndex = 0;
  setInterval(() => {
    logIndex = (logIndex + 1) % cheekyLogs.length;
    const [status, task, pct] = cheekyLogs[logIndex];
    if (wipStatusText) wipStatusText.textContent = status;
    if (wipTaskLabel) wipTaskLabel.textContent = task;
    if (wipPct) wipPct.textContent = pct;
  }, 3400);

  const bugLabels = ["[bug]", "[NaN]", "[404]", "[null]", "[CORS]", "[race]"];
  const bugs = [];
  let squashedCount = 0;

  function spawnBug() {
    if (!wipField || bugs.length >= 9) return;
    const rect = wipField.getBoundingClientRect();
    const w = Math.max(rect.width, 260);
    const h = Math.max(rect.height, 140);

    const el = document.createElement("button");
    el.type = "button";
    el.className = "wip-bug";
    el.textContent = bugLabels[Math.floor(Math.random() * bugLabels.length)];
    el.setAttribute("data-cursor-label", "SQUASH!");

    const bug = {
      el,
      x: 36 + Math.random() * (w - 72),
      y: 26 + Math.random() * (h - 62),
      vx: (Math.random() < 0.5 ? -1 : 1) * (0.7 + Math.random() * 1.15),
      vy: (Math.random() < 0.5 ? -1 : 1) * (0.55 + Math.random() * 0.95),
    };

    el.addEventListener("click", (e) => {
      e.stopPropagation();
      squashedCount++;
      if (bugScoreEl) bugScoreEl.textContent = `SQUASHED ${squashedCount}`;

      // Pop text
      const pop = document.createElement("span");
      pop.className = "bug-pop";
      pop.textContent = "+1 fixed";
      pop.style.left = `${bug.x}px`;
      pop.style.top = `${bug.y}px`;
      wipField.appendChild(pop);
      setTimeout(() => pop.remove(), 580);

      el.remove();
      const idx = bugs.indexOf(bug);
      if (idx !== -1) bugs.splice(idx, 1);

      // Respawn another bug shortly so the playground stays alive
      setTimeout(() => {
        if (bugs.length < 4) spawnBug();
      }, 900);
    });

    wipField.appendChild(el);
    bugs.push(bug);
  }

  if (spawnBugBtn) {
    spawnBugBtn.addEventListener("click", spawnBug);
  }

  if (wipField) {
    for (let i = 0; i < 4; i++) spawnBug();

    function stepBugs() {
      const rect = wipField.getBoundingClientRect();
      const w = rect.width || 400;
      const h = rect.height || 168;
      for (let i = 0; i < bugs.length; i++) {
        const b = bugs[i];
        b.x += b.vx;
        b.y += b.vy;
        if (b.x < 34 || b.x > w - 34) b.vx *= -1;
        if (b.y < 20 || b.y > h - 34) b.vy *= -1;
        b.x = Math.max(34, Math.min(w - 34, b.x));
        b.y = Math.max(20, Math.min(h - 34, b.y));
        b.el.style.left = `${b.x}px`;
        b.el.style.top = `${b.y}px`;
      }
      requestAnimationFrame(stepBugs);
    }
    requestAnimationFrame(stepBugs);
  }

  /* ------------------------------------------------------------------------
     6. Custom Bigger Background-Reactive Pointer + Mouse Detection
     ------------------------------------------------------------------------ */
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const cursorWrap = document.getElementById("custom-cursor");
  const cursorRing = document.getElementById("cursor-ring");
  const cursorCore = document.getElementById("cursor-core");
  const cursorTag = document.getElementById("cursor-tag");
  const toggleCursorBtn = document.getElementById("toggle-custom-cursor");

  const mouseCoordsEl = document.getElementById("mouse-coords");
  const mouseSurfaceEl = document.getElementById("mouse-surface");
  const asideCoordsEl = document.getElementById("aside-coords");

  let customCursorOn = isFinePointer;
  let pointerX = window.innerWidth / 2;
  let pointerY = window.innerHeight / 2;
  let ringX = pointerX;
  let ringY = pointerY;
  let pointerVisible = false;

  function applyCustomCursorState() {
    document.documentElement.classList.toggle("custom-cursor-enabled", customCursorOn && isFinePointer);
    if (cursorWrap) {
      cursorWrap.style.display = customCursorOn && isFinePointer ? "block" : "none";
    }
    if (toggleCursorBtn) {
      toggleCursorBtn.textContent = customCursorOn ? "pointer: on" : "pointer: off";
      toggleCursorBtn.classList.toggle("is-active", customCursorOn);
    }
  }

  applyCustomCursorState();

  if (toggleCursorBtn) {
    toggleCursorBtn.addEventListener("click", () => {
      customCursorOn = !customCursorOn;
      applyCustomCursorState();
    });
  }

  function detectSurface(target, clientX, clientY) {
    let el = target instanceof Element ? target : null;
    if (!el && typeof clientX === "number" && typeof clientY === "number") {
      el = document.elementFromPoint(clientX, clientY);
    }
    const themeTag = getTheme() === "dark" ? "DARK" : "LIGHT";
    if (!el) {
      return { interactive: false, label: "", surfaceName: `SURFACE // ${themeTag}` };
    }
    const customLabelHost = el.closest("[data-cursor-label]");
    const interactiveEl = el.closest("a, button, input, [role='tab'], .stack-card, .wip-bug, canvas");

    let label = "";
    if (customLabelHost) {
      label = customLabelHost.getAttribute("data-cursor-label") || "";
    } else if (el.closest("a")) {
      label = "LINK // OPEN";
    } else if (el.closest("button")) {
      label = "ACTION // CLICK";
    }

    const surfaceName = label || `SURFACE // ${themeTag}`;
    return {
      interactive: Boolean(interactiveEl),
      label,
      surfaceName,
    };
  }

  window.addEventListener("mousemove", (e) => {
    pointerX = e.clientX;
    pointerY = e.clientY;

    const docX = Math.round(e.pageX);
    const docY = Math.round(e.pageY);
    if (mouseCoordsEl) mouseCoordsEl.textContent = `${docX}, ${docY}`;
    if (asideCoordsEl) asideCoordsEl.textContent = `x: ${docX} · y: ${docY}`;

    const info = detectSurface(e.target, e.clientX, e.clientY);
    if (mouseSurfaceEl) mouseSurfaceEl.textContent = info.surfaceName;

    if (customCursorOn && isFinePointer && cursorWrap) {
      if (!pointerVisible) {
        pointerVisible = true;
        ringX = pointerX;
        ringY = pointerY;
        cursorWrap.classList.add("is-visible");
      }

      if (cursorCore) {
        cursorCore.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0)`;
      }
      if (cursorTag) {
        cursorTag.style.transform = `translate3d(${pointerX + 26}px, ${pointerY + 18}px, 0)`;
        cursorTag.textContent = info.label;
      }
      cursorWrap.classList.toggle("is-hovering", info.interactive);
      cursorWrap.classList.toggle("has-tag", Boolean(info.label));
    }

    // Broadcast mouse position to other visitors
    broadcastCursor(e.pageX, e.pageY);
  });

  document.addEventListener("mouseleave", () => {
    pointerVisible = false;
    cursorWrap?.classList.remove("is-visible");
  });

  window.addEventListener("mousedown", (e) => {
    if (!customCursorOn || !isFinePointer) return;
    cursorWrap?.classList.add("is-pressed");

    const ripple = document.createElement("span");
    ripple.className = "cursor-ripple";
    ripple.style.left = `${e.clientX}px`;
    ripple.style.top = `${e.clientY}px`;
    document.body.appendChild(ripple);
    setTimeout(() => ripple.remove(), 450);
  });

  window.addEventListener("mouseup", () => {
    cursorWrap?.classList.remove("is-pressed");
  });

  // Smooth spring-follow loop for outer reticle ring
  function animateCursorRing() {
    if (customCursorOn && isFinePointer && cursorRing) {
      const dx = pointerX - ringX;
      const dy = pointerY - ringY;
      ringX += dx * 0.19;
      ringY += dy * 0.19;
      const speed = Math.min(Math.hypot(dx, dy) * 0.012, 0.35);
      const angle = Math.atan2(dy, dx);
      cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) rotate(${angle}rad) scale(${1 + speed}, ${1 - speed * 0.45})`;
    }
    requestAnimationFrame(animateCursorRing);
  }
  requestAnimationFrame(animateCursorRing);

  /* ------------------------------------------------------------------------
     7. Live Multi-Visitor Mouse Tracking with Random Fun Names
        (Real-time WSS MQTT room + local BroadcastChannel + optional Demo Bot)
     ------------------------------------------------------------------------ */
  const ADJECTIVES = [
    "Cosmic", "Turbo", "Neon", "Quantum", "Glitch", "Pixel", "Solar",
    "Hyper", "Velvet", "Astro", "Boba", "Laser", "Frost", "Lunar",
    "Binary", "Electric", "Atomic", "Nimbus", "Stealth", "Vortex",
  ];
  const NOUNS = [
    "Capybara", "Yak", "Otter", "Gecko", "Fox", "Narwhal", "Badger",
    "Ferret", "Axolotl", "Pangolin", "Wombat", "Quokka", "Moth",
    "Penguin", "Lynx", "Corgi", "Raven", "Raccoon", "Puffin", "Panda",
  ];
  const VISITOR_COLORS = [
    "#4f8bff", "#30d158", "#ff9f0a", "#ff5e7e", "#a78bfa",
    "#2dd4bf", "#facc15", "#fb7185", "#38bdf8", "#c084fc",
  ];

  function randomFunName() {
    const a = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
    const n = NOUNS[Math.floor(Math.random() * NOUNS.length)];
    return `${a} ${n}`;
  }

  function randomColor() {
    return VISITOR_COLORS[Math.floor(Math.random() * VISITOR_COLORS.length)];
  }

  function randomId() {
    return "v_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  }

  const myId = randomId();
  let myName = "";
  let myColor = "";

  try {
    myName = sessionStorage.getItem("niraletter-visitor-name") || randomFunName();
    myColor = sessionStorage.getItem("niraletter-visitor-color") || randomColor();
    sessionStorage.setItem("niraletter-visitor-name", myName);
    sessionStorage.setItem("niraletter-visitor-color", myColor);
  } catch (e) {
    myName = randomFunName();
    myColor = randomColor();
  }

  const myCodenameEl = document.getElementById("my-codename");
  const asideCodenameEl = document.getElementById("aside-codename");
  const roomStatusEl = document.getElementById("room-status");
  const visitorRosterEl = document.getElementById("visitor-roster");
  const headerVisitorCount = document.getElementById("header-visitor-count");
  const remoteLayer = document.getElementById("remote-cursors-layer");

  function syncMyIdentityUI() {
    if (myCodenameEl) {
      myCodenameEl.innerHTML = `<span style="display:inline-block;width:8px;height:8px;background:${myColor};margin-right:8px;"></span>${myName}`;
    }
    if (asideCodenameEl) {
      asideCodenameEl.textContent = myName;
    }
    renderRoster();
  }

  // Remote visitors map: id -> { id, name, color, tx, ty, x, y, lastSeen, el }
  const remoteVisitors = new Map();

  function createRemoteCursorEl(visitor) {
    const wrap = document.createElement("div");
    wrap.className = "remote-cursor";
    wrap.innerHTML = `
      <svg class="remote-cursor-arrow" width="18" height="22" viewBox="0 0 18 22" fill="none">
        <path d="M1.5 1.5L15.5 11.2L8.8 12.6L5.6 19.5L1.5 1.5Z" fill="${visitor.color}" stroke="#0c0c0c" stroke-width="1.5"/>
      </svg>
      <span class="remote-cursor-label" style="background:${visitor.color}">${visitor.name}</span>
    `;
    if (remoteLayer) remoteLayer.appendChild(wrap);
    return wrap;
  }

  function upsertRemoteVisitor(data) {
    if (!data || !data.id || data.id === myId) return;

    if (data.type === "leave") {
      const existing = remoteVisitors.get(data.id);
      if (existing) {
        existing.el?.remove();
        remoteVisitors.delete(data.id);
        renderRoster();
      }
      return;
    }

    // Denormalize coordinates relative to current document width
    const docW = Math.max(document.documentElement.clientWidth, 1);
    const px = Math.max(0, Math.min(docW - 24, (data.rx ?? 0.5) * docW));
    const py = Math.max(0, Math.min(document.documentElement.scrollHeight - 24, data.y ?? 200));

    let v = remoteVisitors.get(data.id);
    if (!v) {
      v = {
        id: data.id,
        name: String(data.name || "Mystery Visitor").slice(0, 28),
        color: data.color || "#4f8bff",
        x: px,
        y: py,
        tx: px,
        ty: py,
        lastSeen: Date.now(),
        el: null,
      };
      v.el = createRemoteCursorEl(v);
      remoteVisitors.set(data.id, v);
      renderRoster();
    } else {
      if (data.name && data.name !== v.name) {
        v.name = String(data.name).slice(0, 28);
        const lbl = v.el?.querySelector(".remote-cursor-label");
        if (lbl) lbl.textContent = v.name;
        renderRoster();
      }
      v.tx = px;
      v.ty = py;
      v.lastSeen = Date.now();
    }
  }

  function renderRoster() {
    const total = 1 + remoteVisitors.size;
    if (headerVisitorCount) {
      headerVisitorCount.textContent = `${total} live`;
    }
    if (!visitorRosterEl) return;

    const chips = [
      `<li class="visitor-chip"><span class="swatch" style="background:${myColor}"></span><span>${myName}</span><span class="you-tag">(you)</span></li>`,
    ];
    remoteVisitors.forEach((v) => {
      chips.push(
        `<li class="visitor-chip"><span class="swatch" style="background:${v.color}"></span><span>${v.name}</span></li>`
      );
    });
    visitorRosterEl.innerHTML = chips.join("");
  }

  // Smooth remote cursor interpolation + stale cleanup
  function animateRemoteCursors() {
    const now = Date.now();
    let changed = false;
    remoteVisitors.forEach((v, id) => {
      if (!v.isBot && now - v.lastSeen > 12000) {
        v.el?.remove();
        remoteVisitors.delete(id);
        changed = true;
        return;
      }
      v.x += (v.tx - v.x) * 0.22;
      v.y += (v.ty - v.y) * 0.22;
      if (v.el) {
        v.el.style.transform = `translate3d(${v.x}px, ${v.y}px, 0)`;
      }
    });
    if (changed) renderRoster();
    requestAnimationFrame(animateRemoteCursors);
  }
  requestAnimationFrame(animateRemoteCursors);

  // Transport 1: BroadcastChannel (instant sync across browser tabs)
  const bc = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("niraletter-cursors-v1") : null;
  if (bc) {
    bc.onmessage = (ev) => upsertRemoteVisitor(ev.data);
  }

  // Transport 2: Public MQTT over WSS (cross-device live sync, zero backend)
  const MQTT_TOPIC = "niraletter/portfolio/v1/cursors";
  let mqttClient = null;
  let mqttConnected = false;

  function connectMQTT(brokerUrl, fallbackUrl) {
    if (typeof mqtt === "undefined") {
      if (roomStatusEl) roomStatusEl.textContent = "LOCAL TAB SYNC";
      return;
    }
    try {
      const client = mqtt.connect(brokerUrl, {
        clientId: `nira_${myId}`,
        clean: true,
        connectTimeout: 5000,
        reconnectPeriod: 6000,
      });
      mqttClient = client;

      client.on("connect", () => {
        mqttConnected = true;
        client.subscribe(MQTT_TOPIC);
        if (roomStatusEl) roomStatusEl.textContent = "LIVE // GLOBAL ROOM";
        sendPresence();
      });

      client.on("message", (_topic, payload) => {
        try {
          const msg = JSON.parse(payload.toString());
          upsertRemoteVisitor(msg);
        } catch (e) {}
      });

      client.on("error", () => {
        if (!mqttConnected && fallbackUrl) {
          client.end(true);
          connectMQTT(fallbackUrl, null);
        }
      });

      client.on("offline", () => {
        if (roomStatusEl && !mqttConnected) roomStatusEl.textContent = "LOCAL TAB SYNC";
      });
    } catch (e) {
      if (roomStatusEl) roomStatusEl.textContent = "LOCAL TAB SYNC";
    }
  }

  connectMQTT("wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt");

  let lastSentAt = 0;
  let lastPageX = window.innerWidth * 0.5;
  let lastPageY = 260;

  function publishPacket(packet) {
    if (bc) {
      try { bc.postMessage(packet); } catch (e) {}
    }
    if (mqttClient && mqttConnected) {
      try { mqttClient.publish(MQTT_TOPIC, JSON.stringify(packet), { qos: 0 }); } catch (e) {}
    }
  }

  function broadcastCursor(pageX, pageY) {
    lastPageX = pageX;
    lastPageY = pageY;
    const now = performance.now();
    if (now - lastSentAt < 55) return;
    lastSentAt = now;

    const docW = Math.max(document.documentElement.clientWidth, 1);
    publishPacket({
      type: "move",
      id: myId,
      name: myName,
      color: myColor,
      rx: Number((pageX / docW).toFixed(4)),
      y: Math.round(pageY),
    });
  }

  function sendPresence() {
    const docW = Math.max(document.documentElement.clientWidth, 1);
    publishPacket({
      type: "move",
      id: myId,
      name: myName,
      color: myColor,
      rx: Number((lastPageX / docW).toFixed(4)),
      y: Math.round(lastPageY),
    });
  }

  // Heartbeat every 4s so idle visitors remain visible
  setInterval(sendPresence, 4000);

  window.addEventListener("beforeunload", () => {
    publishPacket({ type: "leave", id: myId });
  });

  // Reroll Name button
  const rerollBtn = document.getElementById("reroll-name-btn");
  if (rerollBtn) {
    rerollBtn.addEventListener("click", () => {
      myName = randomFunName();
      myColor = randomColor();
      try {
        sessionStorage.setItem("niraletter-visitor-name", myName);
        sessionStorage.setItem("niraletter-visitor-color", myColor);
      } catch (e) {}
      syncMyIdentityUI();
      sendPresence();
    });
  }

  // Optional "Spawn Bot" demo phantom cursor so solo visitors can test live cursors
  const phantomBtn = document.getElementById("toggle-phantom-btn");
  let phantomTimer = null;
  let phantomId = null;

  if (phantomBtn) {
    phantomBtn.addEventListener("click", () => {
      if (phantomTimer) {
        clearInterval(phantomTimer);
        phantomTimer = null;
        if (phantomId) {
          const existing = remoteVisitors.get(phantomId);
          existing?.el?.remove();
          remoteVisitors.delete(phantomId);
          phantomId = null;
          renderRoster();
        }
        phantomBtn.textContent = "spawn bot";
        phantomBtn.classList.remove("is-active");
        return;
      }

      phantomId = "bot_" + Math.random().toString(36).slice(2, 7);
      const botName = randomFunName();
      const botColor = randomColor();
      let angle = 0;

      phantomBtn.textContent = "remove bot";
      phantomBtn.classList.add("is-active");

      const moveBot = () => {
        angle += 0.16;
        const centerY = window.scrollY + window.innerHeight * 0.48;
        const rx = 0.5 + Math.cos(angle) * 0.22;
        const y = centerY + Math.sin(angle * 1.4) * 160;
        upsertRemoteVisitor({
          type: "move",
          id: phantomId,
          name: botName,
          color: botColor,
          rx,
          y,
        });
        const v = remoteVisitors.get(phantomId);
        if (v) v.isBot = true;
      };

      moveBot();
      phantomTimer = setInterval(moveBot, 120);
    });
  }

  syncMyIdentityUI();
})();
