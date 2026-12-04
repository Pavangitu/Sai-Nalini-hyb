import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MemoryItem } from '../data/memories';

export type ModelPresetId = 'photo-cube' | 'rose-heart' | 'floral-bloom' | 'spiral-tower';

interface ThreeViewportHandle {
  group: THREE.Group;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  disposeEnv: () => void;
}

/**
 * Applies aspect-preserving center-crop UV scaling to a Three.js texture on a square face.
 * @param {THREE.Texture} texture - Loaded image texture.
 * @param {number} targetAspect - Target face width/height ratio (default 1 for square).
 * @returns {void}
 */
function applyCoverTextureUV(texture: THREE.Texture, targetAspect = 1): void {
  const image = texture.image as { width?: number; height?: number } | undefined;
  if (!image?.width || !image?.height) return;
  const imgAspect = image.width / image.height;
  if (imgAspect > targetAspect) {
    const scale = targetAspect / imgAspect;
    texture.repeat.set(scale, 1);
    texture.offset.set((1 - scale) / 2, 0);
  } else if (imgAspect < targetAspect) {
    const scale = imgAspect / targetAspect;
    texture.repeat.set(1, scale);
    texture.offset.set(0, (1 - scale) / 2);
  }
  texture.needsUpdate = true;
}

/**
 * Recursively disposes geometries, materials, and textures within a Three.js object tree.
 * @param {THREE.Object3D} root - Root object whose GPU resources should be released.
 * @returns {void}
 */
function disposeObjectTree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Line) {
      obj.geometry.dispose();
      const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of materials) {
        if (!mat) continue;
        const std = mat as THREE.MeshStandardMaterial;
        if (std.map) std.map.dispose();
        mat.dispose();
      }
    }
  });
}

/**
 * Creates a standard Three.js studio lighting rig matching the rose-gold and champagne palette.
 * @param {THREE.Scene} scene - Target Three.js scene.
 * @returns {void}
 */
function addStudioLights(scene: THREE.Scene): void {
  const hemi = new THREE.HemisphereLight(0xfff7f4, 0xf2cfd5, 1.25);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff4ec, 2.1);
  keyLight.position.set(4, 6, 5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xffdce2, 1.5);
  rimLight.position.set(-5, 3, -4);
  scene.add(rimLight);

  const warmFill = new THREE.PointLight(0xe8c382, 1.6, 14);
  warmFill.position.set(0, -2.5, 3.5);
  scene.add(warmFill);
}

/**
 * Initializes a responsive, pointer-draggable Three.js viewport inside a container element.
 * @param {HTMLElement} container - DOM element that hosts the WebGL canvas.
 * @param {number} cameraZ - Initial camera Z distance.
 * @returns {ThreeViewportHandle | null} Viewport handle or null if WebGL initialization fails.
 */
function initThreeViewport(container: HTMLElement, cameraZ: number): ThreeViewportHandle | null {
  try {
    const width = Math.max(container.clientWidth, 240);
    const height = Math.max(container.clientHeight, 240);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.35, cameraZ);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envScene = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(envScene, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.85;
    envScene.dispose();

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    addStudioLights(scene);

    const group = new THREE.Group();
    scene.add(group);

    const disposeEnv = () => {
      envTarget.dispose();
      pmremGenerator.dispose();
    };

    return { group, scene, camera, renderer, disposeEnv };
  } catch {
    return null;
  }
}

/**
 * Builds an extruded, smoothly beveled 3D heart geometry centered at the origin.
 * @param {number} scale - Uniform scale factor for the heart geometry.
 * @returns {THREE.ExtrudeGeometry} Centered 3D heart geometry.
 */
