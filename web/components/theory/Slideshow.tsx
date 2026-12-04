"use client";

import {
  Children,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";

const NEXT_KEYS = ["ArrowRight", "PageDown", " "];
const PREVIOUS_KEYS = ["ArrowLeft", "PageUp"];
const MAX_ZOOM_PERCENT = 200;

// Enlarge the slide as much as it can grow without needing to scroll.
function fitSlide(stage: HTMLElement, slide: HTMLElement) {
  const boxes = [stage, ...slide.querySelectorAll(".overflow-x-auto")];
  for (let percent = MAX_ZOOM_PERCENT; percent >= 100; percent -= 5) {
    slide.style.zoom = `${percent}%`;
    const fits =
      stage.scrollHeight <= stage.clientHeight &&
      boxes.every((box) => box.scrollWidth <= box.clientWidth);
    if (fits) return;
  }
}

export function Slideshow({ children }: { children: ReactNode }) {
  const slides = Children.toArray(children);
  const last = slides.length - 1;
  const [index, setIndex] = useState<number | null>(null);
  const active = index !== null;
  const stage = useRef<HTMLDivElement>(null);
  const slide = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    function fit() {
      if (stage.current && slide.current)
        fitSlide(stage.current, slide.current);
    }
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [index]);

  const move = useCallback(
    (step: number) =>
      setIndex((current) =>
        current === null
          ? current
          : Math.min(last, Math.max(0, current + step)),
      ),
    [last],
  );

  useEffect(() => {
    if (!active) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIndex(null);
      else if (NEXT_KEYS.includes(event.key)) move(1);
      else if (PREVIOUS_KEYS.includes(event.key)) move(-1);
      else return;
      event.preventDefault();
    }
    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [active, move]);

  // Start every slide at the top and let up/down arrows scroll tall ones.
  useEffect(() => {
    stage.current?.scrollTo(0, 0);
    stage.current?.focus();
  }, [index]);

  // Left third of the screen goes back, the rest goes forward.
  function onClick(event: MouseEvent<HTMLDivElement>) {
    if ((event.target as Element).closest("a, button")) return;
    if (window.getSelection()?.toString()) return;
    move(event.clientX < window.innerWidth / 3 ? -1 : 1);
  }

  if (index === null) {
    return (
      <>
        <div className="mb-3 flex justify-end">
          <button
            type="button"
            className="button button-primary"
            onClick={() => setIndex(0)}
          >
            Skaidrių režimas
          </button>
        </div>
        <div className="space-y-3">{children}</div>
      </>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-(--page)">
      <div
        ref={stage}
        tabIndex={-1}
        onClick={onClick}
        className="flex flex-1 cursor-pointer flex-col overflow-auto outline-none"
      >
        <div ref={slide} className="m-auto w-full max-w-6xl shrink-0 p-4">
          {slides[index]}
        </div>
      </div>
      <div className="flex items-center justify-center gap-3 border-t border-line py-2 text-base">
        <button
          type="button"
          className="button"
          aria-label="Ankstesnė skaidrė"
          onClick={() => move(-1)}
        >
          ←
        </button>
        <span className="min-w-16 text-center tabular-nums" aria-live="polite">
          {index + 1} / {slides.length}
        </span>
        <button
          type="button"
          className="button"
          aria-label="Kita skaidrė"
          onClick={() => move(1)}
        >
          →
        </button>
        <button type="button" className="button" onClick={() => setIndex(null)}>
          Uždaryti (Esc)
        </button>
      </div>
    </div>
  );
}
