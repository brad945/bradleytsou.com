import Image from "next/image";
import NavLink from "@/components/NavLink";
import NavMark from "@/components/NavMark";
import { SimpleToggle } from "@/components/ViewMode";
import type { GitHubStats } from "@/lib/github";
import { accountBalance, profile } from "@/lib/profile-data";
import HoverNote from "@/components/HoverNote";

/**
 * Steam's global header: dark full-width bar, wordmark on the left, uppercase
 * nav items beside it, signed-in user on the right.
 *
 * Uppercase with tracking is wrong nearly everywhere else on this site, but
 * it's exactly what Steam's nav does, so it stays here.
 *
 * The links are real destinations rather than dead tabs — a nav of hrefs that
 * go nowhere is the fake chrome the site avoids.
 *
 * In-page targets are written **root-relative** (`/#profile`, not `#profile`).
 * The nav renders on `/play` too, where a bare fragment would scroll to
 * nothing; `/#profile` navigates home and then to the section, and still
 * behaves as a same-page jump when you're already on `/`.
 */
/**
 * One ordered list rather than links-then-placeholders, so position and
 * readiness are independent: "About" is a placeholder but belongs second, next
 * to Profile, not shunted to the end with the others.
 *
 * An entry **without** `href` renders as dim plain text, not an anchor. A nav
 * of hrefs going nowhere is the fake chrome this site exists not to be, and an
 * `href="#"` that silently does nothing on click is worse than something that
 * visibly isn't ready — those carry a `title` saying so.
 *
 * Giving an entry an href is the whole change when its section lands.
 */
/** Shared by both spellings of a nav link, so the two can't drift apart. */
const NAV_LINK =
  "text-[12px] uppercase tracking-[0.08em] text-copy/70 transition-colors hover:text-bright";

const NAV_ITEMS: { label: string; href?: string; soft?: boolean }[] = [
  /*
   * `/#top`, not `/#profile`, for the same reason the mark uses it: the nav
   * isn't sticky, so `#profile` sits ~120px into the document and
   * `scroll-padding-top: 64px` parks it 64px from the edge — scrolling the
   * page down ~56px from the very top and eating half the nav. The profile
   * *is* the top of the page here, so the two destinations were the same
   * place anyway; only one of them arrives without a jolt.
   */
  { label: "Profile", href: "/#top" },
  /*
   * The personal half. It was greyed out for a while because its reviews and
   * inventory were placeholder written in my voice rather than Bradley's, and
   * a live nav item would have sent visitors to words he didn't write. Those
   * two panels are commented out now, so what's left — Portfolio and
   * Achievements — is all his, and the link is live again.
   */
  { label: "About", href: "/about" },
  /*
   * Chat is the comments panel. Not a separate feature — the page has one
   * place a visitor can say something, and giving the nav item its own
   * destination would have meant building a second one.
   *
   * Points at the heading id, so `scroll-padding-top` leaves it clear of the
   * top of the viewport. Unlike Profile, this one *should* scroll.
   */
  { label: "Chat", href: "/#comments-heading" },
  /*
   * **`soft`, which means `next/link` rather than an anchor**, and it's the
   * one item that needs it. `/play` is locked until the Tech Stack easter egg
   * is finished, and the bit saying so is React state in the root layout — a
   * plain `<a>` reloads the document, tears that down and lands on the locked
   * page even for someone who has just unlocked it. A client navigation keeps
   * the layout mounted, so it doesn't. See `PlayMode.tsx`.
   *
   * The others stay anchors deliberately: three of them are in-page
   * fragments, and the way those interact with `scroll-behavior: smooth` and
   * `scroll-padding-top` is worked out above and not worth re-deriving for a
   * routing change none of them need.
   */
  { label: "Play", href: "/play", soft: true },
  /*
   * Also no href. There's no resume file in `public/` and no hosted copy to
   * point at — a nav item linking to a 404 is worse than one that's visibly
   * not ready. Drop a PDF in `public/` and give this its path.
   */
  { label: "Resume" },
];

