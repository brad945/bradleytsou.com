"use client";

import { useCallback, useRef, useState } from "react";
import { loves } from "@/lib/about-data";

/**
 * The slot window's height, and therefore one item's line box. The two have
 * to be the same number or the reel lands between words, so it's written once
 * here and applied as an inline style rather than as a Tailwind line-height
 * that could be rounded or overridden.
 */
const ITEM_H = 36;

/** Full passes of the list before it lands. */
const SPINS = 2;
const SPIN_MS = 1500;

/**
 * Copies of the list in the strip.
 *
 * A spin travels from its current index (at most `n - 1`) by `SPINS * n` plus
 * a landing offset (at most `n - 1`), so the furthest it ever reaches is
 * `4n - 2`. Four copies cover that exactly; three would run off the end of
 * the strip on a worst-case spin and show blank.
 */
const COPIES = 4;

/**
 * "i love ⟨spin⟩" — the randomizer on the simplistic home page.
 *
 * Bradley asked for the long `aboutText` sentence to become "a fun wheel spin
 * game or randomizer animation… just one sentence of 'i love ' then insert
 * the randomizer there, with all of my things as potential items". The items
 * are `loves`, which is that sentence taken apart; see it for why the two
 * have to stay in step.
 *
 * **Click to spin, and nothing on its own.** That's the site's standing rule —
 * no motion that isn't a response to a pointer — and it's also what makes
 * this a mechanic rather than an animation playing at you. The dashed window
 * and the glyph beside it are there because a thing you have to click has to
 * look like one.
 *
 * ## Two details that are load-bearing
 *
 * **It starts on `loves[0]`, not on a random item.** The server renders this
 * too, and a random first pick would differ between the server's HTML and the
 * client's first render — a hydration mismatch, and a visible flicker on load.
 * Randomness starts at the first click, which is the first moment the server
 * isn't involved.
 *
 * **The transition is driven imperatively, with a forced reflow between the
 * two writes.** Parking the strip at the current item and then animating to
 * the target in the same tick is one style change as far as the browser is
 * concerned: it computes the final transform and nothing moves. Reading
 * `offsetHeight` commits the first write before the second is made. Doing the
 * same thing through React state would need the renders to land in separate
 * frames, which is the kind of thing that works until a batch changes.
 */
export default function LoveReel() {
  const n = loves.length;
  const strip = useRef<HTMLSpanElement>(null);
  /** Which item is showing. A ref because the strip is positioned by hand. */
  const index = useRef(0);
  const busy = useRef(false);
  const [landed, setLanded] = useState(loves[0]);

  const spin = useCallback(() => {
    const el = strip.current;
    if (!el || busy.current || n < 2) return;

    const from = index.current;
    /* Never land where it already is — a spin that changes nothing reads as
       a bug rather than as a coincidence. */
    let target = Math.floor(Math.random() * n);
    if (target === from) target = (target + 1) % n;
    const delta = (target - from + n) % n;

    index.current = target;
    setLanded(loves[target]);

    const park = (y: number) => {
      el.style.transition = "none";
      el.style.transform = `translateY(${y}px)`;
    };

    /* No spin under reduced motion — the word still changes, it just doesn't
       travel. Same call `Reactions` and the confetti make. */
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      park(-target * ITEM_H);
      return;
    }

    busy.current = true;
    park(-from * ITEM_H);
    void el.offsetHeight; // commit the park before the spin — see above
    el.style.transition = `transform ${SPIN_MS}ms cubic-bezier(0.16, 0.84, 0.22, 1)`;
    el.style.transform = `translateY(${-(from + SPINS * n + delta) * ITEM_H}px)`;

    /* Snap back to the same word in the first copy, so the next spin always
       starts from a known index instead of walking off the strip. */
    window.setTimeout(() => {
      park(-target * ITEM_H);
      busy.current = false;
    }, SPIN_MS);
  }, [n]);

  return (
    <button
      type="button"
      onClick={spin}
      aria-label={`I love ${landed}. Click to shuffle.`}
      className="group/reel flex items-center gap-2.5"
    >
      {/*
        The window. `overflow-hidden` with no width of its own, so it sizes to
        the widest item in the strip and never reflows the sentence as the
        word changes — a slot machine's window is fixed, and here that falls
        out of the layout rather than needing a measurement.
      */}
      <span
        className="block overflow-hidden border-b border-dashed border-bright/25 text-left transition-colors group-hover/reel:border-bright/70"
        style={{ height: ITEM_H }}
      >
        <span ref={strip} className="block will-change-transform">
          {Array.from({ length: COPIES * n }, (_, i) => (
            <span
              key={i}
              className="block whitespace-nowrap"
              style={{ height: ITEM_H, lineHeight: `${ITEM_H}px` }}
            >
              {loves[i % n]}
            </span>
          ))}
        </span>
      </span>

      {/*
        Drawn rather than set as a character: the self-hosted fonts are a
        Latin subset, so a glyph from the arrows block is a per-glyph fallback
        at best and tofu at worst.
      */}
      <svg
        width="13"
        height="13"
        viewBox="0 0 16 16"
        fill="none"
        className="shrink-0 text-bright/35 transition-colors group-hover/reel:text-bright/80"
        aria-hidden
      >
        <path
          d="M13.5 8a5.5 5.5 0 1 1-1.61-3.89"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M13.4 1.8v3.1h-3.1"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
