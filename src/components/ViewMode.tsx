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
    <button
      type="button"
      onClick={toggle}
      aria-pressed={simple}
      /*
        **Pinned to the viewport, and rendered once for both views** — see
        `ProfileView`, which is the only thing that mounts it. Bradley asked
        for it to "just be the same position of wherever it is consistently",
        and sitting in each view's own layout could only ever approximate
        that: in the dense header it rode the Level row, which moves to a
        different part of the grid below `lg`, and in the simple column it
        tracked the centred block, sliding in on a narrow window and out on a
        wide one. One element outside both trees is the same position by
        construction rather than by arithmetic that has to be re-checked.

        `z-50` clears everything on either page (the highest else is one
        `z-[60]` and nothing on this route uses it). It would paint above the
        nav anyway — the nav isn't positioned — but the sidebar menus and
        Exy's own layer are, and this has to stay clickable over them.

        **The chip is what makes one fixed position survivable.** Above about
        1280 the switch sits in the dark surround right of the nav's own
        column and touches nothing; below that it lands on the nav's
        `brad945 / $0.21` cluster, and at phone width on the nav items
        themselves. Transparent, that was two strings of text printed over
        each other and neither legible — measured at 390, "simplistic mode"
        straight through "ABOUT". Opaque, it covers instead of colliding,
        which is the version of overlapping that can actually be read.
        `bg-chrome` is the nav's own fill, so where it lands on the bar it
        reads as part of it rather than as something dropped on top.
      */
      className={`fixed right-5 top-5 z-50 inline-flex shrink-0 items-center gap-2.5 rounded-full border border-line bg-chrome px-3.5 py-2 text-[15px] transition-colors ${
        simple
          ? "text-bright/70 hover:text-bright"
          : "text-muted hover:text-copy"
      }`}
    >
      <span className="whitespace-nowrap">simplistic mode</span>
      {/*
        34x18 track, 12px knob, 3px inset — sized up from 26x14/8 at his
        request to "make it bigger overall". Written out per state rather than
        interpolated: Tailwind's scanner reads source as text and cannot see a
        class name assembled at runtime.
      */}
      <span
        className={`relative h-[18px] w-[34px] rounded-full border transition-colors ${
          simple ? "border-link bg-link/25" : "border-line bg-panel2"
        }`}
        aria-hidden
      >
        <span
          className={`absolute top-[3px] h-[12px] w-[12px] rounded-full transition-all ${
            simple ? "left-[19px] bg-link" : "left-[3px] bg-muted"
          }`}
        />
      </span>
    </button>
  );
}
