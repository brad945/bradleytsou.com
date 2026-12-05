import type { BioLine } from "@/lib/profile-data";

/**
 * Splits a bio line on its `linkText` and wraps that piece in an anchor,
 * leaving the rest as plain text. Splitting at render keeps the sentence one
 * editable string in `profile-data` rather than three fragments.
 *
 * **The links are white too, at Bradley's request** — "all white text get
 * rid of the purple and orange and teal ones". The org colours have been on
 * the whole sentence, off entirely, and on the link alone; this is off again,
 * and no entry in `profile-data` sets `className` any more. The hook is still
 * read here, so putting a colour back is one line on the entry.
 *
 * The underline and the semibold stay, and are now all that marks the link.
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
