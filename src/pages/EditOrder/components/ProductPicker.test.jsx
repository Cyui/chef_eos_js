import * as React from "react";
import { afterEach, it, expect, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import ProductPicker from "./ProductPicker";
afterEach(cleanup);

it("keeps the legacy flat list when no products have a group", () => {
  render(<ProductPicker menu={{ products: [{ id: "old", name: "舊品項", price: 100 }], options: [] }} onConfirm={vi.fn()} onCancel={vi.fn()} />);
  expect(screen.getByLabelText("選取 舊品項")).toBeInTheDocument();
  expect(screen.queryByRole("heading", { level: 2 })).not.toBeInTheDocument();
  expect(screen.queryByText(/未分類/)).not.toBeInTheDocument();
});

it("preserves selected products, quantities, and specifications across group collapse and adds no group metadata to orders", async () => {
  const confirm = vi.fn();
  render(<ProductPicker menu={{ products: [
    { id: "p", name: "元蹄", price: 700, group: "肉類" },
    { id: "s", name: "魚", price: 500, group: "海鮮" },
    { id: "old", name: "舊品項", price: 100 },
  ], options: [{ option: { id: "frozen", tag: "冷凍", diff: -50 }, valid: ["p"] }] }} onConfirm={confirm} onCancel={vi.fn()} />);
  expect(screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent))
    .toEqual(["肉類（1 項）", "海鮮（1 項）", "未分類（1 項）"]);
  fireEvent.click(screen.getByLabelText("選取 元蹄"));
  fireEvent.click(screen.getByRole("button", { name: "增加 元蹄 數量" }));
  fireEvent.click(screen.getByRole("button", { name: "元蹄 規格" }));
  fireEvent.mouseDown(screen.getByRole("combobox", { name: "規格與加價" }));
  fireEvent.click(await screen.findByRole("option", { name: "冷凍（-50）" }));
  const groupButton = screen.getByRole("button", { name: "肉類（1 項）" });
  fireEvent.click(groupButton);
  expect(groupButton).toHaveAttribute("aria-expanded", "false");
  // Confirming while a category is collapsed must still include its selected items.
  fireEvent.click(screen.getByRole("button", { name: "確定加入（1 項）" }));
  expect(confirm).toHaveBeenCalledTimes(1);
  const [addition] = confirm.mock.calls[0][0];
  expect(addition.quantity).toBe(1);
  expect(addition.product.finalprice).toBe(650);
  expect(addition.product.options[0].id).toBe("frozen");
  expect(addition.product).not.toHaveProperty("group");
  fireEvent.click(groupButton);
  expect(screen.getByLabelText("選取 元蹄")).toBeChecked();
  expect(screen.getByLabelText("元蹄 數量")).toHaveValue("1");
});
