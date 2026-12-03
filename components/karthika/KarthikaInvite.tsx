"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/context/LanguageContext";
import type { Pooja } from "@/lib/types";
import s from "./karthika.module.css";

/* ------------------------------------------------------------------
   Inputs from the Devatha family. Fill these in as they arrive.
   ------------------------------------------------------------------ */
/** WhatsApp number that receives RSVPs: digits with country code, e.g. "919876543210".
 *  Left empty, WhatsApp opens and asks the guest whom to send the reply to. */
const RSVP_WHATSAPP = "";
/** Royalty-free background track. The music button hides itself while this file is missing. */
const MUSIC_SRC = "/karthika/music.mp3";
/** Optional family photo shown under the darshan, e.g. "/karthika/family.jpg". */
const FAMILY_PHOTO = "";

const MAP_DIR = "https://www.google.com/maps/dir/?api=1&destination=12.4381665,76.6725361";
const MAP_EMBED = "https://www.google.com/maps?q=12.4381665,76.6725361&z=15&output=embed";
const CALENDAR_URL =
  "https://calendar.google.com/calendar/render?action=TEMPLATE" +
  "&text=" + encodeURIComponent("Karthika Masa Pooja 2026 · Rampura") +
  "&dates=20261205T123000Z/20261206T083000Z" +
  "&details=" +
  encodeURIComponent(
    "Sat 5 Dec, 6 PM: Deepam lighting at Devatha Nivasam, Utsavam procession across the three temples, Utsava seva and Unjal seva, Mahamangalarathi, prasada and dinner.\n" +
      "Sun 6 Dec, 8:30 AM: Homa, Abhishekam and Thirupavada seva, followed by lunch.\n" +
      "https://www.srikshetrarampura.in/karthika"
  ) +
  "&location=" + encodeURIComponent("Sri Kubera Anjaneya Swamy Temple, Rampura, Karnataka 571427");

const DEEPA_TIERS = [
  { slug: "karthika-deepa-seva-11", count: "11", flames: 1, fallbackPaise: 5100 },
  { slug: "karthika-deepa-seva-108", count: "108", flames: 3, fallbackPaise: 25100 },
  { slug: "karthika-deepa-seva-1008", count: "1,008", flames: 5, fallbackPaise: 100100 },
];
const DAILY_POOJA_SLUG = "karthika-masa-pooja";
const DAILY_POOJA_FALLBACK_PAISE = 50100;

const SWAMYS = [
  { en: "Sri Kubera Anjaneyaswamy", kn: "ಶ್ರೀ ಕುಬೇರ ಆಂಜನೇಯಸ್ವಾಮಿ", photo: "/karthika/kubera-anjaneya.jpg" },
  { en: "Sri Vidya Hayagreevaswamy", kn: "ಶ್ರೀ ವಿದ್ಯಾ ಹಯಗ್ರೀವಸ್ವಾಮಿ", photo: "/karthika/vidya-hayagreeva.jpg" },
  { en: "Sri Bala Anjaneyaswamy", kn: "ಶ್ರೀ ಬಾಲ ಆಂಜನೇಯಸ್ವಾಮಿ", photo: "" },
  { en: "Sri Rameshwaraswamy", kn: "ಶ್ರೀ ರಾಮೇಶ್ವರಸ್ವಾಮಿ", photo: "" },
];

/** Lamp glows laid over the painting, in % of the painting (1536 x 2752). */
const GLOWS: { x: string; y: string; w: string; h: string; o?: number; d?: string; alt?: boolean }[] = [
  { x: "50%", y: "12.2%", w: "34%", h: "19%", o: 0.9, d: "0.2s" },
  { x: "18.6%", y: "56.4%", w: "22%", h: "12.5%", d: "0.7s" },
  { x: "81.4%", y: "56.4%", w: "22%", h: "12.5%", d: "0.8s", alt: true },
  { x: "50%", y: "78%", w: "70%", h: "12%", o: 0.55, d: "1s" },
  { x: "50%", y: "93%", w: "110%", h: "16%", o: 0.6, d: "1.2s", alt: true },
];

const rupees = (paise: number) => "₹" + (paise / 100).toLocaleString("en-IN");

/* ---------------- small pieces ---------------- */

const Flourish: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 220 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true">
    <path d="M12 12 H84" />
    <path d="M136 12 H208" />
    <path d="M84 12 C92 3 101 3 105 9 C107 14 103 17 100 14" />
    <path d="M136 12 C128 3 119 3 115 9 C113 14 117 17 120 14" />
    <circle cx="110" cy="12" r="2.6" fill="currentColor" stroke="none" />
    <circle cx="7" cy="12" r="1.7" fill="currentColor" stroke="none" />
    <circle cx="213" cy="12" r="1.7" fill="currentColor" stroke="none" />
  </svg>
);

