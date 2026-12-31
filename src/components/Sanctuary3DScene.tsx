import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface Sanctuary3DSceneProps {
  className?: string;
}

// Pre-allocated math helpers outside render loop to guarantee zero per-frame GC
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

function detectSoftwareWebGL(): boolean {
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
}

function detectLowPowerDevice(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  const isNarrowMobile = window.innerWidth < 768;
  const lowCores = typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4;
  const lowMemory = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4;
  const saveData = Boolean(nav.connection?.saveData);
  return saveData || lowMemory || (isNarrowMobile && lowCores);
}

function createGlowSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 240, 195, 1)');
    grad.addColorStop(0.32, 'rgba(223, 177, 91, 0.72)');
    grad.addColorStop(0.68, 'rgba(223, 177, 91, 0.14)');
    grad.addColorStop(1, 'rgba(223, 177, 91, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCrescentShape(outerR: number, innerR: number, offset: number): THREE.Shape {
  const shape = new THREE.Shape();
  const segs = 64;

  // Intersection angle between outer circle (center 0,0) and inner circle (center offset, 0)
  const cosA = (outerR * outerR + offset * offset - innerR * innerR) / (2 * outerR * offset);
  const clampedA = Math.max(-0.99, Math.min(0.99, cosA));
  const aOut = Math.acos(clampedA);

  const cosB = (innerR * innerR + offset * offset - outerR * outerR) / (2 * innerR * offset);
  const clampedB = Math.max(-0.99, Math.min(0.99, cosB));
  const aIn = Math.acos(clampedB);

  // Trace outer arc counter-clockwise from aOut to (2PI - aOut)
  for (let i = 0; i <= segs; i++) {
    const t = aOut + ((Math.PI * 2 - 2 * aOut) * i) / segs;
    const x = Math.cos(t) * outerR;
    const y = Math.sin(t) * outerR;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }

  // Trace inner cutout clockwise back to aOut
  for (let i = 0; i <= segs; i++) {
    const t = Math.PI + aIn - ((2 * aIn) * i) / segs;
    const x = offset + Math.cos(t) * innerR;
    const y = Math.sin(t) * innerR;
    shape.lineTo(x, y);
  }

  shape.closePath();
  return shape;
}

