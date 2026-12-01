import type { BioLine } from "@/lib/profile-data";

/**
 * Splits a bio line on its `linkText` and wraps that piece in an anchor,
 * leaving the rest as plain text. Splitting at render keeps the sentence one
 * editable string in `profile-data` rather than three fragments.
 *
 * **`line.className` colours the link, not the line.** The org colours were on
 * the whole sentence once and then taken off entirely when Bradley wanted the
 * bio white; this is the third position and the useful one — the sentence
 * stays white and the org name carries its own colour, so the colour marks
 * exactly the word it belongs to instead of tinting a line of unrelated text.
 *
 * The underline stays. `decoration-current` means it takes the org colour
 * automatically, so it still reads as a link without needing link-blue.
 *
 * **Its own module because two views render these lines now** — the Steam
 * header and the simplistic one. It lived in `ProfileHeader` while that was
 * the only caller; importing it from there would have pulled `AvatarPrism`,
 * `HeaderActions` and the DVD logo into the simple view's module graph for
 * the sake of one string split.
 */
export function renderBioLine(line: BioLine) {
  if (!line.linkText || !line.href) return line.text;
  const at = line.text.indexOf(line.linkText);
  if (at === -1) return line.text;

  return (
    <>
      {line.text.slice(0, at)}
      <a
        href={line.href}
        target="_blank"
        rel="noreferrer"
        className={`font-semibold underline decoration-current/40 underline-offset-2 transition hover:decoration-current ${
          line.className ?? ""
        }`}
      >
        {line.linkText}
      </a>
      {line.text.slice(at + line.linkText.length)}
    </>
  );
}