const DiyaIcon: React.FC = () => (
  <svg className={s.diyaSvg} viewBox="0 0 48 46" aria-hidden="true">
    <g className={s.flame}>
      <g className={s.flameInner}>
        <path d="M24 4 C29 13 28 19 24 23 C20 19 19 13 24 4Z" fill="#E8923A" />
        <path d="M24 10 C26.5 15 26 18.5 24 21 C22 18.5 21.5 15 24 10Z" fill="#F7CE6A" />
      </g>
    </g>
    <path d="M7 30 C10 41 38 41 41 30 C41 30 34 35 24 35 C14 35 7 30 7 30Z" fill="#9a6326" />
    <ellipse cx="24" cy="30" rx="17.5" ry="5" fill="#caa24c" />
    <ellipse cx="24" cy="29.5" rx="12.5" ry="3" fill="#7a4e22" />
  </svg>
);

const TinyFlame: React.FC = () => (
  <svg viewBox="0 0 12 18" aria-hidden="true">
    <path d="M6 1 C9.5 7 9 11.5 6 14 C3 11.5 2.5 7 6 1Z" fill="#E8923A" />
    <path d="M6 6 C7.6 9 7.3 11.4 6 12.6 C4.7 11.4 4.4 9 6 6Z" fill="#F7CE6A" />
    <rect x="1.5" y="15" width="9" height="2.5" rx="1.25" fill="#9a6326" />
  </svg>
);

/** Adds `in` once the element scrolls into view (and keeps it). */
function useInView<T extends HTMLElement>(rootMargin = "0px 0px -12% 0px") {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin, threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [inView, rootMargin]);
  return [ref, inView] as const;
}

