import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Layers, Eye, Sliders, Compass, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';

export type CameraPreset = 'isometric' | 'layer1' | 'layer2' | 'layer3' | 'top';
export type FinishPreset = 'cobalt' | 'titanium' | 'sovereign';

interface Sovereign3DCoreProps {
  selectedLayer: number;
  onSelectLayer: (layer: number) => void;
  onExploreSandbox?: () => void;
}

// Pre-allocated math helpers at module scope to guarantee Zero GC inside the animation loop
const _tempMatrix = new THREE.Matrix4();
const _tempPos = new THREE.Vector3();
const _tempQuat = new THREE.Quaternion();
const _tempScale = new THREE.Vector3();
const _tempEuler = new THREE.Euler();
const _tempColor = new THREE.Color();
const _camTarget = new THREE.Vector3();

function createStatutoryDialTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#070a12';
    ctx.fillRect(0, 0, 1024, 1024);

    const cx = 512;
    const cy = 512;

    // Concentric precision rings
    const radii = [470, 430, 380, 310, 230, 150];
    radii.forEach((r, idx) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = idx % 2 === 0 ? 'rgba(56, 189, 248, 0.38)' : 'rgba(99, 102, 241, 0.28)';
      ctx.lineWidth = idx === 0 ? 3 : 1.5;
      ctx.stroke();
    });

    // Radial degree ticks
    for (let i = 0; i < 72; i++) {
      const angle = (i / 72) * Math.PI * 2;
      const inner = i % 6 === 0 ? 405 : 420;
      const outer = 430;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
      ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
      ctx.strokeStyle = i % 6 === 0 ? 'rgba(56, 189, 248, 0.75)' : 'rgba(148, 163, 184, 0.25)';
      ctx.lineWidth = i % 6 === 0 ? 2.5 : 1;
      ctx.stroke();
    }

    // Statutory Section Labels around the dial ring
    const labels = [
      'SEC 115BAC · SLAB ENGINE',
      'SEC 112A · LTCG PROVER',
      'SEC 43B(h) · MSME LEDGER',
      'CGST SEC 16 · ITC MATCH',
      'SEC 87A · REBATE GATE',
      'ITAT SPECIAL BENCH',
      'CBDT CIRCULAR 2026',
      'COMPANIES ACT 2013',
    ];
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    labels.forEach((label, idx) => {
      const angle = (idx / labels.length) * Math.PI * 2;
      const tx = cx + Math.cos(angle) * 345;
      const ty = cy + Math.sin(angle) * 345;
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(angle + Math.PI / 2);
      ctx.fillText(label, 0, 0);
      ctx.restore();
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 120);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
    grad.addColorStop(0.55, 'rgba(2, 6, 23, 0.45)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const Sovereign3DCore: React.FC<Sovereign3DCoreProps> = ({
  selectedLayer,
  onSelectLayer,
}) => {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  const [explodedPct, setExplodedPct] = useState<number>(42);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('isometric');
  const [finishPreset, setFinishPreset] = useState<FinishPreset>('cobalt');
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [hoveredLayerName, setHoveredLayerName] = useState<string | null>(null);

  // Mutable ref bridge so React state updates never recreate the WebGL context
  const controlStateRef = useRef({
    explodedTarget: 0.42,
    selectedLayer: 1,
    cameraPreset: 'isometric' as CameraPreset,
    finishPreset: 'cobalt' as FinishPreset,
    userAzimuthOffset: 0,
    userPolarOffset: 0,
    pointerNDC: { x: 0, y: 0 },
  });

  useEffect(() => {
    controlStateRef.current.selectedLayer = selectedLayer;
    if (selectedLayer === 1) {
      setCameraPreset('layer1');
      controlStateRef.current.cameraPreset = 'layer1';
    } else if (selectedLayer === 2) {
      setCameraPreset('layer2');
      controlStateRef.current.cameraPreset = 'layer2';
    } else if (selectedLayer === 3) {
      setCameraPreset('layer3');
      controlStateRef.current.cameraPreset = 'layer3';
    }
  }, [selectedLayer]);

  useEffect(() => {
    controlStateRef.current.explodedTarget = explodedPct / 100;
  }, [explodedPct]);

  useEffect(() => {
    controlStateRef.current.cameraPreset = cameraPreset;
    controlStateRef.current.userAzimuthOffset = 0;
    controlStateRef.current.userPolarOffset = 0;
  }, [cameraPreset]);

  useEffect(() => {
    controlStateRef.current.finishPreset = finishPreset;
  }, [finishPreset]);

  // Keyboard shortcut 'H' for toggling the bottom control dock (Zen mode)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        (e.key === 'h' || e.key === 'H') &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    // 1. Software-WebGL Guard
    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 380);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060911);
    scene.fog = new THREE.FogExp2(0x060911, 0.045);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(5.2, 3.6, 6.2);
    camera.lookAt(0, 0.2, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // 2. Studio Environment Reflection via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    // 3. Balanced 3-Point Warm/Cool Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x0f172a, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.4);
    keyLight.position.set(6, 9, 6);
    keyLight.castShadow = !isSoftwareGl;
    if (!isSoftwareGl) {
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 25;
      const d = 4.5;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x6366f1, 1.35);
    fillLight.position.set(-6, 3, -4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x06b6d4, 1.85);
    rimLight.position.set(0, -5, -6);
    scene.add(rimLight);

    // 4. Shared PBR Materials
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const dialTexture = createStatutoryDialTexture(maxAnisotropy);
    const shadowTexture = createContactShadowTexture();

    const primaryMetalMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x1e293b),
      metalness: 0.92,
      roughness: 0.18,
      anisotropy: 0.75,
      clearcoat: 0.35,
    });

    const accentMetalMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x2563eb),
      metalness: 0.88,
      roughness: 0.42, // Varied by >= 0.24 from primaryMetalMat
      anisotropy: 0.6,
    });

    const goldCalibratedMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x38bdf8),
      metalness: 0.95,
      roughness: 0.14,
      anisotropy: 0.85,
    });

    const crystalCoreMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x38bdf8),
      metalness: 0.05,
      roughness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.92,
      transparent: true,
      opacity: isSoftwareGl ? 0.55 : 1.0,
      ior: 1.75,
      thickness: 1.6,
      attenuationColor: new THREE.Color(0x0284c7),
      attenuationDistance: 2.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });

    const dialPlateMat = new THREE.MeshStandardMaterial({
      map: dialTexture,
      metalness: 0.65,
      roughness: 0.45,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    // 5. Hierarchical 3-Tier Sovereign Core Assembly (10 distinct procedural parts)
    const rootAssembly = new THREE.Group();
    scene.add(rootAssembly);

    // Grounded Contact Shadow Plane (prevents floating appearance)
    const shadowGeo = new THREE.PlaneGeometry(7.2, 7.2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = -1.65;
    scene.add(shadowMesh);

    // Subtle Reference Floor Ring (offset by +0.02 on Y to prevent coplanar Z-fighting)
    const floorRingGeo = new THREE.RingGeometry(2.55, 2.6, 64);
    const floorRingMat = new THREE.MeshBasicMaterial({
      color: 0x1e293b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.5,
    });
    const floorRing = new THREE.Mesh(floorRingGeo, floorRingMat);
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.y = -1.63;
    scene.add(floorRing);

    // =========================================================================
    // TIER 1 (BOTTOM): LAYER 01 — SOVEREIGN DOMAIN SLM FOUNDATION
    // =========================================================================
    const layer1Group = new THREE.Group();
    layer1Group.name = 'Layer 01 · Sovereign Domain SLM Corpus';
    rootAssembly.add(layer1Group);

    // Part 1: Octagonal Heavy Stator Base Plinth
    const basePlinthGeo = new THREE.CylinderGeometry(2.15, 2.35, 0.36, 8, 1);
    const basePlinth = new THREE.Mesh(basePlinthGeo, primaryMetalMat);
    basePlinth.castShadow = !isSoftwareGl;
    basePlinth.receiveShadow = !isSoftwareGl;
    basePlinth.position.y = 0;
    layer1Group.add(basePlinth);

    // Part 2: Statutory engraved dial disc on top of plinth
    const dialDiscGeo = new THREE.CylinderGeometry(2.02, 2.02, 0.04, 64);
    const dialDisc = new THREE.Mesh(dialDiscGeo, dialPlateMat);
    dialDisc.position.y = 0.21;
    layer1Group.add(dialDisc);

    // Part 3: 24 Instanced Statutory Corpus Monolith Blades around the stator perimeter
    const bladeCount = 24;
    const bladeGeo = new THREE.BoxGeometry(0.12, 0.34, 0.38);
    const bladeInstanced = new THREE.InstancedMesh(bladeGeo, accentMetalMat, bladeCount);
    bladeInstanced.castShadow = !isSoftwareGl;
    bladeInstanced.receiveShadow = !isSoftwareGl;

    for (let i = 0; i < bladeCount; i++) {
      const angle = (i / bladeCount) * Math.PI * 2;
      const r = 1.88;
      _tempPos.set(Math.cos(angle) * r, 0.28, Math.sin(angle) * r);
      _tempEuler.set(0, -angle + Math.PI / 2, 0);
      _tempQuat.setFromEuler(_tempEuler);
      const scaleVar = 0.88 + (i % 3) * 0.12;
      _tempScale.set(1, scaleVar, 1);
      _tempMatrix.compose(_tempPos, _tempQuat, _tempScale);
      bladeInstanced.setMatrixAt(i, _tempMatrix);

      _tempColor.setHSL(0.58 + (i % 4) * 0.025, 0.78, 0.48 + (i % 2) * 0.08);
      bladeInstanced.setColorAt(i, _tempColor);
    }
    bladeInstanced.instanceMatrix.needsUpdate = true;
    if (bladeInstanced.instanceColor) bladeInstanced.instanceColor.needsUpdate = true;
    bladeInstanced.computeBoundingSphere();
    layer1Group.add(bladeInstanced);

    // =========================================================================
    // TIER 2 (MIDDLE): LAYER 02 — DETERMINISTIC SYMBOLIC MATH & RULE PROVER
    // =========================================================================
    const layer2Group = new THREE.Group();
    layer2Group.name = 'Layer 02 · Symbolic Math & Rule Prover';
    rootAssembly.add(layer2Group);

    // Part 4: Outer Precision Gyroscopic Gimbal Ring
    const outerGimbalGeo = new THREE.TorusGeometry(1.42, 0.075, 24, 96);
    const outerGimbal = new THREE.Mesh(outerGimbalGeo, goldCalibratedMat);
    outerGimbal.castShadow = !isSoftwareGl;
    layer2Group.add(outerGimbal);

    // Part 5: Inner Counter-Rotating Caliper Ring
    const innerGimbalGeo = new THREE.TorusGeometry(1.08, 0.055, 20, 72);
    const innerGimbal = new THREE.Mesh(innerGimbalGeo, primaryMetalMat);
    innerGimbal.rotation.x = Math.PI / 3;
    layer2Group.add(innerGimbal);

    // Part 6: Refractive Optical Polyhedron Symbolic Core
    const crystalGeo = new THREE.OctahedronGeometry(0.66, 1);
    const crystalCore = new THREE.Mesh(crystalGeo, crystalCoreMat);
    crystalCore.renderOrder = 2;
    layer2Group.add(crystalCore);

    // Part 7: Inner Solid Seed Nucleus inside the refractive crystal
    const nucleusGeo = new THREE.IcosahedronGeometry(0.32, 0);
    const nucleusMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.75,
      metalness: 0.8,
      roughness: 0.2,
    });
    const nucleusMesh = new THREE.Mesh(nucleusGeo, nucleusMat);
    layer2Group.add(nucleusMesh);

    // =========================================================================
    // TIER 3 (TOP): LAYER 03 — AUTONOMOUS EXECUTION & VERIFICATION CROWN
    // =========================================================================
    const layer3Group = new THREE.Group();
    layer3Group.name = 'Layer 03 · Autonomous Execution Fabric';
    rootAssembly.add(layer3Group);

    // Part 8: Beveled Verification Crown Ring
    const crownRingGeo = new THREE.TorusGeometry(1.55, 0.06, 20, 80);
    const crownRing = new THREE.Mesh(crownRingGeo, primaryMetalMat);
    crownRing.rotation.x = Math.PI / 2;
    crownRing.castShadow = !isSoftwareGl;
    layer3Group.add(crownRing);

    // Part 9: Lathed Axial Fiduciary Spire
    const lathePoints = [
      new THREE.Vector2(0.0, -0.15),
      new THREE.Vector2(0.45, -0.15),
      new THREE.Vector2(0.32, 0.08),
      new THREE.Vector2(0.14, 0.35),
      new THREE.Vector2(0.03, 0.62),
      new THREE.Vector2(0.0, 0.65),
    ];
    const spireGeo = new THREE.LatheGeometry(lathePoints, 32);
    const spireMesh = new THREE.Mesh(spireGeo, goldCalibratedMat);
    spireMesh.position.y = 0.05;
    layer3Group.add(spireMesh);

    // Part 10: 16 Instanced Fiduciary Verification Beacons on the Top Crown
    const beaconCount = 16;
    const beaconGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.22, 12);
    const beaconInstanced = new THREE.InstancedMesh(beaconGeo, goldCalibratedMat, beaconCount);
    for (let i = 0; i < beaconCount; i++) {
      const angle = (i / beaconCount) * Math.PI * 2;
      const r = 1.55;
      _tempPos.set(Math.cos(angle) * r, 0.08, Math.sin(angle) * r);
      _tempEuler.set(0, -angle, 0);
      _tempQuat.setFromEuler(_tempEuler);
      _tempScale.set(1, 1, 1);
      _tempMatrix.compose(_tempPos, _tempQuat, _tempScale);
      beaconInstanced.setMatrixAt(i, _tempMatrix);
    }
    beaconInstanced.instanceMatrix.needsUpdate = true;
    beaconInstanced.computeBoundingSphere();
    layer3Group.add(beaconInstanced);

    // Dedicated Raycasting Proxy Boxes on Layer 1 for zero-lag hover/click inspection
    const raycastProxies: THREE.Mesh[] = [];
    const proxyMat = new THREE.MeshBasicMaterial({ visible: false });

    const proxy1 = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.6, 16), proxyMat);
    proxy1.layers.set(1);
    proxy1.userData = { layerIndex: 1, title: 'Layer 01 · Sovereign Domain SLM Corpus' };
    layer1Group.add(proxy1);
    raycastProxies.push(proxy1);

    const proxy2 = new THREE.Mesh(new THREE.SphereGeometry(1.45, 16, 16), proxyMat);
    proxy2.layers.set(1);
    proxy2.userData = { layerIndex: 2, title: 'Layer 02 · Symbolic Math & Rule Prover' };
    layer2Group.add(proxy2);
    raycastProxies.push(proxy2);

    const proxy3 = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.65, 0.55, 16), proxyMat);
    proxy3.layers.set(1);
    proxy3.userData = { layerIndex: 3, title: 'Layer 03 · Autonomous Execution Fabric' };
    layer3Group.add(proxy3);
    raycastProxies.push(proxy3);

    // Pre-compile shaders on hardware GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycaster & Pointer Drag Interaction
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointerVec = new THREE.Vector2();

    let isDragging = false;
    let prevPointerX = 0;
    let prevPointerY = 0;
    let pointerDownX = 0;
    let pointerDownY = 0;
    let lastRaycastTime = 0;

    const domElem = renderer.domElement;

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevPointerX = e.clientX;
      prevPointerY = e.clientY;
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
      domElem.setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = domElem.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      controlStateRef.current.pointerNDC.x = nx;
      controlStateRef.current.pointerNDC.y = ny;

      if (isDragging) {
        const dx = e.clientX - prevPointerX;
        const dy = e.clientY - prevPointerY;
        prevPointerX = e.clientX;
        prevPointerY = e.clientY;
        controlStateRef.current.userAzimuthOffset -= dx * 0.0065;
        controlStateRef.current.userPolarOffset = THREE.MathUtils.clamp(
          controlStateRef.current.userPolarOffset + dy * 0.005,
          -0.45,
          0.45
        );
        return;
      }

      // Throttled raycasting (every 50ms)
      const now = performance.now();
      if (now - lastRaycastTime > 50) {
        lastRaycastTime = now;
        pointerVec.set(nx, ny);
        raycaster.setFromCamera(pointerVec, camera);
        const hits = raycaster.intersectObjects(raycastProxies, false);
        if (hits.length > 0) {
          const hitData = hits[0].object.userData;
          setHoveredLayerName(hitData.title || null);
          domElem.style.cursor = 'pointer';
        } else {
          setHoveredLayerName(null);
          domElem.style.cursor = 'grab';
        }
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      isDragging = false;
      try {
        domElem.releasePointerCapture(e.pointerId);
      } catch {}

      const moveDist = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
      if (moveDist < 6) {
        const rect = domElem.getBoundingClientRect();
        pointerVec.set(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -((e.clientY - rect.top) / rect.height) * 2 + 1
        );
        raycaster.setFromCamera(pointerVec, camera);
        const hits = raycaster.intersectObjects(raycastProxies, false);
        if (hits.length > 0) {
          const layerIdx = hits[0].object.userData.layerIndex;
          if (layerIdx) {
            onSelectLayer(layerIdx);
          }
        }
      }
    };

    domElem.addEventListener('pointerdown', handlePointerDown);
    domElem.addEventListener('pointermove', handlePointerMove);
    domElem.addEventListener('pointerup', handlePointerUp);

    // Resize Observer
    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 300);
      const h = Math.max(container.clientHeight, 360);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // 6. Frame-Paced Animation Loop with Exponential Damping & Software-WebGL FenceSync
    const clock = new THREE.Clock();
    let frameId = 0;
    let isDisposed = false;

    let currentExploded = 0.42;
    let currentCamAzimuth = 0.72;
    let currentCamElevation = 2.8;
    let currentCamRadius = 6.8;
    let currentLookY = 0.15;

    function afterDraw(cb: () => void) {
      if (isDisposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (isDisposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (sync && state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (isDisposed) return;
      const dt = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      const state = controlStateRef.current;

      // Smoothly damp Material Finishes
      if (state.finishPreset === 'cobalt') {
        _tempColor.setHex(0x1e293b);
        primaryMetalMat.color.lerp(_tempColor, 1 - Math.exp(-6 * dt));
        _tempColor.setHex(0x2563eb);
        accentMetalMat.color.lerp(_tempColor, 1 - Math.exp(-6 * dt));
        _tempColor.setHex(0x38bdf8);
        goldCalibratedMat.color.lerp(_tempColor, 1 - Math.exp(-6 * dt));
      } else if (state.finishPreset === 'titanium') {
        _tempColor.setHex(0x475569);
        primaryMetalMat.color.lerp(_tempColor, 1 - Math.exp(-6 * dt));
        _tempColor.setHex(0x94a3b8);
        accentMetalMat.color.lerp(_tempColor, 1 - Math.exp(-6 * dt));
        _tempColor.setHex(0xe2e8f0);
        goldCalibratedMat.color.lerp(_tempColor, 1 - Math.exp(-6 * dt));
      } else {
        _tempColor.setHex(0x1c1917);
        primaryMetalMat.color.lerp(_tempColor, 1 - Math.exp(-6 * dt));
        _tempColor.setHex(0xd97706);
        accentMetalMat.color.lerp(_tempColor, 1 - Math.exp(-6 * dt));
        _tempColor.setHex(0xfbbf24);
        goldCalibratedMat.color.lerp(_tempColor, 1 - Math.exp(-6 * dt));
      }

      // Smoothly damp Exploded View separation
      currentExploded = THREE.MathUtils.damp(currentExploded, state.explodedTarget, 6.5, dt);

      const baseGap = 0.55 + currentExploded * 1.15;
      layer1Group.position.y = THREE.MathUtils.damp(
        layer1Group.position.y,
        -baseGap * 1.05,
        7,
        dt
      );
      layer2Group.position.y = THREE.MathUtils.damp(layer2Group.position.y, 0.1, 7, dt);
      layer3Group.position.y = THREE.MathUtils.damp(
        layer3Group.position.y,
        baseGap * 1.18,
        7,
        dt
      );

      // Continuous Mechanical & Symbolic Kinematics
      layer1Group.rotation.y += dt * 0.16;
      outerGimbal.rotation.y -= dt * 0.42;
      outerGimbal.rotation.x = Math.sin(elapsed * 0.7) * 0.35;
      innerGimbal.rotation.z += dt * 0.65;
      innerGimbal.rotation.y = Math.cos(elapsed * 0.9) * 0.45;
      crystalCore.rotation.y += dt * 0.55;
      crystalCore.rotation.x += dt * 0.3;
      nucleusMesh.rotation.y -= dt * 0.8;
      layer3Group.rotation.y -= dt * 0.22;

      // Camera Preset Targets
      let targetAzimuth = 0.72 + elapsed * 0.05;
      let targetElevation = 2.65;
      let targetRadius = 6.7;
      let targetLookY = 0.1;

      if (state.cameraPreset === 'layer1') {
        targetElevation = 1.15;
        targetRadius = 5.4;
        targetLookY = layer1Group.position.y;
      } else if (state.cameraPreset === 'layer2') {
        targetElevation = 1.65;
        targetRadius = 4.9;
        targetLookY = layer2Group.position.y;
      } else if (state.cameraPreset === 'layer3') {
        targetElevation = 2.55;
        targetRadius = 5.3;
        targetLookY = layer3Group.position.y;
      } else if (state.cameraPreset === 'top') {
        targetElevation = 5.8;
        targetRadius = 6.2;
        targetLookY = 0;
      }

      targetAzimuth += state.userAzimuthOffset + state.pointerNDC.x * 0.18;
      targetElevation = THREE.MathUtils.clamp(
        targetElevation + state.userPolarOffset * 3.2 - state.pointerNDC.y * 0.25,
        0.4,
        6.4
      );

      currentCamAzimuth = THREE.MathUtils.damp(currentCamAzimuth, targetAzimuth, 5.5, dt);
      currentCamElevation = THREE.MathUtils.damp(currentCamElevation, targetElevation, 5.5, dt);
      currentCamRadius = THREE.MathUtils.damp(currentCamRadius, targetRadius, 5.5, dt);
      currentLookY = THREE.MathUtils.damp(currentLookY, targetLookY, 6.0, dt);

      camera.position.set(
        Math.cos(currentCamAzimuth) * currentCamRadius,
        currentCamElevation,
        Math.sin(currentCamAzimuth) * currentCamRadius
      );
      _camTarget.set(0, currentLookY, 0);
      camera.lookAt(_camTarget);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      domElem.removeEventListener('pointerdown', handlePointerDown);
      domElem.removeEventListener('pointermove', handlePointerMove);
      domElem.removeEventListener('pointerup', handlePointerUp);

      // Dispose all geometries, materials, and textures
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });
      dialTexture.dispose();
      shadowTexture.dispose();
      envTexture.dispose();
      renderer.dispose();
    };
  }, []);

  const layerDescriptions: Record<
    number,
    { code: string; title: string; metric: string; detail: string }
  > = {
    1: {
      code: '01. Foundation Tier',
      title: 'Sovereign Domain Small Language Model',
      metric: '30+ Yr Jurisprudence Corpus · Clause-Level Grounding',
      detail:
        'Trained and indexed over Supreme Court, High Court, and ITAT orders, CBDT circulars, GST notifications, and ICAI accounting standards.',
    },
    2: {
      code: '02. Logic Prover Tier',
      title: 'Deterministic Symbolic Math Engine',
      metric: '₹0 Arithmetic Variance · 100% Rule-Compiled Execution',
      detail:
        'Isolates statutory computation from language generation. Surcharges, marginal relief, and capital gains execute in pure deterministic code.',
    },
    3: {
      code: '03. Execution Fabric Tier',
      title: 'Autonomous Verification & Audit Crown',
      metric: 'AIS / 26AS / GSTR-2B · Fiduciary CA-in-the-Loop',
      detail:
        'Synthesizes multi-document financial feeds into court-tested agreements, audit workpapers, and zero-variance reconciliation schedules.',
    },
  };

  const activeSpec = layerDescriptions[selectedLayer] || layerDescriptions[1];

  return (
    <div className="relative w-full h-[520px] sm:h-[600px] rounded-2xl border border-slate-800 bg-[#060911] overflow-hidden select-none shadow-2xl">
      {/* Dedicated Isolated WebGL Canvas Container (No backdrop-filter over canvas) */}
      <div ref={canvasMountRef} className="w-full h-full" />

      {/* Top-Left Minimal Spec & Active Layer Header Overlay */}
      <div className="absolute top-4 left-4 right-4 sm:right-auto sm:max-w-md pointer-events-none flex flex-col gap-1.5 bg-[#0a0f1d]/95 border border-slate-800/90 rounded-xl p-3.5 shadow-lg">
        <div className="flex items-center justify-between gap-4 text-[11px] font-mono text-sky-400">
          <span>{activeSpec.code}</span>
          <span className="text-slate-400 tabular-nums">
            {hoveredLayerName ? `Inspecting: ${hoveredLayerName.split('·')[0]}` : 'Drag to Orbit · Click Tier'}
          </span>
        </div>
        <h3 className="text-sm sm:text-base font-display font-bold text-white tracking-tight">
          {activeSpec.title}
        </h3>
        <p className="text-xs text-slate-300 leading-relaxed">{activeSpec.detail}</p>
        <div className="pt-1.5 mt-0.5 border-t border-slate-800/80 text-[11px] font-mono text-emerald-400 tabular-nums">
          {activeSpec.metric}
        </div>
      </div>

      {/* Collapsible Unified Bottom Control Dock (Zero Left/Right Flank Clutter, No backdrop-filter) */}
      <div
        className="absolute left-1/2 -translate-x-1/2 bottom-4 z-20 w-[94%] max-w-[880px] transition-transform duration-200 ease-out"
        style={{
          transform: dockCollapsed
            ? 'translate(-50%, calc(100% - 34px))'
            : 'translate(-50%, 0%)',
        }}
      >
        {/* Collapse / Expand Zen Mode Toggle Tab */}
        <div className="flex justify-center mb-1.5">
          <button
            type="button"
            onClick={() => setDockCollapsed(!dockCollapsed)}
            className="px-3.5 py-1 rounded-lg bg-[#0b101e] border border-slate-700/80 text-[11px] font-mono text-slate-300 hover:text-white hover:border-sky-500/60 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 shadow-md"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp size={13} className="text-sky-400" />
                <span>Show 3D Controls (H)</span>
              </>
            ) : (
              <>
                <ChevronDown size={13} className="text-sky-400" />
                <span>Hide Controls (H)</span>
              </>
            )}
          </button>
        </div>

        {/* Main Unified Dock Bar */}
        <div className="bg-[#0a0f1d] border border-slate-800 rounded-xl p-3 sm:px-4 sm:py-3 shadow-2xl flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Control Group 1: Exploded Stack Separation Slider */}
          <div className="flex items-center gap-3 min-w-[200px]">
            <Sliders size={14} className="text-sky-400 shrink-0" />
            <div className="flex-1">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-300 mb-1">
                <span>Stack Separation</span>
                <span className="text-sky-400 tabular-nums">{explodedPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={explodedPct}
                onChange={(e) => setExplodedPct(Number(e.target.value))}
                aria-label="Exploded stack separation percentage"
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-400"
              />
            </div>
          </div>

          <div className="hidden lg:block w-px h-7 bg-slate-800" />

          {/* Control Group 2: Architectural Tier Focus Selector */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            <Layers size={14} className="text-slate-400 shrink-0 mr-1 hidden sm:inline" />
            {[
              { id: 1, label: '01. SLM Base', cam: 'layer1' as CameraPreset },
              { id: 2, label: '02. Logic Core', cam: 'layer2' as CameraPreset },
              { id: 3, label: '03. Action Crown', cam: 'layer3' as CameraPreset },
            ].map((item) => {
              const isActive = selectedLayer === item.id && cameraPreset === item.cam;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectLayer(item.id);
                    setCameraPreset(item.cam);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-sky-500 text-slate-950 font-semibold'
                      : 'bg-slate-900 text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setCameraPreset('isometric')}
              title="Reset Isometric Camera"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1 ${
                cameraPreset === 'isometric'
                  ? 'bg-slate-800 text-sky-400 border border-sky-500/40'
                  : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              <RotateCcw size={12} />
              <span>Orbit</span>
            </button>
          </div>

          <div className="hidden lg:block w-px h-7 bg-slate-800" />

          {/* Control Group 3: Material Finish Swatches */}
          <div className="flex items-center justify-between sm:justify-end gap-1.5">
            <span className="text-[11px] font-mono text-slate-400 mr-1">Finish:</span>
            {(
              [
                { id: 'cobalt', label: 'Cobalt', swatch: 'bg-sky-400' },
                { id: 'titanium', label: 'Titanium', swatch: 'bg-slate-300' },
                { id: 'sovereign', label: 'Gold', swatch: 'bg-amber-400' },
              ] as const
            ).map((fin) => (
              <button
                key={fin.id}
                type="button"
                onClick={() => setFinishPreset(fin.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  finishPreset === fin.id
                    ? 'bg-slate-800 text-white border border-slate-600'
                    : 'bg-slate-900/80 text-slate-400 hover:text-white'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${fin.swatch}`} />
                <span>{fin.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
export default Sovereign3DCore;
