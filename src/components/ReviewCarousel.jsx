import { useCallback, useEffect, useRef, useState } from "react";

function wrapDelta(delta, total) {
  if (total <= 0) return 0;
  let d = ((delta % total) + total) % total;
  if (d > total / 2) d -= total;
  return d;
}

function SlidingNumber({ value }) {
  const [display, setDisplay] = useState(value);
  const [prev, setPrev] = useState(null);
  const [dir, setDir] = useState(1);

  useEffect(() => {
    if (value === display) return;
    setPrev(display);
    setDir(value > display ? 1 : -1);
    setDisplay(value);
    const t = setTimeout(() => setPrev(null), 280);
    return () => clearTimeout(t);
  }, [value, display]);

  return (
    <span className="relative inline-flex h-[1.25em] min-w-[1ch] justify-center overflow-hidden align-bottom tabular-nums">
      {prev !== null && (
        <span
          key={`prev-${prev}`}
          className="absolute inset-0 grid place-items-center"
          style={{
            animation: `${dir > 0 ? "slideOutUp" : "slideOutDown"} 260ms cubic-bezier(.2,.8,.2,1) forwards`,
          }}
          aria-hidden="true"
        >
          {prev}
        </span>
      )}
      <span
        key={`cur-${display}`}
        className="inline-grid place-items-center"
        style={
          prev !== null
            ? { animation: `${dir > 0 ? "slideInUp" : "slideInDown"} 260ms cubic-bezier(.2,.8,.2,1) forwards` }
            : undefined
        }
      >
        {display}
      </span>
    </span>
  );
}

