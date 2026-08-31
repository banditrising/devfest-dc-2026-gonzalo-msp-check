import { useEffect, useRef, useState } from "react";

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
  const [scale, setScale] = useState(1);
  const [tx, setTx] = useState(0);
  const [ty, setTy] = useState(0);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; scale: number } | null>(null);
  const drag = useRef<{ x: number; y: number; tx: number; ty: number } | null>(null);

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

  return (
    <div className="fixed inset-0 z-50 bg-black">
      <div className="absolute left-0 right-0 top-0 z-10 flex items-center justify-between px-4 py-3">
        <p className="font-mono text-xs uppercase tracking-widest text-white/80">{sheet.title}</p>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg bg-white px-4 py-2 text-sm font-bold text-black"
        >
          Close
        </button>
      </div>
      <div
        className="flex h-full w-full touch-none items-center justify-center overflow-hidden"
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
          className="max-h-full max-w-full select-none object-contain"
          style={{ transform: `translate(${tx}px, ${ty}px) scale(${scale})` }}
        />
      </div>
      <p className="pointer-events-none absolute bottom-4 left-0 right-0 text-center font-mono text-[11px] text-white/70">
        Pinch or scroll to zoom. Drag to pan. Close when done.
      </p>
    </div>
  );
}
