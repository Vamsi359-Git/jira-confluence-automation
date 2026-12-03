import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import App from "./App.tsx";

afterEach(cleanup);

describe("dashboard placeholder routes", () => {
  it.each([
    { path: "/", heading: "Delivery overview" },
    { path: "/people", heading: "Private people view" },
    { path: "/team", heading: "Team snapshot" },
  ])("renders the page at $path", ({ path, heading }) => {
    render(
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { level: 1, name: heading })).toBeTruthy();
    expect(
      screen.getByRole("navigation", { name: "Primary navigation" }),
    ).toBeTruthy();
  });
});
