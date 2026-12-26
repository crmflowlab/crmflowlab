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

## Add the demo video

1. Save it as `videos/crm-flow-lab-demo.mp4` in the repository root. Keep it under 25 MB (a Cloudflare Pages limit) and fast-start: `ffmpeg -i in.mp4 -c copy -movflags +faststart out.mp4`.
2. Set `video.uploadDate` in `site.config.mjs`.
3. Run `npm run build`. The player, vertical or landscape layout, caption timing and VideoObject schema all switch on by themselves.

Caption timing is estimated from the transcript and the length of the video. Watch it once and adjust `captions/crm-flow-lab-demo.en.vtt` if a line is early or late. A rebuild overwrites that file, so edit it last.

## Make the forms deliver

Both forms post to `functions/api/lead.js`. In Cloudflare Pages, under Settings > Environment variables, set one or both of these for Production and Preview, then redeploy:

- **Email:** `RESEND_API_KEY` and `LEAD_TO_EMAIL` (optional `LEAD_FROM_EMAIL` once your domain is verified with Resend)
- **Webhook:** `LEAD_WEBHOOK_URL` (optional `LEAD_WEBHOOK_SECRET`), for n8n, Zapier, Make, a CRM or a spreadsheet

Until one is set, the forms say the request didn't go through and offer a pre-filled email. They never show a false success.
