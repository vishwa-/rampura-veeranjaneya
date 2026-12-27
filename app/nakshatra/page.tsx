import type { Metadata } from "next";
import { NakshatraFinder } from "@/components/NakshatraFinder";

const title = "Find Your Nakshatra Pillar · Sri Kshetra Rampura";
const description =
  "Choose your birth star and see where its pillar stands among the 27 nakshatra pillars of the Sri Kubera Anjaneyaswamy temple, Rampura, on a flat map or in 3D.";
const url = "https://www.srikshetrarampura.in/nakshatra";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    type: "website",
    title,
    description,
    url,
    images: ["/assets/img/reconstruction/recon-mandapam-front.jpg"],
  },
};

export default function NakshatraPage() {
  return <NakshatraFinder />;
}
