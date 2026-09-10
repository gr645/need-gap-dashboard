import { fetchReviews } from "./api.js";
import { analyzeReviews, productForNeed } from "./analysis.js";

const state = {
  reviews: [],
  analysis: null,
  selectedNeedId: null,
};

const elements = {
  loadStatus: document.querySelector("#loadStatus"),
  lastUpdated: document.querySelector("#lastUpdated"),
  recommendationTitle: document.querySelector("#recommendationTitle"),
  recommendationText: document.querySelector("#recommendationText"),
  topScore: document.querySelector("#topScore"),
  topMentions: document.querySelector("#topMentions"),
  topAvgRating: document.querySelector("#topAvgRating"),
  reviewCount: document.querySelector("#reviewCount"),
  needCount: document.querySelector("#needCount"),
  lowRatingShare: document.querySelector("#lowRatingShare"),
  verifiedShare: document.querySelector("#verifiedShare"),
  brandFilter: document.querySelector("#brandFilter"),
  categoryFilter: document.querySelector("#categoryFilter"),
  helpfulFilter: document.querySelector("#helpfulFilter"),
  helpfulValue: document.querySelector("#helpfulValue"),
  leaderboard: document.querySelector("#leaderboard"),
  brandBreakdown: document.querySelector("#brandBreakdown"),
  reviewExamples: document.querySelector("#reviewExamples"),
  rowTemplate: document.querySelector("#leaderboardRowTemplate"),
};

initialize();

async function initialize() {
  try {
    state.reviews = await fetchReviews(({ loaded, total, page, totalPages }) => {
      elements.loadStatus.textContent = `Loaded ${loaded.toLocaleString()} of ${total.toLocaleString()}`;
      elements.lastUpdated.textContent = `Page ${page} of ${totalPages}`;
    });
    elements.loadStatus.textContent = "Analysis ready";
    elements.lastUpdated.textContent = `Fetched ${new Date().toLocaleString()}`;
    hydrateFilters(state.reviews);
    recalculate();
    bindEvents();
  } catch (error) {
    elements.loadStatus.textContent = "Could not load reviews";
    elements.lastUpdated.textContent = error.message;
    elements.leaderboard.innerHTML = `<div class="empty-state">The review API could not be reached. Please refresh or try again later.</div>`;
  }
}

function bindEvents() {
  elements.brandFilter.addEventListener("change", () => {
    syncCategoryOptions();
    recalculate();
  });
  elements.categoryFilter.addEventListener("change", recalculate);
  elements.helpfulFilter.addEventListener("input", () => {
    elements.helpfulValue.textContent = elements.helpfulFilter.value;
    recalculate();
  });
}

function hydrateFilters(reviews) {
  addOptions(
    elements.brandFilter,
    uniqueSorted(reviews.map((review) => review.competitor_brand)),
  );
  syncCategoryOptions();
}

function recalculate() {
  const filteredReviews = state.reviews.filter((review) => {
    const brandMatch =
      elements.brandFilter.value === "all" ||
      review.competitor_brand === elements.brandFilter.value;
    const categoryMatch =
      elements.categoryFilter.value === "all" ||
      review.competitor_category === elements.categoryFilter.value;
    const helpfulMatch = Number(review.helpful_votes) >= Number(elements.helpfulFilter.value);
    return brandMatch && categoryMatch && helpfulMatch;
  });

  state.analysis = analyzeReviews(filteredReviews);
  state.selectedNeedId = state.analysis.needs[0]?.id ?? null;
  render();
}

function render() {
  renderSummary();
  renderRecommendation();
  renderLeaderboard();
  renderSelectedNeedDetails();
}

function renderSummary() {
  const { summary } = state.analysis;
  elements.reviewCount.textContent = summary.reviewCount.toLocaleString();
  elements.needCount.textContent = summary.needCount.toLocaleString();
  elements.lowRatingShare.textContent = formatPercent(summary.lowRatingShare);
  elements.verifiedShare.textContent = formatPercent(summary.verifiedShare);
}

