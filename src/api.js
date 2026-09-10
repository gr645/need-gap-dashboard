const DATA_URL = "../data.json";

export async function fetchReviews(onProgress = () => {}) {
  const response = await fetch(DATA_URL);

  if (!response.ok) {
    throw new Error(`Review data returned ${response.status}`);
  }

  const reviews = await response.json();
  onProgress({ loaded: reviews.length, total: reviews.length, page: 1, totalPages: 1 });

  return reviews;
}
