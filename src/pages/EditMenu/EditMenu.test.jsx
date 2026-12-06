import * as React from "react";
import { beforeEach, afterEach, it, expect, vi } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
const mock = vi.hoisted(() => ({ menu: null, save: vi.fn() }));
vi.mock("../../model/firebase", () => ({ get Menu() { return mock.menu; }, pushMenuToFirebase: mock.save }));
import EditMenu from "./index";
beforeEach(() => {
  vi.clearAllMocks(); mock.save.mockResolvedValue();
  mock.menu = { products: [
    { id: "old", name: "舊品項", price: 100 },
    { id: "new", name: "新品項", price: 200, group: "肉類" },
  ], options: [{ option: { id: "o", tag: "大份", diff: 20 }, valid: ["new"] }] };
});
afterEach(cleanup);

it("saves a single category per product while preserving names, prices, and options", async () => {
  render(<MemoryRouter><EditMenu /></MemoryRouter>);
  const inputs = screen.getAllByLabelText("分類名稱（選填）");
  expect(inputs.map((input) => input.value)).toEqual(["", "肉類"]);
  fireEvent.change(inputs[0], { target: { value: " 海鮮 " } });
  fireEvent.change(screen.getAllByLabelText("價格")[1], { target: { value: "250" } });
  expect(mock.menu.products[0]).not.toHaveProperty("group");
  fireEvent.click(screen.getByLabelText("submit"));
  await waitFor(() => expect(mock.save).toHaveBeenCalledTimes(1));
  const saved = JSON.parse(JSON.stringify(mock.save.mock.calls[0][0]));
  expect(saved.products).toEqual([
    { id: "old", name: "舊品項", price: 100, group: "海鮮" },
    { id: "new", name: "新品項", price: 250, group: "肉類" },
  ]);
  expect(saved.options).toEqual(mock.menu.options);
});

it("clears a group by omitting the field and does not add fields to legacy products", async () => {
  render(<MemoryRouter><EditMenu /></MemoryRouter>);
  fireEvent.change(screen.getAllByLabelText("分類名稱（選填）")[1], { target: { value: "" } });
  fireEvent.click(screen.getByLabelText("submit"));
  await waitFor(() => expect(mock.save).toHaveBeenCalledTimes(1));
  const products = mock.save.mock.calls[0][0].products;
  products.forEach((product) => expect(product).not.toHaveProperty("group"));
  expect(mock.menu.products[1].group).toBe("肉類");
});
