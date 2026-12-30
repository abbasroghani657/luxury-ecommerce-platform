"use client";

import { useEffect } from "react";
import Script from "next/script";

export const UTM_STORAGE_KEY = "anon_utm_v1";

export function getSavedAttribution() {
  if (typeof window === "undefined") return { source: "direct" };
  try {
    const raw = sessionStorage.getItem(UTM_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return { source: "direct" };
}

export function trackPixelEvent(
  eventName: "ViewContent" | "AddToCart" | "InitiateCheckout" | "Purchase",
  data: Record<string, unknown> = {}
) {
  if (typeof window === "undefined") return;
  const w = window as unknown as {
    fbq?: (cmd: string, ev: string, params?: Record<string, unknown>) => void;
    ttq?: { track?: (ev: string, params?: Record<string, unknown>) => void };
  };
  try {
    if (typeof w.fbq === "function") {
      w.fbq("track", eventName, data);
    }
    if (w.ttq && typeof w.ttq.track === "function") {
      const ttEvent =
        eventName === "Purchase" ? "CompletePayment" : eventName;
      w.ttq.track(ttEvent, data);
    }
  } catch {
    // ignore ad-blocker restrictions
  }
}

export default function AttributionAndPixels() {
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const source = params.get("utm_source");
      if (source) {
        sessionStorage.setItem(
          UTM_STORAGE_KEY,
          JSON.stringify({
            source: source.toLowerCase(),
            medium: params.get("utm_medium") || undefined,
            campaign: params.get("utm_campaign") || undefined,
          })
        );
      }
    } catch {
      // ignore
    }
  }, []);

  const metaPixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const tiktokPixelId = process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID;

  return (
    <>
      {metaPixelId && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${metaPixelId}');
            fbq('track', 'PageView');
          `}
        </Script>
      )}
      {tiktokPixelId && (
        <Script id="tiktok-pixel" strategy="afterInteractive">
          {`
            !function (w, d, t) {
              w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];
              ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];
              ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};
              for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);
              ttq.load=function(e){var i="https://analytics.tiktok.com/i18n/pixel/events.js";
              var n=d.createElement("script");n.type="text/javascript";n.async=!0;n.src=i+"?sdkid="+e+"&lib="+t;
              var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(n,a)};
              ttq.load('${tiktokPixelId}');
              ttq.page();
            }(window, document, 'ttq');
          `}
        </Script>
      )}
    </>
  );
}
