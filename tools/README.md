# Site generator and checks

www.crmflowlab.com is plain static HTML served by Cloudflare Pages from the repository root, plus two small Pages Functions. There is **no build step on deploy**: the generated files are committed. This folder writes those files and tests them. The site answers 404 for anything under `/tools`.

## Change something

```sh
cd tools
npm install
npm run build      # rewrites the HTML, sitemap.xml, llms.txt and captions
npm run verify     # build, lint, type-check, unit tests
npm run e2e        # browser tests: forms, menu, accessibility, layouts
npm run serve      # preview at http://localhost:8788
```

| To change | Edit |
| --- | --- |
| Email, phone, address, social links, booking link, response time | `site.config.mjs` |
| Page copy | `pages/*.mjs` |
| Phone, ticket and queue mockups | `lib/mockups.mjs` |
| Design | `../css/site.css` |
| Old-address redirects | `../functions/_middleware.js` |
| Share cards, video covers, icons | `npm run images` after a design change |

In `site.config.mjs`, `TODO` shows a marked placeholder on the page and `null` hides the item. `npm run launch-check` lists whatever is still open.

## Prices

Plans live in `lib/pricing.mjs`, and what each one covers is listed against the nine stages in `lib/stages.mjs`. Change a number there and the Services page, home page FAQ, structured data and `llms.txt` all follow after `npm run build`.

## Add a guide

1. Add an entry to `guides` in `pages/resources.mjs`: `slug`, `og`, `title`, `seoTitle` (under 60 characters), `description` (under 160), `summary`, `sources`, `answer` (40 to 60 words), `body` (question-style `h2`s, each with an `id`) and `published`.
2. Run `npm run images` for its share card, then `npm run verify` and `npm run e2e`.

The Resources page, sitemap, `llms.txt`, contents list, article markup and "Keep reading" links follow by themselves.

## Videos

`videos/crm-flow-lab-full-system.mp4` was supplied by the owner. Its cover, `images/video/full-system-cover.jpg`, is a frame from the same file. It has captions in the picture, so it gets no caption track (`captions: null` in `site.config.mjs`). If a version without them ever replaces it, set `captions` to `captions/crm-flow-lab-full-system.en.vtt` and check the `system` times in `video/timings.json`. On 27 December 2026 two things in his file were corrected on request: the Calls card says “Missed calls get a text back in seconds” (it said “Answered, or recovered instantly”, which the service doesn’t do), and card text no longer shows before its card. A new export from him needs the same two fixes.

The other two (`demo` and `services`) are drawn from the same mockups the pages use:

- `video/scripts.json`: the spoken lines and the pause after each one
- `video/voice.py`: narration (Kokoro, offline, free) and exact line times
- `video/film.mjs`: the picture. Add `--stills 3,12.5` to check moments before a full render
- `video/sound.py`: phone ring, message pops and a quiet pad, all synthesized
- `video/make.sh <model folder> <work folder> [names]`: does everything, for the names you list

Every video starts by itself, muted, when it comes on screen, and shows a "Turn on sound" button. Browsers do not allow autoplay with sound. See `js/site.js`.

To use your own recording instead, save it over the file (for example `videos/crm-flow-lab-demo.mp4`) (under 25 MB, fast-start), then run `npm run build`. Vertical or landscape layout switches by itself, and captions are spread across the new length.

## Make the forms deliver

Both forms post to `functions/api/lead.js`. In Cloudflare Pages, under Settings > Environment variables, set one or both of these for Production and Preview, then redeploy:

- **Google Sheet and Gmail (recommended):** follow the four steps at the top of `lead-inbox.gs`, then set `LEAD_WEBHOOK_URL`
- **Email service:** `RESEND_API_KEY` and `LEAD_TO_EMAIL` (optional `LEAD_FROM_EMAIL` once your domain is verified with Resend)
- **Any other webhook:** `LEAD_WEBHOOK_URL` (optional `LEAD_WEBHOOK_SECRET`), for n8n, Zapier, Make, a CRM or a spreadsheet

Until one is set, the forms say the request didn't go through and offer a pre-filled email. They never show a false success.
