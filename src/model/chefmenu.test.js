import { it, expect } from "vitest";
import { menuFromObject, groupMenuProducts } from "./chefmenu";

it("loads legacy menus without adding a group field and retains optional single groups", () => {
  const data = { products: [
    { id: "old", name: "舊品項", price: 100 },
    { id: "new", name: "新品項", price: 200, group: "肉類" },
  ], options: [] };
  const menu = menuFromObject(data);
  expect(menu.products[0]).not.toHaveProperty("group");
  expect(menu.products[1].group).toBe("肉類");
  expect(JSON.parse(JSON.stringify(menu))).toEqual(data);
});

it("groups once per product in menu order, placing ungrouped items last", () => {
  const products = [
    { id: "a" }, { id: "b", group: "肉類" }, { id: "c", group: " 海鮮 " },
    { id: "d", group: "肉類" }, { id: "e", group: "  " },
  ];
  expect(groupMenuProducts(products).map(({ name, products }) => [name, products.map(({ id }) => id)]))
    .toEqual([["肉類", ["b", "d"]], ["海鮮", ["c"]], [null, ["a", "e"]]]);
  expect(products.map(({ id }) => id)).toEqual(["a", "b", "c", "d", "e"]);
});

it("handles arbitrary group names without conflating a named group and ungrouped items", () => {
  expect(groupMenuProducts([{ group: "__proto__" }, { group: "未分類" }, {}]).map(({ name }) => name))
    .toEqual(["__proto__", "未分類", null]);
});
