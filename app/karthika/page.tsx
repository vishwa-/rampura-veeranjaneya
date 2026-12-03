import type { Metadata } from "next";
import { Cormorant_Garamond, Pinyon_Script } from "next/font/google";
import { KarthikaInvite } from "@/components/karthika/KarthikaInvite";

const script = Pinyon_Script({ weight: "400", subsets: ["latin"], variable: "--k-script", display: "swap" });
const serif = Cormorant_Garamond({
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--k-serif",
  display: "swap",
});

const TITLE = "Karthika Masa Pooja 2026 · Invitation · Sri Kshetra Rampura";
const DESCRIPTION =
  "Sat 5 Dec, 6 PM: deepam lighting, utsavam procession, unjal seva and dinner. Sun 6 Dec, 8:30 AM: homa, abhishekam and lunch. You and your family are warmly invited to Rampura.";
const OG_IMAGE = "https://www.srikshetrarampura.in/karthika/og.jpg";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "https://www.srikshetrarampura.in/karthika" },
  openGraph: {
    type: "website",
    siteName: "Sri Kshetra Rampura · Kubera Anjaneyaswamy Temple",
    title: "Karthika Masa Pooja 2026 · You are invited",
    description: DESCRIPTION,
    url: "https://www.srikshetrarampura.in/karthika",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Karthika Masa Pooja 2026 invitation, Rampura" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Karthika Masa Pooja 2026 · You are invited",
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
};

export default function KarthikaPage() {
  return (
    <div className={`${script.variable} ${serif.variable}`}>
      <KarthikaInvite />
    </div>
  );
}
