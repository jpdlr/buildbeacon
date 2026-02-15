import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "../src/App";

describe("BuildBeacon App", () => {
  it("renders hotspots table", () => {
    render(<App />);
    expect(screen.getByRole("table", { name: "Hotspots table" })).toBeInTheDocument();
  });
});
