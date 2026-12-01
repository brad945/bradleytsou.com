import Image from "next/image";
import { renderBioLine } from "@/components/BioLine";
import { SimpleToggle } from "@/components/ViewMode";
import { aboutText } from "@/lib/about-data";
import { profile, roles, socials } from "@/lib/profile-data";

/**
 * The home page with everything taken off it: a photo, a name, what he does,
 * a row of links, and him talking.
 *
 * Bradley asked for this after fujia09.github.io and kabir.sh — "i like the
 * picture and text desc", "the text desc and simple vibe", and "not doing too
 * much but not bareboens either". Measured against those two: they run ~95 and
 * ~120 words, a small photo above a plain name line, contact as one lowercase
 * row, and two or three short paragraphs. This page is built to that weight.
 *
 * ## Every word here is already his
 *
 * Nothing on this page is written for it, which is the one rule that made it
 * buildable. Both reference sites fold their work history into first-person
 * prose with the orgs linked inside the sentences, and that is the single
 * thing this page does *not* copy: turning `roles` into "I'm currently a
 * Founding Engineer at…" would be this site inventing his voice, which is why
 * `/about` sat greyed out for as long as its panels held words he hadn't
 * written.
 *
 * So the work half is `profile.tagline` and `profile.currentFocus` verbatim —
 * his own LinkedIn-headline shorthand, and already the same register as
 * kabir.sh's "EECS @ UC Berkeley" — and the personal half is `aboutText`,
 * which is him, lowercase "i" and all. **Don't sentence-case it.** The prose
 * version the references have is his to write; when he does, it replaces the
 * list at the bottom rather than joining it.
 *
 * ## Why there's a list at the bottom at all
 *
 * Without one this page would carry *less* about his work than either
 * reference, because theirs spend two or three full sentences on it with
 * Apple, Webflow and BAIR linked inline, and three "@" lines don't match that.
 * The list is `roles` in the plainest shape it has — org, title, dates, in the
 * file's own hand-arranged order — so it restores that weight without
 * narrating anything. Same source as the Experience panel on the dense view,
 * so it can't drift from it.
 *
 * ## The background is opaque on purpose
 *
 * The layout paints a fixed starfield behind every page. It reads as part of
 * the profile's own surround; on a page of plain text it would read as the
 * space theme Bradley explicitly didn't want from kabir.sh ("not so much want
 * the space theme itself"). `bg-base` over the full height covers it, and the
 * content wrapper in the layout is `position: relative`, so this paints above
 * the fixed layer rather than needing a z-index.
 *
 * Nothing here is a `.solid` — no walls, no lift, no hover. The dense page is
 * where the boxes are.
 */
export default function SimpleProfile() {
  /*
   * The same three lines the Steam header shows, from the same place, so the
   * two views can't disagree about what he does. `taglineLink` is spread in
   * because the tagline keeps its org link separate — see `BioLine`.
   */
  const lines = [
    { text: profile.tagline, ...profile.taglineLink },
    ...profile.currentFocus,
  ];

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
      <div className="mx-auto w-full max-w-[34rem] px-6 pb-20 pt-6 sm:pt-8">
        {/* Top right, the one place it is in both views. */}
        <div className="flex justify-end">
          <SimpleToggle />
        </div>

        {/*
          The same `public/avatar.jpg` the frame holds, square and unadorned —
          no brushed-metal band, no DVD logo, no prism. A circular crop was the
          other option and this photo is the argument against it: it's the
          centred square of the original frame with all three faces in it, and
          rounding the corners starts eating them.
        */}
        <Image
          src="/avatar.jpg"
          alt={`${profile.name} avatar`}
          width={160}
          height={160}
          className="mt-8 h-40 w-40 rounded-[3px] object-cover"
        />

        <h1 className="mt-5 text-[28px] font-light leading-tight text-bright">
          {profile.name}
        </h1>

        {/*
          15px where the dense header runs 20px/500, and wrapping where that
          one is `whitespace-nowrap`: there the lines are sized against a
          measured column and held to one line each, here the column is
          narrower and a long line should wrap rather than overflow.
        */}
        <div className="mt-2 space-y-0.5">
          {lines.map((line) => (
            <p
              key={line.text}
              className="text-[15px] leading-relaxed text-copy"
            >
              {renderBioLine(line)}
            </p>
          ))}
        </div>

        {/*
          One lowercase row with middle dots, which is how both reference sites
          present contact. Lowercased at render rather than in `profile-data`,
          because the labels are shared with the dense page's icon row, where
          they're `title` text and `aria-label`s.
        */}
        <p className="mt-5 text-[14px]">
          {links.map((social, i) => (
            <span key={social.label}>
              {i > 0 && (
                <span className="px-2 text-line" aria-hidden>
                  ·
                </span>
              )}
              <a
                href={social.href}
                target="_blank"
                rel="noreferrer"
                className="steam-link underline decoration-muted/40 underline-offset-2 hover:decoration-link"
              >
                {social.label.toLowerCase()}
              </a>
            </span>
          ))}
        </p>

        {/* His words, verbatim and lowercase. See `aboutText`. */}
        {aboutText.map((paragraph) => (
          <p
            key={paragraph.slice(0, 32)}
            className="mt-8 text-[15px] leading-[1.7] text-copy"
          >
            {paragraph}
          </p>
        ))}

        <h2 className="mt-10 text-[13px] font-normal text-muted">Experience</h2>
        <ul className="mt-2 space-y-2">
          {shown.map((role) => (
            <li
              key={`${role.org}-${role.title}`}
              className="text-[14px] leading-snug"
            >
              {role.url ? (
                <a
                  href={role.url}
                  target="_blank"
                  rel="noreferrer"
                  className="steam-link"
                >
                  {role.org}
                </a>
              ) : (
                <span className="text-ink">{role.org}</span>
              )}
              <span className="text-muted"> — {role.title}</span>
              {/*
                Dates as written in `profile-data` ("May 2026"), which is free
                text shown as given everywhere else on the site. An open role
                has no `end`; the dense panel renders that as "Present", so
                this does too rather than inventing a second convention.
              */}
              <span className="text-muted/70">
                {" · "}
                {role.start} – {role.end ?? "Present"}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
