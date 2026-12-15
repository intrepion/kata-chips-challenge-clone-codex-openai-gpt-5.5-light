# Circuit Fetch authored coverage

From the repository root:
1. Run npm ci and npm ci --prefix .github/circuit-coverage.
2. Run npx --prefix .github/circuit-coverage playwright install --only-shell chromium.
3. Run npm run --prefix .github/circuit-coverage report.

To use an existing matching Chromium executable, set CIRCUIT_FETCH_CHROMIUM to its path. Add -- --shipped to the report command to run the same loopback browser scenarios against committed game.js without instrumentation. Only authored game.ts is measured. Pull requests print the coverage and shipped-browser results in an informational step; this does not change merge requirements or Pages.
