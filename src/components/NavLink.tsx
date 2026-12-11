"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * One nav item's link. A plain anchor on `/`, a `next/link` everywhere else.
 *
 * **Soft off the home page because a reload drops steam mode.** The view
 * switch is React state in the root layout (`ViewMode`), so an `<a>` from
 * `/about` to `/#top` rebuilt it at its default and landed a visitor who had
 * turned the Steam profile on back on the plain page. That was the bug
 * Bradley reported.
 *
 * **Still a plain anchor on `/` itself**, which is how the nav always worked
 * there: `/#top` and `/#comments-heading` are same-document fragments whose
 * behaviour with `scroll-padding-top` is worked out and not worth re-deriving
 * through the router, and a link from `/` to another route can reload freely
 * — arriving on a Steam-only route turns steam mode on by itself. `soft`
 * forces the router regardless; that is Play, which has to stay soft from `/`
 * so the easter egg's unlock survives the trip.
 */
export default function NavLink({
  href,
  soft = false,
  className,
  children,
}: {
  href: string;
  soft?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();

  return soft || pathname !== "/" ? (
    <Link href={href} className={className}>
      {children}
    </Link>
  ) : (
    <a href={href} className={className}>
      {children}
    </a>
  );
}
