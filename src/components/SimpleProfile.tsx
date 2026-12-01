import Image from "next/image";
import LoveReel from "@/components/LoveReel";
import { simpleBio, type BioSegment } from "@/lib/about-data";
import { SimpleToggle } from "@/components/ViewMode";
import { awards, profile, roles, socials } from "@/lib/profile-data";

/**
 * The home page with everything taken off it: a photo, a name, one line he
 * can spin, a short description, a row of links, and what he's done.
 *
 * Bradley asked for this after fujia09.github.io and kabir.sh — "i like the
 * picture and text desc", "the simple vibe", "not doing too much but not
 * bareboens either" — and then shaped it over a second pass: picture left and
 * text right, the org links folded into the prose instead of standing as
 * three lines under his name, all the text white, and the long "i love…"
 * sentence turned into a randomizer.
 *
 * ## Where the words come from
 *
 * `simpleBio` is a **draft**, written to be rewritten — its last paragraph is
 * an explicit blank. That's the one thing here that isn't already his, and it
 * is deliberate: he asked for one to be drafted "with placeholders for me to
 * tweak for added personality", after the first pass refused to derive
 * first-person prose from `roles` at all. The facts in it are transcribed off
 * `roles`; the personality is left as a slot rather than guessed.
 *
 * The reel's items are `loves`, which is his own `aboutText` sentence taken
 * apart. See `LoveReel`.
 *
 * The experience list stays under the description at his request — "it wont
 * hurt if i have it in my own experience under that". It's `roles` in its
 * plainest shape, same source as the Experience panel on the dense view, so
 * the two can't drift.
 *
 * ## Two things that aren't preference
 *
 * **The background is opaque.** The layout paints a fixed starfield behind
 * every page; it reads as the profile's own surround and would read as the
 * space theme he explicitly didn't want from kabir.sh. `bg-base` covers it,
 * and the layout's content wrapper is `position: relative`, so this paints
 * above the fixed layer without needing a z-index.
 *
 * **Nothing here is a `.solid`.** No walls, no lift, no depth. The dense page
 * is where the boxes are, and a page of plain text with one 3D object on it
 * would just look like a mistake.
 */

/**
 * Distance from the column's padding edge to the switch's right edge, so this
 * page puts it where `SiteNav` does. See the row that uses it.
 */
const NAV_SLOT_RIGHT = 118.8;

/** One run of prose, with its links rendered in place. See `BioSegment`. */
function Paragraph({ segments }: { segments: BioSegment[] }) {
  return (
    <p className="mt-4 text-[15px] leading-[1.75] text-bright">
      {segments.map((segment, i) =>
        typeof segment === "string" ? (
          <span key={i}>{segment}</span>
        ) : (
          <a
            key={i}
            href={segment.href}
            target="_blank"
            rel="noreferrer"
            /* White at rest like everything else on this page, so the
               underline is what marks it as a link; blue only under the
               pointer, which is the site's own convention. */
            className="underline decoration-bright/40 underline-offset-2 transition-colors hover:text-link hover:decoration-link"
          >
            {segment.text}
          </a>
        ),
      )}
    </p>
  );
}

