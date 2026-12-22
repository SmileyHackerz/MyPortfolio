import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { WORLD_LAND_B64, WORLD_MASK_H, WORLD_MASK_W } from '../../data/worldLandMask';
import { GLOBE_ARCS, GLOBE_HUBS } from '../../data/globeHubs';

interface InternetGlobeBackgroundProps {
  focusedHubId?: string | null;
}

const GLOBE_RADIUS = 2.24;

function decodeLandMask(): Uint8Array {
  const bin = window.atob(WORLD_LAND_B64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function sampleLandRaw(col: number, row: number, mask: Uint8Array): number {
  const r = Math.max(0, Math.min(WORLD_MASK_H - 1, row));
  const c = ((col % WORLD_MASK_W) + WORLD_MASK_W) % WORLD_MASK_W;
  const bi = r * WORLD_MASK_W + c;
  return (mask[bi >> 3] & (1 << (bi & 7))) !== 0 ? 1 : 0;
}

/** Smooth bilinear landmass sampling so procedural continents have clean organic coastlines */
function sampleLandSmooth(lon: number, lat: number, mask: Uint8Array): number {
  const x = lon + 179.5;
  const y = 89.5 - lat;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;

  const v00 = sampleLandRaw(x0, y0, mask);
  const v10 = sampleLandRaw(x0 + 1, y0, mask);
  const v01 = sampleLandRaw(x0, y0 + 1, mask);
  const v11 = sampleLandRaw(x0 + 1, y0 + 1, mask);

  const top = v00 + (v10 - v00) * fx;
  const bot = v01 + (v11 - v01) * fx;
  return top + (bot - top) * fy;
}

/** Lightweight deterministic 2D value noise for realistic terrain relief & wispy clouds */
function hash2(ix: number, iy: number): number {
  const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, octaves = 3): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * valueNoise(x * freq, y * freq);
    freq *= 2.05;
    amp *= 0.5;
  }
  return val;
}

/**
 * Generates photorealistic NASA Black-Marble-inspired dark orbital Earth PBR textures
 * directly from our self-hosted Natural Earth 1-degree mask (0 external requests):
 * - albedoMap: deep midnight specular oceans + textured dark obsidian-basalt continents
 * - roughnessMap: smooth specular oceans (0.28) vs matte terrestrial landmasses (0.88)
 * - bumpMap: subtle continental ridge elevation relief
 * - emissiveMap: pinpoint, ultra-fine realistic orbital city lights along populated hubs
 * - cloudMap: delicate wispy high-altitude orbital clouds
 */
