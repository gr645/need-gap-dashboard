const API_URL = "https://mosaicfellowship.in/api/data/npd/reviews";
const PAGE_SIZE = 100;

export async function fetchReviews(onProgress = () => {}) {
  const firstPage = await fetchPage(1);
  const totalPages = firstPage.pagination.total_pages;
  const reviews = [...firstPage.data];

  onProgress({
    loaded: reviews.length,
    total: firstPage.pagination.total,
    page: 1,
    totalPages,
  });

  for (let page = 2; page <= totalPages; page += 1) {
    const response = await fetchPage(page);
    reviews.push(...response.data);
    onProgress({
      loaded: reviews.length,
      total: response.pagination.total,
      page,
      totalPages,
    });
  }

  return reviews;
}

async function fetchPage(page) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(PAGE_SIZE),
  });
  const response = await fetch(`${API_URL}?${params}`);

  if (!response.ok) {
    throw new Error(`Review API returned ${response.status}`);
  }

  return response.json();
}
