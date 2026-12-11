"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";

/**
 * Which version of the home page is being shown.
 *
 * **The plain page is the default, and the Steam profile is behind the
 * switch.** That is the reverse of how this started and it was Bradley's
 * call: "when u click on bradleytsou.com the toggle should say 'steam' …
 * and start on the what is currently knwon as the simple page". So the bit
 * here is `showSteam`, false on arrival.
 *
 * The plain page came from a handful of sites he likes — fujia09.github.io
 * and kabir.sh — where the whole page is a photo, a name, a few lines of what
 * you do and a row of links. The profile page is the opposite bet: it earns
 * its credibility by being dense and all-fetched. Both are true about him,
 * which is why this is a switch rather than a redesign — the change here is
 * only which one a visitor meets first.
 *
 * **Worth knowing: this also changes what gets indexed.** The server renders
 * whichever view is the default, so `/`'s HTML is now the plain page. The
 * JSON-LD is emitted outside the switch and is unaffected, but the activity
 * feed, experience rows and tech stack are no longer in the markup a crawler
 * sees.
 *
 * **Plain React state, like `PlayMode`, and for a different reason.** That one
 * is unpersisted because Bradley asked for it to reset; this one is
 * unpersisted because persisting it would show the wrong page first. The
 * server has no way to read a visitor's `localStorage`, so it would render
 * the default, hydrate, and only then swap — a page of text flashing past on
 * the way to the Steam profile, or the reverse before this change. Making it stick means moving the
 * decision before first paint (a blocking inline script writing an attribute
 * on `<html>`, the way theme switchers do it), which is a bigger change than
 * the toggle itself and worth doing deliberately if he wants it.
 *
 * ## Where it lives, and why steam mode used to fall off
 *
 * **The provider is in the root layout**, beside `PlayModeProvider` and for
 * the same reason: the App Router doesn't remount a shared layout when the
 * page segment changes, so the bit survives a soft navigation. It used to
 * wrap the two trees in `page.tsx`, which made it state about `/` alone —
 * `/about` and `/play` had no provider and so no switch, and coming back
 * built a fresh one, off. Bradley: "when steam mode is on via the toggle,
 * its on."
 *
 * Two more things make that sentence true, and both are needed:
 *
 * - **Every route but `/` is steam mode by construction.** `/about` and
 *   `/play` exist only in the Steam layout, so on them the switch reads on
 *   whatever the state says, and being there sets the state — which is what
 *   carries a visitor who typed `/about` into the address bar back to the
 *   profile rather than to a plain page they never chose. Turning the switch
 *   off there goes to `/`, the only place the plain page exists.
 * - **The links home have to be soft.** A plain `<a>` reloads the document
 *   and rebuilds this provider at its default. See `NavLink` and `NavMark`.
 *
 * What still resets it is a reload of `/` itself; see the paragraph above on
 * why persisting it is a bigger change.
 */
const ViewModeContext = createContext<{
  showSteam: boolean;
  toggle: () => void;
  /**
   * Whether the switch should exist at all. False in the default value and
   * when the provider is `enabled={false}`, which is the "Coming soon" cover:
   * the plain page is the same content in another shape, so a switch there
   * would be a door past it.
   */
  present: boolean;
}>({
  /*
   * The profile, and a no-op, for anything rendered outside the provider: the
   * dense page is the real one, so a missing provider should leave it alone
   * rather than strand a visitor on the simplified version with a dead
   * control for getting back.
   */
  showSteam: false,
  toggle: () => {},
  present: false,
});