function createHeartGeometry(scale = 0.06): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 5);
  shape.bezierCurveTo(0, 5, -5, 10, -10, 10);
  shape.bezierCurveTo(-17, 10, -17, 0, -17, 0);
  shape.bezierCurveTo(-17, -7, -10, -13, 0, -19);
  shape.bezierCurveTo(10, -13, 17, -7, 17, 0);
  shape.bezierCurveTo(17, 0, 17, 10, 10, 10);
  shape.bezierCurveTo(5, 10, 0, 5, 0, 5);

  const geom = new THREE.ExtrudeGeometry(shape, {
    curveSegments: 36,
    depth: 2.2,
    bevelEnabled: true,
    bevelSegments: 10,
    steps: 2,
    bevelSize: 1.6,
    bevelThickness: 1.6,
  });
  geom.center();
  geom.scale(scale, scale, scale);
  return geom;
}

interface ModelPreviewCanvasProps {
  preset: ModelPresetId;
  photoUrls: string[];
  autoSpin: boolean;
  resetSignal: number;
}

/**
 * Renders the selected interactive Three.js 3D model inside a draggable WebGL canvas.
 * @param {ModelPreviewCanvasProps} props - Active model preset, photo URLs, spin state, and reset counter.
 * @returns {JSX.Element} Interactive WebGL 3D canvas container.
 */
