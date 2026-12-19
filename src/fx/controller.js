import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CONFIG } from '../config.js';
import { playControllerClick } from './sound.js';
import { prefersReducedMotion } from './transitions.js';
import { renderControllerFallbackSvg } from './controller-fallback.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * Original 3D NOCLIP Controller Engine (three.js + GSAP ScrollTrigger).
 * - Original low-poly architectural controller geometry (Carbon + Chrome + Signal orange)
 * - Idle float, cursor tracking (laptop), DeviceOrientation tilt (mobile + iOS prompt)
 * - Interactive raycasted analog stick dragging that nudges the whole scene
 * - Scroll-triggered face button presses (triangle/square/circle/cross) with sound blip
 * - Exploded layer separation + 2D callout anchor projection for /setup
 * - Frame-time auto-degradation (>14ms avg) and prefers-reduced-motion SVG fallback
 */
export function createControllerEngine() {
  const stageEl = document.getElementById('controller-stage');
  const canvasEl = document.getElementById('controller-canvas');
  const fallbackEl = document.getElementById('controller-fallback');
  const tiltBtn = document.getElementById('tilt-permission-btn');
  const stickHint = document.getElementById('stick-hint');
  const explodedLabelsEl = document.getElementById('exploded-labels');

  let mode = 'webgl'; // 'webgl' | 'fallback'
  let activeButton = 'none';
  let currentRoute = '/';
  let explodeTarget = 0;
  let explodeCurrent = 0;
  let isPaused = false;
  let rafId = 0;
  let scrollTriggers = [];
  let qualityLevel = 2; // 2 = full, 1 = reduced DPR/lights, 0 = fallback

  // Scene state
  let renderer = null;
  let scene = null;
  let camera = null;
  let rootGroup = null;
  let shellGroup = null;
  let coreGroup = null;
  let sticksGroup = null;
  let buttonsGroup = null;
  let accentPointLight = null;
  let rimLight = null;

  const faceButtons = {};
  const stickParts = {
    leftPivot: null,
    rightPivot: null,
    leftHit: null,
    rightHit: null
  };

  // Interactive springs
  const pointer = { x: 0, y: 0 };
  const tilt = { x: 0, y: 0, active: false };
  const targetRot = { x: 0.16, y: -0.28, z: 0 };
  const currentRot = { x: 0.16, y: -0.28, z: 0 };
  const targetPos = { x: 1.05, y: 0.05, z: 0 };
  const currentPos = { x: 1.05, y: 0.05, z: 0 };
  const targetScale = { v: 1 };
  const currentScale = { v: 1 };

  // Stick drag state
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let draggingStick = null; // 'left' | 'right' | null
  let dragOrigin = { x: 0, y: 0 };
  const stickTarget = { leftX: 0, leftY: 0, rightX: 0, rightY: 0 };
  const stickCurrent = { leftX: 0, leftY: 0, rightX: 0, rightY: 0 };
  const sceneNudge = { x: 0, y: 0 };

  // Frame-time performance watchdog
  let lastFrameTs = 0;
  let frameSamples = [];
  let highFrameStrikes = 0;

  function useFallback(reason) {
    mode = 'fallback';
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (canvasEl) canvasEl.hidden = true;
    if (stickHint) stickHint.classList.remove('is-visible');
    if (tiltBtn) tiltBtn.hidden = true;
    if (fallbackEl) {
      fallbackEl.hidden = false;
      updateFallbackRender();
    }
    if (reason) {
      stageEl?.setAttribute('data-render-mode', `fallback-${reason}`);
    }
  }

  function updateFallbackRender() {
    if (!fallbackEl || mode !== 'fallback') return;
    fallbackEl.innerHTML = renderControllerFallbackSvg(activeButton, explodeCurrent);
    const svg = fallbackEl.querySelector('svg');
    if (svg) {
      const isDesktop = window.innerWidth >= 1024;
      const isHome = currentRoute === '/';
      if (explodeCurrent > 0.05) {
        svg.style.transform = 'translate3d(0, 0, 0) scale(1.04)';
        svg.style.opacity = '0.96';
      } else if (isHome && isDesktop) {
        svg.style.transform = 'translate3d(20%, 0, 0) scale(1.02)';
        svg.style.opacity = '0.94';
      } else if (isHome) {
        svg.style.transform = 'translate3d(0, -24vh, 0) scale(0.92)';
        svg.style.opacity = '0.92';
      } else {
        svg.style.transform = isDesktop ? 'translate3d(26%, 6%, 0) scale(0.84)' : 'translate3d(0, 0, 0) scale(0.8)';
        svg.style.opacity = '0.28';
      }
    }
  }

  function createStudioEnvironment(glRenderer) {
    const pmrem = new THREE.PMREMGenerator(glRenderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(CONFIG.theme.graphite);

    const panelGeo = new THREE.PlaneGeometry(8, 5);
    const topPanel = new THREE.Mesh(
      panelGeo,
      new THREE.MeshBasicMaterial({ color: 0xe8eef7 })
    );
    topPanel.position.set(0, 5.5, 2);
    topPanel.rotation.x = Math.PI / 2;
    envScene.add(topPanel);

    const leftPanel = new THREE.Mesh(
      panelGeo,
      new THREE.MeshBasicMaterial({ color: 0x8d97a6 })
    );
    leftPanel.position.set(-6, 1, 1);
    leftPanel.rotation.y = Math.PI / 2;
    envScene.add(leftPanel);

    const accentStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(6, 0.8),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(CONFIG.theme.accent) })
    );
    accentStrip.position.set(4.5, -2.2, 2.5);
    accentStrip.lookAt(0, 0, 0);
    envScene.add(accentStrip);

    const rt = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return rt.texture;
  }

  function buildControllerGeometry() {
    rootGroup = new THREE.Group();
    shellGroup = new THREE.Group();
    coreGroup = new THREE.Group();
    sticksGroup = new THREE.Group();
    buttonsGroup = new THREE.Group();

    const accentColor = new THREE.Color(CONFIG.theme.accent);
    const carbonMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(CONFIG.theme.carbon),
      roughness: 0.44,
      metalness: 0.34
    });
    const darkCarbonMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#191C22'),
      roughness: 0.56,
      metalness: 0.28
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(CONFIG.theme.chrome),
      roughness: 0.22,
      metalness: 0.86
    });
    const accentEmissiveMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 1.5,
      roughness: 0.25,
      metalness: 0.2
    });

    // -----------------------------------------------------------------------
    // 1. SHELL GROUP (Original chamfered futuristic dual-wing hull + triggers)
    // -----------------------------------------------------------------------
    const bodyShape = new THREE.Shape();
    bodyShape.moveTo(-1.38, 0.72);
    bodyShape.lineTo(1.38, 0.72);
    bodyShape.quadraticCurveTo(1.88, 0.66, 2.02, 0.14);
    bodyShape.lineTo(2.18, -0.78);
    bodyShape.quadraticCurveTo(2.14, -1.24, 1.64, -1.22);
    bodyShape.lineTo(1.12, -0.84);
    bodyShape.quadraticCurveTo(0.84, -0.58, 0.52, -0.58);
    bodyShape.lineTo(-0.52, -0.58);
    bodyShape.quadraticCurveTo(-0.84, -0.58, -1.12, -0.84);
    bodyShape.lineTo(-1.64, -1.22);
    bodyShape.quadraticCurveTo(-2.14, -1.24, -2.18, -0.78);
    bodyShape.lineTo(-2.02, 0.14);
    bodyShape.quadraticCurveTo(-1.88, 0.66, -1.38, 0.72);

    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.42,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.11,
      bevelThickness: 0.11
    });
    bodyGeo.center();

    const mainHull = new THREE.Mesh(bodyGeo, carbonMat);
    shellGroup.add(mainHull);

    // Center recessed faceplate
    const plateGeo = new THREE.BoxGeometry(2.22, 0.86, 0.12);
    const centerPlate = new THREE.Mesh(plateGeo, darkCarbonMat);
    centerPlate.position.set(0, 0.12, 0.29);
    shellGroup.add(centerPlate);

    // Thin Chrome HUD rail across top bridge
    const chromeRail = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.045, 0.06), chromeMat);
    chromeRail.position.set(0, 0.57, 0.34);
    shellGroup.add(chromeRail);

    // Signal orange status LED slit on upper bridge
    const statusBar = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.055, 0.07), accentEmissiveMat);
    statusBar.position.set(0, 0.44, 0.34);
    shellGroup.add(statusBar);

    // Machined Chrome grip inlays (left & right wings)
    const gripInlayGeo = new THREE.BoxGeometry(0.08, 0.76, 0.16);
    const leftInlay = new THREE.Mesh(gripInlayGeo, chromeMat);
    leftInlay.position.set(-1.72, -0.56, 0.14);
    leftInlay.rotation.z = -0.22;
    shellGroup.add(leftInlay);

    const rightInlay = new THREE.Mesh(gripInlayGeo, chromeMat);
    rightInlay.position.set(1.72, -0.56, 0.14);
    rightInlay.rotation.z = 0.22;
    shellGroup.add(rightInlay);

    // L1 / R1 Shoulder bumpers + L2 / R2 angled triggers
    const bumperGeo = new THREE.BoxGeometry(0.76, 0.14, 0.28);
    const leftBumper = new THREE.Mesh(bumperGeo, chromeMat);
    leftBumper.position.set(-1.2, 0.86, 0.04);
    leftBumper.rotation.z = 0.09;
    shellGroup.add(leftBumper);

    const rightBumper = new THREE.Mesh(bumperGeo, chromeMat);
    rightBumper.position.set(1.2, 0.86, 0.04);
    rightBumper.rotation.z = -0.09;
    shellGroup.add(rightBumper);

    const triggerGeo = new THREE.BoxGeometry(0.62, 0.28, 0.22);
    const leftTrigger = new THREE.Mesh(triggerGeo, darkCarbonMat);
    leftTrigger.position.set(-1.18, 0.94, -0.2);
    leftTrigger.rotation.x = -0.35;
    leftTrigger.rotation.z = 0.08;
    shellGroup.add(leftTrigger);

    const rightTrigger = new THREE.Mesh(triggerGeo, darkCarbonMat);
    rightTrigger.position.set(1.18, 0.94, -0.2);
    rightTrigger.rotation.x = -0.35;
    rightTrigger.rotation.z = -0.08;
    shellGroup.add(rightTrigger);

    // -----------------------------------------------------------------------
    // 2. CORE GROUP (Internal illuminated arena engine — exposed on /setup)
    // -----------------------------------------------------------------------
    const coreFrame = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.48, 0.18, 8),
      chromeMat
    );
    coreFrame.rotation.x = Math.PI / 2;
    coreGroup.add(coreFrame);

    const corePrism = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.3, 0),
      accentEmissiveMat
    );
    coreGroup.add(corePrism);

    const circuitBarGeo = new THREE.BoxGeometry(1.75, 0.06, 0.06);
    const circuitBar = new THREE.Mesh(circuitBarGeo, chromeMat);
    coreGroup.add(circuitBar);

    const circuitCross = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.84, 0.06), chromeMat);
    coreGroup.add(circuitCross);

    coreGroup.position.set(0, 0.04, 0.02);

    // -----------------------------------------------------------------------
    // 3. STICKS GROUP (Interactive raycastable dual analog sticks)
    // -----------------------------------------------------------------------
    function buildStick(xPos, yPos) {
      const mount = new THREE.Group();
      mount.position.set(xPos, yPos, 0.34);

      const bezel = new THREE.Mesh(
        new THREE.TorusGeometry(0.28, 0.032, 10, 24),
        chromeMat
      );
      mount.add(bezel);

      const well = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26, 0.24, 0.08, 18),
        darkCarbonMat
      );
      well.rotation.x = Math.PI / 2;
      well.position.z = -0.03;
      mount.add(well);

      const pivot = new THREE.Group();
      pivot.position.z = 0.02;

      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.095, 0.24, 14),
        chromeMat
      );
      shaft.rotation.x = Math.PI / 2;
      shaft.position.z = 0.1;
      pivot.add(shaft);

      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.21, 0.18, 0.08, 20),
        carbonMat
      );
      cap.rotation.x = Math.PI / 2;
      cap.position.z = 0.22;
      pivot.add(cap);

      const capRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.18, 0.018, 8, 20),
        chromeMat
      );
      capRing.position.z = 0.26;
      pivot.add(capRing);

      mount.add(pivot);

      // Invisible generous raycast target for effortless mouse & touch drag
      const hitMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 10, 10),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.position.z = 0.22;
      mount.add(hitMesh);

      sticksGroup.add(mount);
      return { pivot, hitMesh };
    }

    const leftStick = buildStick(-0.62, -0.32);
    const rightStick = buildStick(0.62, -0.32);
    stickParts.leftPivot = leftStick.pivot;
    stickParts.leftHit = leftStick.hitMesh;
    stickParts.rightPivot = rightStick.pivot;
    stickParts.rightHit = rightStick.hitMesh;

    // -----------------------------------------------------------------------
    // 4. BUTTONS GROUP (Milled D-pad + 4 Geometric Face Buttons)
    // -----------------------------------------------------------------------
    const dpadGroup = new THREE.Group();
    dpadGroup.position.set(-1.32, 0.16, 0.35);

    const dpadWell = new THREE.Mesh(
      new THREE.TorusGeometry(0.34, 0.024, 8, 24),
      chromeMat
    );
    dpadGroup.add(dpadWell);

    const dpadH = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.17, 0.1), chromeMat);
    dpadH.position.z = 0.04;
    const dpadV = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.54, 0.1), chromeMat);
    dpadV.position.z = 0.04;
    dpadGroup.add(dpadH, dpadV);
    buttonsGroup.add(dpadGroup);

    // Face button cluster bezel
    const faceCluster = new THREE.Group();
    faceCluster.position.set(1.32, 0.16, 0.34);

    const clusterRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.02, 8, 28),
      chromeMat
    );
    faceCluster.add(clusterRing);

    function createFaceButton(id, x, y, radius, glyphType) {
      const btnGroup = new THREE.Group();
      btnGroup.position.set(x, y, 0.05);

      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#272C36'),
        emissive: accentColor,
        emissiveIntensity: 0.0,
        roughness: 0.32,
        metalness: 0.45
      });

      const capMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius * 1.08, 0.11, 20),
        mat
      );
      capMesh.rotation.x = Math.PI / 2;
      btnGroup.add(capMesh);

      // Distinct geometric relief glyph on top of button
      const glyphMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(CONFIG.theme.ice),
        emissive: new THREE.Color(CONFIG.theme.ice),
        emissiveIntensity: 0.15,
        roughness: 0.3,
        metalness: 0.4
      });

      let glyphMesh;
      if (glyphType === 'triangle') {
        glyphMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.08, 0.03, 3),
          glyphMat
        );
        glyphMesh.rotation.x = Math.PI / 2;
        glyphMesh.rotation.y = Math.PI;
      } else if (glyphType === 'square') {
        glyphMesh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.03), glyphMat);
      } else if (glyphType === 'circle') {
        glyphMesh = new THREE.Mesh(
          new THREE.TorusGeometry(0.065, 0.018, 6, 16),
          glyphMat
        );
      } else {
        // Big Cross button
        glyphMesh = new THREE.Group();
        const barA = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.036, 0.032), glyphMat);
        barA.rotation.z = Math.PI / 4;
        const barB = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.036, 0.032), glyphMat);
        barB.rotation.z = -Math.PI / 4;
        glyphMesh.add(barA, barB);
      }

      glyphMesh.position.z = 0.065;
      btnGroup.add(glyphMesh);
      faceCluster.add(btnGroup);

      faceButtons[id] = {
        group: btnGroup,
        material: mat,
        glyphMaterial: glyphMat,
        baseZ: 0.05,
        targetPress: 0,
        currentPress: 0
      };
    }

    createFaceButton('triangle', 0, 0.28, 0.135, 'triangle');
    createFaceButton('square', -0.28, 0, 0.135, 'square');
    createFaceButton('circle', 0.28, 0, 0.135, 'circle');
    createFaceButton('cross', 0, -0.29, 0.165, 'cross'); // Bigger cross button for Book

    buttonsGroup.add(faceCluster);

    rootGroup.add(shellGroup, coreGroup, sticksGroup, buttonsGroup);
    scene.add(rootGroup);
  }

  function initWebGL() {
    if (!canvasEl) {
      useFallback('no-canvas');
      return;
    }

    if (prefersReducedMotion()) {
      useFallback('reduced-motion');
      return;
    }

    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvasEl,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
    } catch {
      useFallback('no-webgl');
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 40);
    camera.position.set(0, 0.1, 7.6);

    scene.environment = createStudioEnvironment(renderer);

    // Soft architectural studio lighting (Ice + Chrome + Signal orange only)
    const hemi = new THREE.HemisphereLight(0xe8eef7, 0x15171c, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xf2f6fc, 2.1);
    keyLight.position.set(4.5, 5.2, 6.0);
    scene.add(keyLight);

    rimLight = new THREE.DirectionalLight(0xb8c4d8, 1.25);
    rimLight.position.set(-5.0, -2.0, -4.0);
    scene.add(rimLight);

    accentPointLight = new THREE.PointLight(
      new THREE.Color(CONFIG.theme.accent),
      0.8,
      6.5
    );
    accentPointLight.position.set(1.4, 0.2, 1.6);
    scene.add(accentPointLight);

    buildControllerGeometry();
    bindInputs();
    updateLayoutPose(currentRoute, 'home');
    startLoop();
  }

  function updateLayoutPose(route, sectionKey = 'home') {
    const w = window.innerWidth;
    const isPhone = w < 640;
    const isTablet = w >= 640 && w < 1024;
    const isHome = route === '/';
    const isSetup = route === '/setup';

    if (isSetup && explodeTarget > 0.04) {
      targetPos.x = 0;
      targetPos.y = isPhone ? 0.35 : 0.05;
      targetScale.v = isPhone ? 0.66 : isTablet ? 0.85 : 1.02;
      targetRot.x = 0.28;
      targetRot.y = -0.34;
      return;
    }

    if (isHome) {
      if (sectionKey === 'home') {
        if (isPhone) {
          targetPos.x = 0;
          targetPos.y = 0.86;
          targetScale.v = 0.62;
        } else if (isTablet) {
          targetPos.x = 0.72;
          targetPos.y = 0.32;
          targetScale.v = 0.82;
        } else {
          // Right 61.8% hero stage with headline overlapping its left edge
          targetPos.x = 1.18;
          targetPos.y = 0.04;
          targetScale.v = 1.06;
        }
        targetRot.x = 0.16;
        targetRot.y = -0.32;
      } else {
        // Scroll-triggered sections rotate controller to face the viewer
        const onRightSide = sectionKey === 'rates' || sectionKey === 'events';
        if (isPhone) {
          targetPos.x = 0;
          targetPos.y = 1.05;
          targetScale.v = 0.52;
        } else if (isTablet) {
          targetPos.x = onRightSide ? 0.95 : -0.95;
          targetPos.y = 0.1;
          targetScale.v = 0.76;
        } else {
          targetPos.x = onRightSide ? 1.35 : -1.35;
          targetPos.y = 0.02;
          targetScale.v = 0.96;
        }
        // Face forward with slight sculpted angle emphasizing the pressed button
        targetRot.x = 0.12;
        targetRot.y = onRightSide ? -0.18 : 0.18;
      }
      if (stickHint) stickHint.classList.toggle('is-visible', sectionKey === 'home');
    } else if (isSetup) {
      targetPos.x = isPhone ? 0 : 1.25;
      targetPos.y = isPhone ? 0.95 : 0.1;
      targetScale.v = isPhone ? 0.56 : 0.92;
      targetRot.x = 0.22;
      targetRot.y = -0.25;
      if (stickHint) stickHint.classList.remove('is-visible');
    } else {
      // Subtle ambient presence on inner transactional routes (Rates, Events, Book)
      targetPos.x = isPhone ? 0 : 1.65;
      targetPos.y = isPhone ? 1.15 : -0.15;
      targetScale.v = isPhone ? 0.45 : 0.72;
      targetRot.x = 0.18;
      targetRot.y = -0.22;
      if (stickHint) stickHint.classList.remove('is-visible');
    }
  }

  function pressButton(buttonId, { silent = false } = {}) {
    const changed = activeButton !== buttonId;
    activeButton = buttonId || 'none';

    Object.entries(faceButtons).forEach(([id, btn]) => {
      btn.targetPress = id === activeButton ? 1 : 0;
    });

    if (changed && activeButton !== 'none' && !silent) {
      playControllerClick(activeButton);
    }

    if (mode === 'fallback') {
      updateFallbackRender();
    }
  }

  function setExplodeProgress(progress) {
    explodeTarget = Math.max(0, Math.min(1, progress));
    if (mode === 'fallback') {
      explodeCurrent = explodeTarget;
      updateFallbackRender();
    }
    if (currentRoute === '/setup') {
      updateLayoutPose('/setup', 'setup');
    }
  }

  function updateExplodedCallouts() {
    if (!explodedLabelsEl) return;
    if (explodeCurrent < 0.16 || currentRoute !== '/setup') {
      explodedLabelsEl.hidden = true;
      return;
    }

    if (!explodedLabelsEl.childElementCount) {
      explodedLabelsEl.innerHTML = CONFIG.explodedCallouts
        .map(
          (item) => `
          <div class="exploded-callout" data-part="${item.part}">
            <span class="exploded-callout-stat">${item.stat}</span>
            <span class="exploded-callout-detail">${item.detail}</span>
          </div>`
        )
        .join('');
    }

    explodedLabelsEl.hidden = false;
    const opacity = Math.min(1, (explodeCurrent - 0.16) / 0.35);

    if (mode === 'fallback' || !camera || !rootGroup) {
      // Static balanced coordinates for fallback mode
      const fallbackPos = {
        shell: [50, 26],
        sticks: [30, 68],
        buttons: [72, 46],
        core: [50, 52]
      };
      explodedLabelsEl.querySelectorAll('.exploded-callout').forEach((el) => {
        const coords = fallbackPos[el.dataset.part] || [50, 50];
        el.style.left = `${coords[0]}%`;
        el.style.top = `${coords[1]}%`;
        el.style.opacity = String(opacity);
      });
      return;
    }

    const anchors = {
      shell: new THREE.Vector3(0, 0.95, 0.2).applyMatrix4(shellGroup.matrixWorld),
      sticks: new THREE.Vector3(-0.75, -0.5, 0.6).applyMatrix4(sticksGroup.matrixWorld),
      buttons: new THREE.Vector3(1.45, 0.25, 0.6).applyMatrix4(buttonsGroup.matrixWorld),
      core: new THREE.Vector3(0, 0.05, 0.1).applyMatrix4(coreGroup.matrixWorld)
    };

    const w = window.innerWidth;
    const h = window.innerHeight;
    const padX = w < 640 ? 92 : 120;

    explodedLabelsEl.querySelectorAll('.exploded-callout').forEach((el) => {
      const vec = anchors[el.dataset.part];
      if (!vec) return;
      vec.project(camera);
      const rawX = (vec.x * 0.5 + 0.5) * w;
      const rawY = (-vec.y * 0.5 + 0.5) * h;
      const clampedX = Math.max(padX, Math.min(w - padX, rawX));
      const clampedY = Math.max(88, Math.min(h - 110, rawY));
      el.style.left = `${clampedX.toFixed(1)}px`;
      el.style.top = `${clampedY.toFixed(1)}px`;
      el.style.opacity = String(opacity.toFixed(2));
    });
  }

  function bindInputs() {
    // Laptop cursor tracking
    window.addEventListener(
      'pointermove',
      (e) => {
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

        if (draggingStick) {
          const dx = Math.max(-1, Math.min(1, (e.clientX - dragOrigin.x) / 68));
          const dy = Math.max(-1, Math.min(1, (e.clientY - dragOrigin.y) / 68));
          if (draggingStick === 'left') {
            stickTarget.leftX = dx;
            stickTarget.leftY = dy;
          } else {
            stickTarget.rightX = dx;
            stickTarget.rightY = dy;
          }
          window.dispatchEvent(
            new CustomEvent('noclip:stick-nudge', { detail: { x: dx, y: dy } })
          );
        }
      },
      { passive: true }
    );

    // Raycasted analog stick drag
    canvasEl.addEventListener('pointerdown', (e) => {
      if (mode !== 'webgl' || !camera || !stickParts.leftHit) return;
      ndc.x = (e.clientX / window.innerWidth) * 2 - 1;
      ndc.y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects([stickParts.leftHit, stickParts.rightHit], false);
      if (hits.length > 0) {
        draggingStick = hits[0].object === stickParts.leftHit ? 'left' : 'right';
        dragOrigin = { x: e.clientX, y: e.clientY };
        canvasEl.style.cursor = 'grabbing';
      }
    });

    const endStickDrag = () => {
      if (!draggingStick) return;
      draggingStick = null;
      stickTarget.leftX = 0;
      stickTarget.leftY = 0;
      stickTarget.rightX = 0;
      stickTarget.rightY = 0;
      canvasEl.style.cursor = '';
      window.dispatchEvent(new CustomEvent('noclip:stick-nudge', { detail: { x: 0, y: 0 } }));
    };

    window.addEventListener('pointerup', endStickDrag);
    window.addEventListener('pointercancel', endStickDrag);

    // Mobile DeviceOrientation tilt (with iOS permission button)
    const isTouch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if (isTouch && typeof window.DeviceOrientationEvent !== 'undefined') {
      const enableOrientation = () => {
        window.addEventListener(
          'deviceorientation',
          (ev) => {
            if (ev.gamma == null || ev.beta == null) return;
            tilt.active = true;
            tilt.x = Math.max(-1, Math.min(1, ev.gamma / 30));
            tilt.y = Math.max(-1, Math.min(1, (ev.beta - 42) / 30));
          },
          { passive: true }
        );
      };

      if (typeof window.DeviceOrientationEvent.requestPermission === 'function') {
        if (tiltBtn) {
          tiltBtn.hidden = false;
          tiltBtn.addEventListener('click', async () => {
            try {
              const res = await window.DeviceOrientationEvent.requestPermission();
              if (res === 'granted') {
                enableOrientation();
              }
            } catch {
              // Fall back silently to idle sway
            }
            tiltBtn.hidden = true;
          });
        }
      } else {
        enableOrientation();
      }
    }

    // Resize & visibility throttling
    window.addEventListener('resize', () => {
      if (renderer && camera) {
        renderer.setSize(window.innerWidth, window.innerHeight, false);
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
      }
      updateLayoutPose(currentRoute, activeButton === 'none' ? 'home' : currentRoute.replace('/', '') || 'home');
      if (mode === 'fallback') updateFallbackRender();
    });

    document.addEventListener('visibilitychange', () => {
      isPaused = document.hidden;
      if (!isPaused && mode === 'webgl' && !rafId) {
        lastFrameTs = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    });
  }

  function startLoop() {
    lastFrameTs = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  function tick(ts) {
    if (isPaused || mode !== 'webgl') {
      rafId = 0;
      return;
    }

    const dtMs = Math.min(50, Math.max(4, ts - lastFrameTs));
    lastFrameTs = ts;
    const t = ts * 0.001;

    // Frame-time performance monitor (>14ms avg triggers graceful reduction)
    frameSamples.push(dtMs);
    if (frameSamples.length >= 45) {
      const avg = frameSamples.reduce((a, b) => a + b, 0) / frameSamples.length;
      frameSamples = [];
      if (avg > 14.5) {
        highFrameStrikes += 1;
        if (highFrameStrikes === 2 && qualityLevel === 2) {
          qualityLevel = 1;
          renderer.setPixelRatio(1);
          if (rimLight) rimLight.intensity = 0.4;
        } else if (highFrameStrikes >= 5 && avg > 18) {
          useFallback('perf-guard');
          return;
        }
      } else {
        highFrameStrikes = Math.max(0, highFrameStrikes - 1);
      }
    }

    const ease = 1 - Math.exp(-dtMs * 0.0085);

    // Smooth stick spring interpolation + scene nudge
    stickCurrent.leftX += (stickTarget.leftX - stickCurrent.leftX) * 0.22;
    stickCurrent.leftY += (stickTarget.leftY - stickCurrent.leftY) * 0.22;
    stickCurrent.rightX += (stickTarget.rightX - stickCurrent.rightX) * 0.22;
    stickCurrent.rightY += (stickTarget.rightY - stickCurrent.rightY) * 0.22;

    if (stickParts.leftPivot && stickParts.rightPivot) {
      stickParts.leftPivot.rotation.y = stickCurrent.leftX * 0.48;
      stickParts.leftPivot.rotation.x = stickCurrent.leftY * 0.48;
      stickParts.rightPivot.rotation.y = stickCurrent.rightX * 0.48;
      stickParts.rightPivot.rotation.x = stickCurrent.rightY * 0.48;
    }

    const nudgeTargetX = (stickCurrent.leftX + stickCurrent.rightX) * 0.36;
    const nudgeTargetY = -(stickCurrent.leftY + stickCurrent.rightY) * 0.26;
    sceneNudge.x += (nudgeTargetX - sceneNudge.x) * ease;
    sceneNudge.y += (nudgeTargetY - sceneNudge.y) * ease;

    // Combine base pose + idle sway + cursor/tilt input
    const inputX = tilt.active ? tilt.x : pointer.x;
    const inputY = tilt.active ? tilt.y : pointer.y;

    const desiredRotX = targetRot.x - inputY * 0.22 + Math.sin(t * 0.9) * 0.045 - sceneNudge.y * 0.35;
    const desiredRotY = targetRot.y + inputX * 0.28 + Math.cos(t * 0.65) * 0.075 + sceneNudge.x * 0.42;
    const desiredRotZ = targetRot.z - inputX * 0.05;

    currentRot.x += (desiredRotX - currentRot.x) * ease;
    currentRot.y += (desiredRotY - currentRot.y) * ease;
    currentRot.z += (desiredRotZ - currentRot.z) * ease;

    currentPos.x += (targetPos.x + sceneNudge.x * 0.4 - currentPos.x) * ease;
    currentPos.y += (targetPos.y + Math.sin(t * 1.15) * 0.08 + sceneNudge.y * 0.3 - currentPos.y) * ease;
    currentScale.v += (targetScale.v - currentScale.v) * ease;

    rootGroup.rotation.set(currentRot.x, currentRot.y, currentRot.z);
    rootGroup.position.set(currentPos.x, currentPos.y, 0);
    rootGroup.scale.setScalar(currentScale.v);

    // Exploded view layer separation
    explodeCurrent += (explodeTarget - explodeCurrent) * 0.14;
    shellGroup.position.z = -explodeCurrent * 0.82;
    shellGroup.position.y = explodeCurrent * 0.12;
    coreGroup.position.z = 0.04;
    coreGroup.rotation.z = t * (0.4 + explodeCurrent * 1.2);
    coreGroup.scale.setScalar(0.82 + explodeCurrent * 0.48);
    sticksGroup.position.z = explodeCurrent * 0.72;
    sticksGroup.position.y = -explodeCurrent * 0.38;
    buttonsGroup.position.z = explodeCurrent * 0.56;
    buttonsGroup.position.y = explodeCurrent * 0.24;

    // Face button spring press + Signal orange illumination
    let anyLit = 0;
    Object.values(faceButtons).forEach((btn) => {
      btn.currentPress += (btn.targetPress - btn.currentPress) * 0.22;
      btn.group.position.z = btn.baseZ - btn.currentPress * 0.065;
      btn.material.emissiveIntensity = btn.currentPress * 2.1;
      anyLit = Math.max(anyLit, btn.currentPress);
    });

    if (accentPointLight) {
      accentPointLight.intensity = 0.65 + anyLit * 2.2 + explodeCurrent * 1.6;
    }

    renderer.render(scene, camera);
    updateExplodedCallouts();
    rafId = requestAnimationFrame(tick);
  }

  function bindRouteScrollTriggers(routePath) {
    currentRoute = routePath;
    scrollTriggers.forEach((st) => st.kill());
    scrollTriggers = [];
    setExplodeProgress(0);

    const routeMap = {
      '/': { section: 'home', button: 'none' },
      '/rates': { section: 'rates', button: CONFIG.controllerMap.rates.button },
      '/setup': { section: 'setup', button: CONFIG.controllerMap.setup.button },
      '/events': { section: 'events', button: CONFIG.controllerMap.events.button },
      '/book': { section: 'book', button: CONFIG.controllerMap.book.button }
    };

    const initial = routeMap[routePath] || routeMap['/'];
    updateLayoutPose(routePath, initial.section);
    pressButton(initial.button, { silent: true });

    // Bind scroll-triggered button presses across [data-controller-section] blocks
    const sections = document.querySelectorAll('[data-controller-section]');
    sections.forEach((sec) => {
      const key = sec.getAttribute('data-controller-section');
      const mapping = CONFIG.controllerMap[key];
      if (!mapping) return;

      const st = ScrollTrigger.create({
        trigger: sec,
        start: 'top 58%',
        end: 'bottom 42%',
        onEnter: () => activateSection(key, mapping.button, sec),
        onEnterBack: () => activateSection(key, mapping.button, sec)
      });
      scrollTriggers.push(st);
    });

    // Bind exploded controller track on /setup
    const explodeTrack = document.querySelector('[data-explode-track]');
    if (explodeTrack) {
      const fillEl = explodeTrack.querySelector('.explode-progress-fill');
      const st = ScrollTrigger.create({
        trigger: explodeTrack,
        start: 'top 65%',
        end: 'bottom 60%',
        scrub: 0.35,
        onUpdate: (self) => {
          // Smooth bell curve: pulls apart cleanly then snaps back together at the end
          const p = self.progress;
          let amount = 0;
          if (p < 0.28) {
            amount = p / 0.28;
          } else if (p < 0.78) {
            amount = 1;
          } else {
            amount = Math.max(0, (1 - p) / 0.22);
          }
          setExplodeProgress(amount);
          if (fillEl) {
            fillEl.style.transform = `scaleX(${p.toFixed(3)})`;
          }
        }
      });
      scrollTriggers.push(st);
    }

    ScrollTrigger.refresh();
  }

  function activateSection(sectionKey, buttonId, sectionEl) {
    updateLayoutPose(currentRoute, sectionKey);
    pressButton(buttonId, { silent: sectionKey === 'home' });

    // Highlight the matching section heading glyph
    document.querySelectorAll('[data-controller-section] .section-glyph').forEach((g) => {
      g.classList.remove('glyph-active');
    });
    const glyph = sectionEl?.querySelector('.section-glyph');
    if (glyph && buttonId !== 'none') {
      glyph.classList.add('glyph-active');
    }
  }

  initWebGL();

  return {
    onRouteChange: bindRouteScrollTriggers,
    pressButton,
    setExplodeProgress
  };
}
