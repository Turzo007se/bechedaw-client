// Match a whole category only. Leave model, location and budget filters to Gemini.
export function priceCategory(question, categories) {
  const normalize = (text) =>
    text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();
  const query = normalize(question);
  if (!/\b(prices?|pricing|costs?|cheapest|priciest|compare)\b/.test(query))
    return;
  const subject = query
    .replace(
      /\b(please|compare|show|me|what|are|is|the|current|prices?|pricing|range|costs?|of|for|in|category|cheapest|priciest|and|lowest|highest|available)\b/g,
      " ",
    )
    .replace(/\s+/g, " ")
    .trim();
  return categories.find((category) => normalize(category.name) === subject);
}

export async function priceRange(category, request, cash) {
  const path = "/listings?category=" + encodeURIComponent(category._id);
  const [low, high] = await Promise.all(
    ["low", "high"].map((sort) => request(path + "&sort=" + sort)),
  );
  const first = low.items[0],
    last = high.items[0];
  if (!first || !last)
    return {
      category,
      items: [],
      reply: "No available listings in " + category.name + ".",
    };
  if (first._id === last._id)
    return {
      category,
      items: [first],
      reply:
        "Only one listing is available in " +
        category.name +
        ", at " +
        cash(first.price) +
        ".",
    };
  return {
    category,
    items: [first, last],
    reply:
      category.name +
      " ranges from " +
      cash(first.price) +
      " to " +
      cash(last.price) +
      ", a difference of " +
      cash(last.price - first.price) +
      ". Check condition and included accessories before buying.",
  };
}