export default function ReviewCarousel({
  items,
  activeIndex,
  onChangeIndex,
  scale = 0.82,
  renderItem,
}) {
  const total = items.length;
  const containerRef = useRef(null);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 768 : true
  );
  const visible = isDesktop && total >= 3 ? 3 : 1;

  // Continuous scroll progress (can go outside [0, total) during loop transitions)
  const targetRef = useRef(activeIndex);
  const progressRef = useRef(activeIndex);
  const [progress, setProgress] = useState(activeIndex);
  const dragRef = useRef({ active: false, startX: 0, startProg: 0, moved: false });
  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Sync external activeIndex changes to nearest wrapped target
  useEffect(() => {
    const delta = wrapDelta(activeIndex - targetRef.current, total);
    targetRef.current += delta;
    if (reducedMotion) {
      progressRef.current = targetRef.current;
      setProgress(targetRef.current);
    }
  }, [activeIndex, total, reducedMotion]);

  // Smooth rAF interpolation loop
  useEffect(() => {
    if (reducedMotion) return;
    let raf = 0;
    const tick = () => {
      if (!dragRef.current.active) {
        const diff = targetRef.current - progressRef.current;
        if (Math.abs(diff) > 0.0008) {
          progressRef.current += diff * 0.16;
          setProgress(progressRef.current);
        } else if (progressRef.current !== targetRef.current) {
          progressRef.current = targetRef.current;
          setProgress(progressRef.current);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion]);

  const goTo = useCallback(
    (nextIdx) => {
      const normalized = ((nextIdx % total) + total) % total;
      onChangeIndex(normalized);
    },
    [total, onChangeIndex]
  );

  const step = useCallback(
    (dir) => {
      const next = ((activeIndex + dir) % total + total) % total;
      onChangeIndex(next);
    },
    [activeIndex, total, onChangeIndex]
  );

  const onPointerDown = (e) => {
    if (total <= 1 || e.button !== 0) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      lastX: e.clientX,
      lastT: performance.now(),
      v: 0,
      startProg: progressRef.current,
      moved: false,
      pointerId: e.pointerId,
    };
  };

  const onPointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag.active) return;
    const width = containerRef.current?.clientWidth || 600;
    const slidePx = visible === 3 ? width * 0.34 : width * 0.65;
    const dx = e.clientX - drag.startX;
    if (!drag.moved && Math.abs(dx) > 8) {
      drag.moved = true;
      e.currentTarget.setPointerCapture?.(drag.pointerId);
    }
    if (!drag.moved) return;
    const now = performance.now();
    const dt = Math.max(now - drag.lastT, 1);
    drag.v = (e.clientX - drag.lastX) / dt;
    drag.lastX = e.clientX;
    drag.lastT = now;
    const delta = Math.max(-1.15, Math.min(1.15, dx / slidePx));
    const nextProg = drag.startProg - delta;
    progressRef.current = nextProg;
    setProgress(nextProg);
  };

  const onPointerUp = (e) => {
    const drag = dragRef.current;
    if (!drag.active) return;
    const moved = drag.moved;
    drag.active = false;
    if (moved) {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    }
    if (!moved) return;
    const width = containerRef.current?.clientWidth || 600;
    const slidePx = visible === 3 ? width * 0.34 : width * 0.65;
    const projected = progressRef.current - (drag.v * 120) / slidePx;
    const rawDelta = projected - drag.startProg;
    const deltaStep = rawDelta > 0.16 ? 1 : rawDelta < -0.16 ? -1 : 0;
    const snapped = Math.round(drag.startProg) + deltaStep;
    targetRef.current = snapped;
    const normalized = ((snapped % total) + total) % total;
    onChangeIndex(normalized);
  };

  // Stretching pill geometry for CarouselDots
  const dotStep = 18; // 10px dot + 8px gap
  const wrappedProg = ((progress % total) + total) % total;
  const baseIdx = Math.floor(wrappedProg);
  const frac = wrappedProg - baseIdx;
  const isWrapJump = baseIdx >= total - 1 && frac > 0;

  let pillLeft = 0;
  let pillWidth = 10;
  if (isWrapJump) {
    // Stretch back across all dots from last to first
    const span = (total - 1) * dotStep;
    if (frac < 0.5) {
      const t = frac * 2;
      pillLeft = span * (1 - t);
      pillWidth = 10 + span * t;
    } else {
      const t = (frac - 0.5) * 2;
      pillLeft = 0;
      pillWidth = 10 + span * (1 - t);
    }
  } else {
    if (frac < 0.5) {
      const t = frac * 2;
      pillLeft = baseIdx * dotStep;
      pillWidth = 10 + dotStep * t;
    } else {
      const t = (frac - 0.5) * 2;
      pillLeft = (baseIdx + t) * dotStep;
      pillWidth = 10 + dotStep * (1 - t);
    }
  }

  return (
    <div className="select-none">
      <style>{`
        @keyframes slideInUp { from { opacity: 0; transform: translateY(70%); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideOutUp { from { opacity: 1; transform: translateY(0); } to { opacity: 0; transform: translateY(-70%); } }
        @keyframes slideInDown { from { opacity: 0; transform: translateY(-70%); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideOutDown { from { opacity: 1; transform: translateY(0); } to { opacity: 0; transform: translateY(70%); } }
        @media (prefers-reduced-motion: reduce) {
          .carousel-slide-track * { animation: none !important; transition: none !important; }
        }
      `}</style>

      <div className="relative flex items-center gap-2 sm:gap-4">
        {total > 1 && (
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous review"
            className="hidden sm:grid z-30 place-items-center w-10 h-10 shrink-0 rounded-full border border-ink/15 bg-white text-ink shadow-sm transition hover:bg-teal hover:text-white hover:border-teal"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
        )}

        <div
          ref={containerRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="carousel-slide-track relative flex-1 h-[340px] sm:h-[360px] md:h-[340px] overflow-x-clip overflow-y-visible cursor-grab active:cursor-grabbing touch-pan-y"
        >
          {items.map((item, i) => {
            const offset = wrapDelta(i - progress, total);
            const absOffset = Math.abs(offset);
            const maxVisible = visible === 3 ? 1.55 : 0.75;
            const isHidden = absOffset > maxVisible;
            const itemScale = reducedMotion ? (absOffset < 0.5 ? 1 : scale) : Math.pow(scale, absOffset);
            const spacingPct = visible === 3 ? 96 : 108;
            const pullIn = visible === 3 ? Math.sign(offset) * Math.max(0, absOffset - 0.15) * (1 - scale) * 28 : 0;
            const translateXPct = offset * spacingPct - pullIn;
            const opacity = isHidden ? 0 : Math.max(0.45, 1 - absOffset * 0.28);
            const zIndex = Math.round(30 - absOffset * 10);
            const isCenter = absOffset < 0.35;

            return (
              <div
                key={`${item.name}-${i}`}
                aria-hidden={isHidden}
                inert={isHidden ? "" : undefined}
                onClick={() => {
                  if (!dragRef.current.moved && !isCenter) goTo(i);
                }}
                className="absolute top-1/2 left-1/2 w-[96%] sm:w-[84%] md:w-[38%] max-w-[440px]"
                style={{
                  zIndex,
                  opacity,
                  pointerEvents: isHidden ? "none" : "auto",
                  transform: `translate(-50%, -50%) translateX(${translateXPct}%) scale(${itemScale})`,
                  willChange: "transform, opacity",
                }}
              >
                {renderItem(item, { isCenter, absOffset })}
              </div>
            );
          })}
        </div>

        {total > 1 && (
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next review"
            className="hidden sm:grid z-30 place-items-center w-10 h-10 shrink-0 rounded-full border border-ink/15 bg-white text-ink shadow-sm transition hover:bg-teal hover:text-white hover:border-teal"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        )}
      </div>

      {total > 1 && (
        <div className="relative z-20 mt-8 sm:mt-10 flex flex-col items-center gap-2.5">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous review"
              className="sm:hidden grid place-items-center w-9 h-9 rounded-full border border-ink/15 bg-white text-ink shadow-sm transition active:bg-teal active:text-white"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>

            {/* CarouselDots with stretching pill */}
            <div className="relative flex items-center gap-2" role="tablist" aria-label="Choose review">
              {items.map((item, idx) => (
                <button
                  key={`${item.name}-${idx}`}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={`Show review ${idx + 1} of ${total}`}
                  onClick={() => goTo(idx)}
                  className="h-2.5 w-2.5 rounded-full bg-ink/20 transition-colors hover:bg-ink/35"
                />
              ))}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 h-2.5 rounded-full bg-teal"
                style={{
                  left: `${pillLeft}px`,
                  width: `${pillWidth}px`,
                }}
              />
            </div>

            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next review"
              className="sm:hidden grid place-items-center w-9 h-9 rounded-full border border-ink/15 bg-white text-ink shadow-sm transition active:bg-teal active:text-white"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </div>

          {/* CarouselCounter with sliding number */}
          <p className="text-xs font-medium text-ink/65">
            Slide <SlidingNumber value={activeIndex + 1} /> of {total}
          </p>
        </div>
      )}
    </div>
  );
}
