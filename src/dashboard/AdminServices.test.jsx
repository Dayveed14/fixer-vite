import { it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminServices from "./AdminServices";

vi.mock("../api/services.api", () => ({ getAllServices: vi.fn(), saveServices: vi.fn() }));
import { getAllServices, saveServices } from "../api/services.api";

const ram = { id: "ram", name: "RAM", category: "Hardware", labour: 7000, remote: false, visit: true, pickup: true, note: "", active: true };

beforeEach(() => {
  getAllServices.mockReset().mockResolvedValue([ram]);
  saveServices.mockReset().mockImplementation(async (services) => ({ message: "Services updated", services }));
});

it("edits a price, adds a pickup-only service and saves the list", async () => {
  const user = userEvent.setup();
  render(<AdminServices />);
  const price = await screen.findByLabelText("RAM labour");
  await user.clear(price);
  await user.type(price, "9000");
  await user.type(screen.getByLabelText("New service name"), "Hinge repair");
  await user.click(screen.getByRole("button", { name: "Add service" }));
  await user.click(screen.getByLabelText("Hinge repair Visit"));
  await user.click(screen.getByRole("button", { name: "Save services" }));

  const [saved] = saveServices.mock.calls[0];
  expect(saved[0]).toMatchObject({ id: "ram", labour: 9000 });
  expect(saved[1]).toMatchObject({ id: "hinge_repair", labour: null, visit: false, pickup: true });
  expect(await screen.findByRole("status")).toHaveTextContent("Services updated");
});

it("shows the server's reason when a price is refused", async () => {
  saveServices.mockRejectedValueOnce(new Error("RAM: labour must be a whole number"));
  const user = userEvent.setup();
  render(<AdminServices />);
  await screen.findByLabelText("RAM labour");
  await user.click(screen.getByRole("button", { name: "Save services" }));
  expect(await screen.findByRole("alert")).toHaveTextContent(/whole number/);
});
