"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/context/LanguageContext";
import { PillarMap } from "@/components/PillarMap";
import { NAKSHATRA_PILLARS, NakshatraPillar, PLACE_TEXT, photoFor } from "@/lib/nakshatra-pillars";

const HOME_ROTATION = 38;
const HOME_PITCH = 57;
const STORE_KEY = "rmp_nakshatra";
const norm = (r: number) => ((((r + 180) % 360) + 360) % 360) - 180;
const clampPitch = (p: number) => Math.min(80, Math.max(25, p));

export const NakshatraFinder: React.FC = () => {
  const { isKn, t } = useLanguage();
  const [selected, setSelected] = useState<NakshatraPillar | null>(null);
  const [view, setView] = useState<"flat" | "3d">("flat");
  const [rotation, setRotation] = useState(HOME_ROTATION);
  const [pitch, setPitch] = useState(HOME_PITCH);
  const rotRef = useRef(HOME_ROTATION);
  const pitchRef = useRef(HOME_PITCH);
  const animRef = useRef<number>(0);
  const mapRef = useRef<HTMLDivElement | null>(null);
  const comboRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [comboOpen, setComboOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);

  // A shared link (?star=rohini) wins over the star remembered on this phone.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    let slug = q.get("star");
    if (!slug) {
      try { slug = localStorage.getItem(STORE_KEY); } catch { /* storage blocked */ }
    }
    const hit = NAKSHATRA_PILLARS.find((p) => p.slug === slug);
    if (hit) setSelected(hit);
    if (q.get("view") === "3d") setView("3d");
  }, []);

  const pick = useCallback((p: NakshatraPillar) => {
    setSelected(p);
    setComboOpen(false);
    setIsTyping(false);
    setQuery("");
    try { localStorage.setItem(STORE_KEY, p.slug); } catch { /* storage blocked */ }
    window.history.replaceState(window.history.state, "", `/nakshatra?star=${p.slug}`);
  }, []);

  const sortedPillars = useMemo(
    () =>
      [...NAKSHATRA_PILLARS].sort((a, b) =>
        isKn ? a.kn.localeCompare(b.kn, "kn") : a.en.localeCompare(b.en, "en")
      ),
    [isKn]
  );

  const filteredPillars = useMemo(() => {
    const trimmed = isTyping ? query.trim() : "";
    const q = trimmed.toLowerCase();
    if (!q) return sortedPillars;
    return sortedPillars.filter(
      (p) =>
        p.en.toLowerCase().startsWith(q) ||
        p.kn.startsWith(trimmed) ||
        String(p.n).startsWith(q)
    );
  }, [sortedPillars, isTyping, query]);

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (comboRef.current && !comboRef.current.contains(e.target as Node)) {
        setComboOpen(false);
        setIsTyping(false);
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, []);
  const rotate = useCallback((r: number) => {
    if (animRef.current) { cancelAnimationFrame(animRef.current); animRef.current = 0; }
    const next = norm(r);
    rotRef.current = next;
    setRotation(next);
  }, []);

  const tilt = useCallback((p: number) => {
    if (animRef.current) { cancelAnimationFrame(animRef.current); animRef.current = 0; }
    const next = clampPitch(p);
    pitchRef.current = next;
    setPitch(next);
  }, []);

  const animateOrbit = useCallback((targetRot: number, targetPitch: number) => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    const goalRot = norm(targetRot);
    const goalPitch = clampPitch(targetPitch);
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      rotRef.current = goalRot;
      pitchRef.current = goalPitch;
      setRotation(goalRot);
      setPitch(goalPitch);
      return;
    }
    const startRot = rotRef.current;
    const deltaRot = norm(goalRot - startRot);
    const startPitch = pitchRef.current;
    const deltaPitch = goalPitch - startPitch;
    const t0 = performance.now();
    const step = (now: number) => {
      const u = Math.min(1, Math.max(0, (now - t0) / 280));
      const e = u * u * (3 - 2 * u);
      const r = norm(startRot + deltaRot * e);
      const p = startPitch + deltaPitch * e;
      rotRef.current = r;
      pitchRef.current = p;
      setRotation(r);
      setPitch(p);
      if (u < 1) {
        animRef.current = requestAnimationFrame(step);
      } else {
        animRef.current = 0;
      }
    };
    animRef.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => () => { if (animRef.current) cancelAnimationFrame(animRef.current); }, []);

  const pickFromList = (p: NakshatraPillar) => {
    pick(p);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    mapRef.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  };

  const name = (p: NakshatraPillar) => (isKn ? p.kn : p.en);
  const symbol = selected && (isKn ? selected.symbolKn : selected.symbolEn);
  const photo = selected && photoFor(selected);
  const share = selected
    ? "https://wa.me/?text=" + encodeURIComponent(
        t(`${selected.en} is pillar ${selected.n} at Sri Kshetra Rampura. See where it stands:`,
          `ಶ್ರೀ ಕ್ಷೇತ್ರ ರಾಂಪುರದಲ್ಲಿ ${selected.kn} ನಕ್ಷತ್ರದ ಸ್ತಂಭ ಸಂಖ್ಯೆ ${selected.n}. ಎಲ್ಲಿದೆ ಎಂದು ನೋಡಿ:`) +
        ` https://www.srikshetrarampura.in/nakshatra?star=${selected.slug}`)
    : "";

  const tab = (on: boolean): React.CSSProperties => ({
    flex: 1, minHeight: 46, padding: "0 1rem", border: 0, borderRadius: 8, cursor: "pointer",
    fontWeight: 700, fontSize: ".95rem", whiteSpace: "nowrap",
    background: on ? "#7C1D24" : "transparent", color: on ? "#fff" : "var(--ink-700)",
  });
  const round: React.CSSProperties = {
    width: 46, height: 46, borderRadius: 999, border: "1px solid var(--border-strong)",
    background: "var(--surface-raised)", color: "var(--ink-900)", fontSize: 22, lineHeight: 1, cursor: "pointer", flex: "none",
  };

  return (
    <>
      <section className="border-b border-line">
        <div className="wrap pt-12 sm:pt-16 pb-8 max-w-3xl mx-auto text-center">
          <div className="eyebrow">{t("The 27 Nakshatra Pillars", "27 ನಕ್ಷತ್ರ ಸ್ತಂಭಗಳು")}</div>
          <h1 className="display text-4xl sm:text-5xl mt-4">{t("Find your nakshatra pillar.", "ನಿಮ್ಮ ನಕ್ಷತ್ರ ಸ್ತಂಭವನ್ನು ಹುಡುಕಿ.")}</h1>
          <p className="mt-4 text-lg text-muted leading-relaxed">
            {t("Choose your birth star to see where its pillar stands in the temple.",
              "ನಿಮ್ಮ ಜನ್ಮ ನಕ್ಷತ್ರವನ್ನು ಆರಿಸಿ, ಅದರ ಸ್ತಂಭ ದೇವಸ್ಥಾನದಲ್ಲಿ ಎಲ್ಲಿದೆ ಎಂದು ನೋಡಿ.")}
          </p>
        </div>
      </section>

      <section className="bg-surface border-b border-line">
        <div className="wrap py-8 sm:py-12">
          <div ref={mapRef} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start" style={{ scrollMarginTop: "5.5rem" }}>
            <div className="lg:col-span-2 min-w-0">
              <div className="flex flex-col sm:flex-row gap-3 mb-4">
                <div ref={comboRef} className="relative flex-1 min-w-0">
                  <label htmlFor="nakshatra-search" className="sr-only">{t("Your nakshatra", "ನಿಮ್ಮ ನಕ್ಷತ್ರ")}</label>
                  <input
                    ref={inputRef}
                    id="nakshatra-search"
                    type="text"
                    role="combobox"
                    aria-expanded={comboOpen}
                    aria-controls="nakshatra-listbox"
                    aria-autocomplete="list"
                    autoComplete="off"
                    className="field"
                    style={{ minHeight: 54, fontSize: "1.05rem", fontWeight: 600, paddingRight: "4.2rem", backgroundImage: "none" }}
                    placeholder={t("Choose or type your nakshatra", "ನಿಮ್ಮ ನಕ್ಷತ್ರ ಆರಿಸಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ")}
                    value={isTyping ? query : selected ? (isKn ? `${selected.kn} · ${selected.en}` : `${selected.en} · ${selected.kn}`) : ""}
                    onFocus={(e) => {
                      setComboOpen(true);
                      setActiveIdx(0);
                      e.currentTarget.select();
                    }}
                    onClick={() => setComboOpen(true)}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setIsTyping(true);
                      setComboOpen(true);
                      setActiveIdx(0);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowDown") {
                        e.preventDefault();
                        setComboOpen(true);
                        setActiveIdx((i) => Math.min(filteredPillars.length - 1, i + 1));
                      } else if (e.key === "ArrowUp") {
                        e.preventDefault();
                        setComboOpen(true);
                        setActiveIdx((i) => Math.max(0, i - 1));
                      } else if (e.key === "Enter" && comboOpen && filteredPillars[activeIdx]) {
                        e.preventDefault();
                        pick(filteredPillars[activeIdx]);
                        inputRef.current?.blur();
                      } else if (e.key === "Escape") {
                        setComboOpen(false);
                        setIsTyping(false);
                        inputRef.current?.blur();
                      }
                    }}
                  />
                  <div className="absolute inset-y-0 right-2 flex items-center gap-1">
                    {(isTyping ? query.length > 0 : Boolean(selected)) && (
                      <button
                        type="button"
                        aria-label={t("Clear search", "ಹುಡುಕಾಟ ಅಳಿಸಿ")}
                        onClick={() => {
                          setQuery("");
                          setIsTyping(true);
                          setComboOpen(true);
                          setActiveIdx(0);
                          inputRef.current?.focus();
                        }}
                        className="p-1.5 rounded text-muted hover:text-ink"
                        style={{ background: "transparent", border: 0, cursor: "pointer", lineHeight: 1 }}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                          <path d="M18 6 6 18M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                    <button
                      type="button"
                      tabIndex={-1}
                      aria-label={t("Toggle nakshatra list", "ನಕ್ಷತ್ರ ಪಟ್ಟಿ ತೆರೆಯಿರಿ")}
                      onClick={() => {
                        if (comboOpen) {
                          setComboOpen(false);
                          setIsTyping(false);
                        } else {
                          setComboOpen(true);
                          setActiveIdx(0);
                          inputRef.current?.focus();
                        }
                      }}
                      className="p-1.5 rounded text-muted hover:text-ink"
                      style={{ background: "transparent", border: 0, cursor: "pointer", lineHeight: 1 }}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{ transform: comboOpen ? "rotate(180deg)" : "none", transition: "transform 160ms ease" }}
                      >
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </button>
                  </div>
                  {comboOpen && (
                    <ul
                      id="nakshatra-listbox"
                      role="listbox"
                      aria-label={t("Nakshatra list", "ನಕ್ಷತ್ರ ಪಟ್ಟಿ")}
                      className="absolute left-0 right-0 mt-1.5 border border-line shadow-lg overflow-y-auto"
                      style={{
                        zIndex: 40,
                        maxHeight: 280,
                        background: "var(--surface-raised)",
                        borderRadius: "var(--radius-sm)",
                        padding: 4,
                      }}
                    >
                      {filteredPillars.length === 0 ? (
                        <li className="px-3 py-2.5 text-sm text-muted">
                          {t("No matching nakshatra found.", "ಯಾವುದೇ ನಕ್ಷತ್ರ ಸಿಗಲಿಲ್ಲ.")}
                        </li>
                      ) : (
                        filteredPillars.map((p, idx) => {
                          const isSelected = selected?.n === p.n;
                          const isHighlighted = idx === activeIdx;
                          return (
                            <li key={p.n} role="option" aria-selected={isSelected}>
                              <button
                                type="button"
                                onMouseEnter={() => setActiveIdx(idx)}
                                onClick={() => pick(p)}
                                className="w-full flex items-center justify-between gap-3 text-left px-3 py-2.5 rounded"
                                style={{
                                  border: 0,
                                  cursor: "pointer",
                                  background: isSelected
                                    ? "#7C1D24"
                                    : isHighlighted
                                    ? "var(--surface-sunken)"
                                    : "transparent",
                                  color: isSelected ? "#fff" : "var(--ink-900)",
                                }}
                              >
                                <span className="font-semibold text-sm sm:text-base">
                                  {isKn ? `${p.kn} · ${p.en}` : `${p.en} · ${p.kn}`}
                                </span>
                                <span
                                  className="numeral text-xs shrink-0"
                                  style={{ color: isSelected ? "rgba(255,255,255,0.8)" : "var(--text-muted)" }}
                                >
                                  #{p.n}
                                </span>
                              </button>
                            </li>
                          );
                        })
                      )}
                    </ul>
                  )}
                </div>
                <div role="group" aria-label={t("Map view", "ನಕ್ಷೆಯ ನೋಟ")} className="flex gap-1" style={{ background: "var(--surface-sunken)", borderRadius: 11, padding: 4 }}>
                  <button type="button" aria-pressed={view === "flat"} style={tab(view === "flat")} onClick={() => setView("flat")}>{t("Flat map", "ನಕ್ಷೆ")}</button>
                  <button type="button" aria-pressed={view === "3d"} style={tab(view === "3d")} onClick={() => setView("3d")}>{t("3D view", "3D ನೋಟ")}</button>
                </div>
              </div>

              <div className="border border-line" style={{ background: "var(--surface-raised)", borderRadius: "var(--radius-md)", overflow: "hidden" }}>
                <PillarMap selected={selected} view={view} rotation={rotation} pitch={pitch} isKn={isKn} onSelect={pick} onRotate={rotate} onPitch={tilt} />
                <div className="flex items-center justify-between gap-3 px-4 py-3 border-t border-line" style={{ minHeight: 72 }}>
                  <p className="text-sm text-muted" style={{ lineHeight: 1.45 }}>
                    <span aria-hidden="true" style={{ display: "inline-block", width: 11, height: 11, borderRadius: 99, border: "3px solid var(--accent-primary)", background: "#fff", marginRight: 7, verticalAlign: "-1px" }} />
                    {view === "3d"
                      ? t("Entrance steps. Drag to rotate & tilt.", "ಪ್ರವೇಶದ ಮೆಟ್ಟಿಲು. ತಿರುಗಿಸಲು ಮತ್ತು ಓರೆಯಾಗಿಸಲು ಎಳೆಯಿರಿ.")
                      : t("Entrance steps. Tap any pillar.", "ಪ್ರವೇಶದ ಮೆಟ್ಟಿಲು. ಯಾವುದೇ ಸ್ತಂಭ ಒತ್ತಿ.")}
                  </p>
                  {view === "3d" && (
                    <div className="flex items-center gap-2 shrink-0">
                      {(Math.abs(rotation - HOME_ROTATION) > 0.5 || Math.abs(pitch - HOME_PITCH) > 0.5) && (
                        <button
                          type="button"
                          onClick={() => animateOrbit(HOME_ROTATION, HOME_PITCH)}
                          aria-label={t("Reset 3D view", "3D ನೋಟ ಮರುಹೊಂದಿಸಿ")}
                          className="px-3 text-xs font-semibold"
                          style={{
                            height: 46,
                            borderRadius: 999,
                            border: "1px solid var(--border-strong)",
                            background: "var(--surface-raised)",
                            color: "var(--ink-900)",
                            cursor: "pointer",
                          }}
                        >
                          {t("Reset", "ಮರುಹೊಂದಿಸಿ")}
                        </button>
                      )}
                      <button type="button" style={round} aria-label={t("Turn left", "ಎಡಕ್ಕೆ ತಿರುಗಿಸಿ")} onClick={() => animateOrbit(rotation + 30, pitch)}>↺</button>
                      <button type="button" style={round} aria-label={t("Turn right", "ಬಲಕ್ಕೆ ತಿರುಗಿಸಿ")} onClick={() => animateOrbit(rotation - 30, pitch)}>↻</button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div aria-live="polite" className="border border-line bg-bg min-w-0" style={{ borderRadius: "var(--radius-md)", overflow: "hidden" }}>
              {selected ? (
                <>
                  {photo ? (
                    <img key={photo} src={photo} width={520} height={520} alt={t(`Carving on the ${selected.en} pillar`, `${selected.kn} ಸ್ತಂಭದ ಕೆತ್ತನೆ`)} className="w-full object-cover" style={{ aspectRatio: "4 / 3" }} />
                  ) : (
                    <div className="flex items-center justify-center text-muted text-sm" style={{ aspectRatio: "16 / 7", background: "var(--surface-sunken)" }}>{t("Photo coming soon", "ಚಿತ್ರ ಶೀಘ್ರದಲ್ಲೇ")}</div>
                  )}
                  <div className="p-6">
                    <div className="eyebrow">{t(`Pillar ${selected.n} of 27`, `ಸ್ತಂಭ ${selected.n} / 27`)}</div>
                    <h2 className="display text-3xl mt-2">{name(selected)}</h2>
                    <div className={isKn ? "text-muted" : "text-muted font-kn"}>{isKn ? selected.en : selected.kn}</div>
                    <dl className="mt-4 space-y-3 text-base">
                      <div><dt className="text-sm text-muted">{t("Where it stands", "ಎಲ್ಲಿದೆ")}</dt><dd className="text-ink">{t(...PLACE_TEXT[selected.place])}</dd></div>
                      {symbol && <div><dt className="text-sm text-muted">{t("Symbol", "ಚಿಹ್ನೆ")}</dt><dd className="text-ink">{symbol}</dd></div>}
                    </dl>
                    <div className="mt-6 flex flex-col gap-3">
                      <Link href="/sevas#nakshatra" className="btn btn-primary" style={{ minHeight: 48, whiteSpace: "normal", textAlign: "center" }}>{t("Nakshatra Dosha Parihara", "ನಕ್ಷತ್ರ ದೋಷ ಪರಿಹಾರ")}</Link>
                      <a href={share} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ minHeight: 48 }}>{t("Share on WhatsApp", "ವಾಟ್ಸ್‌ಆ್ಯಪ್‌ನಲ್ಲಿ ಹಂಚಿ")}</a>
                    </div>
                  </div>
                </>
              ) : (
                <div className="p-6">
                  <h2 className="display text-2xl">{t("Which is your star?", "ನಿಮ್ಮ ನಕ್ಷತ್ರ ಯಾವುದು?")}</h2>
                  <p className="mt-3 text-muted leading-relaxed">{t("Choose it from the list, or tap a pillar on the map.", "ಪಟ್ಟಿಯಿಂದ ಆರಿಸಿ, ಅಥವಾ ನಕ್ಷೆಯಲ್ಲಿ ಒಂದು ಸ್ತಂಭವನ್ನು ಒತ್ತಿ.")}</p>
                </div>
              )}
              <p className="px-6 pb-6 text-sm text-muted">
                {t("Not sure of your star? Ask the priest: ", "ನಕ್ಷತ್ರ ಗೊತ್ತಿಲ್ಲವೇ? ಅರ್ಚಕರನ್ನು ಕೇಳಿ: ")}
                <a href="tel:+919901883375" style={{ whiteSpace: "nowrap", color: "var(--accent-deep, #B83C18)", fontWeight: 600, textDecoration: "underline" }}>+91 99018 83375</a>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-bg">
        <div className="wrap py-12 sm:py-16">
          <h2 className="display text-2xl sm:text-3xl text-center">{t("All 27 pillars", "ಎಲ್ಲಾ 27 ಸ್ತಂಭಗಳು")}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-8">
            {NAKSHATRA_PILLARS.map((p) => {
              const on = selected?.n === p.n;
              return (
                <button key={p.n} type="button" aria-pressed={on} onClick={() => pickFromList(p)}
                  className="flex items-center gap-3 text-left border px-3 py-3 min-w-0"
                  style={{ borderRadius: "var(--radius-sm)", minHeight: 60, background: on ? "#7C1D24" : "var(--surface-raised)", borderColor: on ? "#7C1D24" : "var(--border-hairline)", color: on ? "#fff" : "var(--ink-900)", cursor: "pointer" }}>
                  <span className="numeral text-xl shrink-0" style={{ color: on ? "#fff" : "var(--accent-primary)", minWidth: 24 }}>{p.n}</span>
                  <span className="min-w-0 flex flex-col">
                    <span style={{ fontWeight: 600, lineHeight: 1.3, overflowWrap: "anywhere" }}>{name(p)}</span>
                    <span
                      className={isKn ? "text-xs" : "text-xs font-kn"}
                      style={{
                        color: on ? "rgba(255,255,255,0.82)" : "var(--text-secondary)",
                        lineHeight: 1.35,
                        marginTop: 2,
                        overflowWrap: "anywhere",
                      }}
                    >
                      {isKn ? p.en : p.kn}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
};
