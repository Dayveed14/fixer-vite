import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import IncomePanel from "./IncomePanel";
import { addIncomeEntry, getIncome, removeIncomeEntry } from "../api/income.api";
import { shiftMonth, thisMonth } from "../utils/income";

vi.mock("../api/income.api", () => ({ getIncome: vi.fn(), addIncomeEntry: vi.fn(async () => ({ id: 1 })), removeIncomeEntry: vi.fn(async () => ({})) }));

const DATA = {
  month: "2026-12", can_add: true, previous_income: 20000, change_percent: 25,
  totals: { paid: 53000, transport: 6000, returned: 0, calls: 5000, services: 7000, repairs: 35000, received: 0, part: 20000, specialist: 2000, refund: 0, other: 0, income: 25000 },
  lines: [
    { id: "T1", group: "services", date: "2026-12-12", title: "RAM replacement", customer: "Ada Obi", paid: 10000, transport: 3000, returned: 0, income: 7000, note: null, job: { type: "booking", id: 4, reference: "#BK4" } },
    { id: "entry-9", entry_id: 9, group: "part", date: "2026-12-12", title: "8GB RAM", income: -20000, job: null },
  ],
};

beforeEach(() => {
  vi.clearAllMocks();
  getIncome.mockResolvedValue(DATA);
});

it("shows the income, how it adds up, and what was left out", async () => {
  render(<IncomePanel />);
  expect(await screen.findByText("₦25,000")).toBeInTheDocument();
  expect(screen.getByText("25% more than November")).toBeInTheDocument();
  expect(screen.getByText("Parts").nextSibling).toHaveTextContent("-₦20,000");
  expect(screen.queryByText("Refunds")).not.toBeInTheDocument();
  expect(screen.getByText(/₦6,000 of it was for pickup, delivery and transport/)).toBeInTheDocument();
});

it("adds a part to a job, then reloads", async () => {
  render(<IncomePanel />);
  fireEvent.click(await screen.findByRole("button", { name: "See details" }));
  fireEvent.click(screen.getByRole("button", { name: "Add a cost to #BK4" }));
  fireEvent.change(screen.getByLabelText("Amount (₦)"), { target: { value: "20000" } });
  fireEvent.change(screen.getByLabelText("What for?"), { target: { value: " 8GB RAM " } });
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(getIncome).toHaveBeenCalledTimes(2));
  expect(addIncomeEntry).toHaveBeenCalledWith(expect.objectContaining({ kind: "part", amount: 20000, note: "8GB RAM", job: { type: "booking", id: 4 } }));
});

it("removes an entry after asking", async () => {
  vi.spyOn(window, "confirm").mockReturnValue(true);
  render(<IncomePanel />);
  fireEvent.click(await screen.findByRole("button", { name: "See details" }));
  fireEvent.click(screen.getByRole("button", { name: "Remove 8GB RAM" }));
  await waitFor(() => expect(removeIncomeEntry).toHaveBeenCalledWith(9));
});

it("moves between months, but not past this one", async () => {
  render(<IncomePanel />);
  await screen.findByText("₦25,000");
  expect(screen.getByRole("button", { name: "Next month" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "Previous month" }));
  await waitFor(() => expect(getIncome).toHaveBeenLastCalledWith(shiftMonth(thisMonth(), -1)));
});
