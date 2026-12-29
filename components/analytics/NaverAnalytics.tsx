"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";

// Public site key issued by Naver Ads (it is visible in the page source by design).
const NAVER_KEY = "s_49d527b07f84";
const SITE_DOMAIN = "laostorytour.com";

type NaverWindow = Window & {
  wcs?: { inflow: (domain: string) => void };
  wcs_add?: Record<string, string>;
  wcs_do?: () => void;
};

export default function NaverAnalytics() {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    if (!ready || isAdmin || !window.location.hostname.endsWith(SITE_DOMAIN)) return;
    const w = window as NaverWindow;
    if (!w.wcs || !w.wcs_do) return;
    w.wcs_add = { ...w.wcs_add, wa: NAVER_KEY };
    w.wcs.inflow(SITE_DOMAIN);
    w.wcs_do();
  }, [ready, isAdmin, pathname]);

  if (isAdmin) return null;

  return (
    <Script
      src="https://wcs.naver.net/wcslog.js"
      strategy="afterInteractive"
      onReady={() => setReady(true)}
    />
  );
}
