import { useEffect, useRef, useState } from "react";

export default function MobileWorksSlider({ items }) {
  const trackRef = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const cards = el.children;
        if (!cards.length) return;
        const center = el.scrollLeft + el.clientWidth / 2;
        let best = 0;
        let bestDist = Infinity;
        for (let i = 0; i < cards.length; i++) {
          const cardCenter = cards[i].offsetLeft + cards[i].offsetWidth / 2;
          const dist = Math.abs(cardCenter - center);
          if (dist < bestDist) {
            bestDist = dist;
            best = i;
          }
        }
        setActive(best);
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
    };
  }, [items.length]);

  const scrollTo = (idx) => {
    const el = trackRef.current;
    if (!el || !items.length) return;
    const clamped = ((idx % items.length) + items.length) % items.length;
    const card = el.children[clamped];
    if (!card) return;
    el.scrollTo({
      left: card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2,
      behavior: "smooth",
    });
  };

  return (
    <div>
      <div
        ref={trackRef}
        className="flex gap-3.5 overflow-x-auto snap-x snap-mandatory scroll-smooth px-4 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        {items.map((w, i) => (
          <figure
            key={w.id || i}
            className="w-[84%] shrink-0 snap-center overflow-hidden rounded-3xl border border-ink/10 bg-mint/30 shadow-md"
          >
            <img
              src={w.image}
              alt={w.alt}
              loading="lazy"
              decoding="async"
              className="h-[370px] w-full object-cover object-top"
            />
          </figure>
        ))}
      </div>

      {items.length > 1 && (
        <div className="mt-5 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => scrollTo(active - 1)}
            aria-label="Previous work photo"
            className="grid h-9 w-9 place-items-center rounded-full border border-ink/15 bg-white text-ink shadow-sm transition active:scale-95 active:bg-teal active:text-white"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          <div className="flex items-center gap-2" role="tablist" aria-label="Work photos">
            {items.map((w, idx) => (
              <button
                key={w.id || idx}
                type="button"
                role="tab"
                aria-selected={idx === active}
                aria-label={`Show photo ${idx + 1}`}
                onClick={() => scrollTo(idx)}
                className={`h-2 rounded-full transition-all duration-200 ${
                  idx === active ? "w-5 bg-teal" : "w-2 bg-ink/20"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollTo(active + 1)}
            aria-label="Next work photo"
            className="grid h-9 w-9 place-items-center rounded-full border border-ink/15 bg-white text-ink shadow-sm transition active:scale-95 active:bg-teal active:text-white"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
