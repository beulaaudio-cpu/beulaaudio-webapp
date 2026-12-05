"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { BuiltGear, GearKind, buildGear, disposeObject } from "./gearModels";

export type { GearKind } from "./gearModels";

interface Slot {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D | null;
  kind: GearKind;
  scene?: THREE.Scene;
  camera?: THREE.PerspectiveCamera;
  built?: BuiltGear;
  holder?: THREE.Group;
  spin: number;
  phase: number;
  cw: number;
  ch: number;
}

interface StageApi {
  register: (canvas: HTMLCanvasElement, kind: GearKind) => () => void;
}

const StageContext = createContext<StageApi | null>(null);

const MAX = 640; // largest slot (CSS px) the shared renderer draws
const FPS = 30;
const MAX_ACTIVE = 2; // models animating at once

/**
 * One hidden WebGL renderer draws every 3D equipment model. Each <GearSlot> owns a normal 2D canvas
 * that scrolls with the page (so models never drift), and the shared renderer copies its frame into
 * that canvas. Only slots that are on screen are drawn, at 30 fps.
 */
export function GearStageProvider({ children }: { children: React.ReactNode }) {
  const slotsRef = useRef<Set<Slot>>(new Set());

  const register = useCallback((canvas: HTMLCanvasElement, kind: GearKind) => {
    const slot: Slot = { canvas, ctx: canvas.getContext("2d"), kind, spin: 0, phase: Math.random() * 6, cw: 0, ch: 0 };
    slotsRef.current.add(slot);
    return () => {
      slotsRef.current.delete(slot);
      if (slot.built) disposeObject(slot.built.root);
    };
  }, []);

  useEffect(() => {
    if (window.innerWidth < 768) return; // phones skip the 3D accents entirely
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return;
    }
    const pr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(pr);
    renderer.setSize(MAX, MAX, false);
    renderer.setClearColor(0x000000, 0);
    renderer.setScissorTest(true);
    const gl = renderer.domElement;

    let mx = 0;
    let my = 0;
    const onMove = (e: PointerEvent) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const addLights = (scene: THREE.Scene) => {
      scene.add(new THREE.AmbientLight(0xffffff, 0.65));
      const key = new THREE.DirectionalLight(0xffffff, 2.2);
      key.position.set(3, 4, 6);
      const rim = new THREE.PointLight(0xff3b30, 18, 14);
      rim.position.set(-4, 1.5, -2);
      const warm = new THREE.PointLight(0xfbbf24, 22, 14);
      warm.position.set(3.5, -1, 3);
      scene.add(key, rim, warm);
    };

    const t0 = performance.now();
    let last = t0;
    let raf = 0;

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (document.hidden) return;
      const now = performance.now();
      if (now - last < 1000 / FPS - 2) return;
      const dt = Math.min(0.08, (now - last) / 1000);
      last = now;
      const t = (now - t0) / 1000;
      const beat = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 * 0.5)), 6);
      const vh = window.innerHeight;
      const vw = window.innerWidth;

      // Only models on screen AND nearest the screen centre animate;
      // every other model keeps its last drawn frame, so no GPU time is spent on it.
      const ranked: { s: Slot; d: number }[] = [];
      slotsRef.current.forEach((slot) => {
        const box = slot.canvas.getBoundingClientRect();
        const onScreen = box.width > 10 && box.height > 10 && box.bottom > 0 && box.top < vh && box.right > 0 && box.left < vw;
        if (onScreen) ranked.push({ s: slot, d: Math.abs((box.top + box.bottom) / 2 - vh / 2) });
      });
      ranked.sort((a, b) => a.d - b.d);

      // the nearest slots animate; any other visible slot is drawn once so it is never blank
      const toDraw = ranked.filter((r, i) => i < MAX_ACTIVE || !r.s.built);
      toDraw.forEach(({ s }) => {
        const r = s.canvas.getBoundingClientRect();

        const w = Math.min(MAX, Math.round(r.width));
        const h = Math.min(MAX, Math.round(r.height));
        if (!s.ctx || !w || !h) return;
        if (s.cw !== w || s.ch !== h) {
          s.canvas.width = Math.round(w * pr);
          s.canvas.height = Math.round(h * pr);
          s.cw = w;
          s.ch = h;
        }

        if (!s.built) {
          s.built = buildGear(s.kind);
          s.holder = new THREE.Group();
          s.holder.add(s.built.root);
          s.scene = new THREE.Scene();
          addLights(s.scene);
          s.scene.add(s.holder);
          s.camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
          s.camera.position.set(0, 0.2, 8.4);
        }

        s.camera!.aspect = w / h;
        s.camera!.updateProjectionMatrix();

        const holder = s.holder!;
        if (s.built.sway) {
          holder.rotation.y += (Math.sin(t * 0.25 + s.phase) * 0.5 + mx * 0.3 - holder.rotation.y) * 0.08;
        } else {
          s.spin += dt * 0.22;
          holder.rotation.y += (s.spin + s.phase + mx * 0.5 - holder.rotation.y) * 0.1;
        }
        holder.rotation.x += (my * 0.15 - holder.rotation.x) * 0.08;

        // Animate model updates (e.g. lights, meters, cones, platters) only when in screen
        s.built.update(t + s.phase, dt, beat);

        renderer.setViewport(0, 0, w, h);
        renderer.setScissor(0, 0, w, h);
        renderer.clear();
        renderer.render(s.scene!, s.camera!);

        s.ctx.clearRect(0, 0, s.canvas.width, s.canvas.height);
        s.ctx.drawImage(gl, 0, gl.height - h * pr, w * pr, h * pr, 0, 0, s.canvas.width, s.canvas.height);
      });
    };
    const slots = slotsRef.current;
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      slots.forEach((s) => s.built && disposeObject(s.built.root));
      renderer.dispose();
    };
  }, []);

  const api = useMemo(() => ({ register }), [register]);
  return <StageContext.Provider value={api}>{children}</StageContext.Provider>;
}

/** A transparent canvas that the shared stage fills with an animated 3D model. */
export function GearSlot({ kind, className = "" }: { kind: GearKind; className?: string }) {
  const api = useContext(StageContext);
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!api || !ref.current) return;
    return api.register(ref.current, kind);
  }, [api, kind]);
  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
