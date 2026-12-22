import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

import { STACK_LAYERS } from '../../data/stackLayers';

interface OpticalGlassStage3DProps {
  className?: string;
  activeLayer?: number | null;
}

/**
 * Generates crisp high-DPI silkscreened architectural PCB/UI textures baked directly
 * onto each beveled smoked-glass wafer so the 3D scene directly represents Mohamed's
 * full-stack architecture (React -> NestJS -> PostgreSQL -> Docker).
 */
function createLayerTextures(layerIdx: number): {
  map: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
} {
  const size = 1024;
  const baseCanvas = document.createElement('canvas');
  baseCanvas.width = size;
  baseCanvas.height = size;
  const ctx = baseCanvas.getContext('2d')!;

  const emCanvas = document.createElement('canvas');
  emCanvas.width = size;
  emCanvas.height = size;
  const ectx = emCanvas.getContext('2d')!;

  // Base smoked obsidian glass substrate
  ctx.fillStyle = '#0A1224';
  ctx.fillRect(0, 0, size, size);
  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, size, size);

  // Subtle architectural precision grid
  ctx.strokeStyle = 'rgba(148, 196, 255, 0.08)';
  ctx.lineWidth = 1.5;
  const step = 64;
  for (let i = step; i < size; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 48);
    ctx.lineTo(i, size - 48);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(48, i);
    ctx.lineTo(size - 48, i);
    ctx.stroke();
  }

  // Outer perimeter hardware bezel trace
  const drawRoundedRect = (
    c: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ) => {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  };

  drawRoundedRect(ctx, 44, 44, size - 88, size - 88, 56);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.34)';
  ctx.lineWidth = 3;
  ctx.stroke();

  drawRoundedRect(ectx, 44, 44, size - 88, size - 88, 56);
  ectx.strokeStyle = 'rgba(56, 189, 248, 0.48)';
  ectx.lineWidth = 3;
  ectx.stroke();

  // Corner optical conduit solder pads
  const pads = [
    [130, 130],
    [size - 130, 130],
    [130, size - 130],
    [size - 130, size - 130],
  ];
  for (const [px, py] of pads) {
    for (const c of [ctx, ectx]) {
      c.beginPath();
      c.arc(px, py, 20, 0, Math.PI * 2);
      c.strokeStyle = 'rgba(56, 189, 248, 0.55)';
      c.lineWidth = 3;
      c.stroke();

      c.beginPath();
      c.arc(px, py, 7, 0, Math.PI * 2);
      c.fillStyle = '#38BDF8';
      c.fill();
    }
  }

  // Layer-specific architectural schematics
  if (layerIdx === 0) {
    // 01 CLIENT / REACT UI: clean wireframe interface + bento component grid
    for (const c of [ctx, ectx]) {
      c.strokeStyle = 'rgba(56, 189, 248, 0.55)';
      c.lineWidth = 3;
      // Top browser bar
      drawRoundedRect(c, 190, 180, 644, 68, 18);
      c.stroke();
      // Left sidebar panel
      drawRoundedRect(c, 190, 276, 190, 420, 20);
      c.stroke();
      // Main viewport card
      drawRoundedRect(c, 408, 276, 426, 250, 20);
      c.stroke();
      // Two bottom metric modules
      drawRoundedRect(c, 408, 554, 200, 142, 18);
      c.stroke();
      drawRoundedRect(c, 634, 554, 200, 142, 18);
      c.stroke();
    }
    // Glowing UI accent bar
    ectx.fillStyle = 'rgba(56, 189, 248, 0.35)';
    drawRoundedRect(ectx, 444, 332, 220, 22, 11);
    ectx.fill();
    ectx.fillStyle = 'rgba(96, 165, 250, 0.25)';
    drawRoundedRect(ectx, 444, 376, 330, 14, 7);
    ectx.fill();
  } else if (layerIdx === 1) {
    // 02 API / NESTJS: central API routing hub + 4 orthogonal REST bus traces
    for (const c of [ctx, ectx]) {
      c.strokeStyle = 'rgba(96, 165, 250, 0.6)';
      c.lineWidth = 3.5;
      c.beginPath();
      c.arc(512, 480, 148, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.arc(512, 480, 92, 0, Math.PI * 2);
      c.stroke();

      // Cardinal bus lines
      const lines = [
        [512, 175, 512, 332],
        [512, 628, 512, 740],
        [190, 480, 364, 480],
        [660, 480, 834, 480],
      ];
      for (const [x1, y1, x2, y2] of lines) {
        c.beginPath();
        c.moveTo(x1, y1);
        c.lineTo(x2, y2);
        c.stroke();
      }
      // Endpoint pills
      drawRoundedRect(c, 220, 230, 150, 56, 14);
      c.stroke();
      drawRoundedRect(c, 654, 230, 150, 56, 14);
      c.stroke();
    }
    ctx.font = '600 24px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(186, 224, 255, 0.78)';
    ctx.fillText('JWT AUTH', 238, 266);
    ctx.fillText('REST API', 674, 266);
    ectx.font = '600 24px "JetBrains Mono", monospace';
    ectx.fillStyle = 'rgba(56, 189, 248, 0.65)';
    ectx.fillText('JWT AUTH', 238, 266);
    ectx.fillText('REST API', 674, 266);
  } else if (layerIdx === 2) {
    // 03 DATA / POSTGRESQL: relational join buses around the 3 physical storage cylinders
    for (const c of [ctx, ectx]) {
      c.strokeStyle = 'rgba(59, 130, 246, 0.62)';
      c.lineWidth = 3.5;
      // Connecting relational bus triangle
      c.beginPath();
      c.moveTo(320, 420);
      c.lineTo(704, 420);
      c.lineTo(512, 620);
      c.closePath();
      c.stroke();

      // Schema table blocks
      drawRoundedRect(c, 200, 200, 220, 92, 14);
      c.stroke();
      drawRoundedRect(c, 604, 200, 220, 92, 14);
      c.stroke();
    }
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(186, 224, 255, 0.75)';
    ctx.fillText('PRISMA ORM', 240, 254);
    ctx.fillText('ACID · SQL', 646, 254);
  } else {
    // 04 RUNTIME / DOCKER: 3 container bays + orchestration rail
    for (const c of [ctx, ectx]) {
      c.strokeStyle = 'rgba(14, 165, 233, 0.56)';
      c.lineWidth = 3;
      drawRoundedRect(c, 190, 250, 190, 380, 18);
      c.stroke();
      drawRoundedRect(c, 417, 250, 190, 380, 18);
      c.stroke();
      drawRoundedRect(c, 644, 250, 190, 380, 18);
      c.stroke();

      // Orchestration spine
      c.beginPath();
      c.moveTo(190, 684);
      c.lineTo(834, 684);
      c.stroke();
    }
  }

  // Crisp silkscreen layer title along front-bottom rim (clearly legible in isometric camera!)
  const meta = STACK_LAYERS[layerIdx];
  const labelText = `${meta.code} // ${meta.name.toUpperCase()}  ·  ${meta.subtitle}`;
  for (const c of [ctx, ectx]) {
    c.font = '700 32px "JetBrains Mono", monospace';
    c.fillStyle = c === ectx ? 'rgba(125, 211, 252, 0.92)' : '#E2F1FF';
    c.fillText(labelText, 128, size - 96);
  }

  const map = new THREE.CanvasTexture(baseCanvas);
  map.anisotropy = 8;
  map.colorSpace = THREE.SRGBColorSpace;

  const emissiveMap = new THREE.CanvasTexture(emCanvas);
  emissiveMap.anisotropy = 8;
  emissiveMap.colorSpace = THREE.SRGBColorSpace;

  return { map, emissiveMap };
}

