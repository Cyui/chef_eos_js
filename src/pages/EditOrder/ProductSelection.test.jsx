import * as React from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import { MemoryRouter, Routes, Route, useNavigate } from "react-router-dom";

const mock = vi.hoisted(() => ({ invoices: [], save: vi.fn(), push: vi.fn() }));
vi.mock("../../model/firebase", () => ({
  get Invoices() { return mock.invoices; },
  LastInvoiceNO: 1,
  Menu: {
    products: [{ id: "p", name: "餐點", price: 100 }, { id: "s", name: "湯品", price: 50 }, { id: "d", name: "飲料", price: 20 }],
    options: [{ option: { id: "large", tag: "大份", diff: 20 }, valid: ["p"] }],
  },
  updateInvoiceToFirebase: mock.save,
  pushInvoiceToFirebase: mock.push,
}));
import { CInvoice, COrder, CProduct } from "../../model/invoice";
import EditOrder from "./index";

function HistoryButtons() {
  const navigate = useNavigate();
  return <><button onClick={() => navigate(-1)}>瀏覽器上一頁</button><button onClick={() => navigate(1)}>瀏覽器下一頁</button></>;
}
function openEditor(existing = true) {
  render(<MemoryRouter initialEntries={["/list", { pathname: "/edit", state: existing ? "invoice" : null }]} initialIndex={1}>
    <HistoryButtons />
    <Routes>
      <Route path="edit/*" element={<EditOrder />} />
      <Route path="list" element={<div>原始列表</div>} />
    </Routes>
  </MemoryRouter>);
}
beforeEach(() => {
  vi.clearAllMocks();
  const invoice = new CInvoice(); invoice.id = "invoice"; invoice.doc = "doc";
  invoice.orders = [new COrder("row", new CProduct("p", "餐點", 100), 9)];
  mock.invoices = [invoice]; mock.save.mockResolvedValue(); mock.push.mockResolvedValue();
});
afterEach(cleanup);

it("adds only checked positive quantities, merges above ten, and preserves the draft and return destination", async () => {
  openEditor();
  fireEvent.change(screen.getByLabelText("姓名"), { target: { value: "新姓名" } });
  fireEvent.change(screen.getByLabelText("折扣"), { target: { value: "30" } });
  fireEvent.change(screen.getByLabelText("訂金"), { target: { value: "50" } });
  fireEvent.click(screen.getByRole("button", { name: "新增品項" }));
  expect(screen.getByLabelText("餐點 數量")).toHaveValue("0");
  fireEvent.click(screen.getByLabelText("選取 餐點"));
  fireEvent.change(screen.getByLabelText("餐點 數量"), { target: { value: "3" } });
  fireEvent.click(screen.getByLabelText("選取 湯品")); // Checked, but zero.
  fireEvent.change(screen.getByLabelText("飲料 數量"), { target: { value: "4" } }); // Positive, but unchecked.
  fireEvent.click(screen.getByRole("button", { name: "確定加入（1 項）" }));
  expect(screen.getByLabelText("數量 餐點")).toHaveValue("12");
  expect(screen.getByLabelText("姓名")).toHaveValue("新姓名");
  expect(screen.getByText("訂單金額: 1170")).toBeInTheDocument();
  expect(screen.getByText("餘款: 1120")).toBeInTheDocument();
  expect(mock.save).not.toHaveBeenCalled(); expect(mock.invoices[0].orders[0].quantity).toBe(9);
  fireEvent.click(screen.getByLabelText("submit"));
  await screen.findByText("原始列表");
  expect(mock.save.mock.calls[0][0].orders).toHaveLength(1);
  expect(mock.save.mock.calls[0][0].orders[0].quantity).toBe(12);
});

