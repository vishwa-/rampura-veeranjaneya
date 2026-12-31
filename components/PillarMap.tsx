"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { NAKSHATRA_PILLARS, NakshatraPillar, Point, routeTo } from "@/lib/nakshatra-pillars";

/**
 * The temple floor as one SVG that tilts from a flat plan into a 3D view.
 * Plain projected SVG: no WebGL and no extra library, so it runs on any phone.
 * The SVG is drawn at its real pixel width, so text never shrinks on mobile.
 */
interface Props {
  selected: NakshatraPillar | null;
  view: "flat" | "3d";
  rotation: number;
  pitch?: number;
  isKn: boolean;
  onSelect: (p: NakshatraPillar) => void;
  onRotate: (deg: number) => void;
  onPitch?: (deg: number) => void;
}

const CX = 650, CY = 436;
const PILLAR_H = 118;
const SANCTUM = { x1: 294, y1: 505, x2: 644, y2: 718, h: 122 };
const SHRINE = { x1: 298, y1: 157, x2: 504, y2: 362, h: 128 };
const FLAG = { x: 1150, y: 612, h: 200 };
const IN_SHRINE = [6, 7, 15, 16];
const FLOOR: Point[] = [[212, 72], [1029, 72], [1029, 800], [212, 800]];

const ACCENT = "#EE5A2A", MAROON = "#7C1D24", GOLD = "#C2963A";
const GRANITE = { l: "#6d675f", r: "#4d4842", t: "#8d867c", s: "#5a554e" };
const PICKED = { l: "#F0793C", r: "#C2461A", t: "#F9B48F", s: "#EE5A2A" };
const STONE = { l: "#d5cdbf", r: "#b5ab9b", t: "#e6dfd3" };

type P2 = [number, number];
type Rect = { x1: number; y1: number; x2: number; y2: number };

const d = (pts: P2[]) => "M" + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L") + "Z";