/**
 * Photorealistic 3D Full-Stack Architectural Glass Stack:
 * 4 suspended beveled smoked-glass layers (React -> NestJS -> PostgreSQL -> Docker)
 * joined by optical fiber data conduits with live streaming request/response packets
 * and an architectural spatial particle lattice.
 */
export default function OpticalGlassStage3D({
  className = '',
  activeLayer = null,
}: OpticalGlassStage3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const activeLayerRef = useRef<number | null>(activeLayer);

  useEffect(() => {
    activeLayerRef.current = activeLayer;
  }, [activeLayer]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(host.clientWidth || window.innerWidth, host.clientHeight || window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Studio HDRI reflections via PMREM RoomEnvironment for photoreal optical glass
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.78;

    const camera = new THREE.PerspectiveCamera(
      32,
      (host.clientWidth || 1) / Math.max(1, host.clientHeight || 1),
      0.1,
      60,
    );
    camera.position.set(0, 2.55, 9.6);

    // Sculpted architectural studio lights
    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 2.3);
    keyLight.position.set(-4.5, 7, 5.5);
    scene.add(keyLight);

    const rimCyan = new THREE.PointLight(0x38bdf8, 18, 22, 1.5);
    rimCyan.position.set(4.8, 3.2, 3.6);
    scene.add(rimCyan);

    const bounceCobalt = new THREE.PointLight(0x2563eb, 15, 22, 1.5);
    bounceCobalt.position.set(-4.0, -3.0, 2.8);
    scene.add(bounceCobalt);

    const rig = new THREE.Group();
    scene.add(rig);

    const disposables: { dispose: () => void }[] = [envTarget, pmrem];

    // Helper: chamfered rounded-square glass wafer geometry
    const createRoundedWafer = (w: number, d: number, r: number, thickness: number) => {
      const hw = w / 2;
      const hd = d / 2;
      const shape = new THREE.Shape();
      shape.moveTo(-hw + r, -hd);
      shape.lineTo(hw - r, -hd);
      shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
      shape.lineTo(hw, hd - r);
      shape.quadraticCurveTo(hw, hd, hw - r, hd);
      shape.lineTo(-hw + r, hd);
      shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
      shape.lineTo(-hw, -hd + r);
      shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

      const geom = new THREE.ExtrudeGeometry(shape, {
        depth: thickness,
        bevelEnabled: true,
        bevelThickness: 0.022,
        bevelSize: 0.022,
        bevelSegments: 4,
        curveSegments: 24,
      });
      geom.rotateX(-Math.PI / 2);
      geom.center();
      disposables.push(geom);
      return geom;
    };

    const waferGeom = createRoundedWafer(3.05, 3.05, 0.24, 0.075);
    const decalPlaneGeom = new THREE.PlaneGeometry(2.94, 2.94);
    decalPlaneGeom.rotateX(-Math.PI / 2);
    disposables.push(decalPlaneGeom);

    // Smoked optical glass rim body shared across top 3 layers
    const glassBodyMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#0c1629'),
      roughness: 0.14,
      metalness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      reflectivity: 1.0,
      iridescence: 0.72,
      iridescenceIOR: 1.36,
      iridescenceThicknessRange: [200, 560],
      transparent: true,
      opacity: 0.76,
      envMapIntensity: 1.65,
    });

    const baseSubstrateMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#09101f'),
      roughness: 0.22,
      metalness: 0.68,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
      iridescence: 0.35,
      envMapIntensity: 1.4,
    });

    const brushedTitaniumMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#1c2a44'),
      roughness: 0.22,
      metalness: 0.88,
      clearcoat: 0.75,
      envMapIntensity: 1.6,
    });

    const accentRingMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#38bdf8'),
      emissive: new THREE.Color('#38bdf8'),
      emissiveIntensity: 1.4,
      roughness: 0.2,
      metalness: 0.3,
    });

    disposables.push(glassBodyMat, baseSubstrateMat, brushedTitaniumMat, accentRingMat);

    // Build the 4 full-stack architectural slabs
    const baseYPositions = [1.26, 0.42, -0.42, -1.26];
    const layerGroups: {
      group: THREE.Group;
      baseY: number;
      decalMat: THREE.MeshStandardMaterial;
      edgeMat: THREE.LineBasicMaterial;
    }[] = [];

    const edgeGeom = new THREE.EdgesGeometry(new THREE.BoxGeometry(3.06, 0.08, 3.06));
    disposables.push(edgeGeom);

    for (let i = 0; i < 4; i++) {
      const layerGroup = new THREE.Group();
      layerGroup.position.y = baseYPositions[i];

      // Glass wafer body
      const body = new THREE.Mesh(waferGeom, i === 3 ? baseSubstrateMat : glassBodyMat);
      layerGroup.add(body);

      // Crisp silkscreened top glass plate
      const { map, emissiveMap } = createLayerTextures(i);
      disposables.push(map, emissiveMap);

      const decalMat = new THREE.MeshStandardMaterial({
        map,
        emissive: new THREE.Color(STACK_LAYERS[i].accent),
        emissiveMap,
        emissiveIntensity: 0.78,
        roughness: 0.2,
        metalness: 0.15,
        transparent: true,
        opacity: 0.92,
      });
      disposables.push(decalMat);

      const topPlate = new THREE.Mesh(decalPlaneGeom, decalMat);
      topPlate.position.y = 0.062;
      layerGroup.add(topPlate);

      // Hairline luminous perimeter frame
      const edgeMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(STACK_LAYERS[i].accent),
        transparent: true,
        opacity: 0.26,
      });
      disposables.push(edgeMat);
      const edgeLines = new THREE.LineSegments(edgeGeom, edgeMat);
      layerGroup.add(edgeLines);

      // Physical 3D architectural micro-hardware unique to each layer
      if (i === 0) {
        // React UI: floating precision glass card chips hovering 0.08 above the UI wafer
        const chipGeom = new THREE.BoxGeometry(0.92, 0.04, 0.56);
        disposables.push(chipGeom);
        const chipA = new THREE.Mesh(chipGeom, brushedTitaniumMat);
        chipA.position.set(0.32, 0.11, -0.28);
        layerGroup.add(chipA);
      } else if (i === 1) {
        // NestJS API: machined central routing core torus
        const coreGeom = new THREE.TorusGeometry(0.38, 0.045, 18, 56);
        coreGeom.rotateX(Math.PI / 2);
        disposables.push(coreGeom);
        const core = new THREE.Mesh(coreGeom, brushedTitaniumMat);
        core.position.set(0, 0.095, -0.06);
        layerGroup.add(core);

        const coreGlowGeom = new THREE.TorusGeometry(0.24, 0.015, 12, 48);
        coreGlowGeom.rotateX(Math.PI / 2);
        disposables.push(coreGlowGeom);
        const coreGlow = new THREE.Mesh(coreGlowGeom, accentRingMat);
        coreGlow.position.set(0, 0.11, -0.06);
        layerGroup.add(coreGlow);
      } else if (i === 2) {
        // PostgreSQL Data: 3 precision brushed-metal database cylinders
        const cylGeom = new THREE.CylinderGeometry(0.2, 0.2, 0.24, 32);
        const ringGeom = new THREE.TorusGeometry(0.205, 0.014, 10, 36);
        ringGeom.rotateX(Math.PI / 2);
        disposables.push(cylGeom, ringGeom);

        const dbCoords = [
          [-0.56, -0.24],
          [0.56, -0.24],
          [0, 0.36],
        ];
        for (const [dx, dz] of dbCoords) {
          const cyl = new THREE.Mesh(cylGeom, brushedTitaniumMat);
          cyl.position.set(dx, 0.18, dz);
          layerGroup.add(cyl);

          const ring = new THREE.Mesh(ringGeom, accentRingMat);
          ring.position.set(dx, 0.295, dz);
          layerGroup.add(ring);
        }
      } else if (i === 3) {
        // Docker Infra: 3 sleek container blocks anchored on the substrate
        const boxGeom = new THREE.BoxGeometry(0.46, 0.18, 0.92);
        disposables.push(boxGeom);
        for (const bx of [-0.66, 0, 0.66]) {
          const containerMesh = new THREE.Mesh(boxGeom, brushedTitaniumMat);
          containerMesh.position.set(bx, 0.15, -0.14);
          layerGroup.add(containerMesh);
        }
      }

      rig.add(layerGroup);
      layerGroups.push({ group: layerGroup, baseY: baseYPositions[i], decalMat, edgeMat });
    }

    // 4 Corner Brushed-Titanium Structural Bus Pillars
    const pillarGeom = new THREE.CylinderGeometry(0.018, 0.018, 2.7, 12);
    disposables.push(pillarGeom);
    const pillarCoords = [
      [-1.14, -1.14],
      [1.14, -1.14],
      [-1.14, 1.14],
      [1.14, 1.14],
    ];
    for (const [px, pz] of pillarCoords) {
      const pillar = new THREE.Mesh(pillarGeom, brushedTitaniumMat);
      pillar.position.set(px, 0, pz);
      rig.add(pillar);
    }

    // Optical Data Conduits & Animated Streaming Request/Response Packets
    const conduitCoords = [
      [-1.14, -1.14, 1],
      [1.14, -1.14, -1],
      [-1.14, 1.14, 1],
      [1.14, 1.14, -1],
      [0, -0.06, 1],
      [0.32, 0.32, -1],
    ] as const;

    const beamGeom = new THREE.CylinderGeometry(0.007, 0.007, 2.68, 8);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.22,
    });
    const packetGeom = new THREE.CapsuleGeometry(0.026, 0.11, 6, 12);
    const packetUpMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
    const packetDownMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
    disposables.push(beamGeom, beamMat, packetGeom, packetUpMat, packetDownMat);

    const packets: {
      mesh: THREE.Mesh;
      x: number;
      z: number;
      dir: number;
      phase: number;
      speed: number;
    }[] = [];

    conduitCoords.forEach(([cx, cz, dir], idx) => {
      const beam = new THREE.Mesh(beamGeom, beamMat);
      beam.position.set(cx, 0, cz);
      rig.add(beam);

      for (let k = 0; k < 3; k++) {
        const mesh = new THREE.Mesh(packetGeom, dir > 0 ? packetUpMat : packetDownMat);
        rig.add(mesh);
        packets.push({
          mesh,
          x: cx,
          z: cz,
          dir,
          phase: (idx * 0.23 + k * 0.33) % 1,
          speed: 0.24 + (idx % 3) * 0.055,
        });
      }
    });

    // Architectural Spatial Dot-Matrix Field (cursor-reactive GPU shader)
    const particleCount = isMobile ? 380 : 1050;
    const pPos = new Float32Array(particleCount * 3);
    const pRand = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      // Half on an architectural perspective grid plane, half floating subtly in 3D space
      if (i < particleCount * 0.55) {
        const cols = isMobile ? 16 : 26;
        const row = Math.floor(i / cols);
        const col = i % cols;
        pPos[i * 3] = (col - cols / 2) * 0.58 + (Math.random() - 0.5) * 0.08;
        pPos[i * 3 + 1] = -2.45 + (Math.random() - 0.5) * 0.14;
        pPos[i * 3 + 2] = (row - cols / 2) * 0.58 - 1.2;
      } else {
        pPos[i * 3] = (Math.random() - 0.5) * 12.5;
        pPos[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
        pPos[i * 3 + 2] = (Math.random() - 0.5) * 6.0 - 1.5;
      }

      pRand[i * 3] = Math.random();
      pRand[i * 3 + 1] = Math.random();
      pRand[i * 3 + 2] = Math.random();
    }

    const pGeom = new THREE.BufferGeometry();
    pGeom.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeom.setAttribute('aRand', new THREE.BufferAttribute(pRand, 3));
    disposables.push(pGeom);

    const pMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(99, 99) },
        uDpr: { value: Math.min(window.devicePixelRatio || 1, 2) },
      },
      vertexShader: /* glsl */ `
        attribute vec3 aRand;
        uniform float uTime;
        uniform vec2 uMouse;
        uniform float uDpr;
        varying float vTint;
        varying float vAlpha;

        void main() {
          vec3 pos = position;
          pos.y += sin(uTime * 0.55 + pos.x * 0.6 + aRand.z * 6.2831) * 0.08;

          // Subtle pointer repulsion field
          vec2 delta = pos.xy - uMouse;
          float dist = length(delta);
          float push = smoothstep(2.2, 0.0, dist);
          pos.xy += normalize(delta + vec2(0.0001)) * push * 0.42;
          pos.z += push * 0.25;

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;

          float depthScale = clamp(9.5 / max(1.6, -mvPosition.z), 0.4, 2.0);
          gl_PointSize = (1.8 + aRand.y * 2.6) * depthScale * uDpr;

          vTint = aRand.x;
          float pulse = 0.72 + 0.28 * sin(uTime * (1.1 + aRand.z * 1.4) + aRand.y * 10.0);
          vAlpha = (0.18 + aRand.z * 0.36) * pulse;
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vTint;
        varying float vAlpha;

        void main() {
          vec2 uv = gl_PointCoord - vec2(0.5);
          float d = length(uv);
          if (d > 0.5) discard;

          float glow = smoothstep(0.5, 0.06, d);
          vec3 ice = vec3(0.84, 0.93, 1.0);
          vec3 cyan = vec3(0.22, 0.74, 0.97);
          vec3 cobalt = vec3(0.23, 0.51, 0.96);
          vec3 col = vTint < 0.5
            ? mix(ice, cyan, vTint * 2.0)
            : mix(cyan, cobalt, (vTint - 0.5) * 2.0);

          gl_FragColor = vec4(col, glow * vAlpha);
        }
      `,
    });
    disposables.push(pMat);

    const particles = new THREE.Points(pGeom, pMat);
    scene.add(particles);

    // Responsive isometric framing
    const applyLayout = () => {
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);

      if (w >= 1024) {
        rig.position.set(1.15, 0.05, 0);
        rig.scale.setScalar(0.95);
      } else {
        rig.position.set(0, 0.55, -1.1);
        rig.scale.setScalar(0.72);
      }
    };
    applyLayout();

    let targetMx = 0;
    let targetMy = 0;
    let mx = 0;
    let my = 0;
    let scrollNorm = 0;
    let inView = true;
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetMx = (e.clientX / window.innerWidth) * 2 - 1;
      targetMy = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const onPointerLeave = () => {
      targetMx = 0;
      targetMy = 0;
      pMat.uniforms.uMouse.value.set(99, 99);
    };

    const onScroll = () => {
      scrollNorm = Math.min(1.4, window.scrollY / Math.max(1, window.innerHeight));
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { threshold: 0.01 },
    );
    observer.observe(host);

    window.addEventListener('resize', applyLayout);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('scroll', onScroll, { passive: true });

    const clock = new THREE.Clock();

    const renderFrame = () => {
      const t = clock.getElapsedTime();
      const focused = activeLayerRef.current;

      mx += (targetMx - mx) * 0.06;
      my += (targetMy - my) * 0.06;

      if (Math.abs(targetMx) > 0.001 || Math.abs(targetMy) > 0.001) {
        pMat.uniforms.uMouse.value.set(mx * 4.5, my * 2.6);
      }
      pMat.uniforms.uTime.value = t;

      // Crisp isometric presentation angle + smooth cursor & scroll exploration
      const baseRotY = -Math.PI * 0.22 + Math.sin(t * 0.24) * 0.14;
      rig.rotation.y = baseRotY + mx * 0.28 + scrollNorm * 0.5;
      rig.rotation.x = 0.08 - my * 0.12 + scrollNorm * 0.18;

      // Exploded spacing responds smoothly to scroll or active layer focus
      const explodeFactor = 1 + scrollNorm * 0.24 + (focused !== null ? 0.14 : 0);

      layerGroups.forEach((layer, idx) => {
        const isFocused = focused === idx;
        const someFocused = focused !== null;

        let targetY = layer.baseY * explodeFactor + Math.sin(t * 0.85 + idx * 0.9) * 0.04;
        if (someFocused) {
          if (idx < focused) targetY += 0.18;
          if (idx > focused) targetY -= 0.18;
        }
        const targetZ = isFocused ? 0.34 : 0;
        const targetScale = isFocused ? 1.045 : someFocused ? 0.97 : 1.0;

        layer.group.position.y += (targetY - layer.group.position.y) * 0.1;
        layer.group.position.z += (targetZ - layer.group.position.z) * 0.1;
        layer.group.scale.x += (targetScale - layer.group.scale.x) * 0.1;
        layer.group.scale.y += (targetScale - layer.group.scale.y) * 0.1;
        layer.group.scale.z += (targetScale - layer.group.scale.z) * 0.1;

        const targetEmissive = isFocused ? 1.55 : someFocused ? 0.42 : 0.82;
        layer.decalMat.emissiveIntensity +=
          (targetEmissive - layer.decalMat.emissiveIntensity) * 0.12;

        const targetEdgeOpacity = isFocused ? 0.85 : someFocused ? 0.14 : 0.3;
        layer.edgeMat.opacity += (targetEdgeOpacity - layer.edgeMat.opacity) * 0.12;
      });

      // Stream luminous data packets up & down between PostgreSQL <-> NestJS <-> React
      const halfSpan = 1.28 * explodeFactor;
      const speedBoost = focused !== null ? 1.45 : 1.0;
      for (const p of packets) {
        const u = (t * p.speed * speedBoost + p.phase) % 1;
        const y = p.dir > 0 ? -halfSpan + u * (halfSpan * 2) : halfSpan - u * (halfSpan * 2);
        p.mesh.position.set(p.x, y, p.z);
        // Smooth fade-scale at ends
        const edgeFade = Math.sin(u * Math.PI);
        p.mesh.scale.setScalar(0.45 + edgeFade * 0.75);
      }

      // Subtle gaze camera drift
      camera.position.x = mx * 0.38;
      camera.position.y = 2.55 + my * 0.24 - scrollNorm * 0.48;
      camera.lookAt(rig.position.x * 0.35, -0.05, 0);

      renderer.render(scene, camera);
    };

    if (reduceMotion) {
      renderFrame();
    } else {
      const loop = () => {
        if (inView && !document.hidden) {
          renderFrame();
        }
        rafId = window.requestAnimationFrame(loop);
      };
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', applyLayout);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}
