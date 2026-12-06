"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";

interface HeroStage3DProps {
  className?: string;
  /** Called once the GLB has fully loaded and rendered its first frame */
  onLoaded?: () => void;
  /** When false (scrolled out of home section), WebGL loop and animations pause to eliminate lag */
  isActive?: boolean;
}

export function HeroStage3D({ className = "w-full h-full", onLoaded, isActive = true }: HeroStage3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const activeRef = useRef(isActive);

  useEffect(() => {
    activeRef.current = isActive;
  }, [isActive]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let isDisposed = false;
    let animationFrameId: number;
    let isVisible = true;

    try {
      // ─── 1. Scene ─────────────────────────────────────────────────────────────
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x000000);

      // ─── 2. Camera & Right-Biased Placement ────────────────────────────────────
      const width  = container.clientWidth  || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;
      const isMobileOrTablet = width < 1024;

      // Shift model & camera focal point to the right on desktop screens
      const stageOffsetX = isMobileOrTablet ? 0.6 : 3.8;

      const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);
      const defaultCamPos = new THREE.Vector3(
        stageOffsetX,
        isMobileOrTablet ? 2.6 : 2.7,
        isMobileOrTablet ? 11.5 : 10.2
      );

      camera.position.copy(defaultCamPos);
      const cameraTarget = new THREE.Vector3(stageOffsetX, 2.3, 0.0);
      camera.lookAt(cameraTarget);

      // ─── 3. Renderer — performance tuned ────────────────────────────────────
      let renderer: THREE.WebGLRenderer | null = null;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: false,
          alpha: false,
          powerPreference: "high-performance",
          precision: "mediump",
        });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 0.07;
        renderer.shadowMap.enabled = false;
        container.appendChild(renderer.domElement);
      } catch (err) {
        const msg = "WebGLRenderer failed: " + (err instanceof Error ? err.message : String(err));
        console.error(msg);
        setLoadError(msg);
        setIsLoaded(true);
        onLoaded?.();
        return;
      }

      // ─── 4. Load GLB ─────────────────────────────────────────────────────────
      let mixer: THREE.AnimationMixer | null = null;
      let lastTick = performance.now();
      const clock = {
        start() { lastTick = performance.now(); },
        getDelta() {
          const now = performance.now();
          const d = (now - lastTick) / 1000;
          lastTick = now;
          return d;
        },
      };

      const logoTexture = new THREE.TextureLoader().load("/Logo/BeulaAudio-BlackBG.jpg");
      logoTexture.flipY = false;
      logoTexture.colorSpace = THREE.SRGBColorSpace;

      const dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath("/draco/");
      dracoLoader.preload();

      const loader = new GLTFLoader();
      loader.setDRACOLoader(dracoLoader);
      loader.load(
        "/3dmodel/beula-audio-dj-instrument-bg.glb",
        (gltf) => {
          if (isDisposed) return;

          const model = gltf.scene;

          model.traverse((child) => {
            if ((child as THREE.Light).isLight) {
              const light = child as THREE.Light;
              light.intensity = (light.intensity / 400) * 0.75;
            }

            if ((child as THREE.Mesh).isMesh && child.name.startsWith("BeulaAudio-BlackBG")) {
              const logoMesh = child as THREE.Mesh;
              const tex = logoTexture;
              logoMesh.material = new THREE.MeshBasicMaterial({
                map: tex,
                side: THREE.DoubleSide,
                toneMapped: false,
                color: 0x787878,
              });
            }

            if (
              child.name === "concert-stage.main.final.001" ||
              child.name === "concert-stage.main.final" ||
              child.name === "concert-stage.main.final__0"
            ) {
              child.visible = false;
            }

            if ((child as THREE.Mesh).isMesh) {
              const mesh = child as THREE.Mesh;
              mesh.castShadow = false;
              mesh.receiveShadow = false;
              if (!gltf.animations?.length) mesh.matrixAutoUpdate = false;
            }
          });

          model.position.set(stageOffsetX, 0, 0);
          modelRef = model;
          scene.add(model);

          if (gltf.animations && gltf.animations.length > 0) {
            mixer = new THREE.AnimationMixer(model);
            gltf.animations.forEach((clip) => {
              const action = mixer!.clipAction(clip);
              action.setLoop(THREE.LoopRepeat, Infinity);
              action.play();
            });
          }

          setIsLoaded(true);
          onLoaded?.();
        },
        undefined,
        (err) => {
          const msg = "GLB load error: " + (err instanceof Error ? err.message : String(err));
          console.error(msg);
          setLoadError(msg);
          setIsLoaded(true);
          onLoaded?.();
        }
      );

      let modelRef: THREE.Group | null = null;

    // ─── 5. Page visibility — pause RAF when tab is hidden ───────────────────
    const onVisibilityChange = () => {
      isVisible = !document.hidden;
      if (isVisible && activeRef.current) clock.start();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    // ─── 6. Mouse parallax ───────────────────────────────────────────────────
    let mouseX = 0, mouseY = 0, tpx = 0, tpy = 0;
    let rotY = 0, rotX = 0;
    let mouseDirty = false;
    const onMouseMove = (e: MouseEvent) => {
      if (!activeRef.current) return;
      mouseX = (e.clientX - window.innerWidth  / 2) / (window.innerWidth  / 2);
      mouseY = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
      mouseDirty = true;
    };
    window.addEventListener("mousemove", onMouseMove, { passive: true });

    // ─── 7. Resize — debounced ───────────────────────────────────────────────
    let resizeTimer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (!container || !renderer) return;
        const w = container.clientWidth, h = container.clientHeight;
        const isMob = w < 1024;
        const offX = isMob ? 0.6 : 3.8;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        defaultCamPos.set(offX, isMob ? 2.6 : 2.7, isMob ? 11.5 : 10.2);
        cameraTarget.set(offX, 2.3, 0.0);
        if (modelRef) {
          modelRef.position.set(offX, 0, 0);
        }
      }, 150);
    };
    window.addEventListener("resize", onResize);

    // ─── 8. Animation loop with Pause On Inactive ─────────────────────────────
    let wasActive = true;
    let lastFrameT = performance.now();
    let lastDrawT = 0;
    let slowScore = 0;
    let lowQuality = false;
    const animate = () => {
      if (isDisposed) return;
      animationFrameId = requestAnimationFrame(animate);

      if (!isVisible || !activeRef.current) {
        wasActive = false;
        return;
      }

      if (!wasActive) {
        clock.getDelta();
        wasActive = true;
      }

      const nowT = performance.now();
      const frameMs = nowT - lastFrameT;
      lastFrameT = nowT;
      if (!lowQuality) {
        slowScore = frameMs > 25 ? slowScore + 1 : Math.max(0, slowScore - 1);
        if (slowScore > 45 && renderer) {
          lowQuality = true;
          renderer.setPixelRatio(1);
          renderer.setSize(container.clientWidth, container.clientHeight);
        }
      } else if (nowT - lastDrawT < 32) {
        return;
      }
      lastDrawT = nowT;

      const delta = clock.getDelta();
      if (mixer) mixer.update(delta);

      if (mouseDirty) {
        tpx += (mouseX * 0.20 - tpx) * 0.04;
        tpy += (-mouseY * 0.12 - tpy) * 0.04;
        rotY += (mouseX * 0.07 - rotY) * 0.04;
        rotX += (mouseY * 0.03 - rotX) * 0.04;
        mouseDirty = Math.abs(mouseX * 0.20 - tpx) > 0.0001 || Math.abs(-mouseY * 0.12 - tpy) > 0.0001;
      }

      if (modelRef) {
        modelRef.rotation.y = rotY;
        modelRef.rotation.x = rotX;
      }

      camera.position.x = defaultCamPos.x + tpx;
      camera.position.y = defaultCamPos.y + tpy;
      camera.lookAt(cameraTarget);

      if (renderer) renderer.render(scene, camera);
    };
    animationFrameId = requestAnimationFrame(animate);

    // ─── 9. Cleanup ──────────────────────────────────────────────────────────
    return () => {
      isDisposed = true;
      clearTimeout(resizeTimer);
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (mixer) mixer.stopAllAction();
      dracoLoader.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          if (m.geometry) m.geometry.dispose();
          const mats = Array.isArray(m.material) ? m.material : [m.material];
          mats.forEach((mat) => { if (mat) mat.dispose(); });
        }
      });
      if (renderer) {
        renderer.dispose();
        renderer.domElement?.parentElement?.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`w-full h-full transition-opacity duration-700 ${
        isLoaded ? "opacity-100" : "opacity-0"
      }`}
      aria-hidden="true"
    >
      {loadError && (
        <div className="absolute inset-0 flex items-center justify-center bg-red-900/20 border border-red-500/30 z-10">
          <div className="text-center text-red-400 font-mono text-sm p-4 bg-black/80 rounded">
            <p>3D Model Load Failed</p>
            <p className="text-xs mt-2 opacity-80">{loadError}</p>
            <p className="text-xs mt-2 opacity-60">Check browser console (F12) for details</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default HeroStage3D;
