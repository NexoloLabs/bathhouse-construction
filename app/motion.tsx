"use client";
import { useEffect } from "react";

type Track = { node: HTMLElement | SVGSVGElement; from: number; length: number; value: number };
const clamp = (x: number) => Math.max(0, Math.min(1, x));

/** Enhancement only: the document and its controls are complete without this island. */
export function Atmosphere() {
  useEffect(() => {
    const html = document.documentElement;
    const hero = document.querySelector<HTMLElement>("#top");
    const dialog = document.querySelector<HTMLDialogElement>("#draft");
    if (!hero) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const mouse = matchMedia("(min-width: 1101px) and (hover: hover) and (pointer: fine)");
    const lifecycle = new AbortController();
    const images = Array.from(document.images);
    const tracks: Track[] = [];
    let subscribed: AbortController | undefined;
    let size: ResizeObserver | undefined;
    let frame = 0, firstLight = true, fontsReady = false;
    let pointer: { x: number; y: number } | null = null;

    // Fractions of the visible window, limited by each object's own dimensions.
    function track(selector: string, from: number, length: number) {
      document.querySelectorAll<HTMLElement | SVGSVGElement>(selector)
        .forEach(node => tracks.push({ node, from, length, value: -1 }));
    }
    track(".miniature", .01, .58);
    track(".detail li", .025, .24);
    track(".trace", .018, .22);
    track(".option", .01, .37);

    const resetDepth = () => {
      pointer = null;
      hero.style.removeProperty("--camera-x");
      hero.style.removeProperty("--camera-y");
    };
    function paint() {
      frame = 0;
      if (!subscribed || !hero || !fontsReady) return;
      const view = window.innerHeight;
      const bounds = hero.getBoundingClientRect();
      const quiet = dialog?.open;
      const inFrame = bounds.bottom > 0 && bounds.top < view;
      const values = tracks.map(({node, from, length}) => {
        const rect = node.getBoundingClientRect();
        const travel = Math.min(view * length, Math.max(rect.height * .83, Math.min(view * .23, 150)));
        const t = clamp((view * (1 - from) - rect.top) / Math.max(1, travel));
        return Math.round(1000 * (t * t * (3 - 2 * t))) / 1000;
      });

      // Read before writing; the card, model and text clips never move their anchors.
      const building = hero.querySelector<HTMLImageElement>(".building img");
      const hasDepth = !!hero.querySelector(".panorama img[data-ready]") && !!hero.querySelector(".pine img[data-ready]");
      if (firstLight && building?.hasAttribute("data-ready")) {
        firstLight = false;
        if (!quiet && inFrame && bounds.bottom > view * .36) building.dataset.dawn = "";
      }
      if ((!inFrame || quiet) && building) delete building.dataset.dawn;
      if (pointer && mouse.matches && inFrame && hasDepth && !quiet) {
        hero.style.setProperty("--camera-x", String(2 * clamp((pointer.x - bounds.left) / bounds.width) - 1));
        hero.style.setProperty("--camera-y", String(2 * clamp((pointer.y - bounds.top) / bounds.height) - 1));
      } else if (pointer && (!mouse.matches || !inFrame || quiet)) resetDepth();
      if (quiet) return;
      tracks.forEach((item, i) => {
        if (values[i] === item.value) return;
        item.value = values[i];
        item.node.style.setProperty("--progress", String(item.value));
      });
    }
    function schedule() {
      if (subscribed && fontsReady && !frame) frame = requestAnimationFrame(paint);
    }
    function ready(image: HTMLImageElement) {
      if (!image.complete || !image.naturalWidth) return;
      const source = image.currentSrc;
      image.decode().then(() => {
        if (lifecycle.signal.aborted || image.currentSrc !== source) return;
        delete image.dataset.failed;
        image.dataset.ready = "";
        schedule();
      }).catch(() => { /* An undecodable layer keeps the plain, static treatment. */ });
    }
    function suspend() {
      subscribed?.abort();
      subscribed = undefined;
      size?.disconnect();
      size = undefined;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      resetDepth();
      delete html.dataset.motion;
      delete html.dataset.mouse;
      images.forEach(image => { delete image.dataset.dawn; });
      tracks.forEach(item => {
        item.node.style.removeProperty("--progress");
        item.value = -1;
      });
    }
    function sync() {
      suspend();
      if (reduced.matches || document.hidden || !hero) return;
      subscribed = new AbortController();
      const opts = { signal: subscribed.signal, passive: true };
      html.dataset.motion = "";
      for (const type of ["scroll", "resize", "hashchange", "popstate"]) window.addEventListener(type, schedule, opts);
      window.visualViewport?.addEventListener("resize", schedule, opts);
      dialog?.addEventListener("toggle", schedule, opts);
      dialog?.addEventListener("close", schedule, opts);
      document.addEventListener("focusin", schedule, opts);
      if ("ResizeObserver" in window) {
        size = new ResizeObserver(schedule);
        document.querySelectorAll("main, main section").forEach(node => size?.observe(node));
      }
      if (mouse.matches) {
        const cancel = () => { delete html.dataset.mouse; resetDepth(); };
        document.addEventListener("pointermove", e => {
          if (e.pointerType !== "mouse") return cancel();
          html.dataset.mouse = "";
          if (hero.contains(e.target as Node)) {
            pointer = { x: e.clientX, y: e.clientY };
            schedule();
          } else if (pointer) resetDepth();
        }, opts);
        document.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") cancel(); }, opts);
        hero.addEventListener("pointerleave", resetDepth, opts);
        window.addEventListener("blur", cancel, opts);
        window.addEventListener("resize", resetDepth, opts);
      }
      schedule();
    }
    const lifetime = { signal:lifecycle.signal };
    images.forEach(image => {
      image.addEventListener("load", () => ready(image), lifetime);
      if (image.complete) ready(image);
    });
    document.fonts.ready.then(() => {
      if (!lifecycle.signal.aborted) { fontsReady = true; schedule(); }
    });
    reduced.addEventListener("change", sync, lifetime);
    mouse.addEventListener("change", sync, lifetime);
    document.addEventListener("visibilitychange", sync, lifetime);
    window.addEventListener("pageshow", sync, lifetime);
    window.addEventListener("pagehide", suspend, lifetime);
    sync();
    return () => {
      lifecycle.abort();
      suspend();
      images.forEach(image => { delete image.dataset.ready; });
    };
  }, []);
  return null;
}
