import * as React from "react";
import { beforeEach, afterEach, it, expect, vi } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.useRealTimers(); });

function mockRowGeometry() {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function () {
    const row = this.closest('[role="listitem"]');
    const input = row?.querySelector('input[id^="textName-"]');
    const index = input ? screen.getAllByLabelText("品項").indexOf(input) : 0;
    return new DOMRect(0, 100 + index * 140, 600, 120);
  });
}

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

it("reorders with the keyboard and saves array order without adding index fields or losing category and option data", async () => {
  mockRowGeometry();
  const user = userEvent.setup();
  render(<MemoryRouter><EditMenu /></MemoryRouter>);
  expect(screen.getAllByLabelText("品項").map((input) => input.value)).toEqual(["舊品項", "新品項"]);
  screen.getByRole("button", { name: "拖曳排序 舊品項" }).focus();
  await user.keyboard("[Space]");
  await waitFor(() => expect(screen.getByLabelText("submit")).toBeDisabled());
  await user.keyboard("[ArrowDown]");
  await screen.findByText("目前位置：第 2 項。");
  await user.keyboard("[Space]");
  await waitFor(() => expect(screen.getAllByLabelText("品項").map((input) => input.value)).toEqual(["新品項", "舊品項"]));
  expect(mock.menu.products.map((item) => item.id)).toEqual(["old", "new"]);
  expect(mock.save).not.toHaveBeenCalled();
  fireEvent.click(screen.getByLabelText("submit"));
  await waitFor(() => expect(mock.save).toHaveBeenCalledTimes(1));
  const saved = JSON.parse(JSON.stringify(mock.save.mock.calls[0][0]));
  expect(saved.products).toEqual([mock.menu.products[1], mock.menu.products[0]]);
  expect(saved.options).toEqual(mock.menu.options);
});

it("cancels keyboard sorting without changing the draft order", async () => {
  mockRowGeometry();
  const user = userEvent.setup();
  render(<MemoryRouter><EditMenu /></MemoryRouter>);
  screen.getByRole("button", { name: "拖曳排序 舊品項" }).focus();
  await user.keyboard("[Space]");
  await user.keyboard("[ArrowDown]");
  await screen.findByText("目前位置：第 2 項。");
  await user.keyboard("[Escape]");
  expect(screen.getAllByLabelText("品項").map((input) => input.value)).toEqual(["舊品項", "新品項"]);
  expect(screen.getByLabelText("submit")).not.toBeDisabled();
  expect(mock.save).not.toHaveBeenCalled();
});

it("starts touch sorting only after a long press and moves the item on release", async () => {
  mockRowGeometry(); vi.useFakeTimers();
  render(<MemoryRouter><EditMenu /></MemoryRouter>);
  const handle = screen.getByRole("button", { name: "拖曳排序 舊品項" });
  const touch = { identifier: 0, clientX: 20, clientY: 130 };
  fireEvent.touchStart(handle, { touches: [touch], changedTouches: [touch] });
  act(() => vi.advanceTimersByTime(249));
  expect(screen.getByLabelText("submit")).not.toBeDisabled();
  await act(async () => vi.advanceTimersByTime(50));
  expect(screen.getByLabelText("submit")).toBeDisabled();
  fireEvent.touchMove(handle, { touches: [{ ...touch, clientY: 280 }] });
  await act(async () => vi.advanceTimersByTime(50));
  fireEvent.touchEnd(handle, { touches: [], changedTouches: [{ ...touch, clientY: 280 }] });
  expect(screen.getAllByLabelText("品項").map((input) => input.value)).toEqual(["新品項", "舊品項"]);
  expect(mock.save).not.toHaveBeenCalled();
});

it("does not reorder after a short touch or a scroll gesture before the long press", async () => {
  mockRowGeometry(); vi.useFakeTimers();
  render(<MemoryRouter><EditMenu /></MemoryRouter>);
  const handle = screen.getByRole("button", { name: "拖曳排序 舊品項" });
  const touch = { identifier: 0, clientX: 20, clientY: 130 };
  fireEvent.touchStart(handle, { touches: [touch], changedTouches: [touch] });
  act(() => vi.advanceTimersByTime(100));
  fireEvent.touchEnd(handle, { touches: [], changedTouches: [touch] });
  act(() => vi.advanceTimersByTime(300));
  expect(screen.getByLabelText("submit")).not.toBeDisabled();
  fireEvent.touchStart(handle, { touches: [touch], changedTouches: [touch] });
  fireEvent.touchMove(handle, { touches: [{ ...touch, clientY: 160 }] });
  await act(async () => vi.advanceTimersByTime(300));
  expect(screen.getByLabelText("submit")).not.toBeDisabled();
  fireEvent.touchEnd(handle, { touches: [], changedTouches: [{ ...touch, clientY: 160 }] });
  expect(screen.getAllByLabelText("品項").map((input) => input.value)).toEqual(["舊品項", "新品項"]);
});

it("supports dragging upward with a mouse and retains the reordered draft if saving fails", async () => {
  mockRowGeometry();
  render(<MemoryRouter><EditMenu /></MemoryRouter>);
  fireEvent.mouseDown(screen.getByRole("button", { name: "拖曳排序 新品項" }), { button: 0, clientX: 20, clientY: 270 });
  fireEvent.mouseMove(document, { clientX: 20, clientY: 260 });
  await waitFor(() => expect(screen.getByLabelText("submit")).toBeDisabled());
  fireEvent.mouseMove(document, { clientX: 20, clientY: 120 });
  fireEvent.mouseUp(document, { clientX: 20, clientY: 120 });
  expect(screen.getAllByLabelText("品項").map((input) => input.value)).toEqual(["新品項", "舊品項"]);
  // The pointer sensor briefly suppresses the click generated by the drag release.
  await act(async () => new Promise((resolve) => setTimeout(resolve, 60)));
  mock.save.mockRejectedValueOnce(new Error("denied"));
  fireEvent.click(screen.getByLabelText("submit"));
  expect(await screen.findByRole("alert")).toHaveTextContent("儲存失敗");
  expect(screen.getAllByLabelText("品項").map((input) => input.value)).toEqual(["新品項", "舊品項"]);
  expect(mock.menu.products.map((item) => item.id)).toEqual(["old", "new"]);
  fireEvent.click(screen.getByLabelText("submit"));
  await waitFor(() => expect(mock.save).toHaveBeenCalledTimes(2));
  expect(mock.save.mock.calls[1][0].products.map((item) => item.id)).toEqual(["new", "old"]);
});
