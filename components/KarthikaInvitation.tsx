"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/context/LanguageContext";
import { ScrollReveal } from "@/components/ScrollReveal";

/**
 * Homepage invitation for the annual Karthika Masa Pooja (Dec 5–6, 2026),
 * built on the same .inv-* card as the July 2026 Kumbhabhishekam invitation.
 * Hidden by default and shown only inside its IST window, so it never flashes
 * once the event is over.
 */
const SHOW_FROM = "2026-12-01T00:00:00+05:30";
const HIDE_AFTER = "2026-12-07T00:00:00+05:30";

const MAP_DIR = "https://www.google.com/maps/dir/?api=1&destination=12.4381665,76.6725361";
const CALENDAR_URL =
  "https://calendar.google.com/calendar/render?action=TEMPLATE" +
  "&text=" + encodeURIComponent("Karthika Masa Pooja 2026 · Rampura") +
  "&dates=20261205T123000Z/20261206T083000Z" +
  "&details=" +
  encodeURIComponent(
    "Sat 5 Dec, 6 PM: Deepam lighting at Devatha Nivasam, Utsavam procession across the three temples, Utsava seva and Unjal seva, Mahamangalarathi, prasada and dinner.\n" +
      "Sun 6 Dec, 8:30 AM: Homa, Abhishekam and Thirupavada seva, followed by lunch.\n" +
      "https://www.srikshetrarampura.in"
  ) +
  "&location=" + encodeURIComponent("Sri Kubera Anjaneya Swamy Temple, Rampura, Karnataka 571427");

const Corner = ({ pos }: { pos: "tl" | "tr" }) => (
  <svg className={`inv-corner ${pos}`} viewBox="0 0 50 50" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" aria-hidden="true">
    <path d="M5 23 C5 12 12 5 23 5" />
    <path d="M5 31 C5 15 15 5 31 5" />
    <path d="M13 5 C19 8 22 13 22 20" />
    <path d="M5 13 C8 19 13 22 20 22" />
    <circle cx="11" cy="11" r="2" fill="currentColor" stroke="none" />
  </svg>
);

const Toran = ({ side }: { side: "l" | "r" }) => (
  <svg className={`inv-toran ${side}`} viewBox="0 0 180 80" fill="none" aria-hidden="true">
    <path d="M2 11 C55 31 130 31 178 13" stroke="#B89238" strokeWidth="2" />
    <g fill="#5d7d33">
      <path d="M22 15 C15 25 15 37 22 47 C29 37 29 25 22 15Z" />
      <path d="M48 21 C40 32 40 46 48 57 C56 46 56 32 48 21Z" />
      <path d="M74 25 C65 37 65 52 74 64 C83 52 83 37 74 25Z" />
      <path d="M100 25 C91 37 91 52 100 64 C109 52 109 37 100 25Z" />
      <path d="M126 21 C118 32 118 46 126 57 C134 46 134 32 126 21Z" />
      <path d="M152 15 C145 25 145 37 152 47 C159 37 159 25 152 15Z" />
    </g>
    <g stroke="#415d23" strokeWidth="1" opacity=".55">
      <path d="M22 19V43" />
      <path d="M48 25V53" />
      <path d="M74 30V60" />
      <path d="M100 30V60" />
      <path d="M126 25V53" />
      <path d="M152 19V43" />
    </g>
  </svg>
);

const Diya = ({ side }: { side: "l" | "r" }) => (
  <svg className={`inv-diya ${side}`} viewBox="0 0 48 46" fill="none" aria-hidden="true">
    <path d="M24 4 C29 13 28 19 24 23 C20 19 19 13 24 4Z" fill="#E8923A" />
    <path d="M24 10 C26.5 15 26 18.5 24 21 C22 18.5 21.5 15 24 10Z" fill="#F7CE6A" />
    <path d="M7 30 C10 41 38 41 41 30 C41 30 34 35 24 35 C14 35 7 30 7 30Z" fill="#9a6326" />
    <ellipse cx="24" cy="30" rx="17.5" ry="5" fill="#caa24c" />
    <ellipse cx="24" cy="29.5" rx="12.5" ry="3" fill="#7a4e22" />
  </svg>
);

const PrasadaPot = () => (
  <svg viewBox="0 0 44 50" width="30" height="34" fill="none" aria-hidden="true">
    <path d="M22 21 C15 21 11 16 11 11 C14 13 18 13 22 9 C26 13 30 13 33 11 C33 16 29 21 22 21Z" fill="#7d9a45" />
    <circle cx="22" cy="8" r="4" fill="#8a5a2b" />
    <rect x="11" y="20" width="22" height="5" rx="2.5" fill="#7C1D24" />
    <path d="M12 25 C12 23 32 23 32 25 C35 35 30 49 22 49 C14 49 9 35 12 25Z" fill="#caa24c" />
    <path d="M15 34 C18 37 26 37 29 34" stroke="#9a6326" strokeWidth="1.3" />
  </svg>
);