function buildOrbitalEarthTextures(mask: Uint8Array, isMobile: boolean) {
  const W = isMobile ? 768 : 1440;
  const H = W / 2;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = W;
  albedoCanvas.height = H;
  const aCtx = albedoCanvas.getContext('2d')!;
  const aImg = aCtx.createImageData(W, H);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = W;
  roughCanvas.height = H;
  const rCtx = roughCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(W, H);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = W;
  bumpCanvas.height = H;
  const bCtx = bumpCanvas.getContext('2d')!;
  const bImg = bCtx.createImageData(W, H);

  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = W;
  cloudCanvas.height = H;
  const cCtx = cloudCanvas.getContext('2d')!;
  const cImg = cCtx.createImageData(W, H);

  for (let py = 0; py < H; py++) {
    const v = py / (H - 1);
    const lat = 90 - v * 180;
    const latRad = (lat * Math.PI) / 180;
    const polarFade = Math.max(0, 1 - Math.pow(Math.abs(lat) / 86, 6));

    for (let px = 0; px < W; px++) {
      const u = px / W;
      const lon = u * 360 - 180;
      const idx = (py * W + px) * 4;

      // Seamless spherical coordinates for noise (zero seam at ±180°)
      const nx = Math.cos(u * Math.PI * 2) * Math.cos(latRad);
      const ny = Math.sin(latRad);
      const nz = Math.sin(u * Math.PI * 2) * Math.cos(latRad);

      const nTerrain = fbm(nx * 6.5 + 4.2, ny * 6.5 + nz * 4.2 + 2.1, 3);
      const landRaw = sampleLandSmooth(lon, lat, mask);
      // Crisp organic coastline edge perturbed lightly by micro-noise
      const coastEdge = landRaw + (nTerrain - 0.5) * 0.16;
      const isLand = THREE.MathUtils.smoothstep(coastEdge, 0.44, 0.56);
      const coastRim = Math.exp(-Math.pow((coastEdge - 0.5) * 9.5, 2));

      // Ocean color (deep midnight abyssal navy with subtle shelf tint near shores)
      const oceanR = 5 + coastRim * 6 + nTerrain * 3;
      const oceanG = 11 + coastRim * 14 + nTerrain * 5;
      const oceanB = 24 + coastRim * 24 + nTerrain * 9;

      // Continent color (photoreal dark basalt/slate with subtle highland relief)
      const elev = Math.pow(nTerrain, 1.35);
      const landR = 16 + elev * 24 + coastRim * 14;
      const landG = 26 + elev * 36 + coastRim * 24;
      const landB = 45 + elev * 52 + coastRim * 36;

      aImg.data[idx] = Math.min(255, oceanR + (landR - oceanR) * isLand);
      aImg.data[idx + 1] = Math.min(255, oceanG + (landG - oceanG) * isLand);
      aImg.data[idx + 2] = Math.min(255, oceanB + (landB - oceanB) * isLand);
      aImg.data[idx + 3] = 255;

      // Roughness: silky orbital ocean sheen (118/255 ≈ 0.46) vs matte continents (232/255 ≈ 0.91)
      const rough = Math.round(118 + isLand * 114 - coastRim * 8);
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;

      // Bump relief: flat ocean vs elevated ridges on land
      const bump = Math.round(30 + isLand * (80 + elev * 140));
      bImg.data[idx] = bump;
      bImg.data[idx + 1] = bump;
      bImg.data[idx + 2] = bump;
      bImg.data[idx + 3] = 255;

      // Wispy orbital clouds (subtle latitude-stretched streaks)
      const cNoise = fbm(nx * 4.2 + nz * 2.4 + 10.0, ny * 8.5 + 3.7, 3);
      const cloudAlpha = Math.max(0, (cNoise - 0.56) * 2.5) * polarFade;
      cImg.data[idx] = 195;
      cImg.data[idx + 1] = 220;
      cImg.data[idx + 2] = 250;
      cImg.data[idx + 3] = Math.min(255, Math.round(cloudAlpha * 165));
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  cCtx.putImageData(cImg, 0, 0);

  // Subtle realistic NASA Black-Marble pinpoint city lights emissive map
  const emCanvas = document.createElement('canvas');
  emCanvas.width = W;
  emCanvas.height = H;
  const eCtx = emCanvas.getContext('2d')!;
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, W, H);

  // Faint coastal urban micro-speckles on populated latitudes
  for (let i = 0; i < (isMobile ? 900 : 1900); i++) {
    const lon = hash2(i * 1.37, 11.4) * 360 - 180;
    const lat = (hash2(i * 2.91, 7.1) - 0.44) * 116; // concentrated between -50° and +64°
    const land = sampleLandSmooth(lon, lat, mask);
    if (land > 0.55) {
      const px = ((lon + 180) / 360) * W;
      const py = ((90 - lat) / 180) * H;
      const warm = hash2(i, 3.3) > 0.45;
      const alpha = 0.08 + hash2(i, 9.7) * 0.22;
      eCtx.fillStyle = warm
        ? `rgba(255, 224, 178, ${alpha.toFixed(2)})`
        : `rgba(170, 222, 255, ${alpha.toFixed(2)})`;
      const s = isMobile ? 1.1 : 1.35;
      eCtx.fillRect(px, py, s, s);
    }
  }

  // Delicate clustered metropolitan glow right around our real internet hubs
  for (const hub of GLOBE_HUBS) {
    const cx = ((hub.lon + 180) / 360) * W;
    const cy = ((90 - hub.lat) / 180) * H;
    const r = hub.isOrigin ? W * 0.011 : W * 0.008;
    const g = eCtx.createRadialGradient(cx, cy, 0, cx, cy, r);
    if (hub.isOrigin) {
      g.addColorStop(0, 'rgba(110, 231, 183, 0.92)');
      g.addColorStop(0.35, 'rgba(56, 189, 248, 0.42)');
      g.addColorStop(1, 'rgba(56, 189, 248, 0)');
    } else {
      g.addColorStop(0, 'rgba(255, 236, 204, 0.85)');
      g.addColorStop(0.4, 'rgba(125, 211, 252, 0.28)');
      g.addColorStop(1, 'rgba(125, 211, 252, 0)');
    }
    eCtx.fillStyle = g;
    eCtx.beginPath();
    eCtx.arc(cx, cy, r, 0, Math.PI * 2);
    eCtx.fill();
  }

  const makeTex = (canvas: HTMLCanvasElement, srgb: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = 4;
    if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  return {
    albedoMap: makeTex(albedoCanvas, true),
    roughnessMap: makeTex(roughCanvas, false),
    bumpMap: makeTex(bumpCanvas, false),
    emissiveMap: makeTex(emCanvas, true),
    cloudMap: makeTex(cloudCanvas, true),
  };
}

/**
 * Matches Three.js SphereGeometry UV mapping (phiStart = 0):
 * u = (lon + 180) / 360, v = (lat + 90) / 180 -> x = -r sin(phi) cos(theta), y = r cos(phi), z = r sin(phi) sin(theta)
 */
function latLonToVec3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

function targetAnglesForLatLon(lat: number, lon: number): { rotY: number; rotX: number } {
  const v = latLonToVec3(lat, lon, 1);
  return {
    rotY: -Math.atan2(v.x, v.z),
    rotX: THREE.MathUtils.clamp(((lat * Math.PI) / 180) * 0.42, -0.42, 0.48),
  };
}

function lerpAngle(current: number, target: number, alpha: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
}

/**
 * Photorealistic Dark Orbital Earth & Continuous Full-Site Starfield:
 * - Physical PBR Earth sphere (specular dark oceans, matte relief continents, pinpoint city night lights)
 * - Drifting translucent high-altitude wispy cloud layer
 * - Razor-thin physical Rayleigh atmospheric horizon limb (zero cartoon aura)
 * - Whisper-thin hairline glass-fiber internet arcs radiating from Dakar across 14 global hubs
 * - Subtle deep-space particle field + scroll-calibrated low opacity behind reading sections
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
    renderer.toneMappingExposure = 1.04;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      36,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      80,
    );
    camera.position.set(0, 0.08, 8.6);

    // Physical orbital solar grazing illumination (creates realistic crescent terminator)
    const sunDir = new THREE.Vector3(-6.2, 3.2, 4.6);
    const sunLight = new THREE.DirectionalLight(0xdbeafe, 2.55);
    sunLight.position.copy(sunDir);
    scene.add(sunLight);

    // Whisper-soft cool space rim fill on the opposite limb
    const rimFill = new THREE.DirectionalLight(0x1d4ed8, 0.55);
    rimFill.position.set(6.5, -2.5, -4.0);
    scene.add(rimFill);

    const ambient = new THREE.AmbientLight(0x0c1936, 0.38);
    scene.add(ambient);

    const disposables: { dispose: () => void }[] = [];

    const worldRig = new THREE.Group();
    scene.add(worldRig);

    const globeGroup = new THREE.Group();
    worldRig.add(globeGroup);

    // 1. Photorealistic PBR Earth Sphere (specular ocean, matte textured continents, city lights)
    const landMask = decodeLandMask();
    const textures = buildOrbitalEarthTextures(landMask, isMobile);
    disposables.push(
      textures.albedoMap,
      textures.roughnessMap,
      textures.bumpMap,
      textures.emissiveMap,
      textures.cloudMap,
    );

    const earthGeom = new THREE.SphereGeometry(GLOBE_RADIUS, 72, 72);
    const earthMat = new THREE.MeshStandardMaterial({
      map: textures.albedoMap,
      roughnessMap: textures.roughnessMap,
      roughness: 1.0,
      metalness: 0.08,
      bumpMap: textures.bumpMap,
      bumpScale: 0.032,
      emissive: new THREE.Color('#ffffff'),
      emissiveMap: textures.emissiveMap,
      emissiveIntensity: 0.78,
    });
    disposables.push(earthGeom, earthMat);
    globeGroup.add(new THREE.Mesh(earthGeom, earthMat));

    // 2. Delicate Translucent High-Altitude Cloud Layer (drifts subtly slower/faster than surface)
    const cloudGeom = new THREE.SphereGeometry(GLOBE_RADIUS * 1.007, 64, 64);
    const cloudMat = new THREE.MeshStandardMaterial({
      map: textures.cloudMap,
      transparent: true,
      opacity: 0.22,
      roughness: 0.95,
      metalness: 0.0,
      depthWrite: false,
    });
    disposables.push(cloudGeom, cloudMat);
    const cloudMesh = new THREE.Mesh(cloudGeom, cloudMat);
    globeGroup.add(cloudMesh);

    // 3. Razor-Thin Physical Rayleigh Atmospheric Horizon Limb (no bloated cartoon halo!)
    const sunNorm = sunDir.clone().normalize();
    const atmoGeom = new THREE.SphereGeometry(GLOBE_RADIUS * 1.046, 64, 64);
    const atmoMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      uniforms: {
        uSunDir: { value: sunNorm },
      },
      vertexShader: /* glsl */ `
        varying vec3 vNormalView;
        varying vec3 vNormalWorld;
        void main() {
          vNormalView = normalize(normalMatrix * normal);
          vNormalWorld = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uSunDir;
        varying vec3 vNormalView;
        varying vec3 vNormalWorld;
        void main() {
          float limb = pow(clamp(0.56 - dot(vNormalView, vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 4.0);
          float sunSide = smoothstep(-0.35, 0.85, dot(vNormalWorld, uSunDir));
          vec3 col = mix(vec3(0.14, 0.36, 0.82), vec3(0.56, 0.84, 1.0), sunSide);
          float alpha = limb * (0.20 + 0.44 * sunSide);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    disposables.push(atmoGeom, atmoMat);
    globeGroup.add(new THREE.Mesh(atmoGeom, atmoMat));

    // Ultra-delicate inner surface scattering sheen right at the horizon edge
    const innerRimGeom = new THREE.SphereGeometry(GLOBE_RADIUS * 1.003, 64, 64);
    const innerRimMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uSunDir: { value: sunNorm },
      },
      vertexShader: /* glsl */ `
        varying vec3 vNormalView;
        varying vec3 vNormalWorld;
        void main() {
          vNormalView = normalize(normalMatrix * normal);
          vNormalWorld = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uSunDir;
        varying vec3 vNormalView;
        varying vec3 vNormalWorld;
        void main() {
          float fresnel = pow(1.0 - max(0.0, dot(vNormalView, vec3(0.0, 0.0, 1.0))), 4.5);
          float sunSide = smoothstep(-0.25, 0.8, dot(vNormalWorld, uSunDir));
          vec3 col = mix(vec3(0.16, 0.44, 0.88), vec3(0.68, 0.90, 1.0), sunSide);
          gl_FragColor = vec4(col, fresnel * (0.14 + 0.32 * sunSide));
        }
      `,
    });
    disposables.push(innerRimGeom, innerRimMat);
    globeGroup.add(new THREE.Mesh(innerRimGeom, innerRimMat));

    // 4. Pinpoint Optical Hub Beacons (delicate & realistic — no oversized arcade spheres!)
    const hubMap = new Map(GLOBE_HUBS.map((h) => [h.id, h]));
    const hubDotGeom = new THREE.SphereGeometry(0.015, 10, 10);
    const hubDotMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.78,
    });
    const originDotGeom = new THREE.SphereGeometry(0.022, 12, 12);
    const originDotMat = new THREE.MeshBasicMaterial({ color: 0x6ee7b7 });
    disposables.push(hubDotGeom, hubDotMat, originDotGeom, originDotMat);

    const upVec = new THREE.Vector3(0, 1, 0);
    let dakarRing: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial } | null = null;

    for (const hub of GLOBE_HUBS) {
      const pos = latLonToVec3(hub.lat, hub.lon, GLOBE_RADIUS * 1.008);
      const dot = new THREE.Mesh(
        hub.isOrigin ? originDotGeom : hubDotGeom,
        hub.isOrigin ? originDotMat : hubDotMat,
      );
      dot.position.copy(pos);
      globeGroup.add(dot);

      if (hub.isOrigin) {
        const normal = pos.clone().normalize();
        const quat = new THREE.Quaternion().setFromUnitVectors(upVec, normal);
        const rGeom = new THREE.RingGeometry(0.036, 0.046, 32);
        rGeom.rotateX(-Math.PI / 2);
        const rMat = new THREE.MeshBasicMaterial({
          color: 0x6ee7b7,
          transparent: true,
          opacity: 0.52,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        disposables.push(rGeom, rMat);
        const rMesh = new THREE.Mesh(rGeom, rMat);
        rMesh.position.copy(pos).multiplyScalar(1.003);
        rMesh.quaternion.copy(quat);
        globeGroup.add(rMesh);
        dakarRing = { mesh: rMesh, mat: rMat };
      }
    }

    // 5. Whisper-Thin Hairline Internet Fiber Arcs (refined telemetry filaments)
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

      const start = latLonToVec3(a.lat, a.lon, GLOBE_RADIUS * 1.007);
      const end = latLonToVec3(b.lat, b.lon, GLOBE_RADIUS * 1.007);
      const dist = start.distanceTo(end);
      const mid = start
        .clone()
        .add(end)
        .multiplyScalar(0.5)
        .normalize()
        .multiplyScalar(GLOBE_RADIUS + Math.min(0.88, 0.16 + dist * 0.2));

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const tubeGeom = new THREE.TubeGeometry(curve, 48, arc.primary ? 0.0042 : 0.0028, 5, false);
      disposables.push(tubeGeom);

      const arcMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uPhase: { value: (idx * 0.21) % 1.0 },
          uSpeed: { value: 0.16 + (idx % 4) * 0.03 },
          uBoost: { value: arc.primary ? 0.85 : 0.42 },
          uColorA: { value: new THREE.Color('#38BDF8') },
          uColorB: { value: new THREE.Color('#E0F2FE') },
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
            float head = fract(uTime * uSpeed + uPhase);
            float dist = head - vUv.x;
            if (dist < 0.0) dist += 1.0;

            float pulse = pow(smoothstep(0.24, 0.0, dist), 2.8);
            float endFade = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x);

            float alpha = (0.065 * uBoost + pulse * 0.62 * uBoost) * endFade;
            vec3 col = mix(uColorA, uColorB, pulse * 0.85);
            gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.85));
          }
        `,
      });
      disposables.push(arcMat);
      globeGroup.add(new THREE.Mesh(tubeGeom, arcMat));
      arcMaterials.push({ mat: arcMat, from: arc.from, to: arc.to, primary: Boolean(arc.primary) });
    });

    // 6. Single Ultra-Faint Orbital Telemetry Hairline Ring (subtle aerospace touch)
    const orbitPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 128; i++) {
      const a = (i / 128) * Math.PI * 2;
      orbitPts.push(
        new THREE.Vector3(
          Math.cos(a) * GLOBE_RADIUS * 1.18,
          0,
          Math.sin(a) * GLOBE_RADIUS * 1.18,
        ),
      );
    }
    const orbitGeom = new THREE.BufferGeometry().setFromPoints(orbitPts);
    const orbitMat = new THREE.LineBasicMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.07,
    });
    const satGeom = new THREE.SphereGeometry(0.016, 10, 10);
    const satMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.72,
    });
    disposables.push(orbitGeom, orbitMat, satGeom, satMat);

    const orbitHolder = new THREE.Group();
    orbitHolder.rotation.set(0.46, 0, 0.22);
    orbitHolder.add(new THREE.Line(orbitGeom, orbitMat));
    const satMesh = new THREE.Mesh(satGeom, satMat);
    orbitHolder.add(satMesh);
    worldRig.add(orbitHolder);

    // 7. Quiet Deep-Space Star & Particle Field extending across the entire site
    const particleCount = isMobile ? 380 : 1150;
    const pPos = new Float32Array(particleCount * 3);
    const pRand = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 16.5;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 12.5;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 7.0 - 2.0;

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
          pos.y = mod(pos.y + uScroll * 8.0 + 6.25, 12.5) - 6.25;
          pos.x += sin(uTime * 0.18 + aRand.z * 6.2831) * 0.1;

          vec2 delta = pos.xy - uMouse;
          float dist = length(delta);
          float push = smoothstep(2.0, 0.0, dist);
          pos.xy += normalize(delta + vec2(0.0001)) * push * 0.34;

          vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPos;

          float depthScale = clamp(8.8 / max(2.0, -mvPos.z), 0.45, 1.6);
          gl_PointSize = (1.25 + aRand.y * 1.9) * depthScale * uDpr;

          vTint = aRand.x;
          float twinkle = 0.72 + 0.28 * sin(uTime * (0.9 + aRand.z * 1.2) + aRand.y * 12.0);
          vAlpha = (0.12 + aRand.z * 0.28) * twinkle;
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vTint;
        varying float vAlpha;

        void main() {
          vec2 uv = gl_PointCoord - vec2(0.5);
          float d = length(uv);
          if (d > 0.5) discard;

          float glow = smoothstep(0.5, 0.08, d);
          vec3 ice = vec3(0.86, 0.93, 1.0);
          vec3 sky = vec3(0.38, 0.74, 0.98);
          vec3 col = mix(ice, sky, vTint * 0.65);

          gl_FragColor = vec4(col, glow * vAlpha);
        }
      `,
    });
    disposables.push(pMat);
    scene.add(new THREE.Points(pGeom, pMat));

    // Initial framing: Africa, Senegal (Dakar), Europe & Atlantic cleanly visible on Hero
    const heroAngles = targetAnglesForLatLon(18, -4);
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

      mx += (targetMx - mx) * 0.05;
      my += (targetMy - my) * 0.05;
      smoothScroll += (targetScroll - smoothScroll) * 0.075;

      if (Math.abs(targetMx) > 0.001 || Math.abs(targetMy) > 0.001) {
        pMat.uniforms.uMouse.value.set(mx * 5.0, my * 3.0);
      }

      pMat.uniforms.uTime.value = t;
      pMat.uniforms.uScroll.value = s;

      // Restrained, atmospheric scroll choreography with calibrated lower opacity in body sections
      let targetX = isDesktop ? 0.92 : 0.0;
      let targetY = isDesktop ? 0.02 : 0.44;
      let targetScale = isDesktop ? 0.96 : 0.72;
      let veilOpacity = isDesktop ? 0.24 : 0.46;

      if (s < 0.16) {
        // Hero -> Projects: smoothly dim globe so cards and screenshots hold full priority
        const u = s / 0.16;
        targetX = THREE.MathUtils.lerp(isDesktop ? 0.92 : 0, isDesktop ? -1.4 : -0.35, u);
        targetY = THREE.MathUtils.lerp(isDesktop ? 0.02 : 0.44, 0.08, u);
        targetScale = THREE.MathUtils.lerp(isDesktop ? 0.96 : 0.72, isDesktop ? 0.86 : 0.64, u);
        veilOpacity = THREE.MathUtils.lerp(isDesktop ? 0.24 : 0.46, 0.72, u);
      } else if (s < 0.8) {
        // Mid-page sections (Projects, Skills, Journey, Credentials, About): very subtle low-opacity presence
        const u = (s - 0.16) / 0.64;
        targetX = isDesktop
          ? Math.sin(u * Math.PI * 1.4 - Math.PI * 0.5) * 1.45
          : Math.sin(u * Math.PI) * 0.35;
        targetY = Math.cos(u * Math.PI * 1.8) * 0.22;
        targetScale = isDesktop ? 0.84 : 0.62;
        veilOpacity = 0.75;
      } else {
        // Closing Contact horizon: calm, refined crescent rise at bottom without overpowering text
        const u = (s - 0.8) / 0.2;
        const startX = isDesktop ? 1.35 : 0;
        targetX = THREE.MathUtils.lerp(startX, isDesktop ? 0.36 : 0, u);
        targetY = THREE.MathUtils.lerp(0.18, isDesktop ? -1.42 : -1.1, u);
        targetScale = THREE.MathUtils.lerp(isDesktop ? 0.84 : 0.62, isDesktop ? 1.12 : 0.84, u);
        veilOpacity = THREE.MathUtils.lerp(0.75, 0.54, u);
      }

      worldRig.position.x += (targetX + mx * 0.14 - worldRig.position.x) * 0.075;
      worldRig.position.y += (targetY + my * 0.1 - worldRig.position.y) * 0.075;
      const curScale = worldRig.scale.x + (targetScale - worldRig.scale.x) * 0.075;
      worldRig.scale.setScalar(curScale);

      if (veilRef.current) {
        veilRef.current.style.opacity = veilOpacity.toFixed(3);
      }

      // Smooth orbital rotation or hub lock
      const focusedId = focusedHubRef.current;
      const focusedHub = focusedId ? hubMap.get(focusedId) : undefined;

      if (focusedHub) {
        const lonOffset = isDesktop ? 12 : 0;
        const ang = targetAnglesForLatLon(focusedHub.lat, focusedHub.lon + lonOffset);
        currentRotY = lerpAngle(currentRotY, ang.rotY, 0.075);
        currentRotX += (ang.rotX - currentRotX) * 0.075;
      } else {
        autoSpinOffset += dt * 0.055;
        const targetAutoY = heroAngles.rotY + autoSpinOffset + s * 1.65 + mx * 0.16;
        const targetAutoX = heroAngles.rotX - my * 0.08 + Math.sin(s * Math.PI) * 0.1;
        currentRotY = lerpAngle(currentRotY, targetAutoY, 0.065);
        currentRotX += (targetAutoX - currentRotX) * 0.065;
      }

      globeGroup.rotation.y = currentRotY;
      globeGroup.rotation.x = currentRotX;
      cloudMesh.rotation.y = t * 0.012;

      if (dakarRing) {
        const phase = (t * 0.42) % 1;
        dakarRing.mesh.scale.setScalar(0.85 + phase * 2.4);
        dakarRing.mat.opacity = (1 - phase) * 0.52;
      }

      for (const arc of arcMaterials) {
        arc.mat.uniforms.uTime.value = t;
        const isHighlighted =
          focusedId !== null && (arc.from === focusedId || arc.to === focusedId);
        const targetBoost = focusedId
          ? isHighlighted
            ? 1.45
            : 0.15
          : arc.primary
            ? 0.85
            : 0.38;
        arc.mat.uniforms.uBoost.value += (targetBoost - arc.mat.uniforms.uBoost.value) * 0.1;
      }

      const satA = t * 0.32;
      satMesh.position.set(
        Math.cos(satA) * GLOBE_RADIUS * 1.18,
        0,
        Math.sin(satA) * GLOBE_RADIUS * 1.18,
      );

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
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(56% 50% at 62% 44%, rgba(30, 64, 175, 0.12) 0%, rgba(14, 165, 233, 0.03) 44%, rgba(5, 8, 16, 0) 76%)',
        }}
      />
      <div ref={hostRef} className="absolute inset-0 h-full w-full" />
      {/* Dynamic scroll-calibrated obsidian veil keeping body sections calm and ultra-readable */}
      <div
        ref={veilRef}
        className="absolute inset-0 bg-[#050810] transition-opacity duration-200"
        style={{ opacity: 0.24 }}
      />
    </div>
  );
}
