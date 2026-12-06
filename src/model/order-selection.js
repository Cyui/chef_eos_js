import { COrder } from "./invoice";

// Keep price snapshots distinct so adding current menu items cannot reprice old orders.
function productKey(product) {
  return JSON.stringify([
    product.id, product.name, product.price,
    (product.options || []).map(({ id, tag, diff }) => [id, tag, diff])
      .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))),
  ]);
}

export function mergeOrders(orders, additions) {
  const result = orders.map((order) => new COrder(order.id, order.product, order.quantity));
  for (const addition of additions) {
    if (!Number.isSafeInteger(addition.quantity) || addition.quantity <= 0) continue;
    const key = productKey(addition.product);
    const existing = result.find((order) => productKey(order.product) === key);
    if (existing) existing.quantity += addition.quantity;
    else result.push(new COrder(undefined, addition.product, addition.quantity));
  }
  return result;
}
