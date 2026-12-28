"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { activarMedicion, esPrivada, medir, type Medida } from "@/lib/medir";

/* eslint-disable @typescript-eslint/no-explicit-any */
function cargar(src: string) {
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

/** Carga Google Analytics y el píxel de Meta de esta tienda, solo si el comercio los puso. */
export function Medicion({ slug, pixel, google }: { slug: string; pixel: string | null; google: string | null }) {
  const path = usePathname();
  const vista = useRef("");
  useEffect(() => {
    const w = window as any;
    // Este interruptor lo respeta el propio Google Analytics: corta también lo que mide solo.
    const google_ = (off: boolean) => { if (google) w[`ga-disable-${google}`] = off; };
    if (esPrivada(path)) { google_(true); activarMedicion(slug, null); return; }
    google_(false);
    if (google && !w.__medir?.[google]) {
      w.dataLayer = w.dataLayer || [];
      // gtag necesita el objeto `arguments`, no un arreglo.
      w.gtag = w.gtag || function () { w.dataLayer.push(arguments); }; // eslint-disable-line prefer-rest-params
      w.gtag("js", new Date());
      w.gtag("config", google);
      cargar(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(google)}`);
      w.__medir = { ...w.__medir, [google]: true };
    }
    if (pixel) {
      if (!w.fbq) {
        const f: any = (w.fbq = function () { if (f.callMethod) f.callMethod.apply(f, arguments); else f.queue.push(arguments); }); // eslint-disable-line prefer-rest-params
        w._fbq = w._fbq || f;
        f.push = f; f.loaded = true; f.version = "2.0"; f.queue = [];
        f.disablePushState = true; // las páginas las contamos nosotros, salteando las privadas
        cargar("https://connect.facebook.net/en_US/fbevents.js");
      }
      if (!w.__medir?.[pixel]) { w.fbq("init", pixel); w.__medir = { ...w.__medir, [pixel]: true }; }
      if (vista.current !== path) w.fbq("trackSingle", pixel, "PageView");
    }
    vista.current = path;
    activarMedicion(slug, { pixel, google });
  }, [path, slug, pixel, google]);
  // Al salir de la tienda se deja de medir: lo que sigue es de otro.
  useEffect(() => () => {
    if (google) (window as any)[`ga-disable-${google}`] = true;
    activarMedicion(slug, null);
  }, [slug, google]);
  return null;
}

/** Cuenta una vez que se vio un producto. */
export function MedirVista({ slug, id, name, price }: { slug: string; id: string; name: string; price: number }) {
  const visto = useRef("");
  useEffect(() => {
    if (visto.current === id) return;
    visto.current = id;
    const m: Medida = { que: "ver", total: price, items: [{ id, name, price, qty: 1 }] };
    medir(slug, m);
  }, [slug, id, name, price]);
  return null;
}
