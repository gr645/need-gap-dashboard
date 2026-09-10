# Submission Write-Up

I built a static need-gap analysis dashboard that fetches 6,000 competitor reviews from the Mosaic Fellowship API, parses the unmet-need tags, and ranks each need by opportunity size. The scoring model combines three signals the CPO cares about: how often a need appears, how frustrated customers are when they mention it, and whether other shoppers validate the complaint through helpful votes. I also add a small confidence lift for verified purchases.

The dashboard loads all paginated API rows client-side, so it can be deployed as a fast public site on Vercel, Netlify, or Cloudflare Pages with no backend or login. The CPO can filter by competitor brand, category, and helpful-vote threshold, then inspect the ranked needs, affected brands, and representative reviews behind the recommendation.

The key finding is whichever need ranks first after the live dataset loads. The app turns that top need into a concrete product recommendation, such as a personalized diagnostic kit, clearer ingredient-transparency product, sustainable packaging format, or combination-skin-first range. It also explains why the opportunity matters using mention volume, average rating, helpful votes, and the brands where the pain is most concentrated.

My recommendation is to prioritize the highest-scoring need rather than the most frequent tag alone. Frequency shows scale, but low ratings reveal pain intensity and helpful votes show that other shoppers recognize the same issue. For R&D, this makes the top-ranked need a stronger first bet because it is both widespread and commercially meaningful.

Next, I would validate the winning concept with a lightweight landing-page test, compare conversion by need segment, and interview customers who left low-rated, high-helpfulness reviews to refine claims, packaging, and formulation requirements before launch.