export const PillarMap: React.FC<Props> = ({ selected, view, rotation, pitch: pitchDeg = 57, isKn, onSelect, onRotate, onPitch }) => {
  const box = useRef<HTMLDivElement | null>(null);
  const [W, setW] = useState(680);
  const [k, setK] = useState(0); // 0 = flat plan, 1 = 3D
  const [dragging, setDragging] = useState(false);
  const kRef = useRef(0);
  const drag = useRef<{ x: number; y: number; rot: number; pitch: number; moved: boolean } | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setW(Math.max(260, Math.round(el.clientWidth)));
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const goal = view === "3d" ? 1 : 0;
    const from = kRef.current;
    if (from === goal) return;
    const set = (v: number) => { kRef.current = v; setK(v); };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { set(goal); return; }
    let raf = 0;
    const t0 = performance.now();
    const step = (t: number) => {
      const u = Math.min(1, Math.max(0, (t - t0) / 650));
      set(u === 1 ? goal : from + (goal - from) * u * u * (3 - 2 * u));
      if (u < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [view]);

  const small = W < 520;
  const H = Math.round(W * (small ? 0.92 : 0.76));

  const scene = useMemo(() => {
    const a = (rotation * Math.PI / 180) * k;
    const c = Math.cos(a), s = Math.sin(a);
    const pitch = (90 - pitchDeg * k) * Math.PI / 180;
    const sp = Math.sin(pitch), cp = k === 0 ? 0 : Math.cos(pitch);
    const raw = (x: number, y: number, z = 0): P2 => {
      const dx = x - CX, dy = y - CY;
      return [dx * c - dy * s, (dx * s + dy * c) * sp - z * cp];
    };
    const probe = [
      ...FLOOR.map((p) => raw(p[0], p[1])), ...FLOOR.map((p) => raw(p[0], p[1], PILLAR_H)),
      raw(1165, 259), raw(1130, 259, PILLAR_H + 18), raw(FLAG.x + 20, FLAG.y), raw(FLAG.x, FLAG.y, FLAG.h),
    ];
    const xs = probe.map((p) => p[0]), ys = probe.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const padX = small ? 12 : 26, padT = 46, padB = 26;
    const sc = Math.min((W - padX * 2) / (x1 - x0), (H - padT - padB) / (y1 - y0));
    const ox = W / 2 - ((x0 + x1) / 2) * sc;
    const oy = padT + (H - padT - padB) / 2 - ((y0 + y1) / 2) * sc;
    const pr = (x: number, y: number, z = 0): P2 => {
      const q = raw(x, y, z);
      return [ox + q[0] * sc, oy + q[1] * sc];
    };
    /** Is footprint a hidden behind footprint b, as seen by the viewer? */
    const behind = (p: Rect, q: Rect): boolean => {
      let v = 0;
      if (p.x2 <= q.x1) v += Math.sign(s); else if (q.x2 <= p.x1) v -= Math.sign(s);
      if (p.y2 <= q.y1) v += Math.sign(c); else if (q.y2 <= p.y1) v -= Math.sign(c);
      return v > 0;
    };
    return { c, s, sc, pr, behind, tilt: sp };
  }, [W, H, k, rotation, pitchDeg, small]);

  const { c, s, sc, pr, behind, tilt } = scene;
  const flat = k === 0;

  /** Visible faces of an upright box. */
  const block = (r: Rect, z0: number, z1: number, col: { l: string; r: string; t: string }, key: string, opacity = 1) => {
    const p: Point[] = [[r.x1, r.y1], [r.x2, r.y1], [r.x2, r.y2], [r.x1, r.y2]];
    // outward normal of each side, as [depth, screen-x]
    const nrm: P2[] = [[-c, s], [s, c], [c, -s], [-s, -c]];
    const sides: React.ReactNode[] = [];
    if (!flat) {
      nrm.forEach((v, i) => {
        if (v[0] <= 0.001) return;
        const m = p[i], n = p[(i + 1) % 4];
        sides.push(
          <path key={i} d={d([pr(m[0], m[1], z0), pr(n[0], n[1], z0), pr(n[0], n[1], z1), pr(m[0], m[1], z1)])} fill={v[1] < 0 ? col.l : col.r} />
        );
      });
    }
    return (
      <g key={key} opacity={opacity}>
        {sides}
        <path d={d(p.map((q) => pr(q[0], q[1], z1)))} fill={col.t} />
      </g>
    );
  };
  const sq = (x: number, y: number, h: number): Rect => ({ x1: x - h, y1: y - h, x2: x + h, y2: y + h });

  const pillar = (p: NakshatraPillar, ghost = false) => {
    const on = selected?.n === p.n;
    const col = on ? PICKED : GRANITE;
    const key = (ghost ? "g" : "p") + p.n;
    if (flat) {
      const q = pr(p.x, p.y);
      const r = Math.max(small ? 10.5 : 13, 17 * sc) + (on ? 3 : 0);
      return (
        <g key={key}>
          <circle cx={q[0].toFixed(1)} cy={q[1].toFixed(1)} r={r.toFixed(1)} fill={on ? ACCENT : "#3A352F"} stroke="#FCFBF8" strokeWidth={1.5} />
          <text x={q[0].toFixed(1)} y={(q[1] + 4).toFixed(1)} textAnchor="middle" fontSize={small ? 11 : 13} fontWeight={700} fill="#fff">{p.n}</text>
        </g>
      );
    }
    const u = (h: number, z: number): [P2, P2] => { const q = pr(p.x, p.y, z); return [[q[0] - h * sc, q[1]], [q[0] + h * sc, q[1]]]; };
    // turned-stone silhouette: neck, bell, neck, disc
    const prof: P2[] = [[11, 28], [11, 48], [8.5, 51], [8.5, 56], [12, 62], [13.5, 72], [11, 80], [8, 84], [14, 90], [9, 95], [15, 100]];
    const lft = prof.map(([h, z]) => u(h, z)[0]);
    const rgt = prof.map(([h, z]) => u(h, z)[1]).reverse();
    const mid = pr(p.x, p.y, 28);
    return (
      <g key={key} opacity={ghost ? 0.42 : 1}>
        {block(sq(p.x, p.y, 20), 0, 6, col, "a")}
        {block(sq(p.x, p.y, 16), 6, 28, col, "b")}
        <path d={d([...lft, ...rgt])} fill={col.s} />
        <path d={d([...prof.map(([h, z]) => { const q = pr(p.x, p.y, z); return [q[0] + h * 0.15 * sc, q[1]] as P2; }), ...rgt])} fill={col.r} opacity={0.65} />
        <ellipse cx={mid[0].toFixed(1)} cy={mid[1].toFixed(1)} rx={(11 * sc).toFixed(1)} ry={(11 * sc * tilt).toFixed(1)} fill={col.s} />
        {block(sq(p.x, p.y, 18), 100, PILLAR_H, col, "c")}
      </g>
    );
  };

  const label = (x: number, y: number, z: number, text: string, fill = "#3A352F") => {
    const q = pr(x, y, flat ? 0 : z);
    return (
      <text x={q[0].toFixed(1)} y={(q[1] + 4).toFixed(1)} textAnchor="middle" fontSize={small ? 11 : 14} fontWeight={700} fill={fill} stroke="#FCFBF8" strokeWidth={3} paintOrder="stroke" strokeLinejoin="round">
        {text}
      </text>
    );
  };

  const sanctum = () => (
    <g key="sanctum">
      {block({ x1: 288, y1: 499, x2: 650, y2: 724 }, 0, 14, STONE, "a")}
      {block(SANCTUM, 14, 108, STONE, "b")}
      {!flat && s > 0.001 && (
        <path d={d([pr(644, 582, 14), pr(644, 642, 14), pr(644, 642, 84), pr(644, 582, 84)])} fill={MAROON} stroke={GOLD} strokeWidth={1.2} />
      )}
      {block({ x1: 286, y1: 497, x2: 652, y2: 726 }, 108, SANCTUM.h, STONE, "c")}
      {flat && <path d={d([pr(640, 582), pr(652, 582), pr(652, 642), pr(640, 642)])} fill={MAROON} />}
      {label(469, 611, SANCTUM.h, isKn ? "ಕುಬೇರ ಆಂಜನೇಯ" : "Kubera Anjaneya")}
    </g>
  );

  const shrine = () => {
    const r = SHRINE;
    const p: Point[] = [[r.x1, r.y1], [r.x2, r.y1], [r.x2, r.y2], [r.x1, r.y2]];
    const depth = [-c, s, c, -s];
    const face = (i: number, front: boolean) => {
      if (depth[i] > 0.001 !== front) return null;
      const m = p[i], n = p[(i + 1) % 4];
      const quad = (z0: number, z1: number) => d([pr(m[0], m[1], z0), pr(n[0], n[1], z0), pr(n[0], n[1], z1), pr(m[0], m[1], z1)]);
      return (
        <g key={i}>
          <path d={quad(0, 110)} fill="#D9B27C" fillOpacity={front ? 0.16 : 0.3} stroke="#8A5423" strokeWidth={front ? 1.8 : 1} />
          <path d={quad(0, 12)} fill="#8A5423" fillOpacity={0.9} />
          <path d={quad(100, 114)} fill="#8A5423" fillOpacity={0.95} />
        </g>
      );
    };
    const inside = NAKSHATRA_PILLARS.filter((q) => IN_SHRINE.includes(q.n))
      .sort((m, n) => (m.x * s + m.y * c) - (n.x * s + n.y * c));
    const roof = d(([[r.x1 - 8, r.y1 - 8], [r.x2 + 8, r.y1 - 8], [r.x2 + 8, r.y2 + 8], [r.x1 - 8, r.y2 + 8]] as Point[]).map((q) => pr(q[0], q[1], 114)));
    return (
      <g key="shrine">
        <path d={d(p.map((q) => pr(q[0], q[1])))} fill="#EBD3AC" stroke="#8A5423" strokeWidth={1.5} />
        {!flat && [0, 1, 2, 3].map((i) => face(i, false))}
        {!flat && block({ x1: 380, y1: 238, x2: 424, y2: 282 }, 0, 30, { l: "#D9AE4E", r: GOLD, t: "#EACB7E" }, "seat")}
        {inside.map((q) => pillar(q))}
        {!flat && [0, 1, 2, 3].map((i) => face(i, true))}
        {!flat && <path d={roof} fill="#A8692F" fillOpacity={0.34} stroke="#8A5423" strokeWidth={1.5} />}
        {label(401, 260, 114, isKn ? "ಹಯಗ್ರೀವ ಸ್ವಾಮಿ" : small ? "Hayagreeva" : "Hayagreeva Swami", MAROON)}
      </g>
    );
  };

  const flag = () => {
    const b = pr(FLAG.x, FLAG.y), t = pr(FLAG.x, FLAG.y, FLAG.h), n = pr(FLAG.x, FLAG.y, FLAG.h - 34);
    return (
      <g key="flag">
        {!flat && block(sq(FLAG.x, FLAG.y, 18), 0, 16, STONE, "a")}
        {flat
          ? <circle cx={b[0].toFixed(1)} cy={b[1].toFixed(1)} r={6} fill={GOLD} />
          : <>
              <path d={`M${pr(FLAG.x, FLAG.y, 16).map((v) => v.toFixed(1)).join(" ")}L${t.map((v) => v.toFixed(1)).join(" ")}`} stroke={GOLD} strokeWidth={Math.max(3, 9 * sc)} strokeLinecap="round" />
              <path d={`M${n[0].toFixed(1)} ${n[1].toFixed(1)}h${(34 * sc).toFixed(1)}v${(20 * sc).toFixed(1)}h${(-34 * sc).toFixed(1)}z`} fill="#E0B95A" stroke={GOLD} />
            </>}
        <text x={Math.max(46, Math.min(b[0], W - (flat ? 44 : 48))).toFixed(1)} y={(b[1] + (flat ? 21 : 26 * sc + 12)).toFixed(1)} textAnchor="middle" fontSize={11} fontWeight={600} fill="#6B655C" stroke="#FCFBF8" strokeWidth={3} paintOrder="stroke">
          {isKn ? "ಧ್ವಜಸ್ತಂಭ" : "Dhwajastambha"}
        </text>
      </g>
    );
  };

  // Painter's order: draw whatever has nothing left behind it.
  const items: { r: Rect; el: () => React.ReactNode }[] = [
    { r: { x1: 286, y1: 497, x2: 652, y2: 726 }, el: sanctum },
    { r: { x1: 290, y1: 149, x2: 512, y2: 370 }, el: shrine },
    { r: sq(FLAG.x, FLAG.y, 18), el: flag },
    ...NAKSHATRA_PILLARS.filter((p) => !IN_SHRINE.includes(p.n)).map((p) => ({ r: sq(p.x, p.y, 20), el: () => pillar(p) })),
  ];
  const ordered: React.ReactNode[] = [];
  const left = items.slice();
  while (left.length) {
    let i = left.findIndex((it) => !left.some((o) => o !== it && behind(o.r, it.r)));
    if (i < 0) i = 0;
    ordered.push(left.splice(i, 1)[0].el());
  }

  const line = selected && selected.n !== 2 ? "M" + routeTo(selected).map((q) => pr(q[0], q[1]).map((v) => v.toFixed(1)).join(" ")).join("L") : "";
  const start = pr(1070, 259);
  const steps = [[185, 334], [539, 686]].flatMap(([y0, y1]) =>
    [0, 1, 2, 3].map((i) => {
      const m = pr(1032 + i * 13, y0), n = pr(1032 + i * 13, y1);
      return <path key={`${y0}-${i}`} d={`M${m[0].toFixed(1)} ${m[1].toFixed(1)}L${n[0].toFixed(1)} ${n[1].toFixed(1)}`} stroke="#A89F90" strokeWidth={2} />;
    })
  );

  let pin: React.ReactNode = null;
  if (selected) {
    const top = pr(selected.x, selected.y, flat ? 0 : PILLAR_H);
    const text = `${selected.n} · ${isKn ? selected.kn : selected.en}`;
    const fontSize = small ? 12 : 14;
    const pillH = small ? 23 : 27;
    const charW = small ? (isKn ? 8.2 : 7.2) : (isKn ? 9.5 : 8.3);
    const w = Math.min(W - 8, text.length * charW + (small ? 18 : 24));
    const x = Math.min(W - w / 2 - 4, Math.max(w / 2 + 4, top[0]));
    const gap = flat ? (small ? 16 : 20) : 12;
    const y = Math.max(pillH + 2, top[1] - gap);
    pin = (
      <g>
        {flat && small && (
          <circle cx={top[0].toFixed(1)} cy={top[1].toFixed(1)} r={17} fill="none" stroke={ACCENT} strokeWidth={2.5} opacity={0.55} />
        )}
        <path d={`M${(top[0] - 5).toFixed(1)} ${(y - 1).toFixed(1)}h10l-5 8z`} fill={MAROON} />
        <rect x={(x - w / 2).toFixed(1)} y={(y - pillH).toFixed(1)} width={w.toFixed(1)} height={pillH} rx={small ? 6 : 8} fill={MAROON} />
        <text x={x.toFixed(1)} y={(y - (small ? 7 : 9)).toFixed(1)} textAnchor="middle" fontSize={fontSize} fontWeight={700} fill="#fff">{text}</text>
      </g>
    );
  }

  const pickAt = (clientX: number, clientY: number) => {
    const b = box.current!.getBoundingClientRect();
    const mx = clientX - b.left, my = clientY - b.top;
    let best: NakshatraPillar | null = null, dist = 30;
    for (const p of NAKSHATRA_PILLARS) {
      const q = pr(p.x, p.y), t = pr(p.x, p.y, flat ? 0 : PILLAR_H);
      const cy = Math.min(q[1], Math.max(t[1], my));
      const v = Math.hypot(mx - q[0], my - cy);
      if (v < dist) { dist = v; best = p; }
    }
    if (best) onSelect(best);
  };

  return (
    <div
      ref={box}
      data-testid="pillar-map"
      tabIndex={view === "3d" ? 0 : undefined}
      style={{
        width: "100%",
        height: H,
        overflow: "hidden",
        touchAction: view === "3d" ? "pan-y pinch-zoom" : "auto",
        cursor: view === "3d" ? (dragging ? "grabbing" : "grab") : "pointer",
        userSelect: "none",
        WebkitUserSelect: "none",
        outline: "none",
      }}
      onKeyDown={(e) => {
        if (view !== "3d") return;
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          onRotate(rotation + 15);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          onRotate(rotation - 15);
        } else if (e.key === "ArrowUp" && onPitch) {
          e.preventDefault();
          onPitch(Math.min(80, Math.max(25, pitchDeg - 6)));
        } else if (e.key === "ArrowDown" && onPitch) {
          e.preventDefault();
          onPitch(Math.min(80, Math.max(25, pitchDeg + 6)));
        }
      }}
      onPointerDown={(e) => {
        if (e.isPrimary) {
          drag.current = { x: e.clientX, y: e.clientY, rot: rotation, pitch: pitchDeg, moved: false };
        }
      }}
      onPointerMove={(e) => {
        const g = drag.current;
        if (!g || !e.isPrimary) return;
        if (!g.moved && Math.hypot(e.clientX - g.x, e.clientY - g.y) > 7) {
          g.moved = true;
          if (view === "3d") {
            setDragging(true);
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        }
        if (g.moved && view === "3d") {
          onRotate(g.rot - (e.clientX - g.x) * (small ? 0.5 : 0.35));
          if (onPitch && e.pointerType !== "touch") {
            onPitch(Math.min(80, Math.max(25, g.pitch + (e.clientY - g.y) * 0.25)));
          }
        }
      }}
      onPointerUp={(e) => {
        const g = drag.current;
        drag.current = null;
        setDragging(false);
        if (g && !g.moved) pickAt(e.clientX, e.clientY);
      }}
      onPointerCancel={() => {
        drag.current = null;
        setDragging(false);
      }}
    >
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" style={{ display: "block", fontFamily: isKn ? "var(--font-kn)" : "var(--font-ui)" }}
        aria-label={selected
          ? (isKn ? `${selected.kn} ಸ್ತಂಭ ${selected.n} ಅನ್ನು ತೋರಿಸುವ ದೇವಸ್ಥಾನದ ನಕ್ಷೆ` : `Temple map showing pillar ${selected.n}, ${selected.en}`)
          : (isKn ? "27 ನಕ್ಷತ್ರ ಸ್ತಂಭಗಳ ದೇವಸ್ಥಾನದ ನಕ್ಷೆ" : "Temple map of the 27 nakshatra pillars")}>
        {!flat && block({ x1: 212, y1: 72, x2: 1029, y2: 800 }, -22, 0, { l: "#cfc5b3", r: "#b9ae9b", t: "#EFE8DA" }, "floor")}
        {flat && <path d={d(FLOOR.map((q) => pr(q[0], q[1])))} fill="#EFE8DA" stroke="#CFC5B3" strokeWidth={1.5} />}
        {steps}
        {line && <path d={line} fill="none" stroke={ACCENT} strokeWidth={small ? 3 : 4} strokeDasharray="8 6" strokeLinejoin="round" strokeLinecap="round" />}
        {ordered}
        {line && !flat && <path d={line} fill="none" stroke={ACCENT} strokeWidth={2} strokeDasharray="8 6" strokeLinejoin="round" opacity={0.45} />}
        {selected && !flat && pillar(selected, true)}
        {(!selected || selected.n !== 2) && (
          <g>
            <circle cx={start[0].toFixed(1)} cy={start[1].toFixed(1)} r={6} fill="#fff" stroke={ACCENT} strokeWidth={3} />
          </g>
        )}
        {pin}
      </svg>
    </div>
  );
};