function ModelPreviewCanvas({
  preset,
  photoUrls,
  autoSpin,
  resetSignal,
}: ModelPreviewCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const autoSpinRef = useRef(autoSpin);
  autoSpinRef.current = autoSpin;

  const targetRotRef = useRef({ x: 0.14, y: 0.22 });
  useEffect(() => {
    targetRotRef.current = { x: 0.14, y: 0.22 };
  }, [resetSignal, preset]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handle = initThreeViewport(container, 5.2);
    if (!handle) {
      setWebglFailed(true);
      return;
    }

    const { group, scene, camera, renderer, disposeEnv } = handle;
    const loader = new THREE.TextureLoader();

    const roseGoldMat = new THREE.MeshStandardMaterial({
      color: 0xe295a2,
      metalness: 0.72,
      roughness: 0.18,
    });
    const champagneMat = new THREE.MeshStandardMaterial({
      color: 0xe8c382,
      metalness: 0.76,
      roughness: 0.16,
    });
    const blushMat = new THREE.MeshStandardMaterial({
      color: 0xfadbe0,
      metalness: 0.18,
      roughness: 0.28,
    });
    const ivoryMat = new THREE.MeshStandardMaterial({
      color: 0xfff8f5,
      metalness: 0.08,
      roughness: 0.3,
    });

    const animatedParts: Array<(t: number) => void> = [];

    if (preset === 'photo-cube') {
      const faceUrls = Array.from({ length: 6 }, (_, i) => photoUrls[i % photoUrls.length]);
      const faceMaterials = faceUrls.map((url) => {
        const mat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.32,
          metalness: 0.05,
        });
        loader.load(url, (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          applyCoverTextureUV(tex, 1);
          mat.map = tex;
          mat.needsUpdate = true;
        });
        return mat;
      });

      const cube = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.9, 1.9), faceMaterials);
      group.add(cube);

      // Rose-gold outer wireframe frame & orbiting ring
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(1.98, 1.98, 1.98),
        new THREE.MeshBasicMaterial({ color: 0xc99a5b, wireframe: true, transparent: true, opacity: 0.35 })
      );
      group.add(frame);

      const halo = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.035, 16, 80), champagneMat);
      halo.rotation.x = Math.PI / 2.4;
      group.add(halo);

      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), i % 2 === 0 ? roseGoldMat : champagneMat);
        orb.position.set(Math.cos(angle) * 1.85, Math.sin(angle * 2) * 0.18, Math.sin(angle) * 1.85);
        halo.add(orb);
      }

      animatedParts.push((t) => {
        halo.rotation.z = t * 0.45;
      });
    } else if (preset === 'rose-heart') {
      const heartGeom = createHeartGeometry(0.062);
      const heartMesh = new THREE.Mesh(heartGeom, roseGoldMat);
      group.add(heartMesh);

      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.036, 20, 90), champagneMat);
      ring1.rotation.x = Math.PI / 3;
      ring1.rotation.y = Math.PI / 6;
      group.add(ring1);

      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.98, 0.028, 20, 90), blushMat);
      ring2.rotation.x = -Math.PI / 3.2;
      ring2.rotation.z = Math.PI / 5;
      group.add(ring2);

      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const gem = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 16), champagneMat);
        gem.position.set(Math.cos(a) * 1.72, Math.sin(a) * 1.72, 0);
        ring1.add(gem);
      }

      animatedParts.push((t) => {
        const pulse = 1 + Math.sin(t * 2.4) * 0.04;
        heartMesh.scale.set(pulse, pulse, pulse);
        ring1.rotation.z = t * 0.5;
        ring2.rotation.y = -t * 0.38;
      });
    } else if (preset === 'floral-bloom') {
      // Sculpted 3D flower inspired by the white plumeria blossoms in the photos
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 24), champagneMat);
      group.add(center);

      const petalGroup = new THREE.Group();
      group.add(petalGroup);

      const petalGeom = new THREE.SphereGeometry(0.45, 24, 20);
      petalGeom.scale(0.55, 0.16, 1.35);

      const rings = [
        { count: 5, radius: 0.72, tilt: 0.25, y: 0.08, mat: ivoryMat },
        { count: 8, radius: 1.05, tilt: 0.42, y: -0.05, mat: blushMat },
        { count: 10, radius: 1.32, tilt: 0.58, y: -0.18, mat: roseGoldMat },
      ];

      rings.forEach((ring) => {
        for (let i = 0; i < ring.count; i++) {
          const angle = (i / ring.count) * Math.PI * 2;
          const petal = new THREE.Mesh(petalGeom, ring.mat);
          petal.position.set(
            Math.cos(angle) * ring.radius,
            ring.y,
            Math.sin(angle) * ring.radius
          );
          petal.rotation.y = -angle + Math.PI / 2;
          petal.rotation.x = ring.tilt;
          petalGroup.add(petal);
        }
      });

      const baseRing = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.03, 16, 80), champagneMat);
      baseRing.rotation.x = Math.PI / 2;
      baseRing.position.y = -0.55;
      group.add(baseRing);

      animatedParts.push((t) => {
        petalGroup.position.y = Math.sin(t * 1.8) * 0.08;
        baseRing.rotation.z = t * 0.3;
      });
    } else {
      // Spiral tower of 6 framed 3D photo plaques
      const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 2.9, 20), champagneMat);
      group.add(spindle);

      const baseDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.35, 0.12, 48), roseGoldMat);
      baseDisc.position.y = -1.45;
      group.add(baseDisc);

      const plaqueCount = 6;
      for (let i = 0; i < plaqueCount; i++) {
        const angle = (i / plaqueCount) * Math.PI * 2;
        const y = -0.9 + i * 0.36;
        const radius = 1.15;

        const holder = new THREE.Group();
        holder.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
        holder.lookAt(Math.cos(angle) * 3, y, Math.sin(angle) * 3);

        const backing = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.84, 0.06), roseGoldMat);
        holder.add(backing);

        const photoMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
        loader.load(photoUrls[i % photoUrls.length], (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          applyCoverTextureUV(tex, 1);
          photoMat.map = tex;
          photoMat.needsUpdate = true;
        });

        const photoFace = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.74), photoMat);
        photoFace.position.z = 0.036;
        holder.add(photoFace);

        group.add(holder);
      }

      const crown = new THREE.Mesh(createHeartGeometry(0.025), champagneMat);
      crown.position.y = 1.65;
      group.add(crown);

      animatedParts.push((t) => {
        crown.rotation.y = t * 1.2;
      });
    }

    // Drag rotation state
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    const dom = renderer.domElement;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      dom.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      targetRotRef.current.y += dx * 0.01;
      targetRotRef.current.x = Math.max(-1.1, Math.min(1.1, targetRotRef.current.x + dy * 0.01));
    };
    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      if (dom.hasPointerCapture(e.pointerId)) {
        dom.releasePointerCapture(e.pointerId);
      }
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(container.clientWidth, 240);
      const h = Math.max(container.clientHeight, 240);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();
      if (autoSpinRef.current && !isDragging && !reducedMotion) {
        targetRotRef.current.y += 0.0055;
      }
      group.rotation.x += (targetRotRef.current.x - group.rotation.x) * 0.1;
      group.rotation.y += (targetRotRef.current.y - group.rotation.y) * 0.1;

      for (const fn of animatedParts) {
        fn(t);
      }
      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointercancel', onPointerUp);
      disposeObjectTree(scene);
      disposeEnv();
      renderer.dispose();
    };
  }, [preset, photoUrls]);

  if (webglFailed) {
    return (
      <div className="w-full h-80 sm:h-96 rounded-xl bg-blush-soft/50 border border-rose-gold-light flex items-center justify-center p-6 text-center">
        <p className="font-body text-body-md text-light-on-surface-variant">
          Interactive 3D WebGL preview is unavailable on this browser.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-64 sm:h-96 lg:h-[420px] touch-pan-y cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D model viewport — drag to rotate"
    />
  );
}

