"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/ui/Icon";
import type { GalleryImage } from "./ProductGallery";

// "View in 3D": an airy full-screen viewer. The cut-out product shots act as turntable angles.
// Drag (mouse or touch) turns the piece, with a gentle tilt that follows the pointer; arrow keys
// turn it, + and - zoom, 0 resets and Escape closes. Focus stays inside while it is open and goes
// back to the button that opened it. Every control has a visible label or an accessible name, and
// the current angle is announced.

const ANGLE_NAMES = ["Front", "Angled", "Side", "Back"];
const STEP_PX = 70; // drag distance that turns to the next angle
const ZOOMS = [1, 1.35, 1.75];

function sortAngles(images: GalleryImage[]) {
  const cut = images.filter((i) => i.fit === "contain");
  const rank = (alt: string) => (/three-quarter|angled/i.test(alt) ? 0 : /front view/i.test(alt) ? 1 : /side/i.test(alt) ? 2 : /back/i.test(alt) ? 3 : 4);
  return [...cut].sort((a, b) => rank(a.alt) - rank(b.alt));
}

function angleName(img: GalleryImage, i: number) {
  if (/front view/i.test(img.alt)) return "Front";
  if (/three-quarter|angled/i.test(img.alt)) return "Angled";
  if (/side/i.test(img.alt)) return "Side";
  if (/back/i.test(img.alt)) return "Back";
  return ANGLE_NAMES[i] ?? `View ${i + 1}`;
}

function Glyph({ d, size = 20 }: { d: string; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}
const ROT_L = "M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4";
const ROT_R = "M20 12a8 8 0 1 1-2.4-5.7M20 4v4h-4";
const ZOOM_IN = "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4M11 8v6M8 11h6";
const ZOOM_OUT = "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4M8 11h6";
const RESET = "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3";

const ctrl =
  "flex size-11 items-center justify-center rounded-full text-text-primary transition-[background-color,transform] duration-200 hover:bg-[rgb(237_209_170/0.4)] focus-visible:shadow-[inset_0_0_0_1px_#99743d,0_0_0_4px_rgb(237_209_170/0.55)] focus-visible:outline-none active:scale-90 disabled:pointer-events-none disabled:opacity-35";

export function ViewIn3DButton({ images, productName }: { images: GalleryImage[]; productName: string }) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const angles = sortAngles(images);
  if (angles.length === 0) return null;
  return (
    <>
      <button
        ref={btn}
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="group/btn flex min-h-11 items-center justify-center gap-2 rounded-full border border-[rgb(181_170_159/0.55)] bg-white pr-4 pl-5 font-heading text-base text-text-primary transition-[border-color,transform] duration-200 hover:border-text-primary focus-visible:border-text-primary focus-visible:shadow-[0_0_0_4px_rgb(237_209_170/0.55)] focus-visible:outline-none active:scale-[0.97]"
      >
        View in 3D
        <span className="flex transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/btn:rotate-[20deg]">
          <Icon name="3d" size={24} className="h-[23px]" />
        </span>
      </button>
      {open && (
        <Viewer
          angles={angles}
          productName={productName}
          onClose={() => {
            setOpen(false);
            requestAnimationFrame(() => btn.current?.focus());
          }}
        />
      )}
    </>
  );
}