export default function SimpleProfile() {
  /*
   * Only the ones that go somewhere. Discord has no `href` yet, and the dense
   * page renders it greyed to show the full set — that reads as a deliberate
   * gap inside a row of marks, but as a dead word in a row of words.
   */
  const links = socials.filter((social) => social.href);

  /* `hidden` keeps a role in the file and off the page; its tags still reach
     the Tech Stack panel, but that panel isn't here. */
  const shown = roles.filter((role) => !role.hidden);

  return (
    <div className="min-h-screen bg-base">
      {/*
        The switch's row, and it is the nav's row with everything else taken
        out of it.

        Bradley wanted the switch docked in the header "between the 5 pages
        and the github fprofile button" and landing in the same place in both
        views. On the dense page that slot is a flex child of `SiteNav`; this
        page has no nav, so it reproduces the geometry instead: the same
        `mx-auto max-w-profile px-4` column and the same `h-[104px]` bar, with
        the switch pushed in from the right by exactly what the user block
        and the row's gap occupy there.

        `NAV_SLOT_RIGHT` is measured rather than derived, because deriving it
        would mean rendering an invisible copy of the nav's user block here —
        duplicated markup that could drift in its own way. Measured at 1920,
        1440 and 1100, the nav puts the switch's right edge 134.8px from the
        column's edge at every width: the 90.8px user block, the row's 28px
        `gap-x-7`, and the column's own 16px padding. The 16 is the `px-4`
        below, so this is the other 118.8.

        **Re-measure it if the handle, the balance, the nav avatar's size or
        the row's gap changes** — those four are what the number is made of.
      */}
      <div className="mx-auto flex h-[104px] max-w-profile items-center justify-end px-4">
        <div style={{ marginRight: NAV_SLOT_RIGHT }}>
          <SimpleToggle />
        </div>
      </div>

      <div className="mx-auto w-full max-w-[48rem] px-6 pb-24 pt-2">
        {/*
          Picture left, text right, at his request — and stacked below `sm`,
          where a 160px photo beside a paragraph leaves the paragraph about
          twelve characters wide. `items-start` so the photo sits level with
          the name rather than centring against a column several times its
          height.
        */}
        <div className="flex flex-col gap-7 sm:flex-row sm:items-start">
          <Image
            src="/avatar.jpg"
            alt={`${profile.name} avatar`}
            width={160}
            height={160}
            /*
              The same `public/avatar.jpg` the frame holds, square and
              unadorned — no brushed-metal band, no DVD logo, no prism. A
              circular crop was the other option and this photo is the
              argument against it: it's the centred square of the original
              frame with all three faces in it, and rounding the corners
              starts eating them.
            */
            className="h-40 w-40 shrink-0 rounded-[3px] object-cover"
          />

          <div className="min-w-0 flex-1">
            <h1 className="text-[30px] font-light leading-tight text-bright">
              {profile.name}
            </h1>

            {/*
              The three "@" lines that used to sit here are gone — he asked
              for the links baked into the description instead, and they are:
              every org named below is a link. `profile.tagline` and
              `currentFocus` still drive the dense header, so nothing was
              lost, only moved.
            */}
            <p className="mt-5 flex items-center gap-2.5 text-[22px] font-light text-bright">
              <span>i love</span>
              <LoveReel />
            </p>

            <div className="mt-6">
              {simpleBio.map((segments, i) => (
                <Paragraph key={i} segments={segments} />
              ))}
            </div>

            {/*
              One lowercase row with middle dots, which is how both reference
              sites present contact. Lowercased at render rather than in
              `profile-data`, because the labels are shared with the dense
              page's icon row, where they're `title` text and `aria-label`s.
            */}
            <p className="mt-7 text-[14px]">
              {links.map((social, i) => (
                <span key={social.label}>
                  {i > 0 && (
                    <span className="px-2 text-bright/30" aria-hidden>
                      ·
                    </span>
                  )}
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-bright underline decoration-bright/40 underline-offset-2 transition-colors hover:text-link hover:decoration-link"
                  >
                    {social.label.toLowerCase()}
                  </a>
                </span>
              ))}
            </p>

            <h2 className="mt-10 text-[13px] font-normal text-bright/55">
              Experience
            </h2>
            <ul className="mt-2 space-y-2">
              {shown.map((role) => (
                <li
                  key={`${role.org}-${role.title}`}
                  className="text-[14px] leading-snug text-bright"
                >
                  {role.url ? (
                    <a
                      href={role.url}
                      target="_blank"
                      rel="noreferrer"
                      className="underline decoration-bright/30 underline-offset-2 transition-colors hover:text-link hover:decoration-link"
                    >
                      {role.org}
                    </a>
                  ) : (
                    <span>{role.org}</span>
                  )}
                  <span className="text-bright/80"> — {role.title}</span>
                  {/*
                    Dates as written in `profile-data` ("May 2026"), which is
                    free text shown as given everywhere else on the site. An
                    open role has no `end`; the dense panel renders that as
                    "Present", so this does too rather than inventing a second
                    convention.
                  */}
                  <span className="text-bright/55">
                    {" · "}
                    {role.start} – {role.end ?? "Present"}
                  </span>
                </li>
              ))}
            </ul>

            {/*
              Awards, after Experience because a prize is a thing that
              happened *to* a piece of work rather than a place he worked.
              Same shape as the rows above it so the two read as one column of
              facts, which they are.
            */}
            <h2 className="mt-10 text-[13px] font-normal text-bright/55">
              Awards
            </h2>
            <ul className="mt-2 space-y-2">
              {awards.map((award) => (
                <li
                  key={award.name}
                  className="text-[14px] leading-snug text-bright"
                >
                  {award.href ? (
                    <a
                      href={award.href}
                      target="_blank"
                      rel="noreferrer"
                      className="underline decoration-bright/30 underline-offset-2 transition-colors hover:text-link hover:decoration-link"
                    >
                      {award.name}
                    </a>
                  ) : (
                    <span>{award.name}</span>
                  )}
                  {award.detail && (
                    <span className="text-bright/80"> — {award.detail}</span>
                  )}
                  {/* Omitted rather than guessed when it isn't known — the
                      Calculus 3 row has no year because none was given. */}
                  {award.year && (
                    <span className="text-bright/55">
                      {" · "}
                      {award.year}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
