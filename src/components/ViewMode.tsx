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
}>({
  /*
   * The profile, and a no-op, for anything rendered outside the provider: the
   * dense page is the real one, so a missing provider should leave it alone
   * rather than strand a visitor on the simplified version with a dead
   * control for getting back.
   */
  simple: false,
  toggle: () => {},
});

export function ViewModeProvider({ children }: { children: ReactNode }) {
  const [simple, setSimple] = useState(false);
  const toggle = useCallback(() => setSimple((on) => !on), []);
  const value = useMemo(() => ({ simple, toggle }), [simple, toggle]);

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
  const { simple, toggle } = useViewMode();

  return (
    /*
      **Right edge of the header's column, not the viewport's** — "put the
      mode toggle on the right of the header not all the way on the right".
      Pinned out at `right-5` it sat in the black surround, detached from
      everything.

      The band is the site's own column geometry: `mx-auto max-w-profile px-4`
      is exactly what `SiteNav` gives its contents, so the switch lands on the
      same right edge as the nav's login cluster and the profile header below
      it. `inset-x-0` plus the reserved scrollbar gutter in `globals.css`
      makes that edge the same pixel in both views — which is the other half
      of the ask, and the reason this is one element outside both trees
      rather than one per view.

      `top-[140px]` clears the 104px nav and lands level with the Level ring,
      so in the dense view it reads as part of that row. The simplistic page
      has no nav, but the position is identical by construction.

      The band is `pointer-events-none` and only the button takes them back:
      it spans the full width, and a transparent strip across the page would
      otherwise eat every click in the nav and the top of the column.
    */
    <div className="pointer-events-none fixed inset-x-0 top-[140px] z-50">
      <div className="mx-auto flex max-w-profile justify-end px-4">
        <button
          type="button"
          onClick={toggle}
          aria-pressed={simple}
          className="group/sw pointer-events-auto inline-flex shrink-0 items-center gap-3 rounded-full bg-chrome/95 py-2 pl-4 pr-[11px] shadow-[0_1px_12px_rgba(0,0,0,0.45)] ring-1 ring-line/70 backdrop-blur-sm transition-[box-shadow,background-color] hover:bg-chrome hover:ring-line"
        >
          {/*
            One label in both states, with the colour carrying which one it
            is — a control whose *words* change is a button, and this is a
            switch.
          */}
          <span
            className={`whitespace-nowrap text-[14px] leading-none transition-colors ${
              simple ? "text-bright" : "text-muted group-hover/sw:text-copy"
            }`}
          >
            simplistic mode
          </span>

          {/*
            40x22 track, 16px knob, 3px inset, so the knob travels 18px.

            **No border on the track and the knob moves on `transform`.** The
            first pass had both, and both are why it read as hand-made: a ring
            inside a ring at this size is two hairlines fighting, and
            animating `left` moves a box by relayout, which made the travel
            look stepped against the colour fade beside it.
          */}
          <span
            className={`relative h-[22px] w-[40px] shrink-0 rounded-full transition-colors duration-200 ${
              simple ? "bg-link" : "bg-ink/20 group-hover/sw:bg-ink/25"
            }`}
            aria-hidden
          >
            <span
              className={`absolute left-[3px] top-[3px] h-[16px] w-[16px] rounded-full bg-bright shadow-[0_1px_2px_rgba(0,0,0,0.5)] transition-transform duration-200 ease-out ${
                simple ? "translate-x-[18px]" : "translate-x-0"
              }`}
            />
          </span>
        </button>
      </div>
    </div>
  );
}