function Viewer({ angles, productName, onClose }: { angles: GalleryImage[]; productName: string; onClose: () => void }) {
  const [at, setAt] = useState(0);
  const [zoom, setZoom] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [hint, setHint] = useState(true);
  const [closing, setClosing] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; at: number; id: number } | null>(null);
  const n = angles.length;
  const turn = (d: number) => {
    setHint(false);
    setAt((a) => (a + d + n) % n);
  };
  const close = () => {
    setClosing(true);
    window.setTimeout(onClose, 220);
  };

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    const t = window.setTimeout(() => setHint(false), 4500);
    return () => {
      document.body.style.overflow = prev;
      window.clearTimeout(t);
    };
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") return close();
    if (e.key === "Tab") {
      const f = [...(panel.current?.querySelectorAll<HTMLElement>("button:not([disabled])") ?? [])];
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
      return;
    }
    const inStage = (e.target as HTMLElement).closest("[data-stage]");
    if (inStage && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      e.preventDefault();
      turn(e.key === "ArrowLeft" ? -1 : 1);
    } else if (e.key === "+" || e.key === "=") setZoom((z) => Math.min(ZOOMS.length - 1, z + 1));
    else if (e.key === "-") setZoom((z) => Math.max(0, z - 1));
    else if (e.key === "0") {
      setZoom(0);
      setAt(0);
      setTilt({ x: 0, y: 0 });
    }
  };

  const img = angles[at];
  const scale = ZOOMS[zoom];

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-stretch justify-center md:items-center md:p-6" onKeyDown={onKeyDown}>
      <div
        aria-hidden="true"
        onClick={close}
        className={`absolute inset-0 bg-[rgb(47_39_34/0.4)] backdrop-blur-[2px] ${closing ? "opacity-0 transition-opacity duration-200" : "animate-[fade-in_250ms_ease-out]"}`}
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="v3d-title"
        aria-describedby="v3d-help"
        className={`relative flex w-full max-w-[1040px] flex-col overflow-hidden bg-[#fbfaf8] md:max-h-[880px] md:rounded-3xl md:shadow-[0_30px_80px_rgb(47_39_34/0.28)] ${
          closing ? "translate-y-2 opacity-0 transition-[opacity,transform] duration-200" : "motion-safe:animate-[rise-in_420ms_cubic-bezier(0.22,1,0.36,1)]"
        }`}
      >
        <div className="flex items-start justify-between gap-4 px-5 pt-5 md:px-8 md:pt-7">
          <div className="flex flex-col gap-1">
            <p className="font-body text-xs font-semibold tracking-[0.14em] text-text-secondary uppercase">3D view</p>
            <h2 id="v3d-title" className="font-heading text-xl leading-7 text-text-primary md:text-2xl">
              {productName}
            </h2>
          </div>
          <button type="button" onClick={close} aria-label="Close 3D view" className={`${ctrl} shrink-0 border border-[rgb(181_170_159/0.55)] bg-white`}>
            <Icon name="x" size={20} />
          </button>
        </div>

        {/* Stage */}
        <div
          data-stage
          data-autofocus
          tabIndex={0}
          role="img"
          aria-roledescription="3D viewer"
          aria-label={`${productName}, ${angleName(img, at)} view${scale > 1 ? `, zoomed ${Math.round(scale * 100)}%` : ""}`}
          className={`relative mx-3 my-4 min-h-[360px] flex-1 touch-none overflow-hidden rounded-2xl bg-[radial-gradient(ellipse_at_50%_42%,#ffffff_0%,#f4f1ec_62%,#ece6dd_100%)] outline-none select-none focus-visible:shadow-[inset_0_0_0_1.5px_#99743d] md:mx-8 md:min-h-[480px] max-md:max-h-[62vh] ${
            dragging ? "cursor-grabbing" : "cursor-grab"
          }`}
          style={{ perspective: "1400px" }}
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest("button")) return;
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, y: e.clientY, at, id: e.pointerId };
            setDragging(true);
            setHint(false);
          }}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width - 0.5;
            const py = (e.clientY - r.top) / r.height - 0.5;
            const d = drag.current;
            if (d) {
              const dx = e.clientX - d.x;
              const steps = Math.trunc(dx / STEP_PX);
              setAt(((d.at - steps) % n + n) % n);
              setTilt({ x: Math.max(-10, Math.min(10, -py * 14)), y: Math.max(-16, Math.min(16, (dx % STEP_PX) / STEP_PX * -16)) });
            } else if (e.pointerType === "mouse") {
              setTilt({ x: -py * 6, y: px * 8 });
            }
          }}
          onPointerUp={() => {
            drag.current = null;
            setDragging(false);
            setTilt({ x: 0, y: 0 });
          }}
          onPointerCancel={() => {
            drag.current = null;
            setDragging(false);
            setTilt({ x: 0, y: 0 });
          }}
          onPointerLeave={() => !drag.current && setTilt({ x: 0, y: 0 })}
          onWheel={(e) => {
            if (Math.abs(e.deltaY) < 8) return;
            setZoom((z) => Math.max(0, Math.min(ZOOMS.length - 1, z + (e.deltaY < 0 ? 1 : -1))));
          }}
          onDoubleClick={() => setZoom((z) => (z === 0 ? 1 : 0))}
        >
          <div
            className={`absolute inset-[3%] md:inset-[6%] ${dragging ? "" : "transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"}`}
            style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale(${scale})`, transformStyle: "preserve-3d" }}
          >
            {angles.map((a, i) => (
              <Image
                key={a.src}
                src={a.src}
                alt=""
                fill
                draggable={false}
                sizes="(min-width: 1040px) 960px, 100vw"
                className={`object-contain mix-blend-multiply transition-opacity duration-300 ${i === at ? "opacity-100" : "opacity-0"}`}
              />
            ))}
          </div>

          <p
            id="v3d-help"
            className={`pointer-events-none absolute top-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-pill bg-white/90 px-4 py-2 font-body text-sm whitespace-nowrap text-text-primary shadow-[0_6px_20px_rgb(47_39_34/0.08)] transition-opacity duration-500 ${
              hint ? "opacity-100" : "opacity-0"
            }`}
          >
            <Glyph d="M8 12h8M5 9l-3 3 3 3M19 9l3 3-3 3" size={18} />
            Drag or use arrow keys to turn
          </p>
        </div>
        <span role="status" className="sr-only">
          {`${angleName(img, at)} view`}
        </span>

        {/* Controls */}
        <div className="flex flex-col items-center gap-4 px-5 pb-6 md:flex-row md:justify-between md:px-8 md:pb-7">
          <div role="group" aria-label="Angles" className="flex gap-2">
            {angles.map((a, i) => (
              <button
                key={a.src}
                type="button"
                aria-pressed={i === at}
                onClick={() => {
                  setHint(false);
                  setAt(i);
                }}
                className={`group/ang flex flex-col items-center gap-1.5 rounded-2xl p-1.5 transition-[background-color,box-shadow] focus-visible:shadow-[0_0_0_4px_rgb(237_209_170/0.55)] focus-visible:outline-none ${
                  i === at ? "bg-[rgb(237_209_170/0.32)]" : "hover:bg-[rgb(237_209_170/0.18)]"
                }`}
              >
                <span className={`relative block h-12 w-16 overflow-hidden rounded-xl border bg-[#f4f1ec] transition-colors ${i === at ? "border-text-primary" : "border-[rgb(181_170_159/0.45)]"}`}>
                  <Image src={a.src} alt="" fill sizes="64px" className="object-contain p-1 mix-blend-multiply" />
                </span>
                <span className={`font-body text-xs ${i === at ? "font-semibold text-text-primary" : "text-text-secondary"}`}>{angleName(a, i)}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-pill border border-[rgb(181_170_159/0.45)] bg-white p-1">
            <button type="button" className={ctrl} aria-label="Turn left" onClick={() => turn(-1)}>
              <Glyph d={ROT_L} />
            </button>
            <button type="button" className={ctrl} aria-label="Turn right" onClick={() => turn(1)}>
              <Glyph d={ROT_R} />
            </button>
            <span aria-hidden="true" className="mx-1 h-6 w-px bg-[rgb(181_170_159/0.45)]" />
            <button type="button" className={ctrl} aria-label="Zoom out" disabled={zoom === 0} onClick={() => setZoom((z) => z - 1)}>
              <Glyph d={ZOOM_OUT} />
            </button>
            <span className="w-11 text-center font-body text-sm text-text-primary tabular-nums" aria-hidden="true">
              {Math.round(scale * 100)}%
            </span>
            <button type="button" className={ctrl} aria-label="Zoom in" disabled={zoom === ZOOMS.length - 1} onClick={() => setZoom((z) => z + 1)}>
              <Glyph d={ZOOM_IN} />
            </button>
            <span aria-hidden="true" className="mx-1 h-6 w-px bg-[rgb(181_170_159/0.45)]" />
            <button
              type="button"
              className={ctrl}
              aria-label="Reset view"
              onClick={() => {
                setAt(0);
                setZoom(0);
                setTilt({ x: 0, y: 0 });
              }}
            >
              <Glyph d={RESET} />
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
