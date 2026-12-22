import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Physically-based smoked optical glass sculpture + cursor-reactive GLSL particle cloud.
 * Adapted from MotionSites facet-glass-hero (RoomEnvironment + MeshPhysicalMaterial iridescence)
 * and axon (soft circular depth-attenuated GPU shader particles stirred by the pointer).
 */
export default function OpticalGlassStage3D({ className = '' }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);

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

    // Studio HDRI reflections via PMREM RoomEnvironment (creates crisp photoreal glass highlights)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.72;

    const camera = new THREE.PerspectiveCamera(
      34,
      (host.clientWidth || 1) / Math.max(1, host.clientHeight || 1),
      0.1,
      60,
    );
    camera.position.set(0, 0.15, 9.2);

    // Sculpted studio lights
    const keyLight = new THREE.DirectionalLight(0xdbeafe, 2.2);
    keyLight.position.set(-5, 6, 6);
    scene.add(keyLight);

    const rimCyan = new THREE.PointLight(0x38bdf8, 16, 20, 1.6);
    rimCyan.position.set(4.5, 2.8, 3.8);
    scene.add(rimCyan);

    const bounceCobalt = new THREE.PointLight(0x2563eb, 14, 22, 1.5);
    bounceCobalt.position.set(-4.2, -3.5, 2.5);
    scene.add(bounceCobalt);

    // Root sculptural assembly positioned subtly right-of-center on desktop so headline stays ultra clean
    const rig = new THREE.Group();
    scene.add(rig);

    // Smoked optical glass material (exact MotionSites facet-glass-hero craft parameters)
    const smokedGlass = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#10192b'),
      roughness: 0.14,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.07,
      reflectivity: 1.0,
      iridescence: 0.88,
      iridescenceIOR: 1.38,
      iridescenceThicknessRange: [220, 640],
      envMapIntensity: 1.7,
    });

    const obsidianEdge = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#0a1020'),
      roughness: 0.24,
      metalness: 0.72,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
      iridescence: 0.45,
      iridescenceIOR: 1.3,
      envMapIntensity: 1.45,
    });

    const disposables: { dispose: () => void }[] = [smokedGlass, obsidianEdge, envTarget, pmrem];

    // Helper: chamfered architectural glass ring (extruded rounded annulus)
    const createBeveledRing = (outerR: number, innerR: number, depth: number) => {
      const shape = new THREE.Shape();
      shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);
      const hole = new THREE.Path();
      hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
      shape.holes.push(hole);

      const geom = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.055,
        bevelSize: 0.045,
        bevelSegments: 5,
        curveSegments: 84,
      });
      geom.center();
      disposables.push(geom);
      return geom;
    };

    // Outer precision architectural glass halo
    const outerRing = new THREE.Mesh(createBeveledRing(2.35, 1.98, 0.16), smokedGlass);
    outerRing.rotation.set(0.42, -0.35, 0.12);
    rig.add(outerRing);

    // Inner counter-tilted obsidian bevel ring
    const midRing = new THREE.Mesh(createBeveledRing(1.72, 1.46, 0.13), obsidianEdge);
    midRing.rotation.set(-0.55, 0.62, -0.25);
    rig.add(midRing);

    // Central smooth sculpted optical lens (torus knot with ultra-high smooth segments -> liquid glass feel)
    const coreGeom = new THREE.TorusKnotGeometry(0.86, 0.23, 220, 48, 2, 3);
    disposables.push(coreGeom);
    const coreMesh = new THREE.Mesh(coreGeom, smokedGlass);
    rig.add(coreMesh);

    // 4 floating smoked-glass micro-prisms orbiting cleanly (facet-glass shards)
    const shardShape = new THREE.Shape();
    shardShape.moveTo(-0.36, -0.14);
    shardShape.lineTo(0.28, -0.26);
    shardShape.lineTo(0.42, 0.18);
    shardShape.lineTo(-0.22, 0.28);
    shardShape.closePath();

    const shardGeom = new THREE.ExtrudeGeometry(shardShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 3,
    });
    shardGeom.center();
    disposables.push(shardGeom);

    const shardAnchors = [
      { pos: [2.75, 1.2, 0.55], rot: [0.4, -0.5, 0.2], speed: 0.55, phase: 0.2 },
      { pos: [-2.65, -1.05, 0.85], rot: [-0.3, 0.7, -0.4], speed: 0.48, phase: 2.1 },
      { pos: [1.95, -1.75, -0.6], rot: [0.6, 0.3, 0.5], speed: 0.62, phase: 4.0 },
      { pos: [-1.85, 1.85, -0.45], rot: [-0.45, -0.4, 0.35], speed: 0.52, phase: 5.2 },
    ];

    const shards = shardAnchors.map((cfg) => {
      const m = new THREE.Mesh(shardGeom, smokedGlass);
      m.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      m.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
      rig.add(m);
      return { mesh: m, cfg };
    });

    // GPU Shader Particle Cloud stirred by the pointer (inspired by MotionSites axon.md)
    const particleCount = isMobile ? 520 : 1500;
    const pPos = new Float32Array(particleCount * 3);
    const pRand = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      // Concentrate softly in an orbital shell around the glass sculpture
      const radius = 2.1 + Math.pow(Math.random(), 0.7) * 4.4;
      pPos[i * 3] = radius * Math.sin(phi) * Math.cos(theta) * 1.25;
      pPos[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.92;
      pPos[i * 3 + 2] = radius * Math.cos(phi) * 0.85 - 0.5;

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

          // Slow orbital swirl + organic drift
          float angle = uTime * (0.045 + aRand.x * 0.05) * (aRand.y > 0.5 ? 1.0 : -1.0);
          float c = cos(angle);
          float s = sin(angle);
          pos.xz = mat2(c, -s, s, c) * pos.xz;
          pos.y += sin(uTime * 0.65 + aRand.z * 6.2831) * 0.14;

          // Subtle cursor repulsion field in view space
          vec2 delta = pos.xy - uMouse;
          float dist = length(delta);
          float push = smoothstep(2.1, 0.0, dist);
          pos.xy += normalize(delta + vec2(0.0001)) * push * 0.55;
          pos.z += push * 0.35;

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;

          float depthScale = clamp(10.0 / max(1.5, -mvPosition.z), 0.4, 2.2);
          gl_PointSize = (2.1 + aRand.y * 3.4) * depthScale * uDpr;

          vTint = aRand.x;
          float twinkle = 0.68 + 0.32 * sin(uTime * (1.2 + aRand.z * 1.8) + aRand.y * 12.0);
          vAlpha = (0.24 + aRand.z * 0.46) * twinkle;
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vTint;
        varying float vAlpha;

        void main() {
          vec2 uv = gl_PointCoord - vec2(0.5);
          float d = length(uv);
          if (d > 0.5) discard;

          float glow = smoothstep(0.5, 0.05, d);
          vec3 ice = vec3(0.86, 0.93, 1.0);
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

    // Responsive positioning
    const applyLayout = () => {
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);

      if (w >= 1024) {
        rig.position.set(1.55, 0.05, 0);
        rig.scale.setScalar(1.0);
      } else {
        rig.position.set(0, 0.75, -1.2);
        rig.scale.setScalar(0.76);
      }
    };
    applyLayout();

    // Pointer + scroll tracking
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
      scrollNorm = Math.min(1.5, window.scrollY / Math.max(1, window.innerHeight));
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

      mx += (targetMx - mx) * 0.06;
      my += (targetMy - my) * 0.06;

      // Update particle mouse field in rough world space
      if (Math.abs(targetMx) > 0.001 || Math.abs(targetMy) > 0.001) {
        pMat.uniforms.uMouse.value.set(mx * 4.5, my * 2.8);
      }
      pMat.uniforms.uTime.value = t;

      // Sculptural physical motion + scroll parallax
      rig.rotation.y = mx * 0.34 + scrollNorm * 0.75;
      rig.rotation.x = -my * 0.22 + scrollNorm * 0.25;

      outerRing.rotation.z = 0.12 + t * 0.16;
      outerRing.rotation.x = 0.42 + Math.sin(t * 0.45) * 0.14;

      midRing.rotation.z = -0.25 - t * 0.22;
      midRing.rotation.y = 0.62 + Math.cos(t * 0.38) * 0.18;

      coreMesh.rotation.x = t * 0.18 + my * 0.2;
      coreMesh.rotation.y = t * 0.24 + mx * 0.25;

      for (const s of shards) {
        s.mesh.position.y = s.cfg.pos[1] + Math.sin(t * s.cfg.speed + s.cfg.phase) * 0.24;
        s.mesh.rotation.x = s.cfg.rot[0] + Math.sin(t * 0.4 + s.cfg.phase) * 0.22;
        s.mesh.rotation.y = s.cfg.rot[1] + t * 0.25;
      }

      // Subtle gaze camera drift
      camera.position.x = mx * 0.42;
      camera.position.y = 0.15 + my * 0.28 - scrollNorm * 0.55;
      camera.lookAt(rig.position.x * 0.28, 0, 0);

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
