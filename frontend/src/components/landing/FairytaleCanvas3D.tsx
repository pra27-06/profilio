import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { PageThemeKey } from "@/lib/types";

interface FairytaleCanvas3DProps {
  isDark: boolean;
  activeTheme: PageThemeKey;
}

const THEME_ACCENT_HEX: Record<PageThemeKey, number> = {
  lavender: 0xc084fc,
  creator: 0xf472b6,
  anime: 0xff8fb1,
  gta6: 0x22d3ee,
  doom: 0xf97316,
  blush: 0xfda4af,
  sky: 0x7dd3fc,
  matcha: 0x86efac,
  cyberpunk: 0xa3e635,
  midnight: 0x818cf8,
};

function createSoftGlowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.35, "rgba(255,244,214,0.85)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/** Lightweight, uncluttered 3D stardust & soft golden firefly field in depth. */
export default function FairytaleCanvas3D({ isDark, activeTheme }: FairytaleCanvas3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const accentMatRef = useRef<THREE.PointsMaterial | null>(null);

  useEffect(() => {
    const accentColor = THEME_ACCENT_HEX[activeTheme] || 0xc084fc;
    if (accentMatRef.current) {
      accentMatRef.current.color.setHex(accentColor);
    }
  }, [activeTheme]);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 14);

    const glowTex = createSoftGlowTexture();

    // Layer 1: Warm champagne-gold stardust
    const goldCount = window.innerWidth < 1024 ? 45 : 80;
    const goldGeo = new THREE.BufferGeometry();
    const goldPos = new Float32Array(goldCount * 3);
    const goldSeeds = new Float32Array(goldCount);
    for (let i = 0; i < goldCount; i++) {
      goldPos[i * 3] = (Math.random() - 0.5) * 24;
      goldPos[i * 3 + 1] = (Math.random() - 0.5) * 14;
      goldPos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1;
      goldSeeds[i] = Math.random() * Math.PI * 2;
    }
    goldGeo.setAttribute("position", new THREE.BufferAttribute(goldPos, 3));
    const goldMat = new THREE.PointsMaterial({
      size: isDark ? 0.34 : 0.3,
      map: glowTex,
      color: 0xe9c77b,
      transparent: true,
      opacity: isDark ? 0.8 : 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    scene.add(new THREE.Points(goldGeo, goldMat));

    // Layer 2: Soft theme-tinted bokeh fireflies
    const accentCount = window.innerWidth < 1024 ? 24 : 42;
    const accentGeo = new THREE.BufferGeometry();
    const accentPos = new Float32Array(accentCount * 3);
    const accentSeeds = new Float32Array(accentCount);
    for (let i = 0; i < accentCount; i++) {
      accentPos[i * 3] = (Math.random() - 0.5) * 22;
      accentPos[i * 3 + 1] = (Math.random() - 0.5) * 13;
      accentPos[i * 3 + 2] = (Math.random() - 0.5) * 6 - 2;
      accentSeeds[i] = Math.random() * Math.PI * 2;
    }
    accentGeo.setAttribute("position", new THREE.BufferAttribute(accentPos, 3));
    const accentMat = new THREE.PointsMaterial({
      size: isDark ? 0.45 : 0.42,
      map: glowTex,
      color: THEME_ACCENT_HEX[activeTheme] || 0xc084fc,
      transparent: true,
      opacity: isDark ? 0.55 : 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    accentMatRef.current = accentMat;
    scene.add(new THREE.Points(accentGeo, accentMat));

    let targetCamX = 0;
    let targetCamY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      targetCamX = nx * 0.45;
      targetCamY = -ny * 0.35;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (document.hidden) return;
      const t = clock.getElapsedTime();

      camera.position.x += (targetCamX - camera.position.x) * 0.035;
      camera.position.y += (targetCamY - camera.position.y) * 0.035;
      camera.lookAt(0, 0, 0);

      const gArr = goldGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < goldCount; i++) {
        gArr[i * 3 + 1] += 0.0038;
        gArr[i * 3] += Math.sin(t * 0.45 + goldSeeds[i]) * 0.0018;
        if (gArr[i * 3 + 1] > 7) gArr[i * 3 + 1] = -7;
      }
      goldGeo.attributes.position.needsUpdate = true;

      const aArr = accentGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < accentCount; i++) {
        aArr[i * 3 + 1] += 0.0024;
        aArr[i * 3] += Math.cos(t * 0.35 + accentSeeds[i]) * 0.0015;
        if (aArr[i * 3 + 1] > 6.5) aArr[i * 3 + 1] = -6.5;
      }
      accentGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      goldGeo.dispose();
      accentGeo.dispose();
      goldMat.dispose();
      accentMat.dispose();
      glowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isDark]);

  return (
    <div
      ref={hostRef}
      className="fixed inset-0 pointer-events-none z-0 opacity-85"
      aria-hidden="true"
    />
  );
}
