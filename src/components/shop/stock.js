export function stockInfo(stock) {
  if (stock <= 0) return { text: "Out of Stock", tone: "danger" };
  if (stock <= 10) return { text: `Only ${stock} left`, tone: "gold" };
  return { text: "In Stock", tone: "success" };
}
