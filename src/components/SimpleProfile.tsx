import Image from "next/image";
import LoveReel from "@/components/LoveReel";
import { simpleBio, type BioSegment } from "@/lib/about-data";
import SiteNav from "@/components/SiteNav";
import type { GitHubStats } from "@/lib/github";
import { awards, profile, roles, socials, stints } from "@/lib/profile-data";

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

export default function SimpleProfile({
  stats,
}: {
  stats: GitHubStats | null;
}) {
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
    /* `font-arial` on the root so every line of text here inherits it,
       the bare nav's switch included. See the token in the Tailwind config. */
    <div className="min-h-screen bg-base font-arial">
      {/*
        The nav, rendered with everything but the view switch hidden.

        This page has no navigation and isn't getting any — but the switch has
        to land where it does on the dense page, and it is centred in the gap
        between the nav items and the user block, so its position is a
        function of both their widths. A measured constant stood here for one
        round and could not survive that: the gap grows with the window.

        Rendering the real component in `bare` mode makes the geometry
        identical by construction instead, and tracks any future change to the
        nav for free. The hidden parts are `visibility: hidden`, so they hold
        their boxes but leave the paint, the accessibility tree and the tab
        order — a visitor here can't see or reach a nav, they just inherit its
        measurements.
      */}
      <SiteNav stats={stats} bare />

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
            {/*
              Name, then `stints` to its right, one assignment per line. It
              was set in mono, like code, until he asked for every font on
              this page to be Arial; the measurements below were taken in
              mono, and Arial is narrower, so they are upper bounds now.

              Stacked rather than on one comma-separated line because that
              line doesn't fit: the name is ~215px of a ~532px column and 52
              mono characters need ~375px at any size worth reading, so it
              wrapped under the name, which is not "to the right of".

              13px on 16px leading, up from 11 on 13 because he asked for it
              "a bit bigger". That makes the block 48px against the name's
              ~38px line box, so it now stands a little taller than the name
              rather than matching it; `items-center` keeps the two centred
              on each other. The widest line is ~135px, well inside the
              ~300px beside the name.
            */}
            <div className="flex items-center gap-5">
              <h1 className="text-[30px] font-light leading-tight text-bright">
                {profile.name}
              </h1>
              <p className="text-[13px] leading-[16px] text-bright/70">
                {stints.map((stint) => (
                  <span key={stint.key} className="block whitespace-nowrap">
                    <span className="text-bright/40">{stint.key} = </span>
                    {/* Same link treatment as the prose below: white with
                        an underline at rest, blue under the pointer. */}
                    <a
                      href={stint.href}
                      target="_blank"
                      rel="noreferrer"
                      className="underline decoration-bright/40 underline-offset-2 transition-colors hover:text-link hover:decoration-link"
                    >
                      {stint.value}
                    </a>
                  </span>
                ))}
              </p>
            </div>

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
              One lowercase row. It had faint middle dots between the links,
              the way both reference sites set contact, and Bradley asked for
              them gone — so the spacing is a flex gap and the underlines are
              what separate one link from the next. Wraps on a phone.

              Lowercased at render rather than in `profile-data`, because the
              labels are shared with the dense page's icon row, where they're
              `title` text and `aria-label`s.
            */}
            <p className="mt-7 flex flex-wrap gap-x-5 gap-y-1 text-[14px]">
              {links.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-bright underline decoration-bright/40 underline-offset-2 transition-colors hover:text-link hover:decoration-link"
                >
                  {social.label.toLowerCase()}
                </a>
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
