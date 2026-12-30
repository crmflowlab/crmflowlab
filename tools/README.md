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

Plans live in `lib/pricing.mjs`, and what each one covers is listed against the ten steps in `lib/stages.mjs`. Change a number there and the Services page, home page FAQ, structured data and `llms.txt` all follow after `npm run build`.

## Add a guide

1. Add an entry to `guides` in `pages/resources.mjs`: `slug`, `og`, `title`, `seoTitle` (under 60 characters), `description` (under 160), `summary`, `sources`, `answer` (40 to 60 words), `body` (question-style `h2`s, each with an `id`) and `published`.
2. Run `npm run images` for its share card, then `npm run verify` and `npm run e2e`.

The Resources page, sitemap, `llms.txt`, contents list, article markup and "Keep reading" links follow by themselves.

## Videos

The home page shows `whole` (`videos/crm-flow-lab-whole-business-automation.mp4`), supplied by the owner and used exactly as delivered. Its captions are in the picture near the bottom, so its controls sit in a bar below it (`.video-bar`). Its cover is a frame from the film until the owner’s own cover replaces `images/video/whole-business-automation-cover.jpg`.

The How it works page shows `demo`, labelled as step 5 of 10. It is drawn from the same mockups the pages use:

- `video/scripts.json`: the spoken lines and the pause after each one
- `video/voice.py`: narration (Kokoro, offline, free) and exact line times
- `video/film.mjs`: the picture. Add `--stills 3,12.5` to check moments before a full render
- `video/sound.py`: phone ring, message pops and a quiet pad, all synthesized
- `video/make.sh <model folder> <work folder> [names]`: does everything, for the names you list

`videos/crm-flow-lab-full-system.mp4` (supplied by the owner) and `videos/crm-flow-lab-services.mp4` came off the site on 30 December 2026. Both open with a missed call, and the first one calls the product a "follow-up system". No page links to them. To show a new film, add it to `videos` in `site.config.mjs` and place it with `videoSection` and `videoSchema`.

Every video starts by itself, muted, when it comes on screen, and shows a "Turn on sound" button. Browsers do not allow autoplay with sound. See `js/site.js`.

To use your own recording instead, save it over the file (for example `videos/crm-flow-lab-demo.mp4`) (under 25 MB, fast-start), then run `npm run build`. Vertical or landscape layout switches by itself, and captions are spread across the new length.

## Make the forms deliver

Both forms post to `functions/api/lead.js`. In Cloudflare Pages, under Settings > Environment variables, set one or both of these for Production and Preview, then redeploy:

- **Google Sheet and Gmail (recommended):** follow the four steps at the top of `lead-inbox.gs`, then set `LEAD_WEBHOOK_URL`
- **Email service:** `RESEND_API_KEY` and `LEAD_TO_EMAIL` (optional `LEAD_FROM_EMAIL` once your domain is verified with Resend)
- **Any other webhook:** `LEAD_WEBHOOK_URL` (optional `LEAD_WEBHOOK_SECRET`), for n8n, Zapier, Make, a CRM or a spreadsheet

Until one is set, the forms say the request didn't go through and offer a pre-filled email. They never show a false success.
