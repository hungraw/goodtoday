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

| You can | How |
|---|---|
| **Browse** | Scroll the list, or see one post at a time. No account needed. |
| **React** | Tap the face if a post made your day. Hold it for three more. |
| **Reply** | One line, anonymous. You get a colour for that post only. |
| **Post** | Words, a link, a photo or a video up to 30 seconds. |
| **Help** | Some posts link to something you can do, like learning CPR after a rescue story. |
| **Look around** | Tap a country, open a past day, or see the best of the week. |
| **Keep** | Save posts on your device, or share them as a link or a picture. |

## How it works

1. **Find.** Every five minutes it reads 2 of 84 sources: YouTube channels, news feeds and subreddits. Each one is read about every three and a half hours.
2. **Filter.** A word filter drops anything harmful. General news also needs a sign of something good.
3. **Read.** An AI reads every headline. It turns away bad news, politics, adverts and repeats, then scores the rest from 1 to 5.
4. **Build the day.** The best and newest stories fill up to 15 places. Then the feed ends until tomorrow.

### What keeps a day varied

| Rule | Limit |
|---|---|
| From one source | 2 posts |
| About animals | 2 posts |
| Without a video | 5 posts |
| From the United States | 5 posts |
| From any other country | 3 posts |

Good stories from a country the day doesn't have yet go first. The post with the most reactions opens the next day.

### What visitors send

- The same AI checks every post, reply and photo.
- Uploaded videos, unknown links and anything it is unsure about wait for a person at `/approve`.
- If the AI stops, visitors' posts wait and found stories rely on the word filter.

### Good to know

- The AI can be wrong, so an odd post can slip through.
- YouTube, TikTok and Instagram play inside the post. Instagram needs a tap to start.
- Every found post links to its source.

## Run it yourself

You need Node 22 or newer, and a Cloudflare login for the AI (`npx wrangler login`).

**1. Set it up**

```bash
npm install
echo 'APPROVE_KEY="choose-something-long"' > .dev.vars
npx wrangler d1 migrations apply goodtoday --local
npm run dev
```

**2. Fill the feed.** It starts empty at `http://localhost:4628`. Online, a timed job runs every minute. This plays 60 minutes of it at once:

```bash
for i in $(seq 60); do
  time=$((($(date +%s) + i * 60) * 1000))
  curl -s "http://localhost:4628/cdn-cgi/handler/scheduled?time=$time"
done
```

**3. Put it online.** Change `account_id` and the two ids in `wrangler.jsonc` to your own, then:

```bash
npm run deploy
```

It fits Cloudflare's free plan, including the AI.

| Also useful | What it does |
|---|---|
| `/approve` | See what is waiting, using your key |
| `npm test` | Run the tests |
| `npm run test:ai` | Try the real AI on 341 posts marked by hand. Uses a good part of the day's free allowance |
| `MONID_KEY` | Optional. Reads the subreddits through [Monid](https://monid.ai), about $0.03 a day |

TikTok doesn't play on localhost, only on a public address.

### Where things are

| Path | What is there |
|---|---|
| `src/find.js` | Sources, word filter, countries |
| `src/editor.js` | What the AI is asked |
| `src/turn.js` | "Do something like this" links |
| `src/unfurl.js` | Link previews, and the video inside an article |
| `src/worker.js` | Pages, reactions, uploads, approval, timed jobs |
| `public/` | The page itself |
| `pages/` | Passes visits from goodtoday.pages.dev to the server |

## Licence

[MIT](LICENSE) for the code. Posts, pictures and videos belong to their publishers.

Built with [Mistral Small 3.1](https://developers.cloudflare.com/workers-ai/models/mistral-small-3.1-24b-instruct/) on Cloudflare (Llama 4 Scout as backup), [Onest](https://fonts.google.com/specimen/Onest) (OFL) and [Mediabunny](https://mediabunny.dev) (MPL 2.0).
