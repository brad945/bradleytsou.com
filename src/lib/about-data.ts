import type { Rarity } from "@/lib/profile-data";

/**
 * Everything the `/about` page says. All editable, all Bradley's to write.
 *
 * ## What this page is for
 *
 * `/` is the formal one — work, roles, repos, the things a recruiter reads.
 * This is the other half: what he actually does, likes and plays.
 *
 * It's built out of **the Steam surfaces the profile page didn't claim** —
 * Reviews, Inventory, Achievements — rather than as prose. That's deliberate
 * and it's the whole idea: the profile page earns its credibility by being all
 * data, and three paragraphs of "I'm passionate about…" here would break that
 * spell on the same site. Everything personal goes in a Steam-shaped
 * container.
 *
 * ## Almost all of this is placeholder
 *
 * Marked `TODO(bradley)` where it's invented. **The achievements are real**
 * — every one is drawn from something already documented in `profile-data`
 * — and the reviews are not: they're written in a plausible voice to show the
 * shape, and should be replaced wholesale. Nothing here is fetched, so nothing
 * here self-corrects.
 */

/* -------------------------------------------------------------------------
 * About
 * ---------------------------------------------------------------------- */

/**
 * The About panel: plain prose, in Bradley's words.
 *
 * One string per paragraph, so adding to it never means touching JSX. It's
 * a placeholder right now — he asked for the section ahead of the copy, which
 * is the same call the two empty Portfolio groups make.
 *
 * This is the only panel on either page that is *meant* to be prose. The rest
 * of the site avoids it deliberately — a wall of "I'm passionate about…" next
 * to panels of fetched numbers borrows their credibility — so the reason this
 * one earns it is that it says so plainly instead of dressing up as data.
 */
export const aboutText: string[] = [
  /*
   * His words, verbatim — lowercase "i" and all. That's the voice, not a typo,
   * and it's the reason this panel exists: everything else on both pages is
   * either fetched or written to be checkable, and this is the one place he
   * gets to just talk. Don't sentence-case it.
   */
  "hi im bradley. i love learning, struggling, failing, practicing, ideating, and also doing nothing. i love to make things, break things, eat things, model things, cook things, play things, lift things, watch/binge things, read things, draw things, write things, try new things, contemplate things, and listen to things.",
];

/**
 * The things in `aboutText`, as items, for the reel on the simplistic home
 * page — "i love ⟨spin⟩".
 *
 * **These are his, not a new list.** Every one is lifted out of the sentence
 * above, which is why the two have to move together: add something to
 * `aboutText` and it belongs here, and vice versa. The one change made on the
 * way across is grammatical — he writes that list in two forms ("i love
 * learning…" and "i love to make things…"), and a single frame can only take
 * one, so the infinitives are gerunds here. No item was added, dropped or
 * reworded beyond that.
 *
 * Order is his too. The reel lands on a random one, so it reads as a shuffle
 * rather than a list, but the first is what renders before anyone touches it
 * and on the server — so it has to be deterministic, and it's the first thing
 * he wrote.
 */
export const loves: string[] = [
  "learning",
  "struggling",
  "failing",
  "practicing",
  "ideating",
  "doing nothing",
  "making things",
  "breaking things",
  "eating things",
  "modeling things",
  "cooking things",
  "playing things",
  "lifting things",
  "watching/bingeing things",
  "reading things",
  "drawing things",
  "writing things",
  "trying new things",
  "contemplating things",
  "listening to things",
];

/**
 * A run of prose with links in it. A plain string is text; an object is a
 * link.
 *
 * `BioLine` in `profile-data` already does this for the header, and it can't
 * be reused: it splits *one* line on *one* substring, which is right for
 * "Founding Engineer @ DevEval" and useless for a paragraph naming four orgs.
 */
export type BioSegment = string | { text: string; href: string };

/**
 * The paragraph on the simplistic home page, in the register of the two sites
 * Bradley sent — fujia09.github.io and kabir.sh. Both fold a work history into
 * two or three first-person sentences with the orgs linked inside them, and
 * that is what this is.
 *
 * **TODO(bradley): all of it is a draft meant to be rewritten.** He asked
 * for one written with "placeholders for me to tweak for added personality",
 * so the first two paragraphs are transcribed off `roles` with nothing
 * invented, and the third is a real attempt at the personal close both
 * references end on — with its own comment marking, clause by clause, which
 * bits are facts and which are mine to replace. Rewrite any of it; the whole
 * point is that it ends up in his voice rather than in a derived one.
 *
 * Lowercase on purpose, to sit with `aboutText` and the "i love" line above
 * it. Proper nouns keep their capitals.
 *
 * The hrefs are written out rather than looked up from `roles` by org name.
 * That is a deliberate duplication: this is hand-written copy that someone
 * edits as prose, and a lookup would mean knowing the indirection before
 * changing a sentence. If an org's URL changes, it changes in both places.
 */
