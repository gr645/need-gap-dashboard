# Need-Gap Opportunity Dashboard

A static, openly accessible dashboard for ranking unmet consumer needs from Indian D2C competitor reviews.

## What it does

- Fetches all review pages from the Mosaic Fellowship API.
- Parses tagged unmet needs from each review.
- Scores every need by opportunity size:
  - frequency of mentions
  - customer frustration from low ratings
  - validation from helpful votes
  - verified-purchase support
- Shows the top product opportunity, competitor brand exposure, and representative review evidence.

## Scoring model

```text
opportunity score =
mentions x frustration index x helpfulness index x verification index
```

The frustration index rises when average rating is low. The helpfulness index uses a log transform so very large helpful-vote counts matter without overpowering frequency. Verified purchases add a small confidence lift.

## Run locally

Because this is a static ES module app, use any local static server:

```bash
npx serve .
```

Then open the local URL shown in the terminal.

## Deploy

Deploy the repo as a static site on Vercel, Netlify, or Cloudflare Pages. No build command is required.

## Files

- `index.html` - dashboard structure
- `styles.css` - responsive visual design
- `src/api.js` - paginated API loading
- `src/analysis.js` - parsing, scoring, and recommendation logic
- `src/app.js` - state, filtering, and rendering
