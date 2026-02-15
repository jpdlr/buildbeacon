export type BuildFailure = {
  repo: string;
  path: string;
  source: "github" | "local";
  count: number;
  severity: "high" | "medium" | "low";
  lastSeen: string;
};

export type Hotspot = {
  repo: string;
  path: string;
  githubCount: number;
  localCount: number;
  total: number;
  severity: "high" | "medium" | "low";
  lastSeen: string;
};