function createEightPointStarGeo(outerR: number, depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const points = 16;
  const innerR = outerR * 0.44;
  for (let i = 0; i < points; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i / points) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.4,
    bevelSize: outerR * 0.04,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

function createIslamicArchShape(
  width: number,
  height: number,
  thickness: number
): THREE.Shape {
  const halfW = width / 2;
  const springY = height * 0.46;
  const outer = new THREE.Shape();

  // Outer silhouette of an ogee pointed mosque arch
  outer.moveTo(-halfW, 0);
  outer.lineTo(-halfW, springY);
  outer.bezierCurveTo(
    -halfW,
    height * 0.78,
    -halfW * 0.28,
    height * 0.9,
    0,
    height
  );
  outer.bezierCurveTo(
    halfW * 0.28,
    height * 0.9,
    halfW,
    height * 0.78,
    halfW,
    springY
  );
  outer.lineTo(halfW, 0);
  outer.lineTo(halfW - thickness, 0);

  // Inner arch opening
  const inW = halfW - thickness;
  const inH = height - thickness * 1.15;
  outer.lineTo(inW, springY);
  outer.bezierCurveTo(
    inW,
    inH * 0.77,
    inW * 0.28,
    inH * 0.89,
    0,
    inH
  );
  outer.bezierCurveTo(
    -inW * 0.28,
    inH * 0.89,
    -inW,
    inH * 0.77,
    -inW,
    springY
  );
  outer.lineTo(-inW, 0);
  outer.closePath();
  return outer;
}

export const Sanctuary3DScene: React.FC<Sanctuary3DSceneProps> = ({ className = '' }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      const testCanvas = document.createElement('canvas');
      const ctx = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
      if (!ctx) {
        setWebglFailed(true);
        return;
      }
      ctx.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      setWebglFailed(true);
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();
    const isLowPower = isSoftwareGl || detectLowPowerDevice();
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 720;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#04150f');
    scene.fog = new THREE.FogExp2('#04150f', 0.042);

    const camera = new THREE.PerspectiveCamera(42, width / Math.max(1, height), 0.1, 60);
    camera.position.set(0, 0.35, 9.2);

    renderer = new THREE.WebGLRenderer({
      antialias: !isLowPower,
      powerPreference: isLowPower ? 'low-power' : 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isLowPower ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isLowPower;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Mandatory studio environment map for rich gold PBR reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Balanced warm/cool studio lighting rig
    const hemiLight = new THREE.HemisphereLight('#5cb891', '#03120c', 0.78);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#ffe8b6', 2.4);
    keyLight.position.set(5, 6, 7);
    if (!isLowPower) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 25;
      keyLight.shadow.camera.left = -6;
      keyLight.shadow.camera.right = 6;
      keyLight.shadow.camera.top = 6;
      keyLight.shadow.camera.bottom = -6;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#dfb15b', 1.45);
    rimLight.position.set(-6, 3, -5);
    scene.add(rimLight);

    const emeraldFill = new THREE.PointLight('#34d399', 2.8, 16, 1.5);
    emeraldFill.position.set(2.2, -1.6, 3.2);
    scene.add(emeraldFill);

    // Shared PBR materials
    const brushedGoldMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#e7bd66'),
      metalness: 0.94,
      roughness: 0.2,
      clearcoat: 0.45,
      clearcoatRoughness: 0.18,
      emissive: new THREE.Color('#4a3410'),
      emissiveIntensity: 0.22,
    });

    const champagneTrimMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#fce5a6'),
      metalness: 0.96,
      roughness: 0.14,
      clearcoat: 0.6,
      emissive: new THREE.Color('#704e14'),
      emissiveIntensity: 0.25,
    });

    const darkBronzeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#6f5629'),
      metalness: 0.85,
      roughness: 0.42,
    });

    const architecturalStoneMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#0c3325'),
      metalness: 0.18,
      roughness: 0.62,
      emissive: new THREE.Color('#061d14'),
      emissiveIntensity: 0.25,
    });

    const jewelGlowMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#fff2c6'),
      metalness: 0.2,
      roughness: 0.12,
      emissive: new THREE.Color('#f7cf73'),
      emissiveIntensity: 1.5,
    });

    // Track disposable geometries
    const geometries: THREE.BufferGeometry[] = [];
    const registerGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };

    // World pivot group positioned slightly right on wide screens to balance left hero copy
    const sanctuaryGroup = new THREE.Group();
    scene.add(sanctuaryGroup);

    const updateLayoutOffset = (w: number, h: number) => {
      const aspect = w / Math.max(1, h);
      if (aspect >= 1.2) {
        sanctuaryGroup.position.set(2.35, -0.15, 0);
        sanctuaryGroup.scale.setScalar(1.0);
      } else if (aspect >= 0.82) {
        sanctuaryGroup.position.set(1.3, -0.15, -0.5);
        sanctuaryGroup.scale.setScalar(0.86);
      } else {
        sanctuaryGroup.position.set(0, -0.25, -1.8);
        sanctuaryGroup.scale.setScalar(0.76);
      }
    };
    updateLayoutOffset(width, height);

    // 1. Multi-Part Islamic Mosque Archway Group (3+ distinct architectural layers)
    const archGroup = new THREE.Group();
    archGroup.position.set(0, -2.55, -1.2);
    sanctuaryGroup.add(archGroup);

    const outerArchShape = createIslamicArchShape(5.2, 5.25, 0.38);
    const outerArchGeo = registerGeo(
      new THREE.ExtrudeGeometry(outerArchShape, {
        depth: 0.36,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.04,
        bevelSegments: 3,
      })
    );
    outerArchGeo.translate(0, 0, -0.18);
    const outerArchMesh = new THREE.Mesh(outerArchGeo, architecturalStoneMat);
    archGroup.add(outerArchMesh);

    const goldArchTrimShape = createIslamicArchShape(4.62, 4.86, 0.11);
    const goldArchTrimGeo = registerGeo(
      new THREE.ExtrudeGeometry(goldArchTrimShape, {
        depth: 0.18,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.025,
        bevelSegments: 2,
      })
    );
    goldArchTrimGeo.translate(0, 0, 0.08);
    const goldArchTrimMesh = new THREE.Mesh(goldArchTrimGeo, brushedGoldMat);
    archGroup.add(goldArchTrimMesh);

    const innerRimShape = createIslamicArchShape(5.48, 5.5, 0.07);
    const innerRimGeo = registerGeo(
      new THREE.ExtrudeGeometry(innerRimShape, {
        depth: 0.14,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.015,
        bevelSegments: 2,
      })
    );
    innerRimGeo.translate(0, 0, -0.26);
    const innerRimMesh = new THREE.Mesh(innerRimGeo, darkBronzeMat);
    archGroup.add(innerRimMesh);

    // Paired turned columns flanking the arch using LatheGeometry
    const colProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.32, 0.0),
      new THREE.Vector2(0.32, 0.18),
      new THREE.Vector2(0.24, 0.32),
      new THREE.Vector2(0.19, 0.42),
      new THREE.Vector2(0.17, 2.2),
      new THREE.Vector2(0.24, 2.38),
      new THREE.Vector2(0.3, 2.52),
      new THREE.Vector2(0.22, 2.6),
      new THREE.Vector2(0.0, 2.6),
    ];
    const colGeo = registerGeo(new THREE.LatheGeometry(colProfile, isLowPower ? 14 : 24));
    [-2.42, 2.42].forEach((xPos) => {
      const colMesh = new THREE.Mesh(colGeo, architecturalStoneMat);
      colMesh.position.set(xPos, 0, 0.08);
      archGroup.add(colMesh);

      const bandGeo = registerGeo(new THREE.TorusGeometry(0.21, 0.028, 12, 24));
      const topBand = new THREE.Mesh(bandGeo, champagneTrimMat);
      topBand.rotation.x = Math.PI / 2;
      topBand.position.set(xPos, 2.32, 0.08);
      archGroup.add(topBand);

      const baseBand = new THREE.Mesh(bandGeo, brushedGoldMat);
      baseBand.rotation.x = Math.PI / 2;
      baseBand.position.set(xPos, 0.3, 0.08);
      archGroup.add(baseBand);
    });

    // Arch apex crown finial
    const apexStarGeo = registerGeo(createEightPointStarGeo(0.26, 0.06));
    const apexStar = new THREE.Mesh(apexStarGeo, champagneTrimMat);
    apexStar.position.set(0, 5.42, 0.08);
    archGroup.add(apexStar);

    // Subtle soft glowing emerald halo disc recessed behind the arch
    const glowSpriteTex = createGlowSpriteTexture();
    const haloMat = new THREE.SpriteMaterial({
      map: glowSpriteTex,
      color: new THREE.Color('#34d399'),
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const emeraldHalo = new THREE.Sprite(haloMat);
    emeraldHalo.scale.set(7.6, 7.6, 1);
    emeraldHalo.position.set(0, 2.6, -2.0);
    archGroup.add(emeraldHalo);

    const goldHaloMat = new THREE.SpriteMaterial({
      map: glowSpriteTex,
      color: new THREE.Color('#f4c76b'),
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const goldHalo = new THREE.Sprite(goldHaloMat);
    goldHalo.scale.set(4.6, 4.6, 1);
    goldHalo.position.set(0, 0.35, -0.35);
    sanctuaryGroup.add(goldHalo);

    // 2. Primary Composite 3D Golden Crescent Moon & Suspended Star (5+ parts)
    const buildCrescentAssembly = (scaleFactor: number): THREE.Group => {
      const group = new THREE.Group();

      const mainShape = createCrescentShape(1.42, 1.12, 0.5);
      const mainGeo = registerGeo(
        new THREE.ExtrudeGeometry(mainShape, {
          depth: 0.28,
          bevelEnabled: true,
          bevelThickness: 0.09,
          bevelSize: 0.06,
          bevelSegments: 5,
        })
      );
      mainGeo.center();
      const mainMesh = new THREE.Mesh(mainGeo, brushedGoldMat);
      mainMesh.rotation.z = -0.35;
      group.add(mainMesh);

      // Subtle inner champagne ridge crescent
      const ridgeShape = createCrescentShape(1.48, 1.38, 0.22);
      const ridgeGeo = registerGeo(
        new THREE.ExtrudeGeometry(ridgeShape, {
          depth: 0.08,
          bevelEnabled: true,
          bevelThickness: 0.02,
          bevelSize: 0.015,
          bevelSegments: 2,
        })
      );
      ridgeGeo.center();
      const ridgeMesh = new THREE.Mesh(ridgeGeo, champagneTrimMat);
      ridgeMesh.position.set(0.03, 0.02, 0.0);
      ridgeMesh.rotation.z = -0.35;
      group.add(ridgeMesh);

      // Delicate orbital halo ring
      const ringGeo = registerGeo(new THREE.TorusGeometry(1.78, 0.016, 12, 80));
      const ringMesh = new THREE.Mesh(ringGeo, darkBronzeMat);
      ringMesh.rotation.x = Math.PI * 0.38;
      ringMesh.rotation.y = Math.PI * 0.14;
      group.add(ringMesh);

      // Fine vertical suspension cord
      const cordGeo = registerGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.72, 12));
      const cordMesh = new THREE.Mesh(cordGeo, champagneTrimMat);
      cordMesh.position.set(0.42, 0.58, 0.04);
      group.add(cordMesh);

      // Hanging 8-pointed Rub el Hizb star + luminous jewel center
      const starGeo = registerGeo(createEightPointStarGeo(0.32, 0.07));
      const starMesh = new THREE.Mesh(starGeo, champagneTrimMat);
      starMesh.position.set(0.42, 0.18, 0.04);
      group.add(starMesh);

      const jewelGeo = registerGeo(new THREE.OctahedronGeometry(0.11, 1));
      const jewelMesh = new THREE.Mesh(jewelGeo, jewelGlowMat);
      jewelMesh.position.set(0.42, 0.18, 0.09);
      group.add(jewelMesh);

      group.scale.setScalar(scaleFactor);
      return group;
    };

    const heroCrescent = buildCrescentAssembly(1.0);
    heroCrescent.position.set(0, 0.52, 0.5);
    sanctuaryGroup.add(heroCrescent);

    // Secondary floating golden crescent moons at balanced depth planes
    const secondaryCrescentA = buildCrescentAssembly(0.38);
    secondaryCrescentA.position.set(-4.35, 1.85, -1.6);
    secondaryCrescentA.rotation.set(0.18, 0.55, 0.32);
    scene.add(secondaryCrescentA);

    const secondaryCrescentB = buildCrescentAssembly(0.28);
    secondaryCrescentB.position.set(4.65, 2.25, -2.5);
    secondaryCrescentB.rotation.set(-0.22, -0.5, -0.18);
    scene.add(secondaryCrescentB);

    // 2b. Stepped 3D Marble & Emerald Courtyard Plinth + Sculpted 3D Sanctuary Characters
    const terraceMaterials: THREE.Material[] = [];
    const registerMat = <T extends THREE.Material>(m: T): T => {
      terraceMaterials.push(m);
      return m;
    };

    const marbleCourtyardMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#234c3b'),
        metalness: 0.14,
        roughness: 0.42,
        emissive: new THREE.Color('#072116'),
        emissiveIntensity: 0.25,
      })
    );
    const terraceLowerGeo = registerGeo(new THREE.CylinderGeometry(3.45, 3.62, 0.22, isLowPower ? 24 : 40));
    const terraceLower = new THREE.Mesh(terraceLowerGeo, architecturalStoneMat);
    terraceLower.position.set(0, -2.66, -0.3);
    sanctuaryGroup.add(terraceLower);

    const terraceUpperGeo = registerGeo(new THREE.CylinderGeometry(3.05, 3.16, 0.14, isLowPower ? 24 : 40));
    const terraceUpper = new THREE.Mesh(terraceUpperGeo, marbleCourtyardMat);
    terraceUpper.position.set(0, -2.49, -0.3);
    sanctuaryGroup.add(terraceUpper);

    const terraceGoldRimGeo = registerGeo(new THREE.TorusGeometry(3.08, 0.025, 10, isLowPower ? 28 : 56));
    const terraceGoldRim = new THREE.Mesh(terraceGoldRimGeo, brushedGoldMat);
    terraceGoldRim.rotation.x = Math.PI / 2;
    terraceGoldRim.position.set(0, -2.43, -0.3);
    sanctuaryGroup.add(terraceGoldRim);

    const terraceGroundY = -2.42;

    // Shared geometries for sculpted 3D courtyard figures (bottom-center pivoted at y = 0!)
    const robeProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.24, 0.0),
      new THREE.Vector2(0.21, 0.26),
      new THREE.Vector2(0.15, 0.62),
      new THREE.Vector2(0.17, 0.88),
      new THREE.Vector2(0.12, 1.0),
      new THREE.Vector2(0.06, 1.05),
      new THREE.Vector2(0.0, 1.05),
    ];
    const figRobeGeo = registerGeo(new THREE.LatheGeometry(robeProfile, isLowPower ? 12 : 20));
    const figHeadGeo = registerGeo(new THREE.SphereGeometry(0.125, isLowPower ? 12 : 18, isLowPower ? 10 : 14));
    const figKufiGeo = registerGeo(new THREE.CylinderGeometry(0.115, 0.122, 0.075, isLowPower ? 12 : 18));
    const figHijabGeo = registerGeo(new THREE.SphereGeometry(0.145, isLowPower ? 12 : 18, isLowPower ? 10 : 14));
    const figSashGeo = registerGeo(new THREE.TorusGeometry(0.135, 0.024, 8, 18));
    const figLanternGeo = registerGeo(new THREE.OctahedronGeometry(0.065, 0));
    const figLanternCapGeo = registerGeo(new THREE.ConeGeometry(0.065, 0.055, 6));
    const figArmGeo = registerGeo(new THREE.CapsuleGeometry(0.042, 0.22, 4, 8));
    const figShadowGeo = registerGeo(new THREE.CircleGeometry(0.28, 16));
    const figShadowMat = registerMat(
      new THREE.MeshBasicMaterial({
        color: new THREE.Color('#000000'),
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      })
    );
    const skinMatWarm = registerMat(
      new THREE.MeshStandardMaterial({ color: new THREE.Color('#d29a72'), roughness: 0.72, metalness: 0.04 })
    );
    const skinMatDeep = registerMat(
      new THREE.MeshStandardMaterial({ color: new THREE.Color('#9c6846'), roughness: 0.74, metalness: 0.04 })
    );

    interface AnimatedFigure3D {
      group: THREE.Group;
      baseY: number;
      baseRotY: number;
      phase: number;
      lanternSprite?: THREE.Sprite;
    }
    const courtyardFigures: AnimatedFigure3D[] = [];

    const buildSanctuaryFigure = (cfg: {
      x: number;
      z: number;
      scale: number;
      rotY: number;
      robeColor: string;
      trimColor: string;
      headwear: 'kufi' | 'hijab';
      headwearColor: string;
      skin: 'warm' | 'deep';
      hasLantern?: boolean;
      phase: number;
    }): AnimatedFigure3D => {
      const fig = new THREE.Group();
      fig.position.set(cfg.x, terraceGroundY, cfg.z);
      fig.rotation.y = cfg.rotY;
      fig.scale.setScalar(cfg.scale);

      const robeMat = registerMat(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(cfg.robeColor),
          roughness: 0.78,
          metalness: 0.06,
        })
      );
      const trimMat = registerMat(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(cfg.trimColor),
          roughness: 0.28,
          metalness: 0.72,
        })
      );
      const headwearMat = registerMat(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(cfg.headwearColor),
          roughness: 0.7,
          metalness: 0.08,
        })
      );

      // Ground contact shadow
      const sh = new THREE.Mesh(figShadowGeo, figShadowMat);
      sh.rotation.x = -Math.PI / 2;
      sh.position.y = 0.012;
      fig.add(sh);

      // Sculpted LatheGeometry robe body
      const robe = new THREE.Mesh(figRobeGeo, robeMat);
      fig.add(robe);

      // Metallic gold collar/shoulder trim sash
      const sash = new THREE.Mesh(figSashGeo, trimMat);
      sash.rotation.x = Math.PI / 2;
      sash.position.y = 0.96;
      fig.add(sash);

      // Head
      const head = new THREE.Mesh(figHeadGeo, cfg.skin === 'warm' ? skinMatWarm : skinMatDeep);
      head.position.set(0, 1.16, 0);
      fig.add(head);

      // Modest headwear (kufi OR sculpted draped hijab)
      if (cfg.headwear === 'kufi') {
        const kufi = new THREE.Mesh(figKufiGeo, headwearMat);
        kufi.position.set(0, 1.25, 0);
        fig.add(kufi);
      } else {
        const hijab = new THREE.Mesh(figHijabGeo, headwearMat);
        hijab.scale.set(1.06, 1.12, 1.12);
        hijab.position.set(0, 1.17, -0.025);
        fig.add(hijab);
        const drape = new THREE.Mesh(figArmGeo, headwearMat);
        drape.scale.set(1.65, 0.9, 1.1);
        drape.position.set(0, 0.99, -0.06);
        fig.add(drape);
      }

      // Arms
      const leftArm = new THREE.Mesh(figArmGeo, robeMat);
      leftArm.position.set(-0.2, 0.84, 0.02);
      leftArm.rotation.z = 0.22;
      fig.add(leftArm);

      const rightArm = new THREE.Mesh(figArmGeo, robeMat);
      rightArm.position.set(0.2, 0.86, cfg.hasLantern ? 0.14 : 0.02);
      rightArm.rotation.x = cfg.hasLantern ? -0.95 : 0;
      rightArm.rotation.z = cfg.hasLantern ? -0.1 : -0.22;
      fig.add(rightArm);

      let lanternSprite: THREE.Sprite | undefined;
      if (cfg.hasLantern) {
        const lg = new THREE.Group();
        lg.position.set(0.23, 0.86, 0.34);
        const glass = new THREE.Mesh(figLanternGeo, jewelGlowMat);
        const cap = new THREE.Mesh(figLanternCapGeo, brushedGoldMat);
        cap.position.y = 0.07;
        lg.add(glass, cap);
        const lSpriteMat = registerMat(
          new THREE.SpriteMaterial({
            map: glowSpriteTex,
            color: new THREE.Color('#fce09b'),
            transparent: true,
            opacity: 0.72,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        lanternSprite = new THREE.Sprite(lSpriteMat);
        lanternSprite.scale.set(0.55, 0.55, 1);
        lg.add(lanternSprite);
        fig.add(lg);
      }

      sanctuaryGroup.add(fig);
      return { group: fig, baseY: terraceGroundY, baseRotY: cfg.rotY, phase: cfg.phase, lanternSprite };
    };

    // 4 harmonious stylized 3D believers welcoming visitors on the sanctuary terrace
    courtyardFigures.push(
      buildSanctuaryFigure({
        x: -1.35,
        z: 0.58,
        scale: 1.04,
        rotY: 0.52,
        robeColor: '#f2ead6',
        trimColor: '#e5bd67',
        headwear: 'kufi',
        headwearColor: '#faf6ec',
        skin: 'warm',
        hasLantern: true,
        phase: 0.0,
      }),
      buildSanctuaryFigure({
        x: -0.68,
        z: 0.96,
        scale: 0.68,
        rotY: 0.35,
        robeColor: '#1f7a62',
        trimColor: '#fce09b',
        headwear: 'kufi',
        headwearColor: '#fce09b',
        skin: 'warm',
        phase: 1.4,
      }),
      buildSanctuaryFigure({
        x: 1.32,
        z: 0.52,
        scale: 0.98,
        rotY: -0.48,
        robeColor: '#185442',
        trimColor: '#e5bd67',
        headwear: 'hijab',
        headwearColor: '#c9888c',
        skin: 'warm',
        phase: 2.3,
      }),
      buildSanctuaryFigure({
        x: 0.72,
        z: -0.35,
        scale: 1.0,
        rotY: -0.25,
        robeColor: '#21445c',
        trimColor: '#e5bd67',
        headwear: 'kufi',
        headwearColor: '#ede6d6',
        skin: 'deep',
        hasLantern: true,
        phase: 3.6,
      })
    );

    // 2 sculpted 3D brass courtyard pedestal lanterns flanking the terrace
    const pedPostGeo = registerGeo(new THREE.CylinderGeometry(0.055, 0.095, 1.35, 12));
    const pedBaseGeo = registerGeo(new THREE.CylinderGeometry(0.18, 0.22, 0.14, 12));
    [-2.18, 2.18].forEach((lx) => {
      const ped = new THREE.Group();
      ped.position.set(lx, terraceGroundY, 0.95);
      const base = new THREE.Mesh(pedBaseGeo, darkBronzeMat);
      base.position.y = 0.07;
      const post = new THREE.Mesh(pedPostGeo, darkBronzeMat);
      post.position.y = 0.78;
      const bulb = new THREE.Mesh(figLanternGeo, jewelGlowMat);
      bulb.scale.setScalar(1.45);
      bulb.position.y = 1.54;
      const cap = new THREE.Mesh(figLanternCapGeo, brushedGoldMat);
      cap.scale.setScalar(1.65);
      cap.position.y = 1.66;
      const glowSpMat = registerMat(
        new THREE.SpriteMaterial({
          map: glowSpriteTex,
          color: new THREE.Color('#ffd980'),
          transparent: true,
          opacity: 0.65,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      const glowSp = new THREE.Sprite(glowSpMat);
      glowSp.scale.set(1.15, 1.15, 1);
      glowSp.position.y = 1.54;
      ped.add(base, post, bulb, cap, glowSp);
      sanctuaryGroup.add(ped);
    });

    // 4 graceful gliding 3D doves orbiting gently around the archway!
    const doveBodyGeo = registerGeo(new THREE.ConeGeometry(0.055, 0.22, 6));
    doveBodyGeo.rotateX(Math.PI / 2);
    const doveWingGeo = registerGeo(new THREE.BoxGeometry(0.24, 0.014, 0.085));
    const doveMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#faf6eb'),
        roughness: 0.55,
        metalness: 0.08,
        emissive: new THREE.Color('#5a4b2c'),
        emissiveIntensity: 0.28,
      })
    );
    const doves: Array<{
      group: THREE.Group;
      wingL: THREE.Mesh;
      wingR: THREE.Mesh;
      radiusX: number;
      radiusZ: number;
      baseY: number;
      speed: number;
      phase: number;
    }> = [];
    for (let d = 0; d < 4; d++) {
      const dg = new THREE.Group();
      const body = new THREE.Mesh(doveBodyGeo, doveMat);
      const wingL = new THREE.Mesh(doveWingGeo, doveMat);
      wingL.position.set(-0.12, 0.01, 0);
      const wingR = new THREE.Mesh(doveWingGeo, doveMat);
      wingR.position.set(0.12, 0.01, 0);
      dg.add(body, wingL, wingR);
      sanctuaryGroup.add(dg);
      doves.push({
        group: dg,
        wingL,
        wingR,
        radiusX: 2.3 + (d % 2) * 0.75,
        radiusZ: 1.4 + d * 0.25,
        baseY: 1.85 + d * 0.32,
        speed: 0.34 + d * 0.05,
        phase: (d / 4) * Math.PI * 2,
      });
    }

    // 3. Instanced Floating 8-Pointed Golden Stars (tuned for low-end mobile)
    const starCount = isLowPower ? 14 : 28;
    const starInstGeo = registerGeo(createEightPointStarGeo(0.14, 0.03));
    const starInstMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#fce5a6'),
      metalness: 0.9,
      roughness: 0.18,
      emissive: new THREE.Color('#e8b85a'),
      emissiveIntensity: 0.65,
    });
    const instancedStars = new THREE.InstancedMesh(starInstGeo, starInstMat, starCount);
    const starData: Array<{
      x: number;
      y: number;
      z: number;
      scale: number;
      speed: number;
      phase: number;
    }> = [];
    for (let i = 0; i < starCount; i++) {
      const spreadX = (Math.random() - 0.5) * 14;
      const spreadY = (Math.random() - 0.42) * 7.2;
      const spreadZ = -1.2 - Math.random() * 6.5;
      const sc = 0.55 + Math.random() * 0.9;
      starData.push({
        x: spreadX,
        y: spreadY,
        z: spreadZ,
        scale: sc,
        speed: 0.4 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
      });
      _dummy.position.set(spreadX, spreadY, spreadZ);
      _dummy.scale.setScalar(sc);
      _dummy.rotation.set(0, Math.random() * Math.PI, Math.random() * 0.4);
      _dummy.updateMatrix();
      instancedStars.setMatrixAt(i, _dummy.matrix);
      _color.setHSL(0.11 + (Math.random() - 0.5) * 0.02, 0.85, 0.78 + Math.random() * 0.15);
      instancedStars.setColorAt(i, _color);
    }
    instancedStars.instanceMatrix.needsUpdate = true;
    if (instancedStars.instanceColor) instancedStars.instanceColor.needsUpdate = true;
    instancedStars.frustumCulled = false;
    instancedStars.computeBoundingSphere();
    scene.add(instancedStars);

    // 4. Atmospheric Drifting Golden Particles (tuned for low-end mobile)
    const particleCount = isLowPower ? 90 : 240;
    const pPositions = new Float32Array(particleCount * 3);
    const pSpeeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 16;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 9.5;
      pPositions[i * 3 + 2] = -4.5 + Math.random() * 9.0;
      pSpeeds[i] = 0.08 + Math.random() * 0.18;
    }
    const pGeo = registerGeo(new THREE.BufferGeometry());
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.14,
      map: glowSpriteTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: new THREE.Color('#f7d88b'),
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Mouse / pointer parallax state (smoothly damped inside tick)
    const pointer = { targetX: 0, targetY: 0, currentX: 0, currentY: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 720;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isLowPower ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      updateLayoutOffset(w, h);
    };
    window.addEventListener('resize', onResize);

    // Loop management respecting software WebGL & reduced motion
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush?.();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync?.(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.ALREADY_SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync?.(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const renderFrame = (elapsed: number, delta: number) => {
      const safeDelta = Math.min(delta, 0.05);

      pointer.currentX = THREE.MathUtils.damp(pointer.currentX, pointer.targetX, 3.2, safeDelta);
      pointer.currentY = THREE.MathUtils.damp(pointer.currentY, pointer.targetY, 3.2, safeDelta);

      camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.currentX * 0.42, 3, safeDelta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.35 - pointer.currentY * 0.28, 3, safeDelta);
      camera.lookAt(0, 0.1, 0);

      // Primary crescent serene hover & slow noble rotation
      heroCrescent.position.y = 0.52 + Math.sin(elapsed * 0.85) * 0.16;
      heroCrescent.rotation.y = Math.sin(elapsed * 0.38) * 0.32 + pointer.currentX * 0.25;
      heroCrescent.rotation.x = Math.sin(elapsed * 0.26) * 0.06 + pointer.currentY * 0.08;

      // Secondary floating crescents
      secondaryCrescentA.position.y = 1.85 + Math.sin(elapsed * 0.72 + 1.2) * 0.18;
      secondaryCrescentA.rotation.y = 0.55 + Math.sin(elapsed * 0.35) * 0.22;
      secondaryCrescentB.position.y = 2.25 + Math.cos(elapsed * 0.65 + 0.5) * 0.16;
      secondaryCrescentB.rotation.y = -0.5 + Math.cos(elapsed * 0.31) * 0.2;

      // Subtle star shimmer
      for (let i = 0; i < starCount; i++) {
        const s = starData[i];
        const pulse = 0.82 + 0.28 * Math.sin(elapsed * s.speed + s.phase);
        _dummy.position.set(s.x, s.y + Math.sin(elapsed * 0.35 + s.phase) * 0.12, s.z);
        _dummy.rotation.set(0, elapsed * 0.25 * s.speed, Math.sin(elapsed * 0.4 + s.phase) * 0.15);
        _dummy.scale.setScalar(s.scale * pulse);
        _dummy.updateMatrix();
        instancedStars.setMatrixAt(i, _dummy.matrix);
      }
      instancedStars.instanceMatrix.needsUpdate = true;

      // Gentle upward golden particle drift
      const posAttr = pGeo.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        arr[i * 3 + 1] += pSpeeds[i] * safeDelta;
        arr[i * 3] += Math.sin(elapsed * 0.4 + i) * 0.002;
        if (arr[i * 3 + 1] > 4.9) {
          arr[i * 3 + 1] = -4.9;
        }
      }
      posAttr.needsUpdate = true;

      goldHalo.material.opacity = 0.28 + Math.sin(elapsed * 1.1) * 0.05;

      // Subtle living breathing & lantern sway on 3D courtyard figures
      for (let i = 0; i < courtyardFigures.length; i++) {
        const cf = courtyardFigures[i];
        cf.group.position.y = cf.baseY + Math.sin(elapsed * 1.5 + cf.phase) * 0.018;
        cf.group.rotation.y = cf.baseRotY + Math.sin(elapsed * 0.6 + cf.phase) * 0.08;
        if (cf.lanternSprite) {
          cf.lanternSprite.material.opacity = 0.62 + Math.sin(elapsed * 3.4 + cf.phase) * 0.14;
        }
      }

      // Graceful gliding 3D doves orbiting gently around the mosque archway
      for (let d = 0; d < doves.length; d++) {
        const dv = doves[d];
        const ang = elapsed * dv.speed + dv.phase;
        const nx = Math.cos(ang) * dv.radiusX;
        const nz = Math.sin(ang) * dv.radiusZ - 0.5;
        const ny = dv.baseY + Math.sin(elapsed * 1.4 + dv.phase) * 0.24;
        dv.group.position.set(nx, ny, nz);
        dv.group.rotation.y = -ang;
        const flap = Math.sin(elapsed * 6.5 + dv.phase * 2) * 0.45;
        dv.wingL.rotation.z = flap;
        dv.wingR.rotation.z = -flap;
      }

      renderer.render(scene, camera);
    };

    let isInViewport = true;
    let isPageVisible = typeof document !== 'undefined' ? document.visibilityState === 'visible' : true;
    let isLoopRunning = false;

    const tick = () => {
      if (disposed || !isInViewport || !isPageVisible) {
        isLoopRunning = false;
        return;
      }
      isLoopRunning = true;
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();
      renderFrame(elapsed, delta);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const resumeLoopIfNeeded = () => {
      if (!prefersReducedMotion && !disposed && isInViewport && isPageVisible && !isLoopRunning) {
        clock.getDelta();
        tick();
      }
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const visible = entries.some((entry) => entry.isIntersecting);
              isInViewport = visible;
              if (visible) resumeLoopIfNeeded();
            },
            { threshold: 0.05 }
          )
        : null;
    observer?.observe(container);

    const onVisibilityChange = () => {
      isPageVisible = document.visibilityState === 'visible';
      if (isPageVisible) resumeLoopIfNeeded();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (prefersReducedMotion) {
      renderFrame(0, 0.016);
    } else {
      tick();
    }

    return () => {
      disposed = true;
      observer?.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      geometries.forEach((g) => g.dispose());
      terraceMaterials.forEach((m) => m.dispose());
      brushedGoldMat.dispose();
      champagneTrimMat.dispose();
      darkBronzeMat.dispose();
      architecturalStoneMat.dispose();
      jewelGlowMat.dispose();
      starInstMat.dispose();
      pMat.dispose();
      haloMat.dispose();
      goldHaloMat.dispose();
      glowSpriteTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div
        className={`pointer-events-none bg-gradient-to-b from-[#041811] via-[#062218] to-[#03100b] ${className}`}
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      ref={mountRef}
      className={`pointer-events-none select-none overflow-hidden ${className}`}
      aria-hidden="true"
    />
  );
};
