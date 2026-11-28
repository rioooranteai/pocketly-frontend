"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { useTranslations } from "use-intl";

import { cn } from "@/lib/utils";

const MIN = 1;
const MAX = 5;
const STEP = 1.25;

interface View {
  scale: number;
  x: number;
  y: number;
}
const FIT: View = { scale: 1, x: 0, y: 0 };

/** Keeps the picture covering its box: no panning past its edges. */
function clamp(view: View, box: DOMRect): View {
  const scale = Math.min(MAX, Math.max(MIN, view.scale));
  const maxX = ((scale - 1) * box.width) / 2;
  const maxY = ((scale - 1) * box.height) / 2;
  return {
    scale,
    x: Math.min(maxX, Math.max(-maxX, view.x)),
    y: Math.min(maxY, Math.max(-maxY, view.y)),
  };
}

/**
 * An image you can look into: pinch on a trackpad (or Ctrl + wheel)
 * zooms toward the cursor, and once zoomed the wheel does too; dragging
 * pans, double-click toggles 2.5×, and the corner buttons zoom in/out and
 * reset. Keys: + / − / 0, arrows to pan. Fitted, it lets the wheel and
 * a swipe scroll the panel around it.
 */
export function ZoomableImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const t = useTranslations("imageZoom");
  const boxRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; view: View } | null>(null);
  const [view, setView] = useState<View>(FIT);
  const [dragging, setDragging] = useState(false);

  /** Zoom by `factor`, keeping the point at (px, py) — from the box's centre — still. */
  function zoomAt(factor: number, px = 0, py = 0) {
    const box = boxRef.current?.getBoundingClientRect();
    if (!box) return;
    setView((v) => {
      const scale = Math.min(MAX, Math.max(MIN, v.scale * factor));
      const ratio = scale / v.scale;
      return clamp(
        { scale, x: px - (px - v.x) * ratio, y: py - (py - v.y) * ratio },
        box
      );
    });
  }

  // The wheel listener below is set up once; it reads the zoom from here.
  const zoomedRef = useRef(false);
  useEffect(() => {
    zoomedRef.current = view.scale > 1;
  }, [view.scale]);

  // A wheel listener React can't make non-passive: needed to stop the
  // panel from scrolling while zooming — and only then.
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    function onWheel(e: WheelEvent) {
      // A trackpad pinch arrives as a wheel event with ctrlKey set.
      const zooming = e.ctrlKey || e.metaKey || zoomedRef.current;
      if (!zooming) return;
      e.preventDefault();
      const box = el!.getBoundingClientRect();
      const px = e.clientX - box.left - box.width / 2;
      const py = e.clientY - box.top - box.height / 2;
      const factor = Math.exp(-e.deltaY * 0.0025);
      setView((v) => {
        const scale = Math.min(MAX, Math.max(MIN, v.scale * factor));
        const ratio = scale / v.scale;
        return clamp(
          { scale, x: px - (px - v.x) * ratio, y: py - (py - v.y) * ratio },
          box
        );
      });
    }
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // A new picture starts fitted.
  const [shown, setShown] = useState(src);
  if (shown !== src) {
    setShown(src);
    setView(FIT);
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || view.scale === 1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, view };
    setDragging(true);
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    const box = boxRef.current?.getBoundingClientRect();
    if (!start || !box) return;
    setView(
      clamp(
        {
          ...start.view,
          x: start.view.x + e.clientX - start.x,
          y: start.view.y + e.clientY - start.y,
        },
        box
      )
    );
  }

  function endDrag() {
    drag.current = null;
    setDragging(false);
  }

  function onDoubleClick(e: React.MouseEvent<HTMLDivElement>) {
    if (view.scale > 1) return setView(FIT);
    const box = e.currentTarget.getBoundingClientRect();
    zoomAt(
      2.5,
      e.clientX - box.left - box.width / 2,
      e.clientY - box.top - box.height / 2
    );
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const box = boxRef.current?.getBoundingClientRect();
    if (!box) return;
    const pan = (dx: number, dy: number) =>
      setView((v) => clamp({ ...v, x: v.x + dx, y: v.y + dy }, box));
    const keys: Record<string, () => void> = {
      "+": () => zoomAt(STEP),
      "=": () => zoomAt(STEP),
      "-": () => zoomAt(1 / STEP),
      "0": () => setView(FIT),
      ArrowLeft: () => pan(40, 0),
      ArrowRight: () => pan(-40, 0),
      ArrowUp: () => pan(0, 40),
      ArrowDown: () => pan(0, -40),
    };
    const action = keys[e.key];
    if (!action) return;
    e.preventDefault();
    action();
  }

  const zoomed = view.scale > 1;

  return (
    <div className={cn("relative overflow-hidden", className)}>
      <div
        ref={boxRef}
        tabIndex={0}
        role="img"
        aria-label={`${alt}. ${t("hint")}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={onDoubleClick}
        onKeyDown={onKeyDown}
        className={cn(
          "absolute inset-0 select-none outline-none",
          // Swipes pan a zoomed picture; on a fitted one they scroll.
          zoomed && "touch-none",
          zoomed
            ? dragging
              ? "cursor-grabbing"
              : "cursor-grab"
            : "cursor-zoom-in"
        )}
      >
        {/* Local blob URLs: next/image can't optimize them. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt=""
          draggable={false}
          style={{
            transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
          }}
          className={cn(
            "h-full w-full object-contain",
            !dragging &&
              "transition-transform duration-150 ease-out motion-reduce:transition-none"
          )}
        />
      </div>

      <div className="absolute right-2.5 bottom-2.5 flex items-center gap-0.5 rounded-full bg-card/90 p-1 shadow-[0_4px_14px_rgba(0,0,0,0.12)] backdrop-blur-sm">
        <ZoomButton
          label={t("zoomOut")}
          disabled={!zoomed}
          onClick={() => zoomAt(1 / STEP)}
        >
          <ZoomOut size={15} />
        </ZoomButton>
        <span className="w-10 text-center text-[11px] font-semibold tabular-nums">
          {Math.round(view.scale * 100)}%
        </span>
        <ZoomButton
          label={t("zoomIn")}
          disabled={view.scale >= MAX}
          onClick={() => zoomAt(STEP)}
        >
          <ZoomIn size={15} />
        </ZoomButton>
        <ZoomButton
          label={t("reset")}
          disabled={!zoomed}
          onClick={() => setView(FIT)}
        >
          <RotateCcw size={14} />
        </ZoomButton>
      </div>
    </div>
  );
}

function ZoomButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="flex h-7 w-7 items-center justify-center rounded-full text-foreground/75 transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-35 disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}
