"use client";

import { usePlayMode } from "@/components/PlayMode";

/**
 * The lock on `/play`.
 *
 * Renders the page's contents once the Tech Stack easter egg is finished and
 * a line saying so until then — see `TechStack.tsx` for the egg and
 * `PlayMode.tsx` for where the bit lives.
 *
 * **The children are only ever mounted unlocked**, which matters more than it
 * looks: the model behind this gate is a `dynamic()` import of three.js, and
 * `dynamic` fetches its chunk on mount. A locked visitor never mounts it, so
 * they never download it either — the lock costs nothing and saves 170 kB.
 *
 * **It names the gesture now, at Bradley's request** — "try hovering over
 * things". Which things is still unsaid, so the door gives up the kind of key
 * and not the wall it's behind.
 */
export default function PlayGate({ children }: { children: React.ReactNode }) {
  const { unlocked } = usePlayMode();

  if (unlocked) return <>{children}</>;

  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 px-6 py-10 text-center">
      {/*
        `font-sign`, the face this site uses for a thing that isn't open yet —
        the same treatment as the hint line below the model and the privacy
        cover in `BoardedUp`. A third way of saying it would read as a
        different site's placeholder.
      */}
      <p className="font-sign text-[40px] leading-none tracking-[-0.01em] text-bright sm:text-[52px]">
        Locked
      </p>
      {/*
        Wrapped so the hint sits tight under the line it qualifies: the column
        is `gap-3`, which is the right distance from "Locked" and far too much
        between a sentence and its own parenthetical.
      */}
      <div>
        <p className="t-meta">Complete the hidden easter egg first.</p>
        <p className="mt-1 text-[13px] text-muted/70">
          (Hint: try hovering over things)
        </p>
      </div>
    </div>
  );
}
