<br>

<h1 align="center">goodtoday</h1>

<p align="center">A social feed that only carries good things, and ends every day.</p>

<p align="center">
<a href="LICENSE"><img src="https://img.shields.io/github/license/hungraw/goodtoday" alt="Licence"></a>
<a href="https://goodtoday.pages.dev"><img src="https://img.shields.io/badge/open-goodtoday.pages.dev-ffd84d" alt="Open the app"></a>
<a href="https://poidh.xyz/base/bounty/1627"><img src="https://img.shields.io/badge/poidh-bounty%20%231627-14181d" alt="poidh bounty 1627"></a>
</p>

<p align="center"><a href="https://goodtoday.pages.dev"><b>Open the app</b></a> · <a href="#how-it-works">How it works</a> · <a href="#run-it-yourself">Run it yourself</a></p>

<br>

<p align="center"><img src=".github/cover.jpg" alt="The feed on a computer, with a video post and the box for adding your own" width="880"></p>

<p align="center">
<img src=".github/phone-video.jpg" alt="One post at a time on a phone" width="280">
<img src=".github/phone-tiktok.jpg" alt="A TikTok playing inside a post" width="280">
<img src=".github/phone-end.jpg" alt="The end of the day" width="280">
</p>

## Use it

- Scroll the list, or switch to one post at a time.
- Tap the face if a post made your day. Hold it, or hover, for three more reactions.
- Reply in one line. Nobody has an account; each replier gets a colour for that post only.
- Some stories have a "Do something like this" link under them: learn CPR after a rescue, record wildlife near you after a turtle release.
- Add something good you saw: words, a link, a photo or a video up to 30 seconds. It appears after a check.
- Tap a country to see only its posts, or "See another day" at the end for past days.
- Save a post with the bookmark, and find it again under the bookmark at the top. Saved posts stay on your device.
- Share a post as a link, on X or as a picture. Best of the week has the seven most-reacted posts from the last seven days.

## How it works

- **Finding posts.** A job runs every minute and does one small thing at a time, which keeps it inside the free plan's computing limit. Every five minutes it reads 2 of 76 YouTube channels, news feeds and subreddits, so each is read about every three hours. Subreddits come through [Monid](https://monid.ai), which costs about $0.03 a day, and are skipped without a `MONID_KEY`. The approval page lists any that stop answering.
- **Choosing them.** General news channels need a sign of something good and no sign of harm. Good-news publishers only need the second.
- **Reading them.** An AI ([Mistral Small 3.1](https://developers.cloudflare.com/workers-ai/models/mistral-small-3.1-24b-instruct/) on Cloudflare, with Llama 4 Scout as a backup) then reads every headline and turns away bad news, politics, adverts and repeats of a story already in the feed.
- **Checking visitors.** The same AI reads posts, replies and photos from visitors. Videos, links to sites it doesn't know and anything it is unsure about wait for a person at `/approve`, which also lists what it turned away and why.
- **If the AI stops.** Visitors' posts wait, and found stories go by the word filter alone.
- **Mixing them.** A day holds up to 15 found posts: at most 2 per source, 2 about animals, 5 without a video, 5 from the United States and 3 from any other country. The AI gives each story 1 to 5 for how much it would lift someone's day, and higher and newer ones go first. A 4 or 5 has a week to find a place, a 3 has a few days. Good stories from a country the day doesn't have yet jump ahead. Lower or older ones, up to two weeks, only fill gaps. The most-reacted post opens the next day.
- **Playing videos.** YouTube, TikTok and Instagram play inside the post through their own players. If an article is built around a video, or links to one with a matching title, the feed plays that video.
- **Keeping it light.** There is no framework or build step. Players load one post ahead and only once scrolling has stopped.

The AI can be wrong, so an odd post can still slip through. Instagram reels need a tap to start, because Instagram offers no way to start them.

## Run it yourself

You need Node 22 or newer.

```bash
npm install
echo 'APPROVE_KEY="choose-something-long"' > .dev.vars
npx wrangler d1 migrations apply goodtoday --local
npm run dev
```

Open `http://localhost:4628`. The feed starts empty; each call below reads two sources:

```bash
curl "http://localhost:4628/cdn-cgi/handler/scheduled"
```

The AI needs a Cloudflare login, even locally (`npx wrangler login`). See what waits at `/approve` with your key. TikTok refuses to play on localhost but works on a public address. `npm run test:ai` asks the real AI about 341 posts marked by hand, which uses a good part of the day's free allowance. `npm test` runs the tests.

To put it online, change `account_id` and the two ids in `wrangler.jsonc` to your own, then `npm run deploy`. It fits Cloudflare's free plan, including the AI.

| Path | What is there |
|---|---|
| `src/find.js` | Sources, the word filter, countries, feed reading |
| `src/turn.js` | The "Do something like this" links and which stories get them |
| `src/editor.js` | What the AI is asked, and how its answers are read |
| `src/unfurl.js` | Link previews and finding the video in an article |
| `src/worker.js` | Pages, reactions, replies, uploads, approval, the timed job |
| `public/` | The page itself; `card.js` draws the share picture |
| `pages/` | Hands visits to goodtoday.pages.dev on to the server |

## Licence

[MIT](LICENSE). Posts, pictures and videos belong to their publishers, and every found post links to its source. Font: [Onest](https://fonts.google.com/specimen/Onest), OFL. Video shrinking: [Mediabunny](https://mediabunny.dev), MPL 2.0.
