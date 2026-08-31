import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export type SheetId = "hybrid" | "tco";

export const SHEETS: Record<SheetId, { src: string; title: string; label: string }> = {
  hybrid: {
    src: "/hybrid-building-blocks.png",
    title: "Hybrid map",
    label: "Open hybrid map",
  },
  tco: {
    src: "/tco-five-server.png",
    title: "Cost comparison",
    label: "Open cost comparison",
  },
};

export function OpenSheetButton({
  id,
  onOpen,
  size = "thumb",
}: {
  id: SheetId;
  onOpen: (id: SheetId) => void;
  size?: "thumb" | "quiet";
}) {
  const sheet = SHEETS[id];
  if (size === "quiet") {
    return (
      <button
        type="button"
        onClick={() => onOpen(id)}
        className="font-mono text-[11px] text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
      >
        {sheet.label}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={() => onOpen(id)}
      className="inline-flex h-14 w-full items-center justify-center rounded-xl bg-primary text-base font-bold text-primary-foreground transition-transform active:scale-[0.98]"
    >
      {sheet.label}
    </button>
  );
}

export function SheetViewer({
  id,
  onClose,
}: {
  id: SheetId;
  onClose: () => void;
}) {
  const sheet = SHEETS[id];
  const [mounted, setMounted] = useState(false);
  const [scale, setScale] = useState(1);
  const [tx, setTx] = useState(0);
  const [ty, setTy] = useState(0);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; scale: number } | null>(null);
  const drag = useRef<{ x: number; y: number; tx: number; ty: number } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      pinch.current = { dist, scale };
      drag.current = null;
    } else if (pointers.current.size === 1) {
      drag.current = { x: e.clientX, y: e.clientY, tx, ty };
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const next = Math.min(4, Math.max(1, (dist / pinch.current.dist) * pinch.current.scale));
      setScale(next);
      return;
    }
    if (drag.current && scale > 1) {
      setTx(drag.current.tx + (e.clientX - drag.current.x));
      setTy(drag.current.ty + (e.clientY - drag.current.y));
    }
  };

  const endPointer = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (pointers.current.size === 0) drag.current = null;
  };

  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const next = Math.min(4, Math.max(1, scale + (e.deltaY < 0 ? 0.15 : -0.15)));
    setScale(next);
    if (next === 1) {
      setTx(0);
      setTy(0);
    }
  };

  if (!mounted || typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={sheet.title}
      className="fixed inset-0 z-[200] bg-black"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: "100vw",
        height: "100dvh",
      }}
    >
      <div className="absolute left-0 right-0 top-0 z-10 flex items-center justify-between gap-3 bg-black px-3 py-3">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-14 min-w-28 items-center justify-center rounded-xl bg-primary px-6 text-lg font-bold text-primary-foreground"
        >
          Back
        </button>
        <p className="font-mono text-xs uppercase tracking-widest text-white/80">
          {sheet.title}
        </p>
      </div>
      <div
        className="absolute inset-x-0 bottom-0 top-20 touch-none overflow-hidden"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
        onWheel={onWheel}
      >
        <img
          src={sheet.src}
          alt={sheet.title}
          draggable={false}
          className="select-none"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "contain",
            objectPosition: "center",
            transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
            transformOrigin: "center center",
          }}
        />
      </div>
      <p className="pointer-events-none absolute bottom-3 left-0 right-0 text-center font-mono text-[11px] text-white/70">
        Pinch or scroll to zoom. Drag to pan.
      </p>
    </div>,
    document.body,
  );
}
