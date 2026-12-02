"use client";

import type { ReactNode } from "react";
import { useViewMode } from "@/components/ViewMode";

/**
 * Picks which home page is on screen. **The plain one is the default**; the
 * Steam profile is what the switch turns on. Both trees are rendered on the server
 * and handed over as props, so this file holds no markup of its own — it is
 * the one client boundary the switch needs, and everything inside either view
 * stays a server component.
 *
 * **It unmounts the view you aren't looking at rather than hiding it.** A CSS
 * swap on a wrapper would be fewer moving parts and is the wrong call here:
 * the profile tree is full of components that keep working whether or not
 * anyone can see them. Exy walks a `fixed` layer across the whole viewport
 * and listens for WASD on the document; `AvatarPrism` runs a
 * `requestAnimationFrame` loop while the pointer is on the photo; `TechStack`
 * holds the easter egg's timers. `display: none` stops none of that — it just
 * means a dog nobody can see is still reading the arrow keys over a page of
 * plain text.
 *
 * The cost of unmounting is that the dense view is rebuilt on the way back,
 * which re-runs those mounts and resets anything they were holding: an
 * in-progress easter-egg sweep, or Exy being awake. That is the right side of
 * the trade — switching the whole page is not a cheap gesture, and the state
 * it drops is state about a page the visitor just left.
 */
export default function ProfileView({
  steam,
  simple,
}: {
  steam: ReactNode;
  simple: ReactNode;
}) {
  const { showSteam } = useViewMode();

  /*
   * The switch is no longer mounted here. It sits in the nav's own row on
   * the dense page and in a row matching it on the simplistic one, because
   * Bradley wanted it in the header rather than floating over the page. Each
   * view renders it; `ViewModeProvider` above this is what they share.
   */
  return <>{showSteam ? steam : simple}</>;
}