const MODEL_PRESETS: Array<{
  id: ModelPresetId;
  label: string;
  subtitle: string;
  icon: string;
}> = [
  {
    id: 'photo-cube',
    label: '3D Photo Cube',
    subtitle: '6 real Dimple photos mapped onto a beveled rose-gold 3D cube',
    icon: 'deployed_code',
  },
  {
    id: 'rose-heart',
    label: '3D Rose-Gold Heart',
    subtitle: 'Sculpted metallic heart inside dual champagne-gold orbital rings',
    icon: 'favorite',
  },
  {
    id: 'floral-bloom',
    label: '3D Plumeria Bloom',
    subtitle: 'Multi-layered 3D blossom inspired by your flower portraits',
    icon: 'local_florist',
  },
  {
    id: 'spiral-tower',
    label: '3D Memory Tower',
    subtitle: 'Architectural 3D spiral of framed keepsake photo plaques',
    icon: 'view_in_ar',
  },
];

interface ThreeDModelsShowcaseProps {
  memories: MemoryItem[];
}

/**
 * Renders the interactive Three.js 3D Models Studio allowing visitors to inspect and spin 4 real-time 3D models.
 * @param {ThreeDModelsShowcaseProps} props - Memory items supplying real photos for 3D textures.
 * @returns {JSX.Element} 3D Models showcase section.
 */
