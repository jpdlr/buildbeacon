import { useMemo, useState } from "react";
import { aggregateHotspots, parseGitHubFailures, parseLocalTestOutput } from "./lib/hotspots";
import type { Hotspot } from "./lib/types";
import "./styles/app.css";

const SAMPLE_GITHUB = JSON.stringify(
  {
    repo: "jpdlr/proxylab",
    failures: [
      { path: "server/src/index.ts", count: 4, severity: "high", lastSeen: "2026-02-15T13:00:00.000Z" },
      { path: "web/src/App.tsx", count: 2, severity: "medium", lastSeen: "2026-02-15T11:00:00.000Z" }
    ]
  },
  null,
  2
);

const SAMPLE_LOCAL = `FAIL server/tests/proxyCapture.test.ts\nerror at server/src/index.ts:122\nerror at web/src/App.tsx:88`;

export default function App() {
  const [githubInput, setGithubInput] = useState(SAMPLE_GITHUB);
  const [localInput, setLocalInput] = useState(SAMPLE_LOCAL);
  const [status, setStatus] = useState("");

  const hotspots = useMemo(() => {
    try {
      const github = parseGitHubFailures(githubInput);
      const local = parseLocalTestOutput(localInput, "jpdlr/proxylab");
      return aggregateHotspots([...github, ...local]);
    } catch {
      return [];
    }
  }, [githubInput, localInput]);

  const exportHotspots = () => {
    const blob = new Blob([JSON.stringify(hotspots, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "buildbeacon-hotspots.json";
    link.click();
    URL.revokeObjectURL(url);
    setStatus("Exported hotspots JSON.");
  };

  return (
    <div className="app">
      <header>
        <p className="eyebrow">BuildBeacon</p>
        <h1>Red Build Hotspots</h1>
        <p className="subtitle">Merge GitHub Actions failures and local test output into one ranked view.</p>
      </header>

      <section className="grid">
        <article className="card">
          <h2>GitHub Failures JSON</h2>
          <textarea aria-label="GitHub failures" value={githubInput} onChange={(event) => setGithubInput(event.target.value)} />
        </article>
        <article className="card">
          <h2>Local Test Output</h2>
          <textarea aria-label="Local test output" value={localInput} onChange={(event) => setLocalInput(event.target.value)} />
          <button type="button" onClick={exportHotspots}>Export Hotspots</button>
          {status ? <p className="status">{status}</p> : null}
        </article>
      </section>

      <section className="card">
        <h2>Hotspots ({hotspots.length})</h2>
        <HotspotTable hotspots={hotspots} />
      </section>
    </div>
  );
}

function HotspotTable({ hotspots }: { hotspots: Hotspot[] }) {
  if (hotspots.length === 0) {
    return <p className="empty">No hotspots. Check input format.</p>;
  }

  return (
    <table className="table" aria-label="Hotspots table">
      <thead>
        <tr>
          <th>Repo</th>
          <th>Path</th>
          <th>Total</th>
          <th>GitHub</th>
          <th>Local</th>
          <th>Severity</th>
          <th>Last Seen</th>
        </tr>
      </thead>
      <tbody>
        {hotspots.map((spot) => (
          <tr key={`${spot.repo}-${spot.path}`}>
            <td>{spot.repo}</td>
            <td>{spot.path}</td>
            <td>{spot.total}</td>
            <td>{spot.githubCount}</td>
            <td>{spot.localCount}</td>
            <td><span className={`sev ${spot.severity}`}>{spot.severity}</span></td>
            <td>{new Date(spot.lastSeen).toLocaleString()}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
