import ActivityFeed, { MAX_ROWS } from "@/components/ActivityFeed";
import AutoRefresh from "@/components/AutoRefresh";
import BoardedUp from "@/components/BoardedUp";
import Experience from "@/components/Experience";
import FavoriteGame from "@/components/FavoriteGame";
import ProfileHeader from "@/components/ProfileHeader";
import ProfileView from "@/components/ProfileView";
import SimpleProfile from "@/components/SimpleProfile";
import SiteNav from "@/components/SiteNav";
import Sidebar from "@/components/Sidebar";
import Comments from "@/components/Comments";
import { ViewModeProvider } from "@/components/ViewMode";

// Parked, and swapped for Comments. Everything works — the route, the store,
// the flying emoji — it's just not what's wanted on the page right now.
// Uncomment this and the tag below to bring it back; the Upstash env vars are
// still what decides whether it renders at all.
// import Reactions from "@/components/Reactions";

import Exy from "@/components/Exy";

import { getDevEvalStats } from "@/lib/deveval";
import { getSteamPlaytime } from "@/lib/steam";
import { getRecentTracks } from "@/lib/spotify";
import {
  getContributions,
  getGitHubSnapshot,
  getFeaturedRepos,
  getRecentRepos,
  getLanguages,
  getLastPush,
  getDiscussionComments,
} from "@/lib/github";
import { jsonLdScript, profileJsonLd } from "@/lib/seo";
import {
  githubUsername,
  featuredRepos,
  privacyScreen,
  giscus,
  siteRepoSlug,
  favoriteGame,
  steamId64,
} from "@/lib/profile-data";

/**
 * ISR window for the whole page.
 *
 * 60, down from 300, because two 300s windows stack: a fetch result can
 * already be five minutes old when the page rebuilds, and the HTML is then
 * served for another five. Measured against Spotify directly, that put a track
 * on the page roughly ten minutes after it played — and worse, the "9m ago"
 * beside it was computed at render, so the label understated the gap by
 * exactly the amount the page was stale. It read fresher than it was.
 *
 * The GitHub fetches keep their own 300 (`REVALIDATE_SECONDS`), so rebuilding
 * more often costs nothing there — a push is not time-sensitive the way a song
 * is. Only Spotify's fetches came down with this.
 */
export const revalidate = 60;

