import { describe, expect, it } from "vitest";
import { formatInr } from "./format";

describe("formatInr", () => {
  it("formats INR values with Indian grouping", () => {
    expect(formatInr(123456.5)).toContain("1,23,456.50");
  });
});