function renderRecommendation() {
  const topNeed = state.analysis.needs[0];

  if (!topNeed) {
    const hasReviews = state.analysis.summary.reviewCount > 0;
    elements.recommendationTitle.textContent = hasReviews
      ? "No tagged need-gap found for this slice"
      : "No reviews match these filters";
    elements.recommendationText.textContent = hasReviews
      ? "This brand and category has reviews, but none with unmet-need tags after the current helpful-vote filter. Try lowering the helpful-vote threshold or choosing all categories."
      : "This brand and category combination is not present in the dataset. Choose another category or switch back to all categories.";
    elements.topScore.textContent = "0";
    elements.topMentions.textContent = "0";
    elements.topAvgRating.textContent = "N/A";
    return;
  }

  const leadingBrand = topNeed.brandBreakdown[0]?.name ?? "competitors";
  const leadingCategory = topNeed.categoryBreakdown[0]?.name ?? "the category";

  elements.recommendationTitle.textContent = `Launch ${productForNeed(topNeed.id)}`;
  elements.recommendationText.textContent = `${topNeed.label} is the largest need-gap: ${topNeed.mentions.toLocaleString()} mentions, ${topNeed.averageRating.toFixed(1)} average rating, and ${topNeed.averageHelpfulVotes.toFixed(0)} helpful votes per mention. The pain is most visible in ${leadingBrand} and ${leadingCategory}, making it a strong first R&D bet.`;
  elements.topScore.textContent = topNeed.opportunityScore.toFixed(0);
  elements.topMentions.textContent = topNeed.mentions.toLocaleString();
  elements.topAvgRating.textContent = topNeed.averageRating.toFixed(1);
}

function renderLeaderboard() {
  elements.leaderboard.replaceChildren();

  if (!state.analysis.needs.length) {
    elements.leaderboard.innerHTML = `<div class="empty-state">No ranked needs for the current filters.</div>`;
    return;
  }

  state.analysis.needs.slice(0, 12).forEach((need, index) => {
    const row = elements.rowTemplate.content.firstElementChild.cloneNode(true);
    row.classList.toggle("active", need.id === state.selectedNeedId);
    row.querySelector(".rank").textContent = index + 1;
    row.querySelector("strong").textContent = need.label;
    row.querySelector("small").textContent =
      `${need.mentions.toLocaleString()} mentions | ${need.averageRating.toFixed(1)} avg rating | ${need.averageHelpfulVotes.toFixed(0)} helpful votes`;
    row.querySelector(".need-score").textContent = need.opportunityScore.toFixed(0);
    row.addEventListener("click", () => {
      state.selectedNeedId = need.id;
      renderLeaderboard();
      renderSelectedNeedDetails();
    });
    elements.leaderboard.append(row);
  });
}

function renderSelectedNeedDetails() {
  const need = state.analysis.needs.find((item) => item.id === state.selectedNeedId);

  if (!need) {
    elements.brandBreakdown.innerHTML = `<div class="empty-state">No brand data available.</div>`;
    elements.reviewExamples.innerHTML = `<div class="empty-state">No review examples available.</div>`;
    return;
  }

  renderBars(need.brandBreakdown);
  renderReviews(need.reviews);
}

function renderBars(brands) {
  elements.brandBreakdown.replaceChildren();
  const maxCount = brands[0]?.count ?? 1;

  brands.slice(0, 8).forEach((brand) => {
    const item = document.createElement("div");
    item.className = "bar-item";
    item.innerHTML = `
      <div class="bar-label">
        <span>${brand.name}</span>
        <span>${brand.count.toLocaleString()}</span>
      </div>
      <div class="bar-track">
        <div class="bar-fill" style="width: ${(brand.count / maxCount) * 100}%"></div>
      </div>
    `;
    elements.brandBreakdown.append(item);
  });
}

function renderReviews(reviews) {
  elements.reviewExamples.replaceChildren();

  reviews.forEach((review) => {
    const card = document.createElement("article");
    card.className = "review-card";
    card.innerHTML = `
      <p>${review.review_text}</p>
      <div class="review-meta">
        ${review.competitor_brand} | ${review.product_reviewed} | ${review.rating} star | ${review.helpful_votes} helpful votes
      </div>
    `;
    elements.reviewExamples.append(card);
  });
}

function addOptions(select, values, allLabel = null) {
  if (allLabel) {
    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = allLabel;
    select.append(allOption);
  }

  values.forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.append(option);
  });
}

function syncCategoryOptions() {
  const currentValue = elements.categoryFilter.value;
  const selectedBrand = elements.brandFilter.value;
  const categorySource =
    selectedBrand === "all"
      ? state.reviews
      : state.reviews.filter((review) => review.competitor_brand === selectedBrand);
  const categories = uniqueSorted(categorySource.map((review) => review.competitor_category));

  elements.categoryFilter.replaceChildren();
  addOptions(elements.categoryFilter, categories, "All available categories");

  if (categories.includes(currentValue)) {
    elements.categoryFilter.value = currentValue;
  } else {
    elements.categoryFilter.value = "all";
  }
}

function uniqueSorted(values) {
  return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b));
}

function formatPercent(value) {
  return `${Math.round(value * 100)}%`;
}
