"use client";

import Link from "next/link";
import Script from "next/script";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useHydrated } from "@/lib/use-hydrated";

const KEY = "mw_consent";
const PIXEL = process.env.NEXT_PUBLIC_META_PIXEL_ID;
const GA = process.env.NEXT_PUBLIC_GA_ID;

function readConsent(): "granted" | "denied" | null {
  try {
    return (localStorage.getItem(KEY) as "granted" | "denied" | null) ?? null;
  } catch {
    return null;
  }
}

/**
 * Marketing pixels are only loaded after explicit consent. Nothing is shown
 * when no analytics IDs are configured.
 */
export function ConsentAndAnalytics() {
  const ready = useHydrated();
  const [choice, setChoice] = useState<"granted" | "denied" | null>(null);
  const consent = choice ?? (ready ? readConsent() : null);

  if (!PIXEL && !GA) return null;

  function choose(value: "granted" | "denied") {
    try {
      localStorage.setItem(KEY, value);
    } catch {
      // ignore
    }
    setChoice(value);
  }

  return (
    <>
      {consent === "granted" && PIXEL && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${PIXEL.replace(/\D/g, "")}');fbq('track','PageView');`}
        </Script>
      )}
      {consent === "granted" && GA && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA)}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA.replace(/[^A-Z0-9-]/gi, "")}');`}
          </Script>
        </>
      )}
      {ready && consent === null && (
        <div role="dialog" aria-label="Cookies" className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-xl rounded-2xl border border-border bg-surface p-5 shadow-2xl">
          <p className="text-sm text-muted">
            Nous utilisons des cookies de mesure d’audience pour améliorer la boutique. Vous pouvez les accepter ou les refuser.{" "}
            <Link href="/confidentialite" className="underline">En savoir plus</Link>
          </p>
          <div className="mt-4 flex gap-2">
            <Button size="sm" onClick={() => choose("granted")}>Accepter</Button>
            <Button size="sm" variant="outline" onClick={() => choose("denied")}>Refuser</Button>
          </div>
        </div>
      )}
    </>
  );
}