export function ThreeDModelsShowcase({ memories }: ThreeDModelsShowcaseProps) {
  const [activeModel, setActiveModel] = useState<ModelPresetId>('photo-cube');
  const [autoSpin, setAutoSpin] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);

  const photoUrls = memories
    .filter((m) => m.mediaType === 'photo')
    .slice(0, 6)
    .map((m) => m.src);

  const safePhotoUrls =
    photoUrls.length > 0 ? photoUrls : ['/media/photos/DSC09602.jpg'];

  const activeInfo = MODEL_PRESETS.find((m) => m.id === activeModel) || MODEL_PRESETS[0];

  return (
    <section
      id="models-3d-showcase"
      className="py-10 lg:py-section bg-gradient-to-b from-light-surface to-blush-soft/40 border-b border-rose-gold-light/60"
    >
      <div className="max-w-7xl mx-auto px-4 lg:px-page-margin">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-6 lg:mb-8">
          <div>
            <p className="font-label text-label-sm text-light-secondary uppercase tracking-wider mb-1">
              Real-Time WebGL Sculptures
            </p>
            <h2 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface">
              Interactive 3D Keepsake Models
            </h2>
            <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant mt-1 max-w-prose">
              Drag with your mouse or finger to rotate each 3D model 360°, featuring live photos
              from the Dimple folder.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setAutoSpin((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-surface-container-lowest border border-rose-gold-light text-light-primary hover:bg-blush-soft transition-colors font-label text-label-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {autoSpin ? 'pause_circle' : 'play_circle'}
              </span>
              <span>{autoSpin ? 'Pause Spin' : 'Auto Spin'}</span>
            </button>
            <button
              type="button"
              onClick={() => setResetSignal((prev) => prev + 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-surface-container-lowest border border-rose-gold-light text-light-on-surface hover:bg-blush-soft transition-colors font-label text-label-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                restart_alt
              </span>
              <span>Reset Angle</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center">
          <div className="lg:col-span-8 bg-gradient-to-br from-light-surface-container-lowest via-blush-soft/35 to-champagne-tint/30 rounded-2xl border-2 border-rose-gold shadow-lg relative overflow-hidden">
            <ModelPreviewCanvas
              preset={activeModel}
              photoUrls={safePhotoUrls}
              autoSpin={autoSpin}
              resetSignal={resetSignal}
            />
            <div className="px-4 py-3 bg-light-surface-container-lowest/90 border-t border-rose-gold-light flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                  {activeInfo.icon}
                </span>
                <span className="font-title text-title-md text-light-on-surface">
                  {activeInfo.label}
                </span>
              </div>
              <span className="font-label text-label-sm text-light-secondary">
                Drag anywhere inside frame to rotate 360°
              </span>
            </div>
          </div>

          <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5 sm:gap-3">
            {MODEL_PRESETS.map((preset) => {
              const selected = preset.id === activeModel;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setActiveModel(preset.id)}
                  className={`text-left p-3.5 sm:p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
                    selected
                      ? 'bg-light-primary text-light-on-primary border-rose-gold shadow-md'
                      : 'bg-light-surface-container-lowest text-light-on-surface border-rose-gold-light hover:border-rose-gold hover:bg-blush-soft/40'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-headline-md shrink-0 mt-0.5 ${
                      selected ? 'text-champagne-tint' : 'text-rose-gold'
                    }`}
                    aria-hidden="true"
                  >
                    {preset.icon}
                  </span>
                  <div>
                    <p className="font-title text-title-md">{preset.label}</p>
                    <p
                      className={`font-body text-body-md mt-0.5 ${
                        selected ? 'text-light-on-primary/85' : 'text-light-on-surface-variant'
                      }`}
                    >
                      {preset.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

interface Cake3DModelProps {
  candlesOut: boolean;
}

/**
 * Interactive 3D WebGL two-tier birthday cake with glowing candles and 3D celebration burst.
 * @param {Cake3DModelProps} props - Whether the candles have been blown out.
 * @returns {JSX.Element} 3D Birthday Cake canvas.
 */
export function Cake3DModel({ candlesOut }: Cake3DModelProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const candlesOutRef = useRef(candlesOut);
  candlesOutRef.current = candlesOut;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handle = initThreeViewport(container, 4.9);
    if (!handle) return;

    const { group, scene, camera, renderer, disposeEnv } = handle;
    group.position.y = -0.35;

    const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6bf7a, metalness: 0.78, roughness: 0.18 });
    const roseMat = new THREE.MeshStandardMaterial({ color: 0xde8f9c, metalness: 0.55, roughness: 0.22 });
    const blushFrosting = new THREE.MeshStandardMaterial({ color: 0xf6dcdf, roughness: 0.45, metalness: 0.05 });
    const ivoryFrosting = new THREE.MeshStandardMaterial({ color: 0xfff7f4, roughness: 0.4, metalness: 0.05 });

    // Pedestal stand
    const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.78, 0.22, 36), goldMat);
    standBase.position.y = -0.82;
    group.add(standBase);

    const standStem = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.45, 24), goldMat);
    standStem.position.y = -0.5;
    group.add(standStem);

    const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.38, 0.1, 48), goldMat);
    plate.position.y = -0.25;
    group.add(plate);

    // Bottom cake tier
    const bottomTier = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.2, 0.72, 48), ivoryFrosting);
    bottomTier.position.y = 0.16;
    group.add(bottomTier);

    const bottomRibbon = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.045, 14, 60), roseMat);
    bottomRibbon.rotation.x = Math.PI / 2;
    bottomRibbon.position.y = -0.15;
    group.add(bottomRibbon);

    // Top cake tier
    const topTier = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.8, 0.58, 48), blushFrosting);
    topTier.position.y = 0.81;
    group.add(topTier);

    // Icing pearls around top rim
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), goldMat);
      pearl.position.set(Math.cos(a) * 0.77, 1.1, Math.sin(a) * 0.77);
      group.add(pearl);
    }

    // Three 3D candles + flames
    const flames: THREE.Mesh[] = [];
    const flameLight = new THREE.PointLight(0xffcf75, 2.2, 5);
    flameLight.position.set(0, 1.85, 0);
    group.add(flameLight);

    const flameMat = new THREE.MeshStandardMaterial({
      color: 0xffe48f,
      emissive: 0xffa733,
      emissiveIntensity: 2.2,
      roughness: 0.2,
    });

    const candlePositions = [
      [-0.28, 0.08],
      [0, -0.12],
      [0.28, 0.08],
    ];
    candlePositions.forEach(([x, z], idx) => {
      const candle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 0.42, 16),
        idx === 1 ? goldMat : roseMat
      );
      candle.position.set(x, 1.31, z);
      group.add(candle);

      const flameGeom = new THREE.ConeGeometry(0.055, 0.16, 14);
      const flame = new THREE.Mesh(flameGeom, flameMat);
      flame.position.set(x, 1.62, z);
      group.add(flame);
      flames.push(flame);
    });

    // Celebration 3D sparkle burst particles
    const sparkles: Array<{ mesh: THREE.Mesh; baseAngle: number; speed: number; radius: number }> = [];
    for (let i = 0; i < 14; i++) {
      const sp = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.055, 0),
        i % 2 === 0 ? goldMat : roseMat
      );
      sp.visible = false;
      group.add(sp);
      sparkles.push({
        mesh: sp,
        baseAngle: (i / 14) * Math.PI * 2,
        speed: 1.2 + (i % 4) * 0.35,
        radius: 0.7 + (i % 3) * 0.35,
      });
    }

    let isDragging = false;
    let prevX = 0;
    let targetRotY = 0.2;
    const dom = renderer.domElement;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      dom.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      targetRotY += (e.clientX - prevX) * 0.012;
      prevX = e.clientX;
    };
    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      if (dom.hasPointerCapture(e.pointerId)) {
        dom.releasePointerCapture(e.pointerId);
      }
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(container.clientWidth, 200);
      const h = Math.max(container.clientHeight, 200);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();
      if (!isDragging && !reducedMotion) {
        targetRotY += 0.006;
      }
      group.rotation.y += (targetRotY - group.rotation.y) * 0.1;
      group.rotation.x = 0.18;

      const out = candlesOutRef.current;
      flameLight.intensity = out ? 0 : 2.1 + Math.sin(t * 11) * 0.35;
      flames.forEach((flame, idx) => {
        flame.visible = !out;
        if (!out) {
          const s = 1 + Math.sin(t * 9 + idx * 1.7) * 0.14;
          flame.scale.set(1, s, 1);
          flame.rotation.z = Math.sin(t * 7 + idx) * 0.12;
        }
      });

      sparkles.forEach((sp, idx) => {
        sp.mesh.visible = out;
        if (out) {
          const a = sp.baseAngle + t * sp.speed;
          sp.mesh.position.set(
            Math.cos(a) * sp.radius,
            1.4 + Math.sin(t * 2.5 + idx) * 0.45,
            Math.sin(a) * sp.radius
          );
          sp.mesh.rotation.y = t * 2;
        }
      });

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointercancel', onPointerUp);
      disposeObjectTree(scene);
      disposeEnv();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full h-60 sm:h-72 touch-pan-y cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D Birthday Cake — drag to rotate"
    />
  );
}

