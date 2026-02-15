import type { BuildFailure, Hotspot } from "./types";

const PATH_PATTERN = /([a-z0-9_./-]+\.(ts|tsx|js|jsx|go|py|cs|java|rb|sql))/gi;

export function parseGitHubFailures(input: string): BuildFailure[] {
  const parsed = JSON.parse(input) as { repo?: string; failures?: Array<{ path?: string; count?: number; lastSeen?: string; severity?: string }> };
  const repo = parsed.repo ?? "unknown-repo";
  const failures = Array.isArray(parsed.failures) ? parsed.failures : [];

  return failures
    .filter((failure) => typeof failure.path === "string")
    .map((failure) => ({
      repo,
      path: failure.path as string,
      source: "github",
      count: Math.max(1, Number(failure.count ?? 1)),
      severity: normalizeSeverity(failure.severity),
      lastSeen: typeof failure.lastSeen === "string" ? failure.lastSeen : new Date().toISOString()
    }));
}

export function parseLocalTestOutput(input: string, repo = "local-repo"): BuildFailure[] {
  const lines = input.split("\n");
  const failures: BuildFailure[] = [];

  for (const line of lines) {
    const matches = line.match(PATH_PATTERN);
    if (!matches) continue;
    for (const match of matches) {
      failures.push({
        repo,
        path: match,
        source: "local",
        count: 1,
        severity: "medium",
        lastSeen: new Date().toISOString()
      });
    }
  }

  return failures;
}

export function aggregateHotspots(items: BuildFailure[]): Hotspot[] {
  const map = new Map<string, Hotspot>();
  for (const item of items) {
    const key = `${item.repo}|${item.path}`;
    const existing = map.get(key) ?? {
      repo: item.repo,
      path: item.path,
      githubCount: 0,
      localCount: 0,
      total: 0,
      severity: item.severity,
      lastSeen: item.lastSeen
    };

    if (item.source === "github") existing.githubCount += item.count;
    if (item.source === "local") existing.localCount += item.count;
    existing.total = existing.githubCount + existing.localCount;
    existing.severity = maxSeverity(existing.severity, item.severity);
    existing.lastSeen = existing.lastSeen > item.lastSeen ? existing.lastSeen : item.lastSeen;
    map.set(key, existing);
  }

  return Array.from(map.values()).sort((a, b) => b.total - a.total);
}

function normalizeSeverity(value: unknown): "high" | "medium" | "low" {
  if (value === "high" || value === "medium" || value === "low") return value;
  return "medium";
}

function maxSeverity(a: "high" | "medium" | "low", b: "high" | "medium" | "low") {
  const rank = { high: 3, medium: 2, low: 1 };
  return rank[a] >= rank[b] ? a : b;
}
