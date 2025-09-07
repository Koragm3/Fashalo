// Group array of duplicated products into { ...item, quantity }
export function groupCartItems(cart) {
  const map = new Map();
  for (const item of cart) {
    const row = map.get(item.id);
    if (row) row.quantity += 1;
    else map.set(item.id, { ...item, quantity: 1 });
  }
  return Array.from(map.values());
}

export function cartTotals(grouped) {
  const subtotal = grouped.reduce((s, it) => s + it.price * it.quantity, 0);
  // extend here later (VAT, shipping, promo)
  return { subtotal, total: subtotal };
}
