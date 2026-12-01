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
export function SimpleToggle({
  className = "",
  fixed = false,
}: {
  className?: string;
  /**
   * Pin to the viewport's top right instead of sitting in the flow.
   *
   * The simplistic page uses this, at Bradley's request that the switch
   * "stay in the same place across screens" — in the centred column it slid
   * inward on a narrow window and outward on a wide one. The dense page
   * doesn't: its top right is the nav's own `brad945 / $0.21 / avatar`
   * cluster, so a pinned switch would land on top of it at any width where
   * the nav fills the bar. There it stays on the Level row, which is where
   * he asked for it and the one spot in that header that can hold it.
   */
  fixed?: boolean;
}) {
  const { simple, toggle } = useViewMode();

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={simple}
      className={`inline-flex shrink-0 items-center gap-2.5 text-[15px] transition-colors ${
        fixed
          ? "fixed right-5 top-5 z-20 text-bright/70 hover:text-bright"
          : "text-muted hover:text-copy"
      } ${className}`}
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
