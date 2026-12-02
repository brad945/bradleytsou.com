"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

/**
 * Which version of the home page is being shown: the Steam profile, or the
 * plain one-column personal site behind "simplistic mode".
 *
 * Bradley asked for the second after a handful of sites he likes —
 * fujia09.github.io and kabir.sh — where the whole page is a photo, a name, a
 * few lines of what you do and a row of links. The profile page is the
 * opposite bet: it earns its credibility by being dense and all-fetched. Both
 * are true about him, so this is a toggle rather than a redesign.
 *
 * **Plain React state, like `PlayMode`, and for a different reason.** That one
 * is unpersisted because Bradley asked for it to reset; this one is
 * unpersisted because persisting it would show the wrong page first. The
 * server has no way to read a visitor's `localStorage`, so it would render the
 * profile, hydrate, and only then swap — a full page of Steam panels flashing
 * past on the way to a page of text. Making it stick means moving the
 * decision before first paint (a blocking inline script writing an attribute
 * on `<html>`, the way theme switchers do it), which is a bigger change than
 * the toggle itself and worth doing deliberately if he wants it.
 *
 * The provider wraps *both* trees in `page.tsx` — see `ProfileView`, which is
 * what actually picks one. It has to sit above both, because the switch is
 * reachable from inside either one.
 */
const ViewModeContext = createContext<{
  simple: boolean;
  toggle: () => void;
  /**
   * Whether a provider is actually above this. False in the default value, so
   * `SimpleToggle` can render nothing outside one.
   *
   * It needs this because the switch now lives in `SiteNav`, and the nav is
   * on `/about` and `/play` too — routes with no second view to switch to.
   * Without the flag they would each get a control that reads as live and
   * does nothing.
   */
  present: boolean;
}>({
  /*
   * The profile, and a no-op, for anything rendered outside the provider: the
   * dense page is the real one, so a missing provider should leave it alone
   * rather than strand a visitor on the simplified version with a dead
   * control for getting back.
   */
  simple: false,
  toggle: () => {},
  present: false,
});

export function ViewModeProvider({ children }: { children: ReactNode }) {
  const [simple, setSimple] = useState(false);
  const toggle = useCallback(() => setSimple((on) => !on), []);
  const value = useMemo(
    () => ({ simple, toggle, present: true }),
    [simple, toggle],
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
 * The switch itself, rendered in both views — the Steam header's right-hand
 * block beside the Level ring, and the top-right of the simple page. There is
 * no route change behind it, so a view with no switch in it would be a view
 * with no way out.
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
 * the pressed/unpressed pair is exactly the semantics on offer.
 */
export function SimpleToggle() {
  const { simple, toggle, present } = useViewMode();

  /* No provider above us — see `present`. The nav renders on routes that
     have no simplistic view, and a switch there would be a dead control. */
  if (!present) return null;

  return (
    /*
      **In the flow, not floating.** Bradley: "i told u literlaly just put iti
      in the header between the 5 pages and the github fprofile button". It
      was `position: fixed` for two rounds, which is what made it read as
      something hovering over the page rather than part of it. It is a flex
      child of the nav now, sat between the items list and the user block,
      and the simplistic page reproduces that row's geometry so the switch
      lands on the same pixel in both — see `SimpleProfile`.
    */
    <button
      type="button"
      onClick={toggle}
      aria-pressed={simple}
      className="group/sw inline-flex shrink-0 items-center gap-2.5 rounded-full bg-ink/[0.07] py-[7px] pl-3.5 pr-[9px] ring-1 ring-line/60 transition-colors hover:bg-ink/[0.12] hover:ring-line"
    >
      {/*
        One label in both states, with the colour carrying which one it is —
        a control whose *words* change is a button, and this is a switch.
        12px uppercase to sit with `NAV_LINK`, which is the row it's in.
      */}
      <span
        className={`whitespace-nowrap text-[12px] uppercase tracking-[0.08em] transition-colors ${
          simple ? "text-bright" : "text-copy/70 group-hover/sw:text-copy"
        }`}
      >
        simple mode
      </span>

      {/*
        34x18 track, 13px knob, 2.5px inset, so the knob travels 16px.
        Smaller than the floating version was — it shares a 104px bar with
        12px nav items now, and the old 40x22 made it the loudest thing in it.

        **No border on the track and the knob moves on `transform`.** A ring
        inside a ring at this size is two hairlines fighting, and animating
        `left` moves a box by relayout, which made the travel look stepped
        against the colour fading beside it.
      */}
      <span
        className={`relative h-[18px] w-[34px] shrink-0 rounded-full transition-colors duration-200 ${
          simple ? "bg-link" : "bg-ink/20 group-hover/sw:bg-ink/25"
        }`}
        aria-hidden
      >
        <span
          className={`absolute left-[2.5px] top-[2.5px] h-[13px] w-[13px] rounded-full bg-bright shadow-[0_1px_2px_rgba(0,0,0,0.5)] transition-transform duration-200 ease-out ${
            simple ? "translate-x-[16px]" : "translate-x-0"
          }`}
        />
      </span>
    </button>
  );
}