export const simpleBio: BioSegment[][] = [
  [
    "hi, i'm bradley. i study Applied Math + CS at ",
    { text: "UC Berkeley", href: "https://www.berkeley.edu" },
    ". right now i'm a founding engineer at ",
    { text: "DevEval", href: "https://deveval.com" },
    ", building evidence-first technical interviews for AI-era hiring, and an industry developer at ",
    { text: "Web Development at Berkeley", href: "https://webatberkeley.org" },
    ".",
  ],
  [
    "before that i worked on portal cybersecurity and IT operations at ",
    { text: "MedImpact", href: "https://www.medimpact.com" },
    ", and modeled dining-hall waste against behavioral-economics theory at ",
    { text: "UCSB", href: "https://www.ucsb.edu" },
    ". further back i built website UI for local startups and taught math, violin and piano at ",
    { text: "BRI Youth", href: "https://briyouth.wixsite.com/briyouth" },
    ".",
  ],
  /*
   * **TODO(bradley): this paragraph is the one to rewrite.** It is a real
   * draft rather than a blank, because a blank wasn't what he asked for — but
   * it is the only run here with anything invented in it, so here is exactly
   * what is what:
   *
   * Grounded, and checkable on this site:
   *   - CS2 and Valorant are his games (`favoriteGame`, and the brief).
   *   - Violin and piano, and teaching them, are in the BRI Youth role —
   *     transcribed from LinkedIn, so they're his.
   *   - Exy is a real dog and really is on the profile page.
   *
   * Invented, and the parts to replace with something true:
   *   - "still play most days" — a guess at how often.
   *   - "i read more than i finish" — he has a shelf in `books`; whether he
   *     finishes them is not recorded anywhere.
   *
   * Note what it deliberately doesn't draw on: `inventory` in this file is
   * marked all-placeholder except Exy, so the boba and the built desktop and
   * the knife are not facts yet and have no business in a sentence about him.
   */
  [
    "outside of that it's mostly CS2 and Valorant, and violin and piano — i taught both for years and still play most days. i read more than i finish. the dog wandering around the other version of this page is real; his name is Exy, and clicking his tail is the entire point of him.",
  ],
];

/* -------------------------------------------------------------------------
 * Reviews
 * ---------------------------------------------------------------------- */

export interface Review {
  /** The thing being reviewed. Doesn't have to be a game — that's the joke. */
  subject: string;
  recommended: boolean;
  /**
   * Free text, so it can be honest about its own precision: a bare figure
   * where it's measured, a `~` where it's a guess. Steam only ever shows real
   * numbers; this page mixes both, so the tilde is load-bearing rather than
   * decorative.
   *
   * A string rather than a number for exactly that reason — a number field
   * would have to render one way and would quietly launder an estimate into a
   * measurement.
   *
   * **Ignored when `appId` is set and the lookup succeeds**, in which case it
   * is only the fallback for a missing key.
   */
  hours: string;
  /**
   * Steam app id, for a review of an actual game.
   *
   * Set it and the hours come from Steam instead of from `hours` above. This
   * exists because the placeholder here read "1,284 hrs on record" while the
   * Favorite Game panel two clicks away read the real 1,073.4 — an invented
   * number contradicting a fetched one on the same site is precisely what
   * everything else here is built to avoid.
   */
  appId?: number;
  /** One or two sentences. Deadpan travels further than enthusiastic. */
  body: string;
}

/**
 * **All placeholder.** Written to show the shape and the tone — replace them.
 *
 * The negative ones are where the personality is; one honest "not
 * recommended" says more than five positives. Keep at least one.
 */
export const reviews: Review[] = [
  {
    subject: "Piano",
    recommended: true,
    hours: "~4,000 hrs on record", // TODO(bradley): a real figure if you have one
    body: "No tutorial and a brutal difficulty curve — the first 500 hours are unplayable by anyone else. Endgame content is unmatched. Best played in front of people who did not ask.",
  },
  {
    subject: "Counter-Strike 2",
    recommended: true,
    appId: 730,
    hours: "hours unavailable", // only shown if STEAM_API_KEY is missing
    body: "Ruined my wrists and my sleep schedule. Still the best movement in any game, which is the entire reason there's a bhop page on this site.",
  },
  {
    subject: "Teaching pre-algebra to someone who hates it",
    recommended: true,
    hours: "175+ hrs logged", // real: BRI Youth, see profile-data
    body: "Difficulty scales with how much they've already decided they're bad at it. Genuinely the best feeling in the game when it finally lands.",
  },
  {
    subject: "Waking up at 6am",
    recommended: false,
    hours: "19 hrs on record", // TODO(bradley)
    body: "Refunded.",
  },
];

/* -------------------------------------------------------------------------
 * Inventory
 * ---------------------------------------------------------------------- */

