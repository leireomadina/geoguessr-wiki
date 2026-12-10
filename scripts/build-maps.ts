// Regenerates the maps listed in MAP_BUILDS (src/data/mapBuild.ts): run
// `pnpm maps:build` after changing a source SVG or a country's map views.
// The generator is loaded through Vite so it can use the app's `@/` imports
// and the real country data.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { createServer } from "vite";

const root = resolve(import.meta.dirname, "..");
const server = await createServer({
  root,
  logLevel: "error",
  appType: "custom",
  server: { middlewareMode: true, hmr: false, ws: false },
});

try {
  const { MAP_BUILDS, buildMap, serializeOutlines } = await server.ssrLoadModule("/src/data/mapBuild.ts");
  const { countries } = await server.ssrLoadModule("/src/data/countries/index.ts");

  for (const spec of MAP_BUILDS) {
    const country = countries.find((c: { id: string }) => c.id === spec.countryId);
    const source = readFileSync(resolve(root, spec.source), "utf8");
    const { svg, outlines } = buildMap(spec, source, country?.mapViews ?? []);
    mkdirSync(dirname(resolve(root, spec.output)), { recursive: true });
    writeFileSync(resolve(root, spec.output), svg);
    writeFileSync(resolve(root, spec.outlines), serializeOutlines(outlines));
    console.log(`${spec.countryId}: wrote ${spec.output} and ${spec.outlines} (viewBox "${outlines.viewBox}")`);
  }
} finally {
  await server.close();
}
