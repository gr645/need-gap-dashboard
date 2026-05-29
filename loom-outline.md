# Loom Walkthrough Outline

Target length: 3-5 minutes

## 1. Intro and problem

"Hi, I built a need-gap analysis dashboard for the R&D team. The goal is to identify what customers dislike about competitor products and turn repeated pain points into product opportunities."

## 2. Data and scoring

"The app fetches 6,000 reviews from the paginated API, 100 rows at a time. Each review has brand, category, product, rating, text, unmet-need tags, helpful votes, and verified-purchase status."

"I rank needs using an opportunity score: mentions multiplied by frustration, helpfulness, and a small verified-purchase confidence lift. This avoids choosing a need just because it appears often. A stronger opportunity is frequent, painful, and validated by other shoppers."

## 3. Dashboard tour

"At the top, the dashboard shows the recommended product to build first. This recommendation is generated from the highest-scoring unmet need in the current filter view."

"The filters let the CPO narrow the analysis by brand, category, or minimum helpful votes. The KPI row shows how many reviews and unique needs are currently included."

"The leaderboard ranks the biggest unmet needs. When I click a need, the right side shows which competitor brands are most affected and the review evidence behind the score."

## 4. Findings

"The main finding is the top-ranked need shown here. It matters because it has strong mention volume, low average ratings, and meaningful helpful-vote validation. That combination suggests customers are not just casually mentioning it; they are frustrated by it and other shoppers agree."

"The affected-brand chart tells R&D where the weakness is concentrated, which helps with positioning and competitor messaging."

## 5. Recommendation

"My recommendation is to pursue the product concept shown at the top of the dashboard first, then validate it with a quick landing-page test and interviews from the most frustrated review segments."

## 6. Close

"The site is deployed publicly, the code is in GitHub, and the app is static so it stays fast and accessible without login."