it("keeps specification choices when collapsed and applies the surcharge when confirmed", async () => {
  openEditor(false);
  fireEvent.click(screen.getByRole("button", { name: "新增品項" }));
  const expand = screen.getByRole("button", { name: "餐點 規格" });
  fireEvent.click(expand);
  expect(expand).toHaveAttribute("aria-expanded", "true");
  fireEvent.mouseDown(screen.getByRole("combobox", { name: "規格與加價" }));
  fireEvent.click(await screen.findByRole("option", { name: "大份（+20）" }));
  fireEvent.click(expand);
  expect(expand).toHaveAttribute("aria-expanded", "false");
  expect(screen.getByText("單價：120 · 大份")).toBeInTheDocument();
  fireEvent.click(screen.getByLabelText("選取 餐點"));
  fireEvent.change(screen.getByLabelText("餐點 數量"), { target: { value: "2" } });
  fireEvent.click(screen.getByRole("button", { name: "確定加入（1 項）" }));
  expect(screen.getByText("訂單金額: 240")).toBeInTheDocument();
  fireEvent.click(screen.getByLabelText("submit"));
  await waitFor(() => expect(mock.push).toHaveBeenCalledTimes(1));
  expect(mock.push.mock.calls[0][0].orders[0].product.options[0].id).toBe("large");
});

it("cancels without adding items and retains the draft on browser back and forward", () => {
  openEditor();
  fireEvent.change(screen.getByLabelText("姓名"), { target: { value: "草稿" } });
  fireEvent.click(screen.getByRole("button", { name: "新增品項" }));
  fireEvent.click(screen.getByLabelText("選取 湯品"));
  fireEvent.change(screen.getByLabelText("湯品 數量"), { target: { value: "2" } });
  fireEvent.click(screen.getByRole("button", { name: "取消並返回" }));
  expect(screen.getByLabelText("姓名")).toHaveValue("草稿");
  expect(screen.getByText("訂單金額: 900")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "瀏覽器下一頁" }));
  expect(screen.getByLabelText("湯品 數量")).toHaveValue("0");
  fireEvent.click(screen.getByRole("button", { name: "瀏覽器上一頁" }));
  expect(screen.getByLabelText("姓名")).toHaveValue("草稿");
  expect(mock.save).not.toHaveBeenCalled();
});

it("rejects negative and fractional quantities before they enter the order", () => {
  openEditor(false);
  fireEvent.click(screen.getByRole("button", { name: "新增品項" }));
  fireEvent.click(screen.getByLabelText("選取 餐點"));
  for (const value of ["-1", "1.5"]) {
    fireEvent.change(screen.getByLabelText("餐點 數量"), { target: { value } });
    expect(screen.getByLabelText("餐點 數量")).toHaveValue("0");
    expect(screen.getByRole("button", { name: /確定加入/ })).toBeDisabled();
  }
});

it("supports touch buttons, numeric typing and replacement, and enforces each page's minimum", () => {
  openEditor(false);
  fireEvent.click(screen.getByRole("button", { name: "新增品項" }));
  const quantity = screen.getByLabelText("餐點 數量");
  expect(quantity).toHaveAttribute("inputmode", "numeric");
  expect(screen.getByRole("button", { name: "減少 餐點 數量" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "增加 餐點 數量" }));
  expect(quantity).toHaveValue("1");
  // Increasing the quantity does not implicitly select the item.
  expect(screen.getByRole("button", { name: /確定加入/ })).toBeDisabled();
  fireEvent.click(screen.getByLabelText("選取 餐點"));
  fireEvent.change(quantity, { target: { value: "25" } });
  fireEvent.click(quantity);
  expect(quantity.selectionStart).toBe(0);
  expect(quantity.selectionEnd).toBe(2);
  fireEvent.change(quantity, { target: { value: "" } });
  expect(quantity).toHaveValue("");
  fireEvent.change(quantity, { target: { value: "2" } });
  fireEvent.click(screen.getByRole("button", { name: "減少 餐點 數量" }));
  expect(quantity).toHaveValue("1");
  fireEvent.click(screen.getByRole("button", { name: /確定加入/ }));
  expect(screen.getByLabelText("數量 餐點")).toHaveValue("1");
  expect(screen.getByRole("button", { name: "減少 數量 餐點" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "增加 數量 餐點" }));
  expect(screen.getByText("訂單金額: 200")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "減少 數量 餐點" }));
  expect(screen.getByText("訂單金額: 100")).toBeInTheDocument();
});
