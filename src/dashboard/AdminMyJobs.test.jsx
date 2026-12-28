import { it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import AdminMyJobs from "./AdminMyJobs";

vi.mock("../api/technician.api", () => ({
  listMyAppointments: vi.fn(async () => []),
  listMyRepairs: vi.fn(async () => [
    { id: 1, reference: "FXR-1001", status: "repair", repair_outcome: null, brand: "HP", device: "Laptop", name: "Ada", fault: "No power" },
  ]),
  listMyTickets: vi.fn(async () => []),
}));

it("a repair I assigned to myself shows straight away, with its button", async () => {
  render(
    <MemoryRouter>
      <AdminMyJobs />
    </MemoryRouter>,
  );
  expect(await screen.findByText("HP Laptop")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Mark repaired" })).toBeInTheDocument();
  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
});
