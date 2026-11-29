"use client";

import { useCallback, useEffect, useRef, useState, type ComponentProps } from "react";

type Props = ComponentProps<"div"> & {
  /**
   * Where the left fade starts, for content with a column that stays in place
   * while scrolling (e.g. the calendar's weekday column). Any CSS length.
   */
  leftInset?: string;
};

/**
 * A box that scrolls sideways when its content is too wide (e.g. on a phone).
 * While there's more to see, the edge fades out and shows an arrow button, so
 * it's obvious the content continues. Pressing the arrow scrolls that way.
 * Props go to the scrolling element.
 */
export function ScrollArea({ children, className = "", leftInset = "0px", ...props }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState({ left: false, right: false });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    // 1px tolerance for rounding on high-density screens.
    setMore({ left: el.scrollLeft > 1, right: el.scrollLeft < max - 1 });
  }, []);

  // Re-check when the box or its content changes size (screen rotation,
  // a different month's table). The observer also runs once on start.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, [update]);

  function scrollBy(direction: 1 | -1) {
    const el = ref.current;
    if (!el) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: reduceMotion ? "auto" : "smooth" });
  }

  return (
    <div className="relative">
      <div ref={ref} onScroll={update} className={`relative overflow-x-auto ${className}`} {...props}>
        {children}
      </div>
      {more.left && <Edge side="left" inset={leftInset} onClick={() => scrollBy(-1)} />}
      {more.right && <Edge side="right" inset="0px" onClick={() => scrollBy(1)} />}
    </div>
  );
}

function Edge({ side, inset, onClick }: { side: "left" | "right"; inset: string; onClick: () => void }) {
  const right = side === "right";
  return (
    <div
      data-scroll-edge={side}
      style={right ? { right: inset } : { left: inset }}
      // The arrow sits at the top (in the table's header row), so it's visible
      // as soon as the table is, even when the table is taller than the screen.
      className={`pointer-events-none absolute inset-y-px flex w-14 items-start pt-1 ${
        right
          ? "justify-end rounded-r-lg bg-linear-to-l from-background via-background/70 to-transparent pr-1.5"
          : "justify-start bg-linear-to-r from-background via-background/70 to-transparent pl-1.5"
      }`}
    >
      <button
        type="button"
        onClick={onClick}
        aria-label={right ? "Scroll right to see more" : "Scroll left"}
        className="pointer-events-auto flex size-8 items-center justify-center rounded-full border border-zinc-300 bg-background text-xl leading-none shadow-md hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-zinc-900 dark:border-zinc-700 dark:hover:bg-zinc-800 dark:focus-visible:outline-zinc-100"
      >
        <span aria-hidden="true">{right ? "›" : "‹"}</span>
      </button>
    </div>
  );
}