export function ViewModeProvider({
  children,
  enabled = true,
}: {
  children: ReactNode;
  enabled?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [chosen, setChosen] = useState(false);

  /* Anywhere but the home page is the Steam layout — see the note above. */
  const forced = pathname !== "/";

  /* Being on a Steam-only route counts as having chosen it, so the way back
     to `/` lands on the profile. Derived as well as stored: `forced` makes
     the switch read on from the server's first render, where an effect alone
     would paint it off and flip it at hydration. */
  useEffect(() => {
    if (forced) setChosen(true);
  }, [forced]);

  const showSteam = chosen || forced;

  const toggle = useCallback(() => {
    if (forced) {
      /* Off, from a page with no plain version: go to the one that has it. */
      setChosen(false);
      router.push("/");
      return;
    }
    setChosen((on) => !on);
  }, [forced, router]);

  const value = useMemo(
    () => ({ showSteam, toggle, present: enabled }),
    [showSteam, toggle, enabled],
  );

  return (
    <ViewModeContext.Provider value={value}>
      {children}
    </ViewModeContext.Provider>
  );
}

export function useViewMode() {
  return useContext(ViewModeContext);
}

/**
 * The switch itself, in the nav's row and therefore in both views — the real
 * nav on the Steam page, the same component rendered `bare` on the plain one.
 * There is no route change behind it, so a view with no switch in it would be
 * a view with no way out.
 *
 * **Not a `.solid`**, on purpose and twice over. Round boxes are excluded from
 * that system anyway (the walls are rectangles butted against a face's edges,
 * so on a pill they stick out as square tabs), and a `transition-colors` on a
 * solid replaces `transition-property: transform` outright, which is the trap
 * documented in `globals.css`. This is flat, and the only thing that moves is
 * the knob.
 *
 * `aria-pressed` rather than a `role="switch"` checkbox: it is a button that
 * changes what the page is, and the label stays the same in both states, so
 * the pressed/unpressed pair is exactly the semantics on offer. The visible
 * word is one lowercase noun, so the button also carries an `aria-label`
 * saying what pressing it does.
 */
export function SimpleToggle() {
  const { showSteam, toggle, present } = useViewMode();

  /* The cover is up, or there's no provider — see `present`. */
  if (!present) return null;

  return (
    /*
      **It names the thing it switches to, and it is off on arrival.** The
      plain page is the site's front door now, so the bit behind this is
      "show the Steam profile" and the resting state is the one a visitor
      lands in. The label is the destination rather than the current state,
      which is the one spelling that works when off is the default — "simple
      mode", unpressed, on the simple page would have read as broken.

      **A quarter opacity at rest, rising to 95% under the pointer**, both
      asked for by name — 50/90 first, then down at rest and up on hover. It
      sits among 12px nav links at `text-copy/70`, so at full strength it was
      the loudest thing in a bar it is meant to sit quietly in — and on the
      plain page, where it is the only control on screen, quiet is the whole
      point.

      25% is low enough to be worth stating what still holds at it: the
      opacity is on the button, so the ring and the track fade with the
      label rather than leaving a visible outline around nothing, and
      `aria-label` carries the control's purpose regardless of what it
      renders at. Nothing here is keyboard- or screen-reader-gated on the
      opacity — a faint control is still a focusable one.
    */
    <button
      type="button"
      onClick={toggle}
      aria-pressed={showSteam}
      aria-label="Show the Steam profile layout"
      className="group/sw inline-flex shrink-0 items-center gap-2.5 rounded-full bg-ink/[0.07] py-[7px] pl-3.5 pr-[9px] opacity-25 ring-1 ring-line/60 transition-[opacity,background-color,box-shadow] duration-200 hover:bg-ink/[0.12] hover:opacity-95 hover:ring-line"
    >
      <span
        className={`whitespace-nowrap text-[12px] uppercase tracking-[0.08em] transition-colors ${
          showSteam ? "text-bright" : "text-copy"
        }`}
      >
        steam
      </span>

      {/*
        34x18 track, 13px knob, 2.5px inset, so the knob travels 16px.

        **No border on the track and the knob moves on `transform`.** A ring
        inside a ring at this size is two hairlines fighting, and animating
        `left` moves a box by relayout, which made the travel look stepped
        against the colour fading beside it.
      */}
      <span
        className={`relative h-[18px] w-[34px] shrink-0 rounded-full transition-colors duration-200 ${
          showSteam ? "bg-link" : "bg-ink/20 group-hover/sw:bg-ink/25"
        }`}
        aria-hidden
      >
        <span
          className={`absolute left-[2.5px] top-[2.5px] h-[13px] w-[13px] rounded-full bg-bright shadow-[0_1px_2px_rgba(0,0,0,0.5)] transition-transform duration-200 ease-out ${
            showSteam ? "translate-x-[16px]" : "translate-x-0"
          }`}
        />
      </span>
    </button>
  );
}