const SmallDivider = () => (
  <div className="inv-divider" style={{ margin: ".5rem 0" }}>
    <i style={{ width: 34 }}></i>
    <span className="inv-gold" style={{ fontSize: ".58rem" }}>✦</span>
    <i style={{ width: 34 }}></i>
  </div>
);

const progItem: React.CSSProperties = {
  fontFamily: "var(--font-serif)",
  color: "#4a3f33",
  fontSize: ".98rem",
  lineHeight: 1.5,
  padding: ".32rem 0",
};

export const KarthikaInvitation: React.FC = () => {
  const { t } = useLanguage();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const now = Date.now();
    setShow(now >= Date.parse(SHOW_FROM) && now < Date.parse(HIDE_AFTER));
  }, []);

  // The card mounts after hydration, so a direct visit to /#invitation (e.g. a
  // shared link) needs a manual scroll once it is on the page.
  useEffect(() => {
    if (show && window.location.hash === "#invitation") {
      window.setTimeout(() => {
        document.getElementById("invitation")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  }, [show]);

  if (!show) return null;

  const saturday = [
    t("Deepam lighting at Devatha Nivasam", "ದೇವತಾ ನಿವಾಸದಲ್ಲಿ ದೀಪ ಪ್ರಜ್ವಲನ"),
    t("Utsavam procession across the three temples", "ಮೂರು ದೇವಸ್ಥಾನಗಳ ಮೂಲಕ ಉತ್ಸವ ಮೆರವಣಿಗೆ"),
    t(
      "Utsava seva and Unjal seva at the Kubera Anjaneyaswamy and Vidya Hayagreevaswamy temple",
      "ಶ್ರೀ ಕುಬೇರ ಆಂಜನೇಯಸ್ವಾಮಿ ಮತ್ತು ವಿದ್ಯಾ ಹಯಗ್ರೀವಸ್ವಾಮಿ ದೇವಸ್ಥಾನದಲ್ಲಿ ಉತ್ಸವ ಸೇವೆ ಮತ್ತು ಉಂಜಲ್ ಸೇವೆ"
    ),
    t("Mahamangalarathi, prasada vinayoga and dinner", "ಮಹಾಮಂಗಳಾರತಿ, ಪ್ರಸಾದ ವಿನಿಯೋಗ ಮತ್ತು ರಾತ್ರಿ ಭೋಜನ"),
  ];
  const sunday = [
    t(
      "Homa, Abhishekam and Thirupavada seva at the Kubera Anjaneyaswamy and Vidya Hayagreevaswamy temple",
      "ಶ್ರೀ ಕುಬೇರ ಆಂಜನೇಯಸ್ವಾಮಿ ಮತ್ತು ವಿದ್ಯಾ ಹಯಗ್ರೀವಸ್ವಾಮಿ ದೇವಸ್ಥಾನದಲ್ಲಿ ಹೋಮ, ಅಭಿಷೇಕ ಮತ್ತು ತಿರುಪಾವಡ ಸೇವೆ"
    ),
    t("Followed by lunch", "ನಂತರ ಮಧ್ಯಾಹ್ನದ ಭೋಜನ"),
  ];

  const ProgList = ({ items }: { items: string[] }) => (
    <ul style={{ listStyle: "none", padding: 0, margin: ".7rem auto 0", maxWidth: "34ch" }}>
      {items.map((item, i) => (
        <li key={i} style={{ ...progItem, borderTop: i === 0 ? "none" : "1px dashed #E3CE99" }}>
          {item}
        </li>
      ))}
    </ul>
  );

  return (
    <section className="inv-section border-b border-line" id="invitation" style={{ scrollMarginTop: "5rem" }}>
      <div className="wrap" style={{ paddingTop: "clamp(2.5rem,6vw,5rem)", paddingBottom: "clamp(2.5rem,6vw,5rem)" }}>
        <ScrollReveal className="inv-frame">
          <Corner pos="tl" />
          <Corner pos="tr" />
          <Toran side="l" />
          <Toran side="r" />

          <div className="inv-inner">
            <div className="inv-om">
              <span className="inv-orn"></span>
              <span>
                <span className="font-deva inv-gold" style={{ fontSize: "1.25rem", verticalAlign: "-2px" }}>ॐ</span>{" "}
                <span className="inv-maroon" style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: "clamp(1.05rem,2.6vw,1.35rem)", letterSpacing: ".02em" }}>
                  {t("Sri Rama Jayam", "ಶ್ರೀ ರಾಮ ಜಯಂ")}
                </span>
              </span>
              <span className="inv-orn r"></span>
            </div>

            <div className="font-kn inv-sloka" style={{ marginTop: "1.25rem" }}>
              <div>ಮನೋಜವಂ ಮಾರುತ ತುಲ್ಯ ವೇಗಂ ।</div>
              <div>ಜಿತೇಂದ್ರಿಯಂ ಬುದ್ಧಿ ಮತಾಂವರಿಷ್ಠಂ ॥</div>
              <div>ವಾತಾತ್ಮಜಂ ವಾನರ ಯೂಥಮುಖ್ಯಂ ।</div>
              <div>ಶ್ರೀರಾಮದೂತಂ ಶಿರಸಾ ನಮಾಮಿ ॥</div>
            </div>

            <p style={{ margin: "1.5rem auto 0", color: "#5b5045", fontFamily: "var(--font-serif)", fontSize: "clamp(.95rem,2vw,1.05rem)", lineHeight: 1.6, maxWidth: "48ch" }}>
              {t("Namaste. We are pleased to invite you, with your family, to our annual", "ನಮಸ್ತೆ. ನಮ್ಮ ವಾರ್ಷಿಕ")}
            </p>
            <h2 className="inv-title inv-maroon" style={{ marginTop: "1.9rem" }}>
              {t("Karthika Masa Pooja 2026", "ಕಾರ್ತಿಕ ಮಾಸ ಪೂಜೆ 2026")}
            </h2>
            <div className="inv-label" style={{ marginTop: ".85rem" }}>{t("at", "ಸ್ಥಳ")}</div>
            <div className="inv-name inv-maroon" style={{ marginTop: ".3rem" }}>{t("our Village, Rampura", "ನಮ್ಮ ಗ್ರಾಮ, ರಾಂಪುರ")}</div>
            <div style={{ marginTop: "1.5rem" }}>
              <span className="inv-chip">
                {t(
                  "Sri Kubera Anjaneyaswamy Temple · Rampura, Srirangapatna Taluk · Mandya District",
                  "ಶ್ರೀ ಕುಬೇರ ಆಂಜನೇಯಸ್ವಾಮಿ ದೇವಸ್ಥಾನ · ರಾಂಪುರ, ಶ್ರೀರಂಗಪಟ್ಟಣ ತಾಲ್ಲೂಕು · ಮಂಡ್ಯ ಜಿಲ್ಲೆ"
                )}
              </span>
            </div>

            <div className="inv-divider" style={{ marginTop: "1.9rem" }}>
              <i></i>
              <span className="inv-gold" style={{ fontSize: ".78rem" }}>❖</span>
              <i></i>
            </div>

            <div className="inv-cols" style={{ marginTop: "2.1rem", textAlign: "center" }}>
              <div>
                <div className="inv-label">{t("Saturday · 5 December", "ಶನಿವಾರ · ಡಿಸೆಂಬರ್ 5")}</div>
                <SmallDivider />
                <div className="inv-name inv-maroon">{t("From 6:00 PM", "ಸಂಜೆ 6:00 ರಿಂದ")}</div>
                <ProgList items={saturday} />
              </div>
              <div className="inv-colsep" aria-hidden="true"></div>
              <div>
                <div className="inv-label">{t("Sunday · 6 December", "ಭಾನುವಾರ · ಡಿಸೆಂಬರ್ 6")}</div>
                <SmallDivider />
                <div className="inv-name inv-maroon">{t("From 8:30 AM", "ಬೆಳಿಗ್ಗೆ 8:30 ರಿಂದ")}</div>
                <ProgList items={sunday} />
              </div>
            </div>

            <p className="inv-request" style={{ margin: "1.9rem auto 0", maxWidth: "46ch", fontSize: "clamp(.95rem,2vw,1.08rem)", lineHeight: 1.6 }}>
              {t(
                "Please participate with your family and seek the divine blessings of Sri Kubera Anjaneyaswamy, Sri Vidya Hayagreevaswamy, Sri Bala Anjaneyaswamy and Sri Rameshwaraswamy.",
                "ಕುಟುಂಬ ಸಮೇತರಾಗಿ ಆಗಮಿಸಿ, ಶ್ರೀ ಕುಬೇರ ಆಂಜನೇಯಸ್ವಾಮಿ, ಶ್ರೀ ವಿದ್ಯಾ ಹಯಗ್ರೀವಸ್ವಾಮಿ, ಶ್ರೀ ಬಾಲ ಆಂಜನೇಯಸ್ವಾಮಿ ಮತ್ತು ಶ್ರೀ ರಾಮೇಶ್ವರಸ್ವಾಮಿಯವರ ದಿವ್ಯ ಆಶೀರ್ವಾದ ಪಡೆಯಬೇಕೆಂದು ಆತ್ಮೀಯವಾಗಿ ಆಹ್ವಾನಿಸುತ್ತೇವೆ."
              )}
            </p>

            <div style={{ marginTop: "1.6rem" }}>
              <span className="inv-annadana">
                <PrasadaPot />
                <span style={{ textAlign: "left" }}>
                  <span className="inv-label inv-gold" style={{ display: "block" }}>{t("Prasada", "ಪ್ರಸಾದ")}</span>
                  <span className="inv-credit" style={{ fontSize: ".82rem", color: "#6b6052" }}>
                    {t("Dinner on Saturday · Lunch on Sunday", "ಶನಿವಾರ ರಾತ್ರಿ ಭೋಜನ · ಭಾನುವಾರ ಮಧ್ಯಾಹ್ನದ ಭೋಜನ")}
                  </span>
                </span>
              </span>
            </div>

            <div className="flex gap-3 justify-center flex-wrap" style={{ marginTop: "1.9rem" }}>
              <Link href="/karthika" className="btn btn-lg inv-btn-m">
                {t("Open the invitation ✦", "ಆಹ್ವಾನ ಪತ್ರಿಕೆ ತೆರೆಯಿರಿ ✦")}
              </Link>
              <a href={MAP_DIR} target="_blank" rel="noopener" className="btn btn-lg inv-btn-g">
                {t("Get directions", "ದಾರಿ ಪಡೆಯಿರಿ")}
              </a>
              <a href={CALENDAR_URL} target="_blank" rel="noopener" className="btn btn-lg inv-btn-g">
                {t("Add to calendar", "ಕ್ಯಾಲೆಂಡರ್‌ಗೆ ಸೇರಿಸಿ")}
              </a>
            </div>

            <p className="inv-credit" style={{ marginTop: "1.4rem", fontSize: ".92rem", color: "#6b6052" }}>
              {t("Offer deepas for Saturday's deepam lighting, or take up a day's Karthika pooja: ", "ಶನಿವಾರದ ದೀಪ ಪ್ರಜ್ವಲನಕ್ಕೆ ದೀಪಗಳನ್ನು ಸಮರ್ಪಿಸಿ, ಅಥವಾ ಒಂದು ದಿನದ ಕಾರ್ತಿಕ ಪೂಜೆಯನ್ನು ಕೈಗೊಳ್ಳಿ: ")}
              <Link href="/sevas?pooja=karthika-deepa-seva-108#book" className="inv-maroon" style={{ fontWeight: 600, textDecoration: "underline", textUnderlineOffset: 3 }}>
                {t("Offer deepas", "ದೀಪ ಸಮರ್ಪಣೆ")}
              </Link>
              {" · "}
              <Link href="/sevas?pooja=karthika-masa-pooja#book" className="inv-maroon" style={{ fontWeight: 600, textDecoration: "underline", textUnderlineOffset: 3 }}>
                {t("Book a day's pooja", "ಒಂದು ದಿನದ ಪೂಜೆ")}
              </Link>
            </p>

            <p className="inv-regards" style={{ marginTop: "1.9rem" }}>
              {t("With regards", "ಗೌರವಪೂರ್ವಕ ನಮನಗಳೊಂದಿಗೆ")} ·{" "}
              <span className="inv-maroon" style={{ fontWeight: 600 }}>{t("Devatha Family", "ದೇವತಾ ಕುಟುಂಬ")}</span>
              <br />
              {t(
                "Krishna Prasad · Sathyavathi · Pranav · Srisha · Ramitha · Takshvi",
                "ಕೃಷ್ಣ ಪ್ರಸಾದ್ · ಸತ್ಯವತಿ · ಪ್ರಣವ್ · ಶ್ರೀಶ · ರಮಿತಾ · ತಕ್ಷ್ವಿ"
              )}
            </p>

            <Diya side="l" />
            <Diya side="r" />
          </div>

          <div className="inv-band">{t("Entire Rampura Gramastharu and All Devotees", "ಸಮಸ್ತ ರಾಂಪುರ ಗ್ರಾಮಸ್ಥರು ಮತ್ತು ಎಲ್ಲಾ ಭಕ್ತರು")}</div>
        </ScrollReveal>
      </div>
    </section>
  );
};
