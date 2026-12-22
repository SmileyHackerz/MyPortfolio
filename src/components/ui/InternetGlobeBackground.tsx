import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { WORLD_LAND_B64, WORLD_MASK_H, WORLD_MASK_W } from '../../data/worldLandMask';
import { GLOBE_ARCS, GLOBE_HUBS } from '../../data/globeHubs';

interface InternetGlobeBackgroundProps {
  focusedHubId?: string | null;
}

const GLOBE_RADIUS = 2.28;

/** Decodes our self-hosted 1-degree Natural Earth landmass bitmask */
function decodeLandMask(): Uint8Array {
  const bin = window.atob(WORLD_LAND_B64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function isLandAt(lat: number, lon: number, mask: Uint8Array): boolean {
  const row = Math.max(0, Math.min(WORLD_MASK_H - 1, Math.floor(90 - lat)));
  let col = Math.floor(lon + 180) % WORLD_MASK_W;
  if (col < 0) col += WORLD_MASK_W;
  const bitIdx = row * WORLD_MASK_W + col;
  return (mask[bitIdx >> 3] & (1 << (bitIdx & 7))) !== 0;
}

/** Standard right-handed Three.js Y-up spherical coordinates */
function latLonToVec3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

/** Computes target globe Y/X rotations to center a given (lat, lon) facing the camera */
function targetAnglesForLatLon(lat: number, lon: number): { rotY: number; rotX: number } {
  const v = latLonToVec3(lat, lon, 1);
  return {
    rotY: -Math.atan2(v.x, v.z),
    rotX: THREE.MathUtils.clamp((lat * Math.PI) / 180 * 0.45, -0.45, 0.52),
  };
}

/** Shortest-angle interpolation so globe never spins wildly across 2π wrap */
function lerpAngle(current: number, target: number, alpha: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
}

/**
 * Full-site fixed 3D WebGL Internet Globe + Global Particle Field:
 * - Authentic 1-degree Natural Earth dot-matrix continents (zero external fetches)
 * - Custom GLSL Fresnel atmospheric rim glow (Stripe / GitHub style)
 * - Animated GPU shader great-circle internet fiber arcs radiating from Dakar, Senegal
 * - Dual inclined orbital relay rings + pulsing Dakar origin radar
 * - Full-viewport cursor-reactive particle cosmos extending seamlessly down the entire page
 * - Scroll-choreographed camera & soft contrast veil so foreground content stays 100% legible
 */
export default function InternetGlobeBackground({
  focusedHubId = null,
}: InternetGlobeBackgroundProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const focusedHubRef = useRef<string | null>(focusedHubId);

  useEffect(() => {
    focusedHubRef.current = focusedHubId;
  }, [focusedHubId]);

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

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      38,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      80,
    );
    camera.position.set(0, 0.1, 8.2);

    // Subtle key + rim lights for the dark obsidian ocean core
    const dirLight = new THREE.DirectionalLight(0x93c5fd, 1.35);
    dirLight.position.set(-5, 4, 6);
    scene.add(dirLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.9);
    rimLight.position.set(6, -2, -3);
    scene.add(rimLight);

    const ambient = new THREE.AmbientLight(0x1e3a8a, 0.45);
    scene.add(ambient);

    const disposables: { dispose: () => void }[] = [];

    // Outer scroll/position rig + inner spinning globe group
    const worldRig = new THREE.Group();
    scene.add(worldRig);

    const globeGroup = new THREE.Group();
    worldRig.add(globeGroup);

    // 1. Deep Obsidian Ocean Core (cleanly occludes back-side continents for sharp front clarity)
    const coreGeom = new THREE.SphereGeometry(GLOBE_RADIUS * 0.992, 64, 64);
    const coreMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#060C1B'),
      roughness: 0.72,
      metalness: 0.28,
      emissive: new THREE.Color('#07132B'),
      emissiveIntensity: 0.55,
    });
    disposables.push(coreGeom, coreMat);
    const coreMesh = new THREE.Mesh(coreGeom, coreMat);
    globeGroup.add(coreMesh);

    // Subtle latitude/longitude meridian hairlines
    const graticuleGeom = new THREE.SphereGeometry(GLOBE_RADIUS * 0.997, 28, 18);
    const graticuleWire = new THREE.WireframeGeometry(graticuleGeom);
    const graticuleMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.055,
    });
    disposables.push(graticuleGeom, graticuleWire, graticuleMat);
    globeGroup.add(new THREE.LineSegments(graticuleWire, graticuleMat));

    // 2. Authentic Natural Earth 1-Degree Dot-Matrix Continents + Sparse Ocean Dots
    const landMask = decodeLandMask();
    const totalSamples = isMobile ? 9600 : 21000;
    const golden = Math.PI * (3 - Math.sqrt(5));

    const landPositions: number[] = [];
    const landSeeds: number[] = [];
    const landFlags: number[] = []; // 1.0 = land, 0.0 = faint ocean lattice

    for (let i = 0; i < totalSamples; i++) {
      const yUnit = 1 - (i / (totalSamples - 1)) * 2;
      const rUnit = Math.sqrt(Math.max(0, 1 - yUnit * yUnit));
      const theta = golden * i;
      const xUnit = Math.cos(theta) * rUnit;
      const zUnit = Math.sin(theta) * rUnit;

      const lat = Math.asin(THREE.MathUtils.clamp(yUnit, -1, 1)) * (180 / Math.PI);
      // Invert latLonToVec3: x = -sin(phi)cos(theta), z = sin(phi)sin(theta) -> atan2(z, -x) = lon + 180
      let lon = Math.atan2(zUnit, -xUnit) * (180 / Math.PI) - 180;
      if (lon < -180) lon += 360;
      if (lon > 180) lon -= 360;

      const onLand = isLandAt(lat, lon, landMask);
      if (onLand || i % 15 === 0) {
        const r = GLOBE_RADIUS * (onLand ? 1.003 : 0.999);
        landPositions.push(xUnit * r, yUnit * r, zUnit * r);
        landSeeds.push(Math.random());
        landFlags.push(onLand ? 1.0 : 0.0);
      }
    }

    const landGeom = new THREE.BufferGeometry();
    landGeom.setAttribute('position', new THREE.Float32BufferAttribute(landPositions, 3));
    landGeom.setAttribute('aSeed', new THREE.Float32BufferAttribute(landSeeds, 1));
    landGeom.setAttribute('aIsLand', new THREE.Float32BufferAttribute(landFlags, 1));
    disposables.push(landGeom);

    const landMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      uniforms: {
        uTime: { value: 0 },
        uDpr: { value: dpr },
      },
      vertexShader: /* glsl */ `
        attribute float aSeed;
        attribute float aIsLand;
        uniform float uTime;
        uniform float uDpr;
        varying float vIsLand;
        varying float vFacing;
        varying float vPulse;

        void main() {
          vIsLand = aIsLand;
          vec3 nView = normalize(normalMatrix * normalize(position));
          vFacing = clamp(nView.z, 0.0, 1.0);

          float wave = 0.72 + 0.28 * sin(uTime * 1.45 + aSeed * 18.0 + position.x * 1.4);
          vPulse = wave;

          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPos;

          float baseSize = aIsLand > 0.5 ? (3.5 + aSeed * 2.1) : 1.7;
          float depthScale = clamp(8.8 / max(2.2, -mvPos.z), 0.72, 1.65);
          gl_PointSize = baseSize * depthScale * uDpr;
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vIsLand;
        varying float vFacing;
        varying float vPulse;

        void main() {
          vec2 uv = gl_PointCoord - vec2(0.5);
          float d = length(uv);
          if (d > 0.5) discard;

          float soft = smoothstep(0.5, 0.08, d);

          // Front land glows crisp ice-white / electric cyan; limb catches sky-cobalt Fresnel
          float rim = pow(1.0 - vFacing, 1.6);
          vec3 landCore = vec3(0.86, 0.95, 1.0);
          vec3 landCyan = vec3(0.22, 0.78, 0.99);
          vec3 landCol = mix(landCore, landCyan, rim * 0.65 + (1.0 - vPulse) * 0.3);

          vec3 oceanCol = vec3(0.20, 0.48, 0.92);
          vec3 col = vIsLand > 0.5 ? landCol : oceanCol;

          float landAlpha = (0.48 + 0.52 * vFacing) * vPulse;
          float oceanAlpha = 0.07 + 0.11 * vFacing;
          float alpha = soft * (vIsLand > 0.5 ? landAlpha : oceanAlpha);

          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    disposables.push(landMat);
    globeGroup.add(new THREE.Points(landGeom, landMat));

    // 3. Stripe / GitHub Custom GLSL Fresnel Atmospheric Rim Halo
    const atmoGeom = new THREE.SphereGeometry(GLOBE_RADIUS * 1.14, 64, 64);
    const atmoMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      vertexShader: /* glsl */ `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vNormal;
        void main() {
          float rim = pow(clamp(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 3.1);
          vec3 col = mix(vec3(0.15, 0.39, 0.92), vec3(0.22, 0.74, 0.97), rim);
          gl_FragColor = vec4(col, rim * 0.92);
        }
      `,
    });
    disposables.push(atmoGeom, atmoMat);
    globeGroup.add(new THREE.Mesh(atmoGeom, atmoMat));

    // Inner subtle front-facing Fresnel limb sheen on the ocean surface
    const innerRimGeom = new THREE.SphereGeometry(GLOBE_RADIUS * 1.005, 64, 64);
    const innerRimMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vNormal;
        void main() {
          float fresnel = pow(1.0 - max(0.0, dot(vNormal, vec3(0.0, 0.0, 1.0))), 3.4);
          gl_FragColor = vec4(0.24, 0.68, 0.98, fresnel * 0.34);
        }
      `,
    });
    disposables.push(innerRimGeom, innerRimMat);
    globeGroup.add(new THREE.Mesh(innerRimGeom, innerRimMat));

    // 4. Global Internet Hubs + Pulsing Dakar Origin Beacon
    const hubMap = new Map(GLOBE_HUBS.map((h) => [h.id, h]));
    const hubDotGeom = new THREE.SphereGeometry(0.036, 12, 12);
    const hubDotMat = new THREE.MeshBasicMaterial({ color: 0xa5f3fc });
    const originDotGeom = new THREE.SphereGeometry(0.056, 16, 16);
    const originDotMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    const hubHaloGeom = new THREE.RingGeometry(0.048, 0.072, 24);
    hubHaloGeom.rotateX(-Math.PI / 2);
    const hubHaloMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.52,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    disposables.push(hubDotGeom, hubDotMat, originDotGeom, originDotMat, hubHaloGeom, hubHaloMat);

    const upVec = new THREE.Vector3(0, 1, 0);
    const pulseRings: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; offset: number }[] = [];

    for (const hub of GLOBE_HUBS) {
      const pos = latLonToVec3(hub.lat, hub.lon, GLOBE_RADIUS * 1.009);
      const normal = pos.clone().normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(upVec, normal);

      const dot = new THREE.Mesh(
        hub.isOrigin ? originDotGeom : hubDotGeom,
        hub.isOrigin ? originDotMat : hubDotMat,
      );
      dot.position.copy(pos);
      globeGroup.add(dot);

      if (!hub.isOrigin) {
        const halo = new THREE.Mesh(hubHaloGeom, hubHaloMat);
        halo.position.copy(pos).multiplyScalar(1.004);
        halo.quaternion.copy(quat);
        globeGroup.add(halo);
      }

      if (hub.isOrigin) {
        // Two expanding radar rings tangent to Dakar, Senegal
        for (let k = 0; k < 2; k++) {
          const rGeom = new THREE.RingGeometry(0.075, 0.105, 36);
          rGeom.rotateX(-Math.PI / 2);
          const rMat = new THREE.MeshBasicMaterial({
            color: 0x34d399,
            transparent: true,
            opacity: 0.88,
            side: THREE.DoubleSide,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          });
          disposables.push(rGeom, rMat);
          const rMesh = new THREE.Mesh(rGeom, rMat);
          rMesh.position.copy(pos).multiplyScalar(1.005);
          rMesh.quaternion.copy(quat);
          globeGroup.add(rMesh);
          pulseRings.push({ mesh: rMesh, mat: rMat, offset: k * 0.5 });
        }

        // Crisp vertical optical origin pin
        const pinGeom = new THREE.CylinderGeometry(0.006, 0.016, 0.3, 8);
        const pinMat = new THREE.MeshBasicMaterial({
          color: 0x6ee7b7,
          transparent: true,
          opacity: 0.95,
        });
        disposables.push(pinGeom, pinMat);
        const pin = new THREE.Mesh(pinGeom, pinMat);
        pin.position.copy(normal.clone().multiplyScalar(GLOBE_RADIUS + 0.15));
        pin.quaternion.copy(quat);
        globeGroup.add(pin);
      }
    }

    // 5. Real-Time Animated Global Internet Fiber Arcs (GPU Comet Trail Shaders)
    const arcMaterials: {
      mat: THREE.ShaderMaterial;
      from: string;
      to: string;
      primary: boolean;
    }[] = [];

    GLOBE_ARCS.forEach((arc, idx) => {
      const a = hubMap.get(arc.from);
      const b = hubMap.get(arc.to);
      if (!a || !b) return;

      const start = latLonToVec3(a.lat, a.lon, GLOBE_RADIUS * 1.006);
      const end = latLonToVec3(b.lat, b.lon, GLOBE_RADIUS * 1.006);
      const dist = start.distanceTo(end);
      const mid = start
        .clone()
        .add(end)
        .multiplyScalar(0.5)
        .normalize()
        .multiplyScalar(GLOBE_RADIUS + Math.min(1.22, 0.28 + dist * 0.28));

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const tubeGeom = new THREE.TubeGeometry(curve, 52, arc.primary ? 0.0125 : 0.0085, 6, false);
      disposables.push(tubeGeom);

      const arcMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uPhase: { value: (idx * 0.19) % 1.0 },
          uSpeed: { value: 0.24 + (idx % 4) * 0.045 },
          uBoost: { value: arc.primary ? 1.15 : 0.65 },
          uColorA: { value: new THREE.Color(arc.primary ? '#38BDF8' : '#3B82F6') },
          uColorB: { value: new THREE.Color('#FFFFFF') },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform float uPhase;
          uniform float uSpeed;
          uniform float uBoost;
          uniform vec3 uColorA;
          uniform vec3 uColorB;
          varying vec2 vUv;

          void main() {
            // Smooth traveling comet pulse along the fiber tube UV.x
            float head = fract(uTime * uSpeed + uPhase);
            float dist = head - vUv.x;
            if (dist < 0.0) dist += 1.0;

            float comet = smoothstep(0.32, 0.0, dist);
            float headGlow = pow(comet, 2.2);

            // Reverse return ACK pulse
            float head2 = fract(-uTime * (uSpeed * 0.78) + uPhase + 0.5);
            float dist2 = vUv.x - head2;
            if (dist2 < 0.0) dist2 += 1.0;
            float ack = pow(smoothstep(0.22, 0.0, dist2), 2.3) * 0.65;

            float endFade = smoothstep(0.0, 0.05, vUv.x) * smoothstep(1.0, 0.95, vUv.x);
            float baseLine = 0.24 * uBoost;
            float alpha = (baseLine + (headGlow + ack) * 0.95 * uBoost) * endFade;

            vec3 col = mix(uColorA, uColorB, clamp(headGlow * 0.85 + ack * 0.5, 0.0, 1.0));
            gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
          }
        `,
      });
      disposables.push(arcMat);

      globeGroup.add(new THREE.Mesh(tubeGeom, arcMat));
      arcMaterials.push({ mat: arcMat, from: arc.from, to: arc.to, primary: Boolean(arc.primary) });
    });

    // 6. Dual Inclined Orbital Relay Rings + Satellites (Poetic homage to Mohamed's original globe)
    const orbitGroup = new THREE.Group();
    worldRig.add(orbitGroup);

    const createOrbitRing = (radius: number, tiltX: number, tiltZ: number, opacity: number) => {
      const pts: THREE.Vector3[] = [];
      const segs = 128;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
      }
      const g = new THREE.BufferGeometry().setFromPoints(pts);
      const m = new THREE.LineBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity,
      });
      disposables.push(g, m);
      const ringHolder = new THREE.Group();
      ringHolder.rotation.set(tiltX, 0, tiltZ);
      ringHolder.add(new THREE.Line(g, m));

      const satGeom = new THREE.SphereGeometry(0.028, 12, 12);
      const satMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
      disposables.push(satGeom, satMat);
      const sat = new THREE.Mesh(satGeom, satMat);
      ringHolder.add(sat);

      orbitGroup.add(ringHolder);
      return { ringHolder, sat, radius };
    };

    const orbitA = createOrbitRing(GLOBE_RADIUS * 1.19, 0.48, 0.24, 0.13);
    const orbitB = createOrbitRing(GLOBE_RADIUS * 1.31, -0.62, -0.35, 0.08);

    // 7. Continuous Full-Site Interactive Particle Field (flows seamlessly behind every section)
    const particleCount = isMobile ? 540 : 1650;
    const pPos = new Float32Array(particleCount * 3);
    const pRand = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 16.5;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 12.5;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 7.5 - 1.6;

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
        uScroll: { value: 0 },
        uMouse: { value: new THREE.Vector2(99, 99) },
        uDpr: { value: dpr },
      },
      vertexShader: /* glsl */ `
        attribute vec3 aRand;
        uniform float uTime;
        uniform float uScroll;
        uniform vec2 uMouse;
        uniform float uDpr;
        varying float vTint;
        varying float vAlpha;

        void main() {
          vec3 pos = position;

          // Continuous vertical scroll parallax wrap so particles stream across the entire page
          pos.y = mod(pos.y + uScroll * 9.5 + 6.25, 12.5) - 6.25;
          pos.x += sin(uTime * 0.25 + aRand.z * 6.2831) * 0.14;

          // Subtle cursor repulsion
          vec2 delta = pos.xy - uMouse;
          float dist = length(delta);
          float push = smoothstep(2.2, 0.0, dist);
          pos.xy += normalize(delta + vec2(0.0001)) * push * 0.45;

          vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPos;

          float depthScale = clamp(9.2 / max(1.8, -mvPos.z), 0.45, 1.9);
          gl_PointSize = (1.7 + aRand.y * 2.7) * depthScale * uDpr;

          vTint = aRand.x;
          float twinkle = 0.68 + 0.32 * sin(uTime * (1.1 + aRand.z * 1.5) + aRand.y * 12.0);
          vAlpha = (0.18 + aRand.z * 0.42) * twinkle;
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
    scene.add(new THREE.Points(pGeom, pMat));

    // Initial Hero framing: showcase Africa, Dakar's emerald beacon, Europe & live transcontinental arcs dead-center in the open Hero window
    const heroAngles = targetAnglesForLatLon(16, 12);
    let currentRotY = heroAngles.rotY;
    let currentRotX = heroAngles.rotX;
    let autoSpinOffset = 0;

    let viewportW = window.innerWidth;
    let targetMx = 0;
    let targetMy = 0;
    let mx = 0;
    let my = 0;
    let targetScroll = 0;
    let smoothScroll = 0;
    let rafId = 0;

    const updateScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetScroll = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
    };
    updateScroll();

    const onResize = () => {
      viewportW = window.innerWidth;
      camera.aspect = viewportW / Math.max(1, window.innerHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(viewportW, window.innerHeight);
      updateScroll();
    };

    const onPointerMove = (e: PointerEvent) => {
      targetMx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      targetMy = -(e.clientY / Math.max(1, window.innerHeight)) * 2 + 1;
    };

    const onPointerLeave = () => {
      targetMx = 0;
      targetMy = 0;
      pMat.uniforms.uMouse.value.set(99, 99);
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);

    const clock = new THREE.Clock();

    const renderFrame = (dt: number) => {
      const t = clock.getElapsedTime();
      const s = smoothScroll;
      const isDesktop = viewportW >= 1024;

      mx += (targetMx - mx) * 0.055;
      my += (targetMy - my) * 0.055;
      smoothScroll += (targetScroll - smoothScroll) * 0.08;

      if (Math.abs(targetMx) > 0.001 || Math.abs(targetMy) > 0.001) {
        pMat.uniforms.uMouse.value.set(mx * 5.2, my * 3.2);
      }

      landMat.uniforms.uTime.value = t;
      pMat.uniforms.uTime.value = t;
      pMat.uniforms.uScroll.value = s;

      // Choreographed full-site globe path across Hero -> Projects -> Skills/Journey -> Contact
      let targetX = isDesktop ? 0.56 : 0.0;
      let targetY = isDesktop ? 0.02 : 0.42;
      let targetScale = isDesktop ? 1.02 : 0.74;
      let veilOpacity = isDesktop ? 0.08 : 0.3;

      if (s < 0.18) {
        // Hero -> Projects transition
        const u = s / 0.18;
        targetX = THREE.MathUtils.lerp(isDesktop ? 0.56 : 0, isDesktop ? -1.2 : -0.35, u);
        targetY = THREE.MathUtils.lerp(isDesktop ? 0.02 : 0.42, 0.08, u);
        targetScale = THREE.MathUtils.lerp(isDesktop ? 1.02 : 0.74, isDesktop ? 0.94 : 0.68, u);
        veilOpacity = THREE.MathUtils.lerp(isDesktop ? 0.08 : 0.3, 0.46, u);
      } else if (s < 0.78) {
        // Mid-page orbital glide behind Projects, Skills, Journey, Credentials, About
        const u = (s - 0.18) / 0.6;
        targetX = isDesktop ? Math.sin(u * Math.PI * 1.5 - Math.PI * 0.5) * 1.35 : Math.sin(u * Math.PI) * 0.4;
        targetY = Math.cos(u * Math.PI * 2) * 0.25;
        targetScale = isDesktop ? 0.92 : 0.66;
        veilOpacity = 0.44;
      } else {
        // Closing planetary horizon rise behind Contact & Footer
        const u = (s - 0.78) / 0.22;
        const startX = isDesktop ? 1.35 : 0;
        targetX = THREE.MathUtils.lerp(startX, isDesktop ? 0.28 : 0, u);
        targetY = THREE.MathUtils.lerp(0.25, isDesktop ? -1.25 : -0.95, u);
        targetScale = THREE.MathUtils.lerp(isDesktop ? 0.92 : 0.66, isDesktop ? 1.2 : 0.88, u);
        veilOpacity = THREE.MathUtils.lerp(0.44, 0.18, u);
      }

      worldRig.position.x += (targetX + mx * 0.18 - worldRig.position.x) * 0.08;
      worldRig.position.y += (targetY + my * 0.14 - worldRig.position.y) * 0.08;
      const curScale = worldRig.scale.x + (targetScale - worldRig.scale.x) * 0.08;
      worldRig.scale.setScalar(curScale);

      if (veilRef.current) {
        veilRef.current.style.opacity = veilOpacity.toFixed(3);
      }

      // Globe rotation: smoothly locks to focused Hub if user selects one in Hero, else continuous orbital spin
      const focusedId = focusedHubRef.current;
      const focusedHub = focusedId ? hubMap.get(focusedId) : undefined;

      if (focusedHub) {
        // Offset longitude slightly east on desktop so the hub sits in the open gap left of the portrait
        const lonOffset = isDesktop ? 14 : 0;
        const ang = targetAnglesForLatLon(focusedHub.lat, focusedHub.lon + lonOffset);
        currentRotY = lerpAngle(currentRotY, ang.rotY, 0.08);
        currentRotX += (ang.rotX - currentRotX) * 0.08;
      } else {
        autoSpinOffset += dt * 0.075;
        const targetAutoY = heroAngles.rotY + autoSpinOffset + s * 1.9 + mx * 0.2;
        const targetAutoX = heroAngles.rotX - my * 0.1 + Math.sin(s * Math.PI) * 0.12;
        currentRotY = lerpAngle(currentRotY, targetAutoY, 0.07);
        currentRotX += (targetAutoX - currentRotX) * 0.07;
      }

      globeGroup.rotation.y = currentRotY;
      globeGroup.rotation.x = currentRotX;

      // Update Dakar pulsing radar rings
      for (const ring of pulseRings) {
        const phase = (t * 0.55 + ring.offset) % 1;
        const sc = 0.75 + phase * 3.1;
        ring.mesh.scale.setScalar(sc);
        ring.mat.opacity = (1 - phase) * 0.78;
      }

      // Update animated internet fiber arc shaders + boost focused hub arcs
      for (const arc of arcMaterials) {
        arc.mat.uniforms.uTime.value = t;
        const isHighlighted =
          focusedId !== null && (arc.from === focusedId || arc.to === focusedId);
        const targetBoost = focusedId
          ? isHighlighted
            ? 1.65
            : 0.22
          : arc.primary
            ? 1.05
            : 0.58;
        arc.mat.uniforms.uBoost.value += (targetBoost - arc.mat.uniforms.uBoost.value) * 0.1;
      }

      // Orbit satellites cleanly around the planet
      const satA = t * 0.42;
      orbitA.sat.position.set(Math.cos(satA) * orbitA.radius, 0, Math.sin(satA) * orbitA.radius);
      const satB = -t * 0.29 + 1.8;
      orbitB.sat.position.set(Math.cos(satB) * orbitB.radius, 0, Math.sin(satB) * orbitB.radius);

      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };

    if (reduceMotion) {
      renderFrame(0);
    } else {
      let last = performance.now();
      const loop = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (!document.hidden) {
          renderFrame(dt);
        }
        rafId = window.requestAnimationFrame(loop);
      };
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none bg-[#050810]"
    >
      {/* Subtle deep-space cobalt nebula glow behind the WebGL globe */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(62% 56% at 64% 42%, rgba(37, 99, 235, 0.18) 0%, rgba(14, 165, 233, 0.06) 44%, rgba(5, 8, 16, 0) 76%)',
        }}
      />
      <div ref={hostRef} className="absolute inset-0 h-full w-full" />
      {/* Dynamic scroll-calibrated readability veil so all foreground text & screenshots stay high contrast */}
      <div
        ref={veilRef}
        className="absolute inset-0 bg-[#050810] transition-opacity duration-200"
        style={{ opacity: 0.16 }}
      />
    </div>
  );
}