/*
 * Experience and Activity were dropped here at Bradley's request, so the two
 * in-page section anchors are gone and Profile is the only live link left.
 * Their headings (`#experience-heading`, `#activity-heading`) still exist on
 * the page, so restoring either is just re-adding the entry.
 */

export default function SiteNav({
  stats,
  bare = false,
}: {
  stats: GitHubStats | null;
  /**
   * Render the row's geometry with only the nav items hidden: the mark,
   * the view switch and the user block all show.
   *
   * The simplistic page has no nav, but it needs the switch to land on the
   * same pixel it does here — and since the switch is *centred in the gap*
   * between the items and the user block, where it sits depends on how wide
   * both of those are. No constant can track that. So that page renders this
   * component instead, bare: the items still take their space and still
   * size the gap, they just paint nothing. The mark is shown because it
   * summons the 3D one, and the user block because he asked for it.
   *
   * `visibility: hidden` rather than `display: none` is the whole mechanism —
   * it keeps the boxes in the layout while taking them out of the paint, the
   * accessibility tree and the tab order.
   */
  bare?: boolean;
}) {

  return (
    <nav className={bare ? "bg-transparent" : "bg-chrome"}>
      {/*
        104px is Steam's own `#global_header .content` height — ours was 48,
        under half of it, which is most of why the top of the page didn't read
        as Steam. The wordmark is scaled to suit and the nav items sit on the
        baseline rather than centred, as they do there.
      */}
      <div className="mx-auto flex h-[104px] max-w-profile flex-wrap items-center gap-x-7 gap-y-2 px-4">
        {/*
          The mark, where the handle used to be set as text. Steam's slot here
          is a logo, not a name — the name is already the persona heading a few
          hundred pixels below, so spelling it twice was the redundancy.

          36px tall, up from 28. The original was sized against the handle it
          replaced — the old 26px text stood about 24px from the b's ascender
          to the y's descender — which made it a wordmark's height rather than
          a logo's, and left it small in a 104px bar. Width follows from the
          mark's own 1.4:1 (`BT_MARK_ASPECT`): 36 x 1.397 = 50.3, rounded to
          50. The svg's viewBox letterboxes rather than distorting, so that
          rounding costs nothing.

          The svg is aria-hidden, so the link takes its accessible name from
          the label — without it this is an anchor with no text at all.
        */}
        {/*
          The hop lives on the mark, but the hover has to be read on the
          anchor — that's the thing with a hit area. Hence the named group.
          Named rather than bare `group` to match the convention the rest of
          the site uses, so a group added to an ancestor later can't fire it.

          `motion-reduce:` keeps a fade for anyone who's asked for less
          motion; without it, turning the animation off would leave the only
          interactive element in the bar with no hover feedback at all.
        */}
        {/*
          The mark. Its own component now, because the fall it triggers needs
          state and a measurement at click time, and `SiteNav` is a server
          component — see `NavMark`, which also carries the reasoning for
          `/#top`, the per-glyph stagger and the `overflow-visible`.
        */}
        {/*
          Shown on the plain page too, the one part of the bare nav that is.
          Bradley asked for the 3D `bt.` there "as well", and this mark is
          the gesture that summons it: with it hidden the reveal had no way
          to start on the page a visitor lands on.
        */}
        <NavMark />

        {/*
          Spacer. With the one holding the switch below, the row's free space
          splits in two equal parts, which is what centres the switch in the
          gap between the items and the user block — "have it be centered
          between the 5 pages and the gh pfp". The items used to carry
          `flex-1` themselves and so sat hard against the switch.
        */}
        <div className="flex-1" />

        {/*
          `flex-1` + `justify-center` puts the items in the middle of the bar
          rather than packed against the mark. The mark and the user block sit
          either side at their natural widths, so the centre is the centre of
          the leftover space, not of the bar — close enough at these widths,
          and it doesn't need the absolute positioning that true centring would
          (which would let the items slide under the user block when narrow).
        */}
        <ul
          className={`flex flex-wrap items-center justify-center gap-x-5 gap-y-1 ${
            bare ? "invisible" : ""
          }`}
        >
          {NAV_ITEMS.map((item) => (
            <li key={item.label}>
              {item.href ? (
                <NavLink
                  href={item.href}
                  soft={item.soft}
                  className={NAV_LINK}
                >
                  {item.label}
                </NavLink>
              ) : (
                /* Not an anchor — see NAV_ITEMS. */
                <span
                  title={`${item.label} — coming soon`}
                  className="cursor-default text-[12px] uppercase tracking-[0.08em] text-copy/30"
                >
                  {item.label}
                </span>
              )}
            </li>
          ))}
        </ul>

        {/*
          The view switch, between the items and the user block, which is
          where Bradley asked for it. On `/about` and `/play` it reads on,
          since those routes only exist in the Steam layout, and turning it
          off there goes home to the plain page. See `ViewMode`.
        */}
        <div className="flex flex-1 justify-center">
          <SimpleToggle />
        </div>

        {stats && (
          /*
            **The hover note is a joke, not a description.** It says "pulled
            live from cashapp api"; the balance is a hardcoded constant in
            profile-data and there is no Cash App call anywhere in this repo.
            Bradley asked for it, and asked for it on the whole block — so
            hovering the login, the avatar or the balance all show it, even
            though the first two are a GitHub link. Worth knowing before anyone
            reads it as a lead and goes looking for the integration.

            Two rows: the profile link, then the balance under it. Steam puts
            the account balance exactly here, directly beneath the persona name
            in the global header.

            `items-end` right-aligns both against the bar's right edge, and the
            pair is centred as a block — which is what lifts the login and
            avatar off the middle line, as Bradley asked, without nudging them
            with a margin that would have to be retuned if the balance moved.
          */
          <HoverNote
            note="pulled live from cashapp api"
            /* Shown on the plain page as well, at Bradley's request — with
               the mark and the switch, the third part of the `bare` nav
               that paints. Only the five nav items are still hidden there. */
            className="inline-flex"
          >
            <a
              href={stats.profileUrl}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center gap-2"
            >
              {/*
              The login and the balance stack in their own column, with the
              avatar beside the pair rather than above it — so the balance sits
              under the *name*, and the avatar spans both lines. That's Steam's
              arrangement, and it's why this can't just be a flex-col around
              the whole link.
            */}
              <span className="flex flex-col items-end leading-tight">
                <span className="text-[13px] text-copy/70 transition-colors group-hover:text-bright">
                  {stats.login}
                </span>
                {/*
                Hardcoded, and the only figure on this page that is. Everything
                else is fetched — there's no account here to have a balance, so
                this is Steam's chrome reproduced rather than data. Kept in
                profile-data with that noted, so it reads as a deliberate prop
                and not a number someone forgot to wire up.

                Grey rather than link-blue: it isn't a link, and colouring it
                like one implied a wallet page to click through to.

                The hover note isn't on this element — it wraps the whole
                block, so the login, the balance and the avatar all trigger it.
                See the `HoverNote` above.
              */}
                <span className="text-[12px] text-muted">{accountBalance}</span>
              </span>

              {/*
              32px, up from 24. It now has two lines of text beside it — the
              login and the balance — and at 24 it was shorter than the pair it
              sits against, which read as undersized rather than compact.
              Requested at 40 in `width`/`height` so it stays sharp at 2x.
            */}
              {stats.avatarUrl && (
                <Image
                  src={stats.avatarUrl}
                  alt=""
                  width={64}
                  height={64}
                  className="h-8 w-8 shrink-0 object-cover"
                  unoptimized
                />
              )}
            </a>
          </HoverNote>
        )}
      </div>
    </nav>
  );
}
