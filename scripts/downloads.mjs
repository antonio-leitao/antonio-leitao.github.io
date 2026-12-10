/**
 * Fetches all-time PyPI download totals and writes them to static/stats.json.
 *
 * Runs automatically before `npm run build` (see the "prebuild" script), so the
 * Projects page can show a saved count while it fetches the latest one.
 * The generated file is gitignored.
 *
 * Source is shields.io's JSON endpoint, which fronts pepy.tech and handles the
 * API key. pepy's own v2 API returns 401 without one, and pypistats.org only
 * exposes last-day/week/month rather than all-time totals.
 *
 * A package that cannot be read is left out of the snapshot.
 */
import { readFile, writeFile } from "node:fs/promises";
import { parse } from "toml";
import { fetchDownloadCount, packageNames } from "../src/lib/downloads.js";

const DATA = "static/data.toml";
const OUT = "static/stats.json";

const { projects = [] } = parse(await readFile(DATA, "utf8"));
const packages = packageNames(projects);

const stats = {};

await Promise.all(
  packages.map(async (name) => {
    try {
      stats[name] = await fetchDownloadCount(name, {
        headers: { "User-Agent": "antonio-leitao.github.io" },
        signal: AbortSignal.timeout(10000),
      });
    } catch (error) {
      console.warn(`  ${name}: skipped (${error.message})`);
    }
  }),
);

await writeFile(OUT, `${JSON.stringify(stats, null, 2)}\n`);
console.log(`${OUT}: ${Object.keys(stats).length}/${packages.length} packages`);
