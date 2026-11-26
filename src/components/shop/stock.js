export function stockInfo(stock) {
    if (stock <= 0)
        return { text: "Épuisé", tone: "danger" };
    if (stock <= 10)
        return { text: `Plus que ${stock} en stock`, tone: "gold" };
    return { text: "En stock", tone: "success" };
}
