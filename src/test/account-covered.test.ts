// @ts-nocheck
import { describe, it, expect } from "bun:test";
import { coveredRank } from "@/lib/account-covered";
describe("coveredRank", () => {
  it("ranks by memberships", () => {
    expect(coveredRank(0).name).toBe("Spark");
    expect(coveredRank(3).name).toBe("Builder");
    expect(coveredRank(12).name).toBe("Legend");
    expect(coveredRank(12).next).toBeNull();
  });
});
