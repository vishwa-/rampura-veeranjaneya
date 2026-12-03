"use client";

import React from "react";
import { usePathname } from "next/navigation";

/**
 * Pages that take over the whole screen (the Karthika invitation) render
 * without the site header, footer and mobile action bar.
 */
const IMMERSIVE_PREFIXES = ["/karthika"];

export const SiteChrome: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname() || "";
  if (IMMERSIVE_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + "/"))) return null;
  return <>{children}</>;
};