interface GiftBox3DModelProps {
  giftOpened: boolean;
}

/**
 * Interactive 3D WebGL gift box with hinged lid, sculpted ribbon bow, and floating surprise heart gem.
 * @param {GiftBox3DModelProps} props - Whether the gift box is unwrapped.
 * @returns {JSX.Element} 3D Gift Box canvas.
 */
export function GiftBox3DModel({ giftOpened }: GiftBox3DModelProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const openedRef = useRef(giftOpened);
  openedRef.current = giftOpened;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handle = initThreeViewport(container, 4.4);
    if (!handle) return;

    const { group, scene, camera, renderer, disposeEnv } = handle;
    group.position.y = -0.2;

    const boxMat = new THREE.MeshStandardMaterial({ color: 0xfadbe0, roughness: 0.32, metalness: 0.14 });
    const roseGoldMat = new THREE.MeshStandardMaterial({ color: 0xe295a2, metalness: 0.72, roughness: 0.18 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xe8c382, metalness: 0.76, roughness: 0.16 });

    // Box base
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.05, 1.5), boxMat);
    base.position.y = -0.25;
    group.add(base);

    const ribbonX = new THREE.Mesh(new THREE.BoxGeometry(1.54, 1.06, 0.22), roseGoldMat);
    ribbonX.position.y = -0.25;
    group.add(ribbonX);

    const ribbonZ = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.06, 1.54), roseGoldMat);
    ribbonZ.position.y = -0.25;
    group.add(ribbonZ);

    // Hinged lid group
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.28, -0.78);
    group.add(lidPivot);

    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.24, 1.62), boxMat);
    lid.position.set(0, 0.12, 0.78);
    lidPivot.add(lid);

    const lidRibbonX = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.26, 0.24), goldMat);
    lidRibbonX.position.set(0, 0.12, 0.78);
    lidPivot.add(lidRibbonX);

    const lidRibbonZ = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 1.65), goldMat);
    lidRibbonZ.position.set(0, 0.12, 0.78);
    lidPivot.add(lidRibbonZ);

    // Bow loops on top of lid
    for (let i = 0; i < 4; i++) {
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 12, 28), goldMat);
      loop.position.set(0, 0.34, 0.78);
      loop.rotation.y = (i * Math.PI) / 2 + Math.PI / 4;
      loop.rotation.x = Math.PI / 3;
      lidPivot.add(loop);
    }

    // Surprise floating 3D Heart gem inside box
    const surpriseHeart = new THREE.Mesh(createHeartGeometry(0.036), roseGoldMat);
    surpriseHeart.position.set(0, -0.1, 0);
    group.add(surpriseHeart);

    const gemLight = new THREE.PointLight(0xffb2bd, 0, 5);
    gemLight.position.set(0, 0.9, 0.4);
    group.add(gemLight);

    let isDragging = false;
    let prevX = 0;
    let targetRotY = 0.45;
    let lidAngle = 0;
    let heartY = -0.1;
    let heartScale = 0.2;
    const dom = renderer.domElement;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      dom.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      targetRotY += (e.clientX - prevX) * 0.012;
      prevX = e.clientX;
    };
    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      if (dom.hasPointerCapture(e.pointerId)) {
        dom.releasePointerCapture(e.pointerId);
      }
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(container.clientWidth, 180);
      const h = Math.max(container.clientHeight, 180);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();
      if (!isDragging && !reducedMotion) {
        targetRotY += 0.0055;
      }
      group.rotation.y += (targetRotY - group.rotation.y) * 0.1;
      group.rotation.x = 0.22;

      const isOpened = openedRef.current;
      const desiredLid = isOpened ? -1.85 : 0;
      const desiredHeartY = isOpened ? 0.92 + Math.sin(t * 2.5) * 0.08 : -0.1;
      const desiredHeartScale = isOpened ? 1 : 0.2;

      lidAngle += (desiredLid - lidAngle) * 0.1;
      heartY += (desiredHeartY - heartY) * 0.09;
      heartScale += (desiredHeartScale - heartScale) * 0.09;

      lidPivot.rotation.x = lidAngle;
      surpriseHeart.position.y = heartY;
      surpriseHeart.scale.setScalar(heartScale);
      surpriseHeart.rotation.y = t * 1.4;
      gemLight.intensity = isOpened ? 2.4 : 0;

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointercancel', onPointerUp);
      disposeObjectTree(scene);
      disposeEnv();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full h-56 sm:h-64 touch-pan-y cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D Surprise Gift Box — drag to rotate"
    />
  );
}
