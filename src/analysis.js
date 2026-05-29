const NEED_LABELS = {
  allergen_labeling: "Allergen labeling",
  combination_guidance: "Routine and combination guidance",
  dosage_clarity: "Dosage clarity",
  efficacy_questions: "Efficacy proof",
  ingredient_transparency: "Ingredient transparency",
  packaging_sustainability: "Sustainable packaging",
  personalization_demand: "Personalized product matching",
  result_tracking: "Progress tracking",
  skin_type_mismatch: "Skin-type fit",
  travel_size_demand: "Travel-friendly format",
  vegan_certification: "Vegan certification",
};

const PRODUCT_MAP = {
  allergen_labeling: "a clearly labeled allergen-safe supplement line",
  combination_guidance: "a guided routine builder with compatible product bundles",
  dosage_clarity: "a dose-transparent daily wellness product with clear usage guardrails",
  efficacy_questions: "a clinically backed product with visible claims evidence",
  ingredient_transparency: "a full-disclosure formulation with ingredient education",
  packaging_sustainability: "a refillable or low-plastic packaging format",
  personalization_demand: "a personalized skin and wellness diagnostic kit",
  result_tracking: "a product-plus-progress tracking companion",
  skin_type_mismatch: "a combination-skin-first skin care range",
  travel_size_demand: "a travel-ready mini format collection",
  vegan_certification: "a clearly certified vegan product line",
};

export function parseNeeds(value) {
  if (Array.isArray(value)) {
    return cleanNeeds(value);
  }

  if (!value || value === "[]") {
    return [];
  }

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? cleanNeeds(parsed) : [];
  } catch {
    return [];
  }
}

export function labelNeed(need) {
  return NEED_LABELS[need] ?? toTitleCase(need.replaceAll("_", " "));
}

export function productForNeed(need) {
  return PRODUCT_MAP[need] ?? `a product designed around ${labelNeed(need).toLowerCase()}`;
}

export function analyzeReviews(reviews) {
  const needMap = new Map();
  const lowRatingReviews = reviews.filter((review) => Number(review.rating) <= 2).length;
  const verifiedReviews = reviews.filter((review) => Number(review.verified_purchase) === 1).length;

  for (const review of reviews) {
    const needs = parseNeeds(review.detected_unmet_needs);

    for (const need of needs) {
      if (!needMap.has(need)) {
        needMap.set(need, {
          id: need,
          label: labelNeed(need),
          mentions: 0,
          ratingTotal: 0,
          helpfulTotal: 0,
          verifiedMentions: 0,
          brands: new Map(),
          categories: new Map(),
          reviews: [],
        });
      }

      const entry = needMap.get(need);
      const rating = Number(review.rating);
      const helpfulVotes = Number(review.helpful_votes);

      entry.mentions += 1;
      entry.ratingTotal += rating;
      entry.helpfulTotal += helpfulVotes;
      entry.verifiedMentions += Number(review.verified_purchase) === 1 ? 1 : 0;
      entry.brands.set(
        review.competitor_brand,
        (entry.brands.get(review.competitor_brand) ?? 0) + 1,
      );
      entry.categories.set(
        review.competitor_category,
        (entry.categories.get(review.competitor_category) ?? 0) + 1,
      );
      entry.reviews.push(review);
    }
  }

  const needs = Array.from(needMap.values()).map((entry) => {
    const averageRating = entry.ratingTotal / entry.mentions;
    const averageHelpfulVotes = entry.helpfulTotal / entry.mentions;
    const frustrationIndex = (6 - averageRating) / 5;
    const helpfulnessIndex = 1 + Math.log1p(averageHelpfulVotes) / 5;
    const verificationIndex = 1 + entry.verifiedMentions / entry.mentions / 10;
    const opportunityScore = entry.mentions * frustrationIndex * helpfulnessIndex * verificationIndex;

    return {
      ...entry,
      averageRating,
      averageHelpfulVotes,
      opportunityScore,
      brandBreakdown: sortMap(entry.brands),
      categoryBreakdown: sortMap(entry.categories),
      reviews: entry.reviews
        .toSorted((a, b) => {
          const ratingDelta = Number(a.rating) - Number(b.rating);
          return ratingDelta || Number(b.helpful_votes) - Number(a.helpful_votes);
        })
        .slice(0, 5),
    };
  });

  needs.sort((a, b) => b.opportunityScore - a.opportunityScore);

  return {
    needs,
    summary: {
      reviewCount: reviews.length,
      needCount: needs.length,
      lowRatingShare: reviews.length ? lowRatingReviews / reviews.length : 0,
      verifiedShare: reviews.length ? verifiedReviews / reviews.length : 0,
    },
  };
}

function sortMap(map) {
  return Array.from(map.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

function cleanNeeds(needs) {
  return needs
    .map((need) => String(need).trim())
    .filter(Boolean);
}

function toTitleCase(value) {
  return value.replace(/\b\w/g, (letter) => letter.toUpperCase());
}
