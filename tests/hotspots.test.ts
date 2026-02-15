import { describe, expect, it } from "vitest";
import { aggregateHotspots, parseGitHubFailures, parseLocalTestOutput } from "../src/lib/hotspots";

describe("hotspot parsing", () => {
  it("parses github failures and aggregates with local output", () => {
    const github = parseGitHubFailures(
      JSON.stringify({ repo: "r", failures: [{ path: "src/app.ts", count: 3, severity: "high", lastSeen: "2026-01-01T00:00:00.000Z" }] })
    );
    const local = parseLocalTestOutput("error at src/app.ts:10", "r");
    const hotspots = aggregateHotspots([...github, ...local]);

    expect(hotspots).toHaveLength(1);
    expect(hotspots[0].total).toBe(4);
    expect(hotspots[0].severity).toBe("high");
  });
});
