# BuildBeacon

BuildBeacon surfaces red build hotspots by merging GitHub Actions failure data with local test output. It ranks problematic repo paths so teams can triage regression clusters quickly.

## MVP scope

- Parse GitHub failure JSON
- Parse local test output for file paths
- Aggregate and rank hotspots by repo/path
- Export hotspots as JSON

## Quick start

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev`
- `npm run typecheck`
- `npm test`
- `npm run build`

## License

MIT
