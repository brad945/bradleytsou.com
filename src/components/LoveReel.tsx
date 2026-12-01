"use client";

import { useCallback, useRef, useState } from "react";
import { loves } from "@/lib/about-data";

/**
 * One slot's height, and therefore one item's line box. The two have to be
 * the same number or the reel lands between words, so it's written once here
 * and applied as an inline style rather than as a Tailwind line-height that
 * could be rounded or overridden.
 */
const ITEM_H = 36;

/**
 * The open wheel: three rows, with the landed one in the middle.
 *
 * Five was the first pass and it was too tall for the column it opens in —
 * the rows two out landed squarely on the name above and the paragraph
 * below, at full strength, because the mask only dissolves the extremes. At
 * three the outer rows sit inside the fade, so they read as ghosts of the
 * next word either way and the only solid row is the one being chosen.
 */
const WHEEL_H = ITEM_H * 3;

/** Full passes of the list before it lands. */
const SPINS = 2;
const SPIN_MS = 1500;
const OPEN_MS = 220;
const CLOSE_MS = 300;

/**
 * Copies of the list in the strip.
 *
 * A spin travels from its current index (at most `n - 1`) by `SPINS * n` plus
 * a landing offset (at most `n - 1`), so the furthest it ever reaches is
 * `4n - 2`. Four copies cover that exactly; three would run off the end of
 * the strip on a worst-case spin and show blank.
 */
const COPIES = 4;

/** Softens the open wheel's top and bottom edges into nothing. */
const FADE =
  "linear-gradient(to bottom, transparent 0%, #000 32%, #000 68%, transparent 100%)";

type Phase = "rest" | "spinning" | "settling";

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
 * this a mechanic rather than an animation playing at you.
 *
 * ## The wheel
 *
 * At rest this is one word on a dashed line. On a click the window opens to
 * five rows at 80% opacity, with its top and bottom edges masked away, so the
 * mechanism you are spinning actually appears — "have a faded in wheel
 * actually come in as a cool animation, opaque like 80%". It closes back to
 * the single row once the spin lands.
 *
 * **The open wheel can't be allowed to reflow the paragraph under it.** So
 * the element that sets the layout is a sizer — the strip, rendered
 * invisible and clipped to one row, which makes this box exactly one row tall
 * and as wide as the longest item. The wheel itself is absolutely positioned
 * over that and centred on it, so opening it grows a box that occupies no
 * space. It also means the window never changes width as the word changes,
 * which a slot machine shouldn't.
 *
 * The strip hangs from `top: 50%` with half a row of negative margin, so row
 * `index` is centred *whatever the window's current height is*. That one line
 * is what lets the height animate at all — positioning the strip from the top
 * would need the offset recomputed against every intermediate height.
 *
 * ## Two details that are load-bearing
 *
 * **It starts on `loves[0]`, not on a random item.** The server renders this
 * too, and a random first pick would differ between the server's HTML and the
 * client's first render — a hydration mismatch, and a visible flicker on load.
 * Randomness starts at the first click, which is the first moment the server
 * isn't involved.
 *
 * **The transform is driven imperatively, with a forced reflow between the
 * two writes.** Parking the strip at the current item and then animating to
 * the target in the same tick is one style change as far as the browser is
 * concerned: it computes the final transform and nothing moves. Reading
 * `offsetHeight` commits the first write before the second is made. Doing the
 * same through React state would need the renders to land in separate frames,
 * which is the kind of thing that works until a batch changes.
 */
export default function LoveReel() {
  const n = loves.length;
  const strip = useRef<HTMLSpanElement>(null);
  /** Which item is showing. A ref because the strip is positioned by hand. */
  const index = useRef(0);
  const busy = useRef(false);
  const [landed, setLanded] = useState(loves[0]);
  const [phase, setPhase] = useState<Phase>("rest");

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

    /* No wheel and no travel under reduced motion — the word still changes,
       it just doesn't move. Same call `Reactions` and the confetti make. */
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      park(-target * ITEM_H);
      return;
    }

    busy.current = true;
    setPhase("spinning");
    park(-from * ITEM_H);
    void el.offsetHeight; // commit the park before the spin — see above
    el.style.transition = `transform ${SPIN_MS}ms cubic-bezier(0.16, 0.84, 0.22, 1)`;
    el.style.transform = `translateY(${-(from + SPINS * n + delta) * ITEM_H}px)`;

    /* Snap back to the same word in the first copy, so the next spin always
       starts from a known index instead of walking off the strip, and close
       the wheel. The mask stays on through the close — dropping it at the
       same moment would flash the neighbouring rows at full strength on the
       way down. */
    window.setTimeout(() => {
      park(-target * ITEM_H);
      setPhase("settling");
      window.setTimeout(() => {
        setPhase("rest");
        busy.current = false;
      }, CLOSE_MS);
    }, SPIN_MS);
  }, [n]);

  const open = phase === "spinning";
  const masked = phase !== "rest";

  return (
    <button
      type="button"
      onClick={spin}
      aria-label={`I love ${landed}. Click to shuffle.`}
      className="group/reel flex items-center gap-2.5"
    >
      {/*
        The box that holds the layout: one row tall, as wide as the longest
        item, and the dashed line the result sits on. The wheel below is
        absolute, so opening it costs the page nothing.
      */}
      <span
        className="relative block border-b border-dashed border-bright/25 text-left transition-colors group-hover/reel:border-bright/70"
        style={{ height: ITEM_H }}
      >
        {/* Sizer. Paints nothing; exists so the box has a width. */}
        <span
          className="invisible block overflow-hidden"
          style={{ height: ITEM_H }}
          aria-hidden
        >
          {loves.map((item) => (
            <span
              key={item}
              className="block whitespace-nowrap"
              style={{ height: ITEM_H, lineHeight: `${ITEM_H}px` }}
            >
              {item}
            </span>
          ))}
        </span>

        {/*
          The wheel.

          **It carries its own backdrop, and that is what "opaque like 80%"
          has to mean here.** Open, it stands five rows tall over the name
          above it and the paragraph below; with no fill of its own, both read
          straight through the spinning words and the whole thing is a mess.
          `bg-base/80` is the page's own black at the opacity he asked for, so
          what's behind is dimmed to a fifth rather than competing — and the
          mask fades the panel's top and bottom away with its text, so it has
          no hard edge.

          Inset 12px wider than the slot on each side, with the strip pulled
          back in by the same amount, so the panel has air around the words
          while they stay aligned with where the resting word sits.
        */}
        <span
          className={`absolute -left-3 -right-3 top-1/2 -translate-y-1/2 overflow-hidden rounded-lg ${
            masked ? "bg-base/80 backdrop-blur-[2px]" : ""
          }`}
          style={{
            height: open ? WHEEL_H : ITEM_H,
            opacity: open ? 0.8 : 1,
            maskImage: masked ? FADE : undefined,
            WebkitMaskImage: masked ? FADE : undefined,
            transition: `height ${open ? OPEN_MS : CLOSE_MS}ms ease-out, opacity ${
              open ? OPEN_MS : CLOSE_MS
            }ms ease-out`,
          }}
        >
          <span
            ref={strip}
            className="absolute left-3 right-3 top-1/2 will-change-transform"
            style={{ marginTop: -ITEM_H / 2 }}
          >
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