const Reveal: React.FC<{ className?: string; children: React.ReactNode; delay?: number }> = ({ className = "", children, delay = 0 }) => {
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className={`${s.rv} ${inView ? s.in : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
};

const Step: React.FC<{ title: string; sub: string }> = ({ title, sub }) => {
  // Lights when the step reaches the upper ~60% of the screen.
  const [ref, on] = useInView<HTMLLIElement>("0px 0px -38% 0px");
  return (
    <li ref={ref} className={`${s.step} ${on ? s.on : ""}`}>
      <div className={s.diyaWrap}>
        <span className={s.halo} />
        <DiyaIcon />
      </div>
      <div className={s.stepBody}>
        <div className={s.stepTitle}>{title}</div>
        <div className={s.stepSub}>{sub}</div>
      </div>
    </li>
  );
};

/* ---------------- page ---------------- */

export const KarthikaInvite: React.FC = () => {
  const { t, isKn, toggleLang } = useLanguage();
  const [lit, setLit] = useState(false);
  const [ogShot, setOgShot] = useState(false);
  const [hasMusic, setHasMusic] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const resumeOnShow = useRef(false);
  const programmeRef = useRef<HTMLElement | null>(null);

  const [poojas, setPoojas] = useState<Pooja[] | null>(null);
  const [tierSlug, setTierSlug] = useState(DEEPA_TIERS[1].slug);

  const [name, setName] = useState("");
  const [coming, setComing] = useState(true);
  const [count, setCount] = useState(2);
  const [note, setNote] = useState("");

  // Reduced motion or ?lit=1 opens the card at once; ?og=1 also frames it for the link-preview image.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const params = new URLSearchParams(window.location.search);
    if (reduce || params.get("lit") === "1" || params.get("og") === "1" || window.location.hash) setLit(true);
    if (params.get("og") === "1") setOgShot(true);
  }, []);

  // The site reserves space under every page for its mobile action bar, which this page hides.
  useEffect(() => {
    const body = document.body;
    const prev = body.style.paddingBottom;
    body.style.paddingBottom = "0px";
    return () => {
      body.style.paddingBottom = prev;
    };
  }, []);

  // Hold the page on the card until the deepa is lit.
  useEffect(() => {
    const html = document.documentElement;
    if (!lit) {
      html.style.overflow = "hidden";
      return () => {
        html.style.overflow = "";
      };
    }
    html.style.overflow = "";
    if (window.location.hash) {
      const target = document.getElementById(window.location.hash.slice(1));
      if (target) window.setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 150);
    }
  }, [lit]);

  useEffect(() => {
    fetch(MUSIC_SRC, { method: "HEAD" })
      .then((r) => setHasMusic(r.ok && (r.headers.get("content-type") || "").startsWith("audio")))
      .catch(() => setHasMusic(false));
  }, []);

  useEffect(() => {
    fetch("/api/poojas", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setPoojas(d.poojas || []))
      .catch(() => setPoojas(null));
  }, []);

  // Pause the music when the guest switches away, resume when they return.
  useEffect(() => {
    const onVis = () => {
      const a = audioRef.current;
      if (!a) return;
      if (document.hidden && !a.paused) {
        resumeOnShow.current = true;
        a.pause();
      } else if (!document.hidden && resumeOnShow.current) {
        resumeOnShow.current = false;
        a.play().catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const fadeIn = (a: HTMLAudioElement, target = 0.55, ms = 2600) => {
    const start = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / ms);
      a.volume = target * k;
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const startMusic = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    a.volume = 0;
    a.play()
      .then(() => {
        setPlaying(true);
        fadeIn(a);
      })
      .catch(() => setPlaying(false));
  }, []);

  const light = () => {
    if (lit) return;
    setLit(true);
    if (hasMusic) startMusic();
  };

  const toggleMusic = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      startMusic();
    } else {
      a.pause();
      setPlaying(false);
    }
  };

  const tiers = DEEPA_TIERS.map((tier) => {
    const p = poojas?.find((x) => x.slug === tier.slug);
    return { ...tier, active: poojas ? !!p : true, paise: p?.amount_paise ?? tier.fallbackPaise };
  }).filter((tier) => tier.active);
  const selectedTier = tiers.find((x) => x.slug === tierSlug) || tiers[0];
  // If the price lookup fails, still offer the daily pooja at its published price.
  const dailyPooja = poojas ? poojas.find((p) => p.slug === DAILY_POOJA_SLUG) : { amount_paise: DAILY_POOJA_FALLBACK_PAISE };

  const rsvpMessage = () => {
    const who = name.trim();
    const lines = isKn
      ? [
          `ನಮಸ್ಕಾರ! ನಾನು ${who}.`,
          coming
            ? `ರಾಂಪುರದ ಕಾರ್ತಿಕ ಮಾಸ ಪೂಜೆಗೆ (ಡಿಸೆಂಬರ್ 5 ಮತ್ತು 6) ಸಂತೋಷದಿಂದ ಬರುತ್ತೇವೆ. ನಾವು ${count} ಜನ.`
            : "ರಾಂಪುರದ ಕಾರ್ತಿಕ ಮಾಸ ಪೂಜೆಗೆ ಬರಲು ಸಾಧ್ಯವಾಗುತ್ತಿಲ್ಲ, ನಮ್ಮ ಪ್ರಾರ್ಥನೆಗಳು ನಿಮ್ಮೊಂದಿಗಿವೆ.",
          note.trim() ? `ಆಶೀರ್ವಾದ: ${note.trim()}` : "",
        ]
      : [
          `Namaskara! This is ${who}.`,
          coming
            ? `We will joyfully attend the Karthika Masa Pooja at Rampura (Sat 5 and Sun 6 December). We are ${count} of us.`
            : "We are sorry we cannot attend the Karthika Masa Pooja at Rampura, but our prayers are with you.",
          note.trim() ? `Blessings: ${note.trim()}` : "",
        ];
    return lines.filter(Boolean).join("\n");
  };

  const sendRsvp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const url = `https://wa.me/${RSVP_WHATSAPP}?text=${encodeURIComponent(rsvpMessage())}`;
    window.open(url, "_blank", "noopener");
  };

  const share = async () => {
    const url = `${window.location.origin}/karthika`;
    const text = t(
      "You are invited: Karthika Masa Pooja 2026 at Rampura, Sat 5 and Sun 6 December.",
      "ಆಹ್ವಾನ: ರಾಂಪುರದಲ್ಲಿ ಕಾರ್ತಿಕ ಮಾಸ ಪೂಜೆ 2026, ಡಿಸೆಂಬರ್ 5 ಮತ್ತು 6."
    );
    if (navigator.share) {
      try {
        await navigator.share({ title: "Karthika Masa Pooja 2026", text, url });
        return;
      } catch {
        // cancelled or unsupported: fall through to WhatsApp
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, "_blank", "noopener");
  };

  const saturday = [
    { title: t("Deepam lighting", "ದೀಪ ಪ್ರಜ್ವಲನ"), sub: t("at Devatha Nivasam", "ದೇವತಾ ನಿವಾಸದಲ್ಲಿ") },
    { title: t("Utsavam procession", "ಉತ್ಸವ ಮೆರವಣಿಗೆ"), sub: t("across the three temples of Rampura", "ರಾಂಪುರದ ಮೂರು ದೇವಸ್ಥಾನಗಳ ಮೂಲಕ") },
    {
      title: t("Utsava seva and Unjal seva", "ಉತ್ಸವ ಸೇವೆ ಮತ್ತು ಉಂಜಲ್ ಸೇವೆ"),
      sub: t(
        "at the Kubera Anjaneyaswamy and Vidya Hayagreevaswamy temple",
        "ಶ್ರೀ ಕುಬೇರ ಆಂಜನೇಯಸ್ವಾಮಿ ಮತ್ತು ವಿದ್ಯಾ ಹಯಗ್ರೀವಸ್ವಾಮಿ ದೇವಸ್ಥಾನದಲ್ಲಿ"
      ),
    },
    { title: t("Mahamangalarathi", "ಮಹಾಮಂಗಳಾರತಿ"), sub: t("prasada vinayoga and dinner", "ಪ್ರಸಾದ ವಿನಿಯೋಗ ಮತ್ತು ರಾತ್ರಿ ಭೋಜನ") },
  ];
  const sunday = [
    {
      title: t("Homa and Abhishekam", "ಹೋಮ ಮತ್ತು ಅಭಿಷೇಕ"),
      sub: t(
        "and Thirupavada seva at the Kubera Anjaneyaswamy and Vidya Hayagreevaswamy temple",
        "ಮತ್ತು ತಿರುಪಾವಡ ಸೇವೆ, ಶ್ರೀ ಕುಬೇರ ಆಂಜನೇಯಸ್ವಾಮಿ ಮತ್ತು ವಿದ್ಯಾ ಹಯಗ್ರೀವಸ್ವಾಮಿ ದೇವಸ್ಥಾನದಲ್ಲಿ"
      ),
    },
    { title: t("Lunch", "ಮಧ್ಯಾಹ್ನದ ಭೋಜನ"), sub: t("prasada for all devotees", "ಎಲ್ಲಾ ಭಕ್ತರಿಗೆ ಪ್ರಸಾದ") },
  ];

  const darshanPhotos = SWAMYS.filter((sw) => sw.photo);
  const darshanNames = SWAMYS.filter((sw) => !sw.photo);

  // Staggered handwriting on the card, starting as the lamps catch.
  const W = (i: number, dur = 1.3): React.CSSProperties =>
    ({ ["--delay" as string]: `${1.1 + i * 0.5}s`, ["--dur" as string]: `${dur}s` }) as React.CSSProperties;

  return (
    <div className={`${s.root} ${lit ? s.lit : ""} ${isKn ? s.kn : ""} ${ogShot ? s.og : ""}`}>
      {hasMusic && <audio ref={audioRef} src={MUSIC_SRC} loop preload="auto" />}

      <div className={s.controls}>
        <button type="button" className={s.ctl} onClick={toggleLang} aria-label={t("Read in Kannada", "Read in English")}>
          {isKn ? "EN" : "ಕನ್ನಡ"}
        </button>
        {hasMusic && lit && (
          <button type="button" className={s.ctl} onClick={toggleMusic} aria-label={playing ? t("Pause music", "ಸಂಗೀತ ನಿಲ್ಲಿಸಿ") : t("Play music", "ಸಂಗೀತ ಆರಂಭಿಸಿ")}>
            {playing ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M9 18V5l11-2v13" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="17" cy="16" r="3" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M9 18V5l11-2v13" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="17" cy="16" r="3" />
                <path d="M3 3l18 18" />
              </svg>
            )}
          </button>
        )}
      </div>

      <div className={s.column}>
        {/* 1 · The card */}
        <header className={s.hero}>
          <div className={s.art}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className={s.paint}
              src="/karthika/hero.jpg"
              srcSet="/karthika/hero-720.jpg 720w, /karthika/hero.jpg 1080w"
              sizes="(max-width: 540px) 100vw, 540px"
              alt={t(
                "A painted temple mandapam with brass bells, garlanded pillars and rows of lit deepas",
                "ಹಿತ್ತಾಳೆ ಗಂಟೆಗಳು, ಹೂಮಾಲೆಗಳು ಮತ್ತು ಬೆಳಗುವ ದೀಪಗಳಿರುವ ದೇವಸ್ಥಾನದ ಮಂಟಪದ ಚಿತ್ರ"
              )}
            />
            {GLOWS.map((g, i) => (
              <span
                key={i}
                className={`${s.glow} ${g.alt ? s.flicker2 : s.flicker}`}
                style={{ ["--x" as string]: g.x, ["--y" as string]: g.y, ["--w" as string]: g.w, ["--h" as string]: g.h, ["--o" as string]: g.o ?? 0.85, ["--gd" as string]: g.d ?? "0.5s" } as React.CSSProperties}
              />
            ))}

            <div className={s.words} aria-hidden={!lit}>
              <div className={`${s.om} ${s.w}`} style={W(0, 1)}>
                <span className={s.omGlyph}>ॐ</span>
                {t("Sri Rama Jayam", "ಶ್ರೀ ರಾಮ ಜಯಂ")}
              </div>
              <div className={`${s.lead} ${s.w}`} style={W(1, 1.6)}>
                {t("Namaste. With joy, we invite you and your family to our annual", "ನಮಸ್ತೆ. ನಮ್ಮ ವಾರ್ಷಿಕ")}
              </div>
              <h1 className={`${s.title} ${s.w}`} style={W(2.4, 2)}>
                {t("Karthika Masa Pooja", "ಕಾರ್ತಿಕ ಮಾಸ ಪೂಜೆ")}
              </h1>
              <div className={s.w} style={{ ...W(4.6, 1.1), width: "100%", display: "flex", justifyContent: "center" }}>
                <Flourish className={s.flourish} />
              </div>
              <div className={`${s.date} ${s.w}`} style={W(5.4, 1.4)}>
                {t("Sat 5 & Sun 6 December 2026", "ಶನಿವಾರ 5 ಮತ್ತು ಭಾನುವಾರ 6 ಡಿಸೆಂಬರ್ 2026")}
              </div>
              <div className={`${s.place} ${s.w}`} style={W(6.3, 1.2)}>
                {t("at our village, Rampura", "ನಮ್ಮ ಗ್ರಾಮ, ರಾಂಪುರದಲ್ಲಿ")}
              </div>
              <div className={`${s.temple} ${s.w}`} style={W(7.1, 1.2)}>
                {t("Sri Kubera Anjaneyaswamy Temple", "ಶ್ರೀ ಕುಬೇರ ಆಂಜನೇಯಸ್ವಾಮಿ ದೇವಸ್ಥಾನ")}
              </div>
            </div>

            <button type="button" className={s.gate} onClick={light} aria-label={t("Light the deepa to open the invitation", "ಆಹ್ವಾನ ತೆರೆಯಲು ದೀಪ ಬೆಳಗಿಸಿ")}>
              <span className={s.ring} />
              <span className={s.gateText}>
                <span className={s.gateEyebrow} style={{ display: "block" }}>
                  {t("Karthika Masa Pooja · 2026", "ಕಾರ್ತಿಕ ಮಾಸ ಪೂಜೆ · 2026")}
                </span>
                <span className={s.gateTitle} style={{ display: "block" }}>
                  {t("Light the deepa", "ದೀಪ ಬೆಳಗಿಸಿ")}
                </span>
                <span className={s.gateHint} style={{ display: "block" }}>
                  {t("Tap to open your invitation", "ಆಹ್ವಾನ ಪತ್ರಿಕೆ ತೆರೆಯಲು ಸ್ಪರ್ಶಿಸಿ")}
                </span>
              </span>
            </button>
          </div>

          <button type="button" className={s.cue} onClick={() => programmeRef.current?.scrollIntoView({ behavior: "smooth" })} tabIndex={lit ? 0 : -1}>
            {t("Scroll", "ಮುಂದೆ")}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        </header>

        {/* 2 · Invitation and darshan */}
        <section className={`${s.sec} ${s.flush}`} id="invitation">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={s.bleed} src="/karthika/toran.jpg" alt="" aria-hidden="true" loading="lazy" />
          <Reveal>
            <div className={s.sloka}>
              <div>ಮನೋಜವಂ ಮಾರುತ ತುಲ್ಯ ವೇಗಂ ।</div>
              <div>ಜಿತೇಂದ್ರಿಯಂ ಬುದ್ಧಿ ಮತಾಂವರಿಷ್ಠಂ ॥</div>
              <div>ವಾತಾತ್ಮಜಂ ವಾನರ ಯೂಥಮುಖ್ಯಂ ।</div>
              <div>ಶ್ರೀರಾಮದೂತಂ ಶಿರಸಾ ನಮಾಮಿ ॥</div>
            </div>
            <Flourish className={s.rule} />
            <p className={s.p}>
              {t(
                "Namaste. We are pleased to invite you, with your family, to our annual Karthika Masa Pooja at our village, Rampura.",
                "ನಮಸ್ತೆ. ನಮ್ಮ ಗ್ರಾಮ ರಾಂಪುರದಲ್ಲಿ ನಡೆಯುವ ವಾರ್ಷಿಕ ಕಾರ್ತಿಕ ಮಾಸ ಪೂಜೆಗೆ ತಮ್ಮನ್ನು ಕುಟುಂಬ ಸಮೇತರಾಗಿ ಆದರದಿಂದ ಆಹ್ವಾನಿಸುತ್ತೇವೆ."
              )}
            </p>
            <p className={`${s.p} ${s.small}`}>
              {t("Please come and seek the divine blessings of", "ಆಗಮಿಸಿ, ಸ್ವಾಮಿಗಳ ದಿವ್ಯ ಆಶೀರ್ವಾದ ಪಡೆಯಿರಿ")}
            </p>
          </Reveal>

          <div className={s.darshan}>
            {darshanPhotos.map((sw, i) => (
              <Reveal key={sw.en} delay={i * 160}>
                <div className={s.niche}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={sw.photo} alt={t(sw.en, sw.kn)} loading="lazy" />
                </div>
                <div className={s.nicheName}>{t(sw.en, sw.kn)}</div>
              </Reveal>
            ))}
          </div>
          {darshanNames.length > 0 && (
            <Reveal>
              <div className={s.alsoNames}>
                {t("and ", "ಮತ್ತು ")}
                {darshanNames.map((sw) => t(sw.en, sw.kn)).join(" · ")}
              </div>
            </Reveal>
          )}

          {FAMILY_PHOTO && (
            <Reveal>
              <div className={s.familyPhoto}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={FAMILY_PHOTO} alt={t("The Devatha family", "ದೇವತಾ ಕುಟುಂಬ")} loading="lazy" />
              </div>
            </Reveal>
          )}
        </section>

        {/* 3 · Programme */}
        <section className={s.sec} id="programme" ref={programmeRef}>
          <Reveal>
            <div className={s.eyebrow}>{t("Two days of seva", "ಎರಡು ದಿನಗಳ ಸೇವೆ")}</div>
            <h2 className={`${s.h2} ${s.w}`} style={{ ["--delay" as string]: ".2s", ["--dur" as string]: "1.6s" } as React.CSSProperties}>
              {t("The Programme", "ಕಾರ್ಯಕ್ರಮ")}
            </h2>
          </Reveal>

          <div className={s.day}>
            <Reveal>
              <div className={s.dayName}>{t("Saturday · 5 December", "ಶನಿವಾರ · ಡಿಸೆಂಬರ್ 5")}</div>
              <div className={s.dayTime}>{t("from 6 in the evening", "ಸಂಜೆ 6 ಗಂಟೆಯಿಂದ")}</div>
            </Reveal>
            <ol className={s.steps}>
              {saturday.map((st) => (
                <Step key={st.title} title={st.title} sub={st.sub} />
              ))}
            </ol>
          </div>

          <div className={s.day}>
            <Reveal>
              <div className={s.dayName}>{t("Sunday · 6 December", "ಭಾನುವಾರ · ಡಿಸೆಂಬರ್ 6")}</div>
              <div className={s.dayTime}>{t("from 8:30 in the morning", "ಬೆಳಿಗ್ಗೆ 8:30 ರಿಂದ")}</div>
            </Reveal>
            <ol className={s.steps}>
              {sunday.map((st) => (
                <Step key={st.title} title={st.title} sub={st.sub} />
              ))}
            </ol>
          </div>

          <div className={s.btnRow}>
            <a className={`${s.btn} ${s.btnSolid}`} href={CALENDAR_URL} target="_blank" rel="noopener">
              {t("Add to calendar", "ಕ್ಯಾಲೆಂಡರ್‌ಗೆ ಸೇರಿಸಿ")}
            </a>
          </div>
        </section>

        {/* 4 · Venue */}
        <section className={s.sec} id="venue">
          <Reveal>
            <div className={s.eyebrow}>{t("The venue", "ಸ್ಥಳ")}</div>
            <h2 className={`${s.h2} ${s.w}`} style={{ ["--delay" as string]: ".2s", ["--dur" as string]: "1.6s" } as React.CSSProperties}>
              {t("Sri Kshetra Rampura", "ಶ್ರೀ ಕ್ಷೇತ್ರ ರಾಂಪುರ")}
            </h2>
            <div className={s.medal}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/karthika/medallion.jpg" alt="" aria-hidden="true" loading="lazy" />
            </div>
            <div className={s.address}>
              {t("Sri Kubera Anjaneyaswamy Temple", "ಶ್ರೀ ಕುಬೇರ ಆಂಜನೇಯಸ್ವಾಮಿ ದೇವಸ್ಥಾನ")}
              <br />
              {t("Rampura · Srirangapatna Taluk · Mandya 571427", "ರಾಂಪುರ · ಶ್ರೀರಂಗಪಟ್ಟಣ ತಾಲ್ಲೂಕು · ಮಂಡ್ಯ 571427")}
            </div>
            <p className={`${s.p} ${s.small}`}>
              {t(
                "Saturday evening begins with the deepam lighting at Devatha Nivasam; the utsavam then moves through the three temples of the village.",
                "ಶನಿವಾರ ಸಂಜೆ ದೇವತಾ ನಿವಾಸದಲ್ಲಿ ದೀಪ ಪ್ರಜ್ವಲನದೊಂದಿಗೆ ಆರಂಭವಾಗಿ, ಉತ್ಸವವು ಗ್ರಾಮದ ಮೂರು ದೇವಸ್ಥಾನಗಳ ಮೂಲಕ ಸಾಗುತ್ತದೆ."
              )}
            </p>
          </Reveal>
          <Reveal>
            <iframe className={s.map} src={MAP_EMBED} title={t("Map to the temple", "ದೇವಸ್ಥಾನದ ನಕ್ಷೆ")} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            <div className={s.btnRow}>
              <a className={`${s.btn} ${s.btnSolid}`} href={MAP_DIR} target="_blank" rel="noopener">
                {t("Get directions", "ದಾರಿ ಪಡೆಯಿರಿ")}
              </a>
            </div>
          </Reveal>
        </section>

        {/* 5 · Offer deepas */}
        {tiers.length > 0 && selectedTier && (
          <section className={s.sec} id="deepa">
            <Reveal>
              <div className={s.eyebrow}>{t("Karthika Deepa Seva", "ಕಾರ್ತಿಕ ದೀಪ ಸೇವೆ")}</div>
              <h2 className={`${s.h2} ${s.w}`} style={{ ["--delay" as string]: ".2s", ["--dur" as string]: "1.6s" } as React.CSSProperties}>
                {t("Light a lamp", "ದೀಪ ಸಮರ್ಪಣೆ")}
              </h2>
              <p className={s.p}>
                {t(
                  "Offer deepas in your family's name at Saturday evening's deepam lighting.",
                  "ಶನಿವಾರ ಸಂಜೆಯ ದೀಪ ಪ್ರಜ್ವಲನದಲ್ಲಿ ನಿಮ್ಮ ಕುಟುಂಬದ ಹೆಸರಿನಲ್ಲಿ ದೀಪಗಳನ್ನು ಸಮರ್ಪಿಸಿ."
                )}
              </p>
            </Reveal>
            <Reveal>
              <div className={s.tiers} role="radiogroup" aria-label={t("Number of deepas", "ದೀಪಗಳ ಸಂಖ್ಯೆ")}>
                {tiers.map((tier) => (
                  <button
                    key={tier.slug}
                    type="button"
                    role="radio"
                    aria-checked={tier.slug === selectedTier.slug}
                    className={`${s.tier} ${tier.slug === selectedTier.slug ? s.tierSel : ""}`}
                    onClick={() => setTierSlug(tier.slug)}
                  >
                    <span className={s.tierFlames}>
                      {Array.from({ length: tier.flames }).map((_, i) => (
                        <TinyFlame key={i} />
                      ))}
                    </span>
                    <span className={s.tierAmt}>{rupees(tier.paise)}</span>
                    <span className={s.tierCount}>{t(`${tier.count} deepas`, `${tier.count} ದೀಪಗಳು`)}</span>
                  </button>
                ))}
              </div>
              <div className={s.btnRow}>
                <Link className={`${s.btn} ${s.btnSolid} ${s.btnWide}`} href={`/sevas?pooja=${encodeURIComponent(selectedTier.slug)}#book`} style={{ maxWidth: 420 }}>
                  {t(`Offer ${selectedTier.count} deepas →`, `${selectedTier.count} ದೀಪಗಳನ್ನು ಸಮರ್ಪಿಸಿ →`)}
                </Link>
              </div>
              {dailyPooja && (
                <Link className={s.textLink} href={`/sevas?pooja=${encodeURIComponent(DAILY_POOJA_SLUG)}#book`}>
                  {t(
                    `Or take up a day's Karthika pooja in your family's name (${rupees(dailyPooja.amount_paise)}, one family a day) →`,
                    `ಅಥವಾ ಒಂದು ದಿನದ ಕಾರ್ತಿಕ ಪೂಜೆಯನ್ನು ನಿಮ್ಮ ಕುಟುಂಬದ ಹೆಸರಿನಲ್ಲಿ ಕೈಗೊಳ್ಳಿ (${rupees(dailyPooja.amount_paise)}, ದಿನಕ್ಕೆ ಒಂದು ಕುಟುಂಬ) →`
                  )}
                </Link>
              )}
            </Reveal>
          </section>
        )}

        {/* 6 · RSVP */}
        <section className={s.sec} id="rsvp">
          <Reveal>
            <div className={s.eyebrow}>{t("Kindly reply", "ದಯವಿಟ್ಟು ತಿಳಿಸಿ")}</div>
            <h2 className={`${s.h2} ${s.w}`} style={{ ["--delay" as string]: ".2s", ["--dur" as string]: "1.6s" } as React.CSSProperties}>
              {t("Will you join us?", "ನೀವು ಬರುವಿರಾ?")}
            </h2>
            <p className={`${s.p} ${s.small}`}>
              {t(
                "It helps us plan the prasada: dinner on Saturday and lunch on Sunday.",
                "ಪ್ರಸಾದ ವ್ಯವಸ್ಥೆಗೆ ಸಹಾಯವಾಗುತ್ತದೆ: ಶನಿವಾರ ರಾತ್ರಿ ಭೋಜನ ಮತ್ತು ಭಾನುವಾರ ಮಧ್ಯಾಹ್ನದ ಭೋಜನ."
              )}
            </p>
          </Reveal>
          <Reveal>
            <form className={s.form} onSubmit={sendRsvp}>
              <label className={s.srOnly} htmlFor="k-name">
                {t("Your name", "ನಿಮ್ಮ ಹೆಸರು")}
              </label>
              <input
                id="k-name"
                className={s.field}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("Your name", "ನಿಮ್ಮ ಹೆಸರು")}
                autoComplete="name"
                maxLength={60}
              />
              <div className={s.pair} role="radiogroup" aria-label={t("Will you attend?", "ನೀವು ಬರುವಿರಾ?")}>
                <button type="button" role="radio" aria-checked={coming} className={`${s.choice} ${coming ? s.choiceOn : ""}`} onClick={() => setComing(true)}>
                  {t("Joyfully yes", "ಖಂಡಿತ ಬರುತ್ತೇವೆ")}
                </button>
                <button type="button" role="radio" aria-checked={!coming} className={`${s.choice} ${!coming ? s.choiceOn : ""}`} onClick={() => setComing(false)}>
                  {t("Regretfully no", "ಬರಲಾಗುವುದಿಲ್ಲ")}
                </button>
              </div>
              {coming && (
                <div className={`${s.field} ${s.counter}`}>
                  <span className={s.counterLabel}>{t("How many of you?", "ಎಷ್ಟು ಜನ?")}</span>
                  <span className={s.stepper}>
                    <button type="button" className={s.stepBtn} onClick={() => setCount((c) => Math.max(1, c - 1))} aria-label={t("One fewer", "ಒಬ್ಬರು ಕಡಿಮೆ")}>
                      −
                    </button>
                    <span className={s.stepVal} aria-live="polite">
                      {count}
                    </span>
                    <button type="button" className={s.stepBtn} onClick={() => setCount((c) => Math.min(30, c + 1))} aria-label={t("One more", "ಒಬ್ಬರು ಹೆಚ್ಚು")}>
                      +
                    </button>
                  </span>
                </div>
              )}
              <label className={s.srOnly} htmlFor="k-note">
                {t("Blessings for the family", "ಕುಟುಂಬಕ್ಕೆ ಆಶೀರ್ವಾದ")}
              </label>
              <textarea
                id="k-note"
                className={s.field}
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={t("Blessings for the family (optional)", "ಕುಟುಂಬಕ್ಕೆ ಆಶೀರ್ವಾದ (ಐಚ್ಛಿಕ)")}
                maxLength={400}
              />
              <button type="submit" className={`${s.btn} ${s.btnWa} ${s.btnWide}`} disabled={!name.trim()}>
                {t("Send on WhatsApp", "ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಕಳುಹಿಸಿ")}
              </button>
            </form>
          </Reveal>
        </section>

        {/* 7 · With regards */}
        <section className={s.sec} id="regards" style={{ paddingBottom: 0 }}>
          <Reveal>
            <div className={s.eyebrow}>{t("With regards", "ಗೌರವಪೂರ್ವಕ ನಮನಗಳೊಂದಿಗೆ")}</div>
            <h2 className={`${s.h2} ${s.w}`} style={{ ["--delay" as string]: ".2s", ["--dur" as string]: "1.6s" } as React.CSSProperties}>
              {t("The Devatha Family", "ದೇವತಾ ಕುಟುಂಬ")}
            </h2>
            <div className={s.names}>
              {t(
                "Krishna Prasad · Sathyavathi · Pranav · Srisha · Ramitha · Takshvi",
                "ಕೃಷ್ಣ ಪ್ರಸಾದ್ · ಸತ್ಯವತಿ · ಪ್ರಣವ್ · ಶ್ರೀಶ · ರಮಿತಾ · ತಕ್ಷ್ವಿ"
              )}
            </div>
            <div className={s.btnRow}>
              <button type="button" className={s.btn} onClick={share}>
                {t("Share this invitation", "ಈ ಆಹ್ವಾನವನ್ನು ಹಂಚಿಕೊಳ್ಳಿ")}
              </button>
            </div>
            <div className={s.band}>{t("Entire Rampura Gramastharu and All Devotees", "ಸಮಸ್ತ ರಾಂಪುರ ಗ್ರಾಮಸ್ಥರು ಮತ್ತು ಎಲ್ಲಾ ಭಕ್ತರು")}</div>
          </Reveal>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={s.bleed} src="/karthika/steps.jpg" alt="" aria-hidden="true" loading="lazy" />
        </section>

        <footer className={s.foot}>
          <Link href="/">srikshetrarampura.in</Link> · {t("Sri Kshetra Rampura", "ಶ್ರೀ ಕ್ಷೇತ್ರ ರಾಂಪುರ")}
        </footer>
      </div>
    </div>
  );
};
