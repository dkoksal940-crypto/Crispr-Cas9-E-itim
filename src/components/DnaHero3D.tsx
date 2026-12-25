import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface DnaHero3DProps {
  highlightTarget?: boolean;
  showCas9?: boolean;
  className?: string;
}

const _vec3 = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function DnaHero3D({
  highlightTarget = true,
  showCas9 = true,
  className = '',
}: DnaHero3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const propsRef = useRef({ highlightTarget, showCas9 });

  useEffect(() => {
    propsRef.current = { highlightTarget, showCas9 };
  }, [highlightTarget, showCas9]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x061021, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x061021, 0.048);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    const updateCameraDistance = (aspect: number) => {
      // Portrait / vertical screens pull camera slightly further back so full helix fits cleanly
      const baseZ = aspect < 0.85 ? 16.5 : aspect < 1.2 ? 14.5 : 12.6;
      camera.position.set(0, 0.4, baseZ);
    };
    updateCameraDistance(width / height);

    // 3-point balanced studio lighting (warm key + cool hemisphere + violet rim)
    const hemi = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.2);
    keyLight.position.set(8, 10, 10);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x22d3ee, 1.5);
    rimLight.position.set(-9, 3, -6);
    scene.add(rimLight);

    const violetBack = new THREE.PointLight(0x8b5cf6, 18, 28, 1.6);
    violetBack.position.set(4, -5, -4);
    scene.add(violetBack);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const dnaGroup = new THREE.Group();
    dnaGroup.rotation.z = -0.22;
    scene.add(dnaGroup);

    // Helix parameters
    const turns = 2.6;
    const helixHeight = 11.4;
    const radius = 1.65;
    const rungCount = 30;

    const strand1Pts: THREE.Vector3[] = [];
    const strand2Pts: THREE.Vector3[] = [];
    const curveSamples = 140;

    for (let i = 0; i <= curveSamples; i++) {
      const t = i / curveSamples;
      const angle = t * Math.PI * 2 * turns;
      const y = (t - 0.5) * helixHeight;
      strand1Pts.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
      strand2Pts.push(
        new THREE.Vector3(Math.cos(angle + Math.PI) * radius, y, Math.sin(angle + Math.PI) * radius)
      );
    }

    const curve1 = new THREE.CatmullRomCurve3(strand1Pts);
    const curve2 = new THREE.CatmullRomCurve3(strand2Pts);

    const backboneMat1 = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        roughness: 0.24,
        metalness: 0.58,
        clearcoat: 0.8,
        clearcoatRoughness: 0.2,
      })
    );
    const backboneMat2 = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x818cf8,
        roughness: 0.26,
        metalness: 0.55,
        clearcoat: 0.8,
        clearcoatRoughness: 0.22,
      })
    );

    const tube1 = track(new THREE.TubeGeometry(curve1, 140, 0.145, 16, false));
    const tube2 = track(new THREE.TubeGeometry(curve2, 140, 0.145, 16, false));
    dnaGroup.add(new THREE.Mesh(tube1, backboneMat1));
    dnaGroup.add(new THREE.Mesh(tube2, backboneMat2));

    // Shared geometries & materials for composite base pairs
    const baseCylGeo = track(new THREE.CylinderGeometry(0.068, 0.068, 1, 14));
    baseCylGeo.rotateZ(Math.PI / 2);
    const nodeGeo = track(new THREE.SphereGeometry(0.185, 16, 16));
    const bondGeo = track(new THREE.SphereGeometry(0.075, 12, 12));

    const matA = track(new THREE.MeshStandardMaterial({ color: 0x22d3ee, roughness: 0.35, metalness: 0.15 }));
    const matT = track(new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.35, metalness: 0.15 }));
    const matG = track(new THREE.MeshStandardMaterial({ color: 0xa78bfa, roughness: 0.35, metalness: 0.2 }));
    const matC = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.42, metalness: 0.08 }));
    const matTarget = track(
      new THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        emissive: 0xe11d48,
        emissiveIntensity: 0.65,
        roughness: 0.28,
        metalness: 0.22,
      })
    );
    const matPam = track(
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.55,
        roughness: 0.25,
        metalness: 0.45,
      })
    );
    const matBond = track(
      new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.25,
        roughness: 0.3,
        metalness: 0.1,
      })
    );
    const matPhos1 = track(new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.22, metalness: 0.72 }));
    const matPhos2 = track(new THREE.MeshStandardMaterial({ color: 0xc4b5fd, roughness: 0.22, metalness: 0.72 }));

    const targetRungMeshes: THREE.Mesh[] = [];
    const targetOriginalMats: THREE.Material[] = [];

    for (let i = 0; i < rungCount; i++) {
      const t = (i + 0.5) / rungCount;
      const p1 = curve1.getPointAt(t);
      const p2 = curve2.getPointAt(t);

      // Phosphate nodes on outer backbones
      const s1 = new THREE.Mesh(nodeGeo, matPhos1);
      s1.position.copy(p1);
      dnaGroup.add(s1);

      const s2 = new THREE.Mesh(nodeGeo, matPhos2);
      s2.position.copy(p2);
      dnaGroup.add(s2);

      // Base pair sticks
      const dir = _vec3.subVectors(p2, p1);
      const len = dir.length();
      const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);

      const rungGroup = new THREE.Group();
      rungGroup.position.copy(mid);
      const q = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(1, 0, 0),
        dir.clone().normalize()
      );
      rungGroup.quaternion.copy(q);

      const isTarget = i >= 12 && i <= 17;
      const isPam = i === 18 || i === 19;
      const pairEven = i % 2 === 0;
      const origLeft = pairEven ? matA : matG;
      const origRight = pairEven ? matT : matC;

      const leftMat = isPam ? matPam : isTarget && highlightTarget ? matTarget : origLeft;
      const rightMat = isPam ? matPam : isTarget && highlightTarget ? matTarget : origRight;

      const halfLen = len * 0.44;
      const leftMesh = new THREE.Mesh(baseCylGeo, leftMat);
      leftMesh.scale.set(halfLen, 1, 1);
      leftMesh.position.x = -len * 0.255;
      rungGroup.add(leftMesh);

      const rightMesh = new THREE.Mesh(baseCylGeo, rightMat);
      rightMesh.scale.set(halfLen, 1, 1);
      rightMesh.position.x = len * 0.255;
      rungGroup.add(rightMesh);

      const bondMesh = new THREE.Mesh(bondGeo, isTarget ? matTarget : matBond);
      rungGroup.add(bondMesh);

      if (isTarget) {
        targetRungMeshes.push(leftMesh, rightMesh);
        targetOriginalMats.push(origLeft, origRight);
      }

      dnaGroup.add(rungGroup);
    }

    // Composite Cas9 + gRNA complex approaching target gene region
    const cas9Group = new THREE.Group();
    const cas9LobeGeo = track(new THREE.SphereGeometry(0.95, 24, 24));
    const cas9ShellMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x7c3aed,
        roughness: 0.32,
        metalness: 0.25,
        transparent: true,
        opacity: 0.62,
        clearcoat: 0.9,
      })
    );
    const cas9AccentMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xa78bfa,
        roughness: 0.22,
        metalness: 0.68,
      })
    );

    const lobeA = new THREE.Mesh(cas9LobeGeo, cas9ShellMat);
    lobeA.scale.set(1.25, 0.88, 1.05);
    lobeA.position.set(0.3, 0.62, 0.2);
    cas9Group.add(lobeA);

    const lobeB = new THREE.Mesh(cas9LobeGeo, cas9ShellMat);
    lobeB.scale.set(1.18, 0.82, 0.98);
    lobeB.position.set(0.25, -0.58, 0.1);
    cas9Group.add(lobeB);

    const ringGeo = track(new THREE.TorusGeometry(0.9, 0.08, 16, 48));
    const ringMesh = new THREE.Mesh(ringGeo, cas9AccentMat);
    ringMesh.rotation.y = Math.PI / 2;
    ringMesh.position.set(-0.32, 0.04, 0.15);
    cas9Group.add(ringMesh);

    // Guide RNA glowing turquoise ribbon winding into Cas9
    const grnaCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.35, -0.45, 0.7),
      new THREE.Vector3(-0.7, -0.1, 0.88),
      new THREE.Vector3(-0.1, 0.18, 0.7),
      new THREE.Vector3(0.75, 0.35, 0.95),
      new THREE.Vector3(1.45, 0.85, 0.55),
    ]);
    const grnaGeo = track(new THREE.TubeGeometry(grnaCurve, 48, 0.085, 12, false));
    const grnaMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x2dd4bf,
        emissive: 0x06b6d4,
        emissiveIntensity: 0.55,
        roughness: 0.28,
        metalness: 0.2,
      })
    );
    cas9Group.add(new THREE.Mesh(grnaGeo, grnaMat));

    cas9Group.position.set(2.35, 0.12, 0.75);
    dnaGroup.add(cas9Group);

    // Floating background molecular particles using InstancedMesh
    const particleCount = 64;
    const particleGeo = track(new THREE.SphereGeometry(0.06, 8, 8));
    const particleMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.42,
      })
    );
    const particles = new THREE.InstancedMesh(particleGeo, particleMat, particleCount);
    particles.frustumCulled = false;

    const particleSeeds = Array.from({ length: particleCount }, (_, idx) => {
      const a = (idx * 2.39996) % (Math.PI * 2);
      const r = 3.8 + ((idx * 17) % 100) / 15;
      const y = (((idx * 37) % 100) / 100 - 0.5) * 14;
      const s = 0.55 + ((idx * 13) % 100) / 110;
      return { angle: a, radius: r, y, scale: s, speed: 0.08 + ((idx * 7) % 10) * 0.015 };
    });

    const colorTmp = new THREE.Color();
    for (let i = 0; i < particleCount; i++) {
      _vec3.set(
        Math.cos(particleSeeds[i].angle) * particleSeeds[i].radius,
        particleSeeds[i].y,
        Math.sin(particleSeeds[i].angle) * particleSeeds[i].radius - 2.5
      );
      _scale.setScalar(particleSeeds[i].scale);
      _mat4.compose(_vec3, _quat, _scale);
      particles.setMatrixAt(i, _mat4);
      colorTmp.setHex(i % 3 === 0 ? 0x22d3ee : i % 3 === 1 ? 0x818cf8 : 0xe0f2fe);
      particles.setColorAt(i, colorTmp);
    }
    particles.instanceMatrix.needsUpdate = true;
    if (particles.instanceColor) particles.instanceColor.needsUpdate = true;
    scene.add(particles);

    // Pointer parallax state
    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      updateCameraDistance(camera.aspect);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let frameId = 0;
    let disposed = false;
    const startTime = performance.now();
    let lastTime = startTime;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsed = (now - startTime) / 1000;

      // Smooth helix rotation + gentle pointer parallax
      dnaGroup.rotation.y += dt * 0.28;
      const targetRotX = THREE.MathUtils.clamp(pointerY * 0.14, -0.22, 0.22);
      const targetRotZ = -0.22 + THREE.MathUtils.clamp(-pointerX * 0.1, -0.14, 0.14);
      dnaGroup.rotation.x = THREE.MathUtils.damp(dnaGroup.rotation.x, targetRotX, 4, dt);
      dnaGroup.rotation.z = THREE.MathUtils.damp(dnaGroup.rotation.z, targetRotZ, 4, dt);

      // Cas9 breathing hover around the target segment
      const { highlightTarget: showRed, showCas9: casVisible } = propsRef.current;
      cas9Group.visible = casVisible;
      cas9Group.position.x = THREE.MathUtils.damp(
        cas9Group.position.x,
        2.15 + Math.sin(elapsed * 1.1) * 0.28,
        5,
        dt
      );
      cas9Group.position.y = 0.05 + Math.cos(elapsed * 0.9) * 0.18;

      for (let i = 0; i < targetRungMeshes.length; i++) {
        const desired = showRed ? matTarget : targetOriginalMats[i];
        if (targetRungMeshes[i].material !== desired) {
          targetRungMeshes[i].material = desired;
        }
      }

      // Drift ambient particles
      for (let i = 0; i < particleCount; i++) {
        const p = particleSeeds[i];
        const ang = p.angle + elapsed * p.speed;
        _vec3.set(
          Math.cos(ang) * p.radius,
          p.y + Math.sin(elapsed * 0.6 + i) * 0.35,
          Math.sin(ang) * p.radius - 2.5
        );
        _scale.setScalar(p.scale);
        _mat4.compose(_vec3, _quat, _scale);
        particles.setMatrixAt(i, _mat4);
      }
      particles.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      resizeObserver.disconnect();
      disposables.forEach((d) => d.dispose());
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className={`w-full h-full ${className}`} aria-hidden="true" />;
}
