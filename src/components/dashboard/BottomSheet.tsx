"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/ui/Icon";

// True below the md breakpoint (phones). Server render assumes "not a phone".
export function useIsPhone() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia("(max-width: 767.98px)");
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia("(max-width: 767.98px)").matches,
    () => false,
  );
}

const CLOSE_MS = 280;

// Figma "Bottom Sheet": slides up from the bottom with a soft spring, the page dims behind it.
// Drag the handle (or the header) down to dismiss; Escape or a tap on the dimmed page closes it too.
// It's rendered into <body> because the dashboard's main area is a size container, which would
// otherwise trap position: fixed inside it.
export function BottomSheet({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const [mounted, setMounted] = useState(open);
  const [closing, setClosing] = useState(false);
  const [drag, setDrag] = useState(0);
  const start = useRef<{ y: number; t: number } | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      returnTo.current = document.activeElement as HTMLElement | null;
      setMounted(true);
      setClosing(false);
      setDrag(0);
    } else if (mounted) {
      setClosing(true);
      const t = window.setTimeout(() => {
        setMounted(false);
        setClosing(false);
        returnTo.current?.focus?.();
      }, CLOSE_MS);
      return () => window.clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!mounted) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panel.current) {
        const els = [
          ...panel.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input, [tabindex]:not([tabindex="-1"])',
          ),
        ];
        if (!els.length) return;
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [mounted, onClose]);

  if (!mounted) return null;

  const onDown = (e: React.PointerEvent) => {
    start.current = { y: e.clientY, t: performance.now() };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!start.current) return;
    const d = e.clientY - start.current.y;
    // Pulling up resists (rubber band); pulling down follows the finger.
    setDrag(d > 0 ? d : d / 6);
  };
  const onUp = (e: React.PointerEvent) => {
    if (!start.current) return;
    const d = e.clientY - start.current.y;
    const v = d / Math.max(1, performance.now() - start.current.t);
    start.current = null;
    if (d > 110 || (d > 30 && v > 0.6)) onClose();
    else setDrag(0);
  };

  const dragging = start.current !== null;

  return createPortal(
    <div
      className="fixed inset-0 z-[70]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        aria-label="Close"
        tabIndex={-1}
        onClick={onClose}
        className={`absolute inset-0 bg-[rgb(47_39_34/0.4)] backdrop-blur-[1.5px] ${
          closing
            ? "opacity-0 transition-opacity duration-300"
            : "animate-[fade-in_300ms_ease-out]"
        }`}
        style={
          drag > 0 && !closing
            ? { opacity: Math.max(0.2, 1 - drag / 500) }
            : undefined
        }
      />
      <div
        className={`absolute inset-x-0 bottom-0 ${
          closing
            ? "animate-[sheet-down_280ms_cubic-bezier(0.4,0,1,1)_forwards]"
            : "animate-[sheet-up_520ms_cubic-bezier(0.22,1.25,0.36,1)]"
        }`}
      >
        <div
          ref={panel}
          className="flex max-h-[min(88dvh,760px)] flex-col rounded-t-xl border border-b-0 border-[rgb(166_162_158/0.82)] bg-nav shadow-[0_-12px_40px_rgb(47_39_34/0.18)]"
          style={{
            transform: drag ? `translateY(${drag}px)` : undefined,
            transition: dragging
              ? "none"
              : "transform 420ms cubic-bezier(0.22,1.25,0.36,1)",
          }}
        >
          <div
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            className="shrink-0 cursor-grab touch-none select-none active:cursor-grabbing"
          >
            <span
              aria-hidden="true"
              className="mx-auto mt-2.5 block h-1 w-10 rounded-full bg-[rgb(166_162_158/0.6)]"
            />
            <div className="flex items-center justify-between border-b border-[rgb(166_162_158/0.82)] px-6 pt-4 pb-[18px]">
              <h2 className="font-body text-lg leading-6 text-text-primary">
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                onPointerDown={(e) => e.stopPropagation()}
                autoFocus
                aria-label={`Close ${title.toLowerCase()}`}
                className="-mr-2 flex size-10 items-center justify-center rounded-full transition-[background-color,transform] duration-200 hover:bg-btn-secondary active:scale-90"
              >
                <Icon name="dash-x24" size={24} />
              </button>
            </div>
          </div>
          <div className="sheet-stagger min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {children}
          </div>
          {footer && (
            <div className="shrink-0 border-t-[0.5px] border-[rgb(166_162_158/0.82)] px-5 pt-6 pb-[max(24px,env(safe-area-inset-bottom))]">
              {footer}
            </div>
          )}
          {!footer && <div className="h-[max(16px,env(safe-area-inset-bottom))] shrink-0" />}
        </div>
      </div>
    </div>,
    document.body,
  );
}