export interface InventoryItem {
  /** Two or three characters. Stands in for item art, as the showcase tiles did. */
  code: string;
  name: string;
  /**
   * **Rarity here means how much of his life the thing takes up**, not what it
   * cost or how rare it is. Same scale the projects use, different question —
   * which is the point: on the profile page it ranks work, here it ranks life.
   */
  rarity: Rarity;
  note: string;
}

/** **All placeholder** except Exy. TODO(bradley): make these your actual things. */
export const inventory: InventoryItem[] = [
  {
    code: "VLN",
    name: "Violin",
    rarity: "core",
    note: "Since before I could choose.",
  },
  { code: "KEY", name: "Piano", rarity: "core", note: "The one I'd keep." },
  {
    code: "EXY",
    name: "Exy",
    rarity: "core",
    note: "Walks around this site. Try clicking his tail.",
  },
  {
    code: "PC",
    name: "Desktop",
    rarity: "major",
    note: "Built it, regret nothing, would do it worse next time.",
  },
  {
    code: "BOBA",
    name: "Boba",
    rarity: "major",
    note: "Half sugar, less ice.",
  },
  {
    code: "CS2",
    name: "Knife",
    rarity: "side",
    note: "Cost more than it should have.",
  },
];

/* -------------------------------------------------------------------------
 * Achievements
 * ---------------------------------------------------------------------- */

export interface Achievement {
  name: string;
  /**
   * A line under the name. Optional — some of these are plain facts, and a
   * second sentence would only pad them out. "Perfect pitch" is the whole
   * claim; explaining what perfect pitch is would be filling a slot.
   */
  detail?: string;
  /** Free text, or null when it isn't unlocked. */
  date: string | null;
  unlocked: boolean;
}

/**
 * **These are real.** Most are drawn from something already stated in
 * `profile-data` so they can be checked against the rest of the site; the
 * panel is "Achievements / Fun facts" now because not all of them are
 * achievements — perfect pitch is just true of him.
 *
 * Deliberately **no rarity percentages.** Steam shows "12.4% of players have
 * this", and that number is measured; here it could only ever be invented, and
 * an invented percentage next to real dates would poison both.
 *
 * There is no longer a locked one. "Bhop consistently" held that slot and came
 * out at Bradley's request, so the sheet reads 7 of 7 — which is worth knowing
 * if a locked row goes back in, because the "N of M unlocked" count in the
 * panel bar is derived and will start distinguishing them again on its own.
 *
 * Every row is dated now too, so nothing sorts to the bottom for want of a
 * year. `sortYear` still handles a null, and should stay that way — the next
 * entry added won't necessarily arrive with one.
 */
export const achievements: Achievement[] = [
  {
    name: "Tutor of the Month, three times",
    detail: "BRI Youth — 175+ hours logged",
    date: "2020 – 2024",
    unlocked: true,
  },
  {
    name: "Shipped something people pay for",
    detail: "DevEval — founding engineer",
    date: "2026",
    unlocked: true,
  },
  {
    /*
     * From Bradley. The AMC is scored out of 150 and the Certificate of
     * Distinction goes to the top 1.5% nationally — a published threshold, so
     * the claim is checkable even though nothing here fetches it.
     */
    name: "AMC 12 Certificate of Distinction",
    detail: "Top 1.5% nationally, invited to AIME",
    date: "2024",
    unlocked: true,
  },
  {
    // A fact rather than an achievement, which is what the panel is called now.
    name: "Perfect pitch",
    detail: "Helps with all things music; comp, prod, improv, etc",
    date: null,
    unlocked: true,
  },
  {
    /*
     * His, and the only figure on this page nothing can check — a brokerage
     * has no public API and a Roth IRA certainly doesn't. It sat with
     * `profileLevel`, `hackathonWins` and `accountBalance` on the list of
     * numbers that are true because he says so.
     *
     * It's vaguer now by choice: "4 figure %" rather than the exact 1,421%,
     * which is the honest way to state a number that moves. The detail is a
     * joke — the advice is backwards — and it's the one line on either page
     * that isn't meant literally.
     */
    name: "4 figure % returns",
    detail: "Buy high, sell low",
    /*
     * No date, at Bradley's request. It's a running total rather than
     * something that happened in a year, so a single year would have said
     * the wrong thing — and `sortYear` treats an undated entry as unplaced,
     * which sends it to the bottom rather than pretending it's the oldest.
     */
    date: null,
    unlocked: true,
  },
];

/**
 * Tile outline per rarity, written out in full.
 *
 * Tailwind's scanner reads source as text and can't see a class name built by
 * concatenation — the same reason the deleted showcase kept its own strings
 * spelled out. Reusing the palette rather than new colours so the two pages
 * can't drift apart.
 */
export const rarityTile: Record<Rarity, string> = {
  core: "border-accent/60 text-accent",
  major: "border-nebula/70 text-nebula",
  side: "border-line text-muted",
};