export default async function Home() {
  const [owner, repo] = siteRepoSlug.split("/");
  const [
    snapshot,
    deveval,
    contributions,
    featured,
    recent,
    languages,
    lastPush,
    commentCount,
    playtime,
    tracks,
  ] = await Promise.all([
    getGitHubSnapshot(githubUsername),
    getDevEvalStats(),
    getContributions(githubUsername),
    getFeaturedRepos(featuredRepos),
    // The GitHub block's own source: what he pushed to most recently, rather
    // than the curated list that still backs the Experience rows.
    getRecentRepos(MAX_ROWS),
    getLanguages(),
    getLastPush(),
    // The comments panel is a real GitHub Discussion, so the sidebar's
    // Comments row can finally be a number instead of an em-dash.
    getDiscussionComments(owner, repo, giscus.discussion),
    getSteamPlaytime(steamId64, favoriteGame.appId),
    getRecentTracks(),
  ]);

  /*
   * The profile page itself, as a value: it is rendered either on its own
   * (cover up) or as one branch of the view switch (cover down), and
   * naming it keeps those two from being two copies of the same tree.
   */
  const steam = (
    <>
      <SiteNav stats={snapshot.stats} />

      {/*
        Top padding is deliberately smaller than the bottom: `pt-3` against
        `pb-6`/`pb-8`. The nav is its own dark bar, so the column's top padding
        was stacking on the visual break the bar already makes and pushing the
        avatar down away from it. The bottom keeps the larger value — there's
        nothing under the column to break against.
      */}
      <main className="mx-auto w-full max-w-profile bg-hero px-3 pb-6 pt-3 sm:px-4 sm:pb-8 sm:pt-4">
        <ProfileHeader stats={snapshot.stats} />

        {/*
          Steam's main/sidebar split, restored. It was flattened to a single
          column and that was the wrong reading — what Bradley wanted contained
          in one column is the *page*, which the centred `max-w-profile` block
          above already does. The two columns live inside it.

          ~649 / 12 / ~325 at ≥lg; stacks below that. The gap is 12px, Steam's
          own `.profile_customization` margin, not the 16 it used to be.
        */}
        {/*
          The cover renders *instead of* the grid, not over it — see the note
          on `privacyScreen`. The grid below is untouched; flipping the flag
          brings it back exactly as it is.
        */}
        {privacyScreen ? (
          <BoardedUp />
        ) : (
          <div className="mt-3 grid gap-3 lg:grid-cols-[2fr_1fr]">
            <div className="flex min-w-0 flex-col gap-3">
              {/*
              Order: Activity, Experience, Favorite Project. Activity leads
              because what he's working on now reads before where he's been,
              and Favorite Project sits last as the closing note rather than
              the opening one.
            */}
              <ActivityFeed
                snapshot={snapshot}
                featured={featured}
                recent={recent}
                tracks={tracks}
              />
              <Experience featured={featured} />
              <FavoriteGame playtime={playtime} />
              {/* The panel a visitor contributes to, last in the column so it
                  reads as the end of the page rather than an interruption in
                  it. Reactions is parked above; this is the swap. */}
              {/* <Reactions /> */}
              <Comments />
            </div>

            <Sidebar
              snapshot={snapshot}
              deveval={deveval}
              contributions={contributions}
              languages={languages}
              lastPush={lastPush}
              commentCount={commentCount}
            />
          </div>
        )}

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 text-[13px] text-muted/70">
          <span>
            Layout inspired by Steam profiles. Not affiliated with Valve.
          </span>
        </footer>

        {/*
          Matches the page's own ISR window, not GitHub's — this is what makes
          a tab left open actually pick the new page up, so it has to fire as
          often as the page can change.
        */}
        <AutoRefresh intervalSeconds={revalidate} />

        {/* Sits outside the column on purpose — he walks the whole viewport,
            not just the centred block. */}
        <Exy />
      </main>
    </>
  );

  return (
    <>
      {/*
        Structured data: `ProfilePage` wrapping a `Person`, so a search engine
        can resolve "Bradley Tsou" as an entity and attach the GitHub,
        LinkedIn, Devpost and Steam accounts to the same one. Every field is
        derived from `profile-data` — see `lib/seo.ts`, which is also why
        there is nothing to keep in sync here.

        **Only when the cover is down.** With `privacyScreen` on, the grid
        below is replaced by a hoarding, and telling a crawler this is a
        profile page would be describing content the page isn't serving. It
        is the same call the DevEval block and Reactions make: say nothing
        rather than claim something.

        `<script>` in the body rather than the head on purpose — JSON-LD is
        valid in either, and this is the one page that has it, so it belongs
        with the page rather than in a layout that renders on all three.
      */}
      {!privacyScreen && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(profileJsonLd()) }}
        />
      )}

      {/*
        Two home pages, one route.

        **The plain page is the default now**, and the switch — labelled
        "steam" — turns the dense profile on. Both are true about him; this
        is only which one a visitor meets first. See `SimpleProfile` and
        `ViewMode`.
        Both trees are built here on the server and `ProfileView` mounts one,
        so the switch costs a client boundary and no duplicated markup.

        **The cover wins.** With `privacyScreen` on there is no switch at all,
        because the simplistic view renders the same content in a different
        shape and would otherwise be a way straight past the hoarding — the
        same mistake as covering the grid with an overlay instead of replacing
        it. `ProfileHeader` drops the control for the same reason.
      */}
      {privacyScreen ? (
        steam
      ) : (
        <ViewModeProvider>
          <ProfileView
            steam={steam}
            simple={<SimpleProfile stats={snapshot.stats} />}
          />
        </ViewModeProvider>
      )}
    </>
  );
}
