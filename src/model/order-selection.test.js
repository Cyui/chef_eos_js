import { it, expect } from "vitest";
import { COrder, CProduct, COption } from "./invoice";
import { mergeOrders } from "./order-selection";

it("merges matching products without mutating the original draft and normalizes empty options", () => {
  const original = [new COrder("existing", new CProduct("p", "餐點", 100, []), 9)];
  const result = mergeOrders(original, [{ product: new CProduct("p", "餐點", 100), quantity: 3 }]);
  expect(result).toHaveLength(1);
  expect(result[0].id).toBe("existing");
  expect(result[0].quantity).toBe(12);
  expect(result[0].subtotal).toBe(1200);
  expect(original[0].quantity).toBe(9);
});

it("merges the same specification but preserves different specifications and price snapshots", () => {
  const large = new CProduct("p", "餐點", 100, [new COption("large", "大份", 20)]);
  const result = mergeOrders([new COrder("large-row", large, 2)], [
    { product: large, quantity: 3 },
    { product: new CProduct("p", "餐點", 100), quantity: 1 },
    { product: new CProduct("p", "餐點", 110, [new COption("large", "大份", 20)]), quantity: 1 },
  ]);
  expect(result.map((item) => item.quantity)).toEqual([5, 1, 1]);
  expect(result.map((item) => item.subtotal)).toEqual([600, 100, 130]);
});
