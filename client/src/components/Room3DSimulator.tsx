import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  RotateCcw,
  Play,
  Pause,
  Wind,
  Sliders,
  Sparkles,
  CheckCircle2,
  Eye
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface Room3DSimulatorProps {
  lengthFt: number;
  widthFt: number;
  heightFt: number;
  targetACH: number;
  cadrCfm: number;
  filterCount: number;
  ambientPm25?: number;
}

interface Particle3D {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  cleanProgress: number;
}

export const Room3DSimulator: React.FC<Room3DSimulatorProps> = ({
  lengthFt,
  widthFt,
  heightFt,
  targetACH,
  cadrCfm,
  filterCount,
  ambientPm25 = 115,
}) => {
  const { theme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [yaw, setYaw] = useState<number>(0.62); // radians
  const [pitch, setPitch] = useState<number>(0.42);
  const [isPlaying, setIsPlaying] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return true;
  });
  const [simMinute, setSimMinute] = useState<number>(0);

  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const particlesRef = useRef<Particle3D[]>([]);
  const phaseRef = useRef<number>(0);

  const safeLength = Math.max(6, Math.min(60, lengthFt || 15));
  const safeWidth = Math.max(6, Math.min(60, widthFt || 12));
  const safeHeight = Math.max(7, Math.min(20, heightFt || 10));
  const safeAch = Math.max(1, targetACH || 5);

  // Clearance physics C(t) = C0 * e^(-ACH * t_hours)
  const minsTo90Pct = Math.round((Math.log(10) / safeAch) * 60);
  const currentConcentration = Math.round(ambientPm25 * Math.exp(-safeAch * (simMinute / 60)));
  const clearanceRatio = Math.max(0, Math.min(1, 1 - currentConcentration / Math.max(1, ambientPm25)));

  // Initialize particle pool scaled to room
  useEffect(() => {
    const count = 85;
    const arr: Particle3D[] = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: (Math.random() - 0.5) * 2,
        y: Math.random(),
        z: (Math.random() - 0.5) * 2,
        vx: (Math.random() - 0.5) * 0.008,
        vy: (Math.random() - 0.5) * 0.006,
        vz: (Math.random() - 0.5) * 0.008,
        size: 1.8 + Math.random() * 2.4,
        cleanProgress: Math.random(),
      });
    }
    particlesRef.current = arr;
  }, [safeLength, safeWidth, safeHeight]);

  // Simulation minute timer
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setSimMinute(prev => (prev >= 45 ? 0 : prev + 1));
    }, 280);
    return () => clearInterval(interval);
  }, [isPlaying]);

  // 3D Canvas Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;

    const render = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(300, Math.floor(rect.width));
      const height = Math.max(260, Math.floor(rect.height));

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const isDark = theme === 'dark';

      // Normalize room scale so largest horizontal axis fits cleanly
      const maxDim = Math.max(safeLength, safeWidth, 12);
      const rx = (safeLength / maxDim) * 1.35;
      const rz = (safeWidth / maxDim) * 1.35;
      const ry = (safeHeight / maxDim) * 1.35;

      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);

      const scaleBase = Math.min(width, height) * 0.42;
      const project = (px: number, py: number, pz: number) => {
        // Center Y vertically around middle of room
        const cy = py - ry * 0.5;
        // Rotate around Y (yaw)
        const x1 = px * cosY - pz * sinY;
        const z1 = px * sinY + pz * cosY;
        // Rotate around X (pitch)
        const y2 = cy * cosP - z1 * sinP;
        const z2 = cy * sinP + z1 * cosP;
        const depth = 4.6 + z2;
        const factor = scaleBase * (3.6 / Math.max(1.2, depth));
        return {
          sx: width * 0.5 + x1 * factor,
          sy: height * 0.52 - y2 * factor,
          depth,
          factor,
        };
      };

      // Room corners (-rx..rx, 0..ry, -rz..rz)
      const c000 = project(-rx, 0, -rz);
      const c100 = project(rx, 0, -rz);
      const c101 = project(rx, 0, rz);
      const c001 = project(-rx, 0, rz);

      const c010 = project(-rx, ry, -rz);
      const c110 = project(rx, ry, -rz);
      const c111 = project(rx, ry, rz);
      const c011 = project(-rx, ry, rz);

      // Draw translucent pastel floor plane
      ctx.beginPath();
      ctx.moveTo(c000.sx, c000.sy);
      ctx.lineTo(c100.sx, c100.sy);
      ctx.lineTo(c101.sx, c101.sy);
      ctx.lineTo(c001.sx, c001.sy);
      ctx.closePath();
      const floorGrad = ctx.createLinearGradient(c000.sx, c000.sy, c101.sx, c101.sy);
      if (isDark) {
        floorGrad.addColorStop(0, 'rgba(6, 182, 212, 0.14)');
        floorGrad.addColorStop(1, 'rgba(16, 185, 129, 0.14)');
      } else {
        floorGrad.addColorStop(0, 'rgba(186, 230, 253, 0.45)');
        floorGrad.addColorStop(1, 'rgba(167, 243, 208, 0.45)');
      }
      ctx.fillStyle = floorGrad;
      ctx.fill();

      // Floor grid lines
      ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.18)' : 'rgba(8, 145, 178, 0.18)';
      ctx.lineWidth = 1;
      const steps = 4;
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const gx1 = -rx + 2 * rx * t;
        const pA = project(gx1, 0, -rz);
        const pB = project(gx1, 0, rz);
        ctx.beginPath();
        ctx.moveTo(pA.sx, pA.sy);
        ctx.lineTo(pB.sx, pB.sy);
        ctx.stroke();

        const gz1 = -rz + 2 * rz * t;
        const pC = project(-rx, 0, gz1);
        const pD = project(rx, 0, gz1);
        ctx.beginPath();
        ctx.moveTo(pC.sx, pC.sy);
        ctx.lineTo(pD.sx, pD.sy);
        ctx.stroke();
      }

      // Back translucent walls
      const drawWall = (p1: any, p2: any, p3: any, p4: any, color: string) => {
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.lineTo(p3.sx, p3.sy);
        ctx.lineTo(p4.sx, p4.sy);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
      };
      drawWall(c000, c100, c110, c010, isDark ? 'rgba(139, 92, 246, 0.06)' : 'rgba(221, 214, 254, 0.25)');
      drawWall(c000, c001, c011, c010, isDark ? 'rgba(6, 182, 212, 0.06)' : 'rgba(224, 242, 254, 0.28)');

      // Room wireframe edges
      const edges = [
        [c000, c100], [c100, c101], [c101, c001], [c001, c000],
        [c010, c110], [c110, c111], [c111, c011], [c011, c010],
        [c000, c010], [c100, c110], [c101, c111], [c001, c011]
      ];
      ctx.strokeStyle = isDark ? 'rgba(34, 211, 238, 0.55)' : 'rgba(8, 145, 178, 0.55)';
      ctx.lineWidth = 1.6;
      edges.forEach(([a, b]) => {
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      });

      // Reference Furniture Silhouette (Bed / Study Desk for scale)
      const bedW = Math.min(rx * 0.45, 0.36);
      const bedL = Math.min(rz * 0.55, 0.45);
      const bx0 = -rx + 0.12;
      const bz0 = -rz + 0.12;
      const bH = Math.min(ry * 0.22, 0.16);
      const b00 = project(bx0, 0, bz0);
      const b10 = project(bx0 + bedW, 0, bz0);
      const b11 = project(bx0 + bedW, 0, bz0 + bedL);
      const b01 = project(bx0, 0, bz0 + bedL);
      const bt00 = project(bx0, bH, bz0);
      const bt10 = project(bx0 + bedW, bH, bz0);
      const bt11 = project(bx0 + bedW, bH, bz0 + bedL);
      const bt01 = project(bx0, bH, bz0 + bedL);

      drawWall(bt00, bt10, bt11, bt01, isDark ? 'rgba(148, 163, 184, 0.16)' : 'rgba(148, 163, 184, 0.26)');
      ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.35)' : 'rgba(100, 116, 139, 0.4)';
      ctx.lineWidth = 1;
      [
        [b00, b10], [b10, b11], [b11, b01], [b01, b00],
        [bt00, bt10], [bt10, bt11], [bt11, bt01], [bt01, bt00],
        [b00, bt00], [b10, bt10], [b11, bt11], [b01, bt01]
      ].forEach(([a, b]) => {
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      });

      // 3D Corsi-Rosenthal Purifier Cube (Centered)
      const cubeHalf = 0.16 + (filterCount >= 4 ? 0.04 : 0);
      const cubeH = 0.26;
      const p00 = project(-cubeHalf, 0, -cubeHalf);
      const p10 = project(cubeHalf, 0, -cubeHalf);
      const p11 = project(cubeHalf, 0, cubeHalf);
      const p01 = project(-cubeHalf, 0, cubeHalf);
      const pt00 = project(-cubeHalf, cubeH, -cubeHalf);
      const pt10 = project(cubeHalf, cubeH, -cubeHalf);
      const pt11 = project(cubeHalf, cubeH, cubeHalf);
      const pt01 = project(-cubeHalf, cubeH, cubeHalf);

      // Cube filter faces (mint-cyan pleated look)
      drawWall(p00, p10, pt10, pt00, isDark ? 'rgba(16, 185, 129, 0.35)' : 'rgba(16, 185, 129, 0.45)');
      drawWall(p10, p11, pt11, pt10, isDark ? 'rgba(6, 182, 212, 0.35)' : 'rgba(6, 182, 212, 0.45)');
      drawWall(p11, p01, pt01, pt11, isDark ? 'rgba(16, 185, 129, 0.28)' : 'rgba(16, 185, 129, 0.38)');
      drawWall(p01, p00, pt00, pt01, isDark ? 'rgba(6, 182, 212, 0.28)' : 'rgba(6, 182, 212, 0.38)');
      // Fan Shroud Top Face
      drawWall(pt00, pt10, pt11, pt01, isDark ? 'rgba(15, 23, 42, 0.9)' : 'rgba(255, 255, 255, 0.92)');

      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 1.8;
      [
        [pt00, pt10], [pt10, pt11], [pt11, pt01], [pt01, pt00],
        [p00, pt00], [p10, pt10], [p11, pt11], [p01, pt01],
        [p00, p10], [p10, p11], [p11, p01], [p01, p00]
      ].forEach(([a, b]) => {
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      });

      // Fan Ring & Rotating Impeller Blades on top face
      const fanCenter = project(0, cubeH + 0.005, 0);
      ctx.beginPath();
      ctx.ellipse(fanCenter.sx, fanCenter.sy, cubeHalf * fanCenter.factor * 0.68, cubeHalf * fanCenter.factor * 0.38, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (isPlaying) {
        phaseRef.current += 0.055 * (safeAch / 4);
      }

      for (let b = 0; b < 4; b++) {
        const ang = phaseRef.current + (b * Math.PI) / 2;
        const bx = Math.cos(ang) * cubeHalf * 0.62;
        const bz = Math.sin(ang) * cubeHalf * 0.62;
        const bladeEnd = project(bx, cubeH + 0.01, bz);
        ctx.beginPath();
        ctx.moveTo(fanCenter.sx, fanCenter.sy);
        ctx.lineTo(bladeEnd.sx, bladeEnd.sy);
        ctx.strokeStyle = '#7c3aed';
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }

      // Clean Air Upward Vortex Plume Streamlines
      const streamCount = 6;
      for (let s = 0; s < streamCount; s++) {
        const baseAngle = (s / streamCount) * Math.PI * 2 + phaseRef.current * 0.35;
        ctx.beginPath();
        for (let k = 0; k <= 12; k++) {
          const prog = k / 12;
          const heightVal = cubeH + prog * (ry - cubeH) * 0.92;
          const spread = 0.08 + prog * Math.min(rx, rz) * 0.72;
          const swirlAngle = baseAngle + prog * 1.4;
          const px = Math.cos(swirlAngle) * spread;
          const pz = Math.sin(swirlAngle) * spread;
          const pt = project(px, heightVal, pz);
          if (k === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.strokeStyle = isDark
          ? `rgba(52, 211, 153, ${0.22 + clearanceRatio * 0.32})`
          : `rgba(6, 182, 212, ${0.25 + clearanceRatio * 0.38})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // Floating Airborne Particles (transitioning from hazy amber PM2.5 to purified cyan)
      const particles = particlesRef.current;
      const speedMul = isPlaying ? 0.7 + safeAch * 0.25 : 0;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (isPlaying) {
          // Gentle convective pull toward purifier at center, lift, then circulate outward
          const distCenter = Math.hypot(p.x, p.z);
          if (p.y < 0.25 && distCenter > 0.18) {
            p.x -= (p.x / distCenter) * 0.012 * speedMul;
            p.z -= (p.z / distCenter) * 0.012 * speedMul;
          } else if (distCenter <= 0.25 && p.y < 0.88) {
            p.y += 0.018 * speedMul;
          } else {
            p.x += p.vx * speedMul;
            p.z += p.vz * speedMul;
            p.y -= 0.004 * speedMul;
          }

          if (p.x > 1) p.x = -1;
          if (p.x < -1) p.x = 1;
          if (p.z > 1) p.z = -1;
          if (p.z < -1) p.z = 1;
          if (p.y > 0.96) p.y = 0.08;
          if (p.y < 0.04) p.y = 0.85;
        }

        const worldX = p.x * rx * 0.92;
        const worldY = p.y * ry * 0.92;
        const worldZ = p.z * rz * 0.92;
        const pt = project(worldX, worldY, worldZ);

        // Determine if particle looks hazy amber (early minutes) or filtered cyan-mint
        const isCleaned = p.cleanProgress < clearanceRatio * 0.92 + 0.12;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, p.size * (pt.factor / 150), 0, Math.PI * 2);
        if (isCleaned) {
          ctx.fillStyle = isDark ? 'rgba(52, 211, 153, 0.72)' : 'rgba(6, 182, 212, 0.78)';
        } else {
          ctx.fillStyle = isDark ? 'rgba(251, 146, 60, 0.75)' : 'rgba(244, 63, 94, 0.65)';
        }
        ctx.fill();
      }

      // Dimension Labels on Canvas Edges
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillStyle = isDark ? '#94a3b8' : '#334155';
      const midLen = project(0, 0, rz + 0.18);
      ctx.fillText(`${safeLength} ft`, midLen.sx - 16, midLen.sy + 12);
      const midWid = project(rx + 0.18, 0, 0);
      ctx.fillText(`${safeWidth} ft`, midWid.sx - 12, midWid.sy + 8);
      const topH = project(-rx - 0.12, ry * 0.5, -rz);
      ctx.fillText(`${safeHeight} ft`, topH.sx - 28, topH.sy);

      ctx.restore();
      if (isPlaying) {
        animId = requestAnimationFrame(render);
      }
    };

    render();
    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [safeLength, safeWidth, safeHeight, safeAch, filterCount, yaw, pitch, isPlaying, clearanceRatio, theme]);

  // Pointer drag handlers for 3D orbit
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDraggingRef.current = true;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastPointerRef.current.x;
    const dy = e.clientY - lastPointerRef.current.y;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    setYaw(prev => prev + dx * 0.01);
    setPitch(prev => Math.max(0.08, Math.min(1.25, prev + dy * 0.008)));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDraggingRef.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  // Exponential decay SVG points for 0 to 60 minutes
  const curvePoints = Array.from({ length: 13 }, (_, idx) => {
    const mins = idx * 5;
    const conc = ambientPm25 * Math.exp(-safeAch * (mins / 60));
    const x = 16 + (mins / 60) * 268;
    const y = 78 - (conc / Math.max(1, ambientPm25)) * 62;
    return { mins, conc: Math.round(conc), x, y };
  });
  const pathD = curvePoints.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(' ');
  const areaD = `${pathD} L 284 78 L 16 78 Z`;

  return (
    <div className="aura-card rounded-3xl p-5 sm:p-6 space-y-5">
      {/* Simulator Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-cyan-700 dark:text-cyan-300">
            <Box className="w-3.5 h-3.5" />
            Interactive 3D Airflow &amp; Clearance Twin
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white font-display">
            Live {safeLength}×{safeWidth}×{safeHeight} ft Room Simulation
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying(p => !p)}
            aria-label={isPlaying ? 'Pause 3D airflow simulation' : 'Play 3D airflow simulation'}
            className="btn-streak px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 shadow-sm"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" /> : <Play className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setYaw(0.62);
              setPitch(0.42);
              setSimMinute(0);
            }}
            aria-label="Reset 3D camera angle and timer"
            className="btn-streak px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 shadow-sm"
          >
            <RotateCcw className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
            <span>Reset View</span>
          </button>
        </div>
      </div>

      {/* 3D Interactive Canvas */}
      <div className="relative rounded-2xl overflow-hidden border border-cyan-200/70 dark:border-slate-800 bg-gradient-to-br from-sky-50/90 via-white to-emerald-50/80 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-[290px] sm:h-[330px] cursor-grab active:cursor-grabbing block touch-pan-y"
          aria-label={`Interactive 3D airflow simulation of a ${safeLength} by ${safeWidth} by ${safeHeight} foot room with a ${filterCount}-filter Corsi-Rosenthal purifier running at ${safeAch} air changes per hour.`}
        />

        {/* Top-left HUD badge */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-700 text-[11px] font-bold text-slate-800 dark:text-slate-100 shadow-sm backdrop-blur">
            t = {simMinute} min &bull; PM2.5: <span className={currentConcentration <= 35 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}>{currentConcentration} µg/m³</span>
          </span>
          <span className="px-2.5 py-1 rounded-full bg-emerald-50/95 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-700/60 text-[11px] font-bold text-emerald-800 dark:text-emerald-300 shadow-sm">
            {Math.round(clearanceRatio * 100)}% Cleared
          </span>
        </div>

        {/* Bottom-right drag hint & legend */}
        <div className="pointer-events-none absolute bottom-3 right-3 left-3 flex flex-wrap items-center justify-between gap-2 text-[10px]">
          <div className="flex items-center gap-3 px-2.5 py-1 rounded-full bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-300 shadow-sm">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" aria-hidden="true"></span>
              Ambient PM2.5
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-cyan-500 inline-block" aria-hidden="true"></span>
              Filtered Airflow
            </span>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-medium shadow-sm flex items-center gap-1">
            <Eye className="w-3 h-3 text-cyan-600" />
            Drag to orbit 3D room
          </span>
        </div>
      </div>

      {/* Keyboard-Accessible Orbit Angle Slider & Preset Views */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center text-xs bg-slate-50/80 dark:bg-slate-900/60 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800">
        <div>
          <label htmlFor="orbit-yaw" className="flex items-center justify-between font-semibold text-slate-700 dark:text-slate-300 mb-1">
            <span className="flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
              Camera Rotation
            </span>
            <span className="font-mono text-[11px] text-slate-500">{Math.round((yaw * 180) / Math.PI)}°</span>
          </label>
          <input
            id="orbit-yaw"
            type="range"
            min={-1.5}
            max={2.5}
            step={0.05}
            value={yaw}
            onChange={e => setYaw(parseFloat(e.target.value))}
            className="w-full accent-cyan-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
          <button
            type="button"
            onClick={() => { setYaw(0.62); setPitch(0.42); }}
            className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold hover:border-cyan-400 transition-colors"
          >
            Isometric
          </button>
          <button
            type="button"
            onClick={() => { setYaw(0); setPitch(1.22); }}
            className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold hover:border-cyan-400 transition-colors"
          >
            Top-Down
          </button>
          <button
            type="button"
            onClick={() => { setYaw(0); setPitch(0.14); }}
            className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold hover:border-cyan-400 transition-colors"
          >
            Elevation
          </button>
        </div>
      </div>

      {/* Particle Clearance Decay Curve + Quantitative Table Summary */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-7 p-4 rounded-2xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center justify-between mb-2 text-xs">
            <span className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              <Wind className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              PM2.5 Clearance Trajectory ({safeAch} ACH)
            </span>
            <span className="font-mono text-[11px] text-cyan-700 dark:text-cyan-300 font-semibold">
              90% clear in ~{minsTo90Pct} mins
            </span>
          </div>
          <svg viewBox="0 0 300 92" className="w-full h-24 overflow-visible" role="img" aria-label={`PM2.5 exponential decay curve showing drop from ${ambientPm25} to ${curvePoints[curvePoints.length - 1].conc} micrograms per cubic meter over 60 minutes`}>
            <defs>
              <linearGradient id="auraDecayFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
              </linearGradient>
              <linearGradient id="auraDecayLine" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#f43f5e" />
                <stop offset="45%" stopColor="#06b6d4" />
                <stop offset="100%" stopColor="#10b981" />
              </linearGradient>
            </defs>
            {/* Axis lines */}
            <line x1="16" y1="78" x2="284" y2="78" stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth="1" />
            <path d={areaD} fill="url(#auraDecayFill)" />
            <path d={pathD} fill="none" stroke="url(#auraDecayLine)" strokeWidth="2.5" strokeLinecap="round" />
            <text x="16" y="89" fontSize="9" fill="currentColor" className="text-slate-500 font-mono">0m ({ambientPm25})</text>
            <text x="135" y="89" fontSize="9" fill="currentColor" className="text-slate-500 font-mono">30m</text>
            <text x="242" y="89" fontSize="9" fill="currentColor" className="text-emerald-600 dark:text-emerald-400 font-mono font-bold">60m ({curvePoints[curvePoints.length - 1].conc})</text>
          </svg>
        </div>

        <div className="md:col-span-5 grid grid-cols-2 gap-2.5 text-xs">
          <div className="p-3 rounded-xl bg-gradient-to-br from-cyan-50 to-white dark:from-slate-900 dark:to-slate-900 border border-cyan-200/80 dark:border-slate-800">
            <div className="text-[11px] text-slate-600 dark:text-slate-400">Room Volume</div>
            <div className="text-lg font-black text-slate-900 dark:text-white font-display">
              {(safeLength * safeWidth * safeHeight).toLocaleString()} <span className="text-[11px] font-medium text-slate-500">ft³</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-50 to-white dark:from-slate-900 dark:to-slate-900 border border-emerald-200/80 dark:border-slate-800">
            <div className="text-[11px] text-slate-600 dark:text-slate-400">Purifier Output</div>
            <div className="text-lg font-black text-emerald-700 dark:text-emerald-400 font-display">
              {cadrCfm} <span className="text-[11px] font-medium text-slate-500">CFM</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-gradient-to-br from-violet-50 to-white dark:from-slate-900 dark:to-slate-900 border border-violet-200/80 dark:border-slate-800 col-span-2 flex items-center justify-between">
            <div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400">90% Smog Clearance Time</div>
              <div className="text-base font-extrabold text-violet-700 dark:text-violet-300 font-display">
                ~{minsTo90Pct} minutes
              </div>
            </div>
            <CheckCircle2 className="w-5 h-5 text-emerald-500" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
};
