/* ==========================================================================
   Interactive Three.js 3D Playground (theme-reactive, mouse & drag orbit)
   ========================================================================== */

import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js";

(function () {
  const canvas = document.getElementById("scene-3d");
  const wrap = document.getElementById("canvas-3d-wrap");
  if (!canvas || !wrap) return;

  const hudGeo = document.getElementById("hud-geo-name");
  const hudFps = document.getElementById("hud-fps");
  const hudRot = document.getElementById("hud-rot");

  // Renderer
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  // Scene & Camera
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 100);
  camera.position.set(0, 0.25, 5.4);

  // Lights
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0x4f8bff, 1.8);
  keyLight.position.set(4, 5, 5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xffffff, 1.1);
  rimLight.position.set(-5, -3, 3);
  scene.add(rimLight);

  // Root group for orbit & mouse parallax
  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  // State
  let currentMode = "icosahedron";
  let showWireframe = true;
  let pulseEnergy = 0;
  let isDragging = false;
  let prevX = 0;
  let prevY = 0;
  let velX = 0;
  let velY = 0;
  let targetRotX = 0.22;
  let targetRotY = 0.45;
  let mouseNX = 0;
  let mouseNY = 0;

  // Theme palettes
  function getPalette() {
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    if (isLight) {
      return {
        solid: 0xeaeaea,
        wire: 0x161616,
        accent: 0x3b5cf6,
        ring: 0x6b6b6b,
        particle: 0x3a3a3a,
        key: 0x3b5cf6,
        ambient: 0.9,
      };
    }
    return {
      solid: 0x1a1a1a,
      wire: 0xfafafa,
      accent: 0x4f8bff,
      ring: 0x6a6a6a,
      particle: 0xaeaeae,
      key: 0x4f8bff,
      ambient: 0.6,
    };
  }

  let palette = getPalette();

  // Shared materials
  const solidMat = new THREE.MeshStandardMaterial({
    color: palette.solid,
    roughness: 0.42,
    metalness: 0.35,
    flatShading: true,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });

  const wireMat = new THREE.LineBasicMaterial({
    color: palette.wire,
    transparent: true,
    opacity: 0.82,
  });

  const accentWireMat = new THREE.LineBasicMaterial({
    color: palette.accent,
    transparent: true,
    opacity: 0.9,
  });

  const ringMat = new THREE.MeshBasicMaterial({
    color: palette.ring,
    wireframe: true,
    transparent: true,
    opacity: 0.45,
  });

  const nodeMat = new THREE.MeshBasicMaterial({
    color: palette.accent,
  });

  // Geometry containers
  let primaryObj = null;
  let orbitalGroup = new THREE.Group();
  rootGroup.add(orbitalGroup);

  // Orbiting rings (subtle architectural halo)
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.008, 8, 96), ringMat);
  ring1.rotation.x = Math.PI * 0.42;
  orbitalGroup.add(ring1);

  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.006, 8, 96), ringMat);
  ring2.rotation.x = Math.PI * 0.62;
  ring2.rotation.y = Math.PI * 0.25;
  orbitalGroup.add(ring2);

  // Small orbiting satellite cubes
  const satellites = [];
  const satGeo = new THREE.BoxGeometry(0.11, 0.11, 0.11);
  for (let i = 0; i < 4; i++) {
    const sat = new THREE.Mesh(satGeo, nodeMat);
    orbitalGroup.add(sat);
    satellites.push({ mesh: sat, angle: (i * Math.PI) / 2, radius: 2.15 + (i % 2) * 0.35, speed: 0.45 + i * 0.14 });
  }

  // Background reactive particle field
  const PARTICLE_COUNT = 260;
  const pPositions = new Float32Array(PARTICLE_COUNT * 3);
  const pOrigins = new Float32Array(PARTICLE_COUNT * 3);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const r = 2.6 + Math.random() * 2.4;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const x = r * Math.sin(phi) * Math.cos(theta);
    const y = r * Math.sin(phi) * Math.sin(theta);
    const z = r * Math.cos(phi);
    pPositions[i * 3] = pOrigins[i * 3] = x;
    pPositions[i * 3 + 1] = pOrigins[i * 3 + 1] = y;
    pPositions[i * 3 + 2] = pOrigins[i * 3 + 2] = z;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: palette.particle,
    size: 0.04,
    transparent: true,
    opacity: 0.72,
  });
  const bgParticles = new THREE.Points(particleGeo, particleMat);
  rootGroup.add(bgParticles);

  // Shockwave ring on click
  const shockGeo = new THREE.RingGeometry(0.95, 1.0, 48);
  const shockMat = new THREE.MeshBasicMaterial({
    color: palette.accent,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0,
  });
  const shockRing = new THREE.Mesh(shockGeo, shockMat);
  rootGroup.add(shockRing);

  function disposePrimary() {
    if (!primaryObj) return;
    rootGroup.remove(primaryObj);
    primaryObj.traverse((child) => {
      if (child.geometry) child.geometry.dispose();
    });
    primaryObj = null;
  }

  function buildMode(mode) {
    disposePrimary();
    currentMode = mode;
    const group = new THREE.Group();

    if (mode === "icosahedron") {
      const geo = new THREE.IcosahedronGeometry(1.38, 1);
      const mesh = new THREE.Mesh(geo, solidMat);
      group.add(mesh);

      const edges = new THREE.EdgesGeometry(geo);
      const line = new THREE.LineSegments(edges, wireMat);
      line.name = "wire-overlay";
      line.scale.setScalar(1.004);
      group.add(line);

      const innerGeo = new THREE.OctahedronGeometry(0.72, 0);
      const innerWire = new THREE.LineSegments(new THREE.EdgesGeometry(innerGeo), accentWireMat);
      innerWire.name = "inner-core";
      group.add(innerWire);
      if (hudGeo) hudGeo.textContent = "MESH // ICOSAHEDRON";
    } else if (mode === "torus") {
      const geo = new THREE.TorusKnotGeometry(1.02, 0.31, 96, 16, 2, 3);
      const mesh = new THREE.Mesh(geo, solidMat);
      group.add(mesh);

      const wire = new THREE.LineSegments(new THREE.WireframeGeometry(geo), wireMat);
      wire.name = "wire-overlay";
      wire.scale.setScalar(1.004);
      group.add(wire);
      if (hudGeo) hudGeo.textContent = "MESH // TORUS KNOT";
    } else if (mode === "lattice") {
      // 3x3x3 architectural node lattice with connecting edges
      const step = 0.82;
      const boxGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
      const linePts = [];
      for (let x = -1; x <= 1; x++) {
        for (let y = -1; y <= 1; y++) {
          for (let z = -1; z <= 1; z++) {
            const isCenter = x === 0 && y === 0 && z === 0;
            const cube = new THREE.Mesh(boxGeo, isCenter ? nodeMat : solidMat);
            cube.position.set(x * step, y * step, z * step);
            group.add(cube);

            if (x < 1) linePts.push(x * step, y * step, z * step, (x + 1) * step, y * step, z * step);
            if (y < 1) linePts.push(x * step, y * step, z * step, x * step, (y + 1) * step, z * step);
            if (z < 1) linePts.push(x * step, y * step, z * step, x * step, y * step, (z + 1) * step);
          }
        }
      }
      const lineGeo = new THREE.BufferGeometry();
      lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePts, 3));
      const latticeLines = new THREE.LineSegments(lineGeo, wireMat);
      latticeLines.name = "wire-overlay";
      group.add(latticeLines);

      const outerBox = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(2.35, 2.35, 2.35)),
        accentWireMat
      );
      group.add(outerBox);
      if (hudGeo) hudGeo.textContent = "MESH // 3D LATTICE";
    } else if (mode === "galaxy") {
      const count = 1400;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const arm = i % 3;
        const dist = Math.pow(Math.random(), 0.72) * 2.15;
        const angle = dist * 2.4 + (arm * Math.PI * 2) / 3 + (Math.random() - 0.5) * 0.45;
        positions[i * 3] = Math.cos(angle) * dist;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 0.42 * (1 - dist / 2.6);
        positions[i * 3 + 2] = Math.sin(angle) * dist;
      }
      const gGeo = new THREE.BufferGeometry();
      gGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const gMat = new THREE.PointsMaterial({
        color: palette.accent,
        size: 0.045,
        transparent: true,
        opacity: 0.92,
      });
      const points = new THREE.Points(gGeo, gMat);
      points.name = "galaxy-points";
      group.add(points);

      const core = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.45, 0)),
        wireMat
      );
      core.name = "wire-overlay";
      group.add(core);
      if (hudGeo) hudGeo.textContent = "FIELD // PARTICLES (1400)";
    }

    applyWireframeVisibility(group);
    primaryObj = group;
    rootGroup.add(primaryObj);
  }

  function applyWireframeVisibility(obj) {
    if (!obj) return;
    obj.traverse((child) => {
      if (child.name === "wire-overlay") {
        child.visible = showWireframe;
      }
    });
  }

  function applyThemeColors() {
    palette = getPalette();
    solidMat.color.setHex(palette.solid);
    wireMat.color.setHex(palette.wire);
    accentWireMat.color.setHex(palette.accent);
    ringMat.color.setHex(palette.ring);
    nodeMat.color.setHex(palette.accent);
    particleMat.color.setHex(palette.particle);
    shockMat.color.setHex(palette.accent);
    keyLight.color.setHex(palette.key);
    ambientLight.intensity = palette.ambient;
    if (primaryObj) {
      primaryObj.traverse((child) => {
        if (child.name === "galaxy-points" && child.material) {
          child.material.color.setHex(palette.accent);
        }
      });
    }
  }

  function triggerPulse() {
    pulseEnergy = 1.0;
    velY += 0.065;
  }

  // Sizing
  function resize() {
    const rect = wrap.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width));
    const h = Math.max(1, Math.floor(rect.height));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  // Pointer interaction on canvas
  let downX = 0;
  let downY = 0;
  wrap.addEventListener("pointerdown", (e) => {
    isDragging = true;
    prevX = downX = e.clientX;
    prevY = downY = e.clientY;
    wrap.setPointerCapture(e.pointerId);
  });

  wrap.addEventListener("pointermove", (e) => {
    const rect = wrap.getBoundingClientRect();
    mouseNX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouseNY = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    if (!isDragging) return;
    const dx = e.clientX - prevX;
    const dy = e.clientY - prevY;
    prevX = e.clientX;
    prevY = e.clientY;
    velY = dx * 0.008;
    velX = dy * 0.008;
    targetRotY += velY;
    targetRotX += velX;
  });

  wrap.addEventListener("pointerup", (e) => {
    if (isDragging) {
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved < 6) {
        triggerPulse();
      }
    }
    isDragging = false;
  });

  wrap.addEventListener("pointercancel", () => {
    isDragging = false;
  });

  // Subtle global mouse parallax
  window.addEventListener("mousemove", (e) => {
    if (isDragging) return;
    mouseNX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseNY = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  // Controls binding
  document.querySelectorAll("[data-geo]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-geo]").forEach((b) => b.setAttribute("aria-selected", "false"));
      btn.setAttribute("aria-selected", "true");
      buildMode(btn.getAttribute("data-geo"));
      triggerPulse();
    });
  });

  const wireBtn = document.getElementById("toggle-wireframe");
  if (wireBtn) {
    wireBtn.classList.add("is-active");
    wireBtn.addEventListener("click", () => {
      showWireframe = !showWireframe;
      wireBtn.classList.toggle("is-active", showWireframe);
      applyWireframeVisibility(primaryObj);
    });
  }

  const pulseBtn = document.getElementById("pulse-3d");
  if (pulseBtn) {
    pulseBtn.addEventListener("click", triggerPulse);
  }

  window.addEventListener("themechange", applyThemeColors);
  window.addEventListener("resize", resize);

  // Initialize
  buildMode("icosahedron");
  resize();

  // Render loop
  let lastTime = performance.now();
  let frames = 0;
  let fpsTimer = lastTime;

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    frames++;
    if (now - fpsTimer >= 500) {
      const fps = Math.round((frames * 1000) / (now - fpsTimer));
      if (hudFps) hudFps.textContent = `${fps} FPS`;
      frames = 0;
      fpsTimer = now;
    }

    if (!isDragging) {
      targetRotY += 0.24 * dt + velY;
      targetRotX += velX;
      velX *= 0.93;
      velY *= 0.93;
    }

    // Smooth parallax + orbit blend
    rootGroup.rotation.y += (targetRotY + mouseNX * 0.28 - rootGroup.rotation.y) * 0.08;
    rootGroup.rotation.x += (targetRotX - mouseNY * 0.22 - rootGroup.rotation.x) * 0.08;

    // Spin inner core & rings
    ring1.rotation.z += 0.22 * dt;
    ring2.rotation.z -= 0.16 * dt;

    if (primaryObj) {
      const inner = primaryObj.getObjectByName("inner-core");
      if (inner) {
        inner.rotation.y -= 0.75 * dt;
        inner.rotation.x += 0.45 * dt;
      }
      if (currentMode === "galaxy") {
        primaryObj.rotation.y += 0.15 * dt;
      }
    }

    // Satellites
    const t = now * 0.001;
    for (let i = 0; i < satellites.length; i++) {
      const s = satellites[i];
      const a = s.angle + t * s.speed;
      s.mesh.position.set(
        Math.cos(a) * s.radius,
        Math.sin(a * 1.4) * 0.65,
        Math.sin(a) * s.radius
      );
      s.mesh.rotation.x += dt * 1.2;
      s.mesh.rotation.y += dt * 1.1;
    }

    // Pulse shockwave & scale bounce
    if (pulseEnergy > 0.005) {
      pulseEnergy *= 0.92;
      const scale = 1 + pulseEnergy * 0.14;
      if (primaryObj) primaryObj.scale.setScalar(scale);
      shockRing.scale.setScalar(1 + (1 - pulseEnergy) * 2.6);
      shockMat.opacity = pulseEnergy * 0.75;
    } else if (primaryObj) {
      primaryObj.scale.setScalar(1);
      shockMat.opacity = 0;
    }

    // Subtle mouse wave in background particles
    const posAttr = particleGeo.attributes.position;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const ox = pOrigins[i * 3];
      const oy = pOrigins[i * 3 + 1];
      const oz = pOrigins[i * 3 + 2];
      const wave = Math.sin(t * 1.1 + ox + oy) * 0.08 + pulseEnergy * 0.22;
      posAttr.setXYZ(i, ox * (1 + wave * 0.25), oy + wave * 0.25, oz * (1 + wave * 0.25));
    }
    posAttr.needsUpdate = true;

    if (hudRot) {
      hudRot.textContent = `RX ${rootGroup.rotation.x.toFixed(2)} / RY ${(rootGroup.rotation.y % 6.28).toFixed(2)}`;
    }

    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);

  // Expose helper for search palette
  window.Portfolio3D = {
    setMode(mode) {
      const btn = document.querySelector(`[data-geo="${mode}"]`);
      if (btn) btn.click();
    },
    pulse: triggerPulse,
  };
})();
