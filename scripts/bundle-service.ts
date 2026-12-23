import { build } from "esbuild";

const [entry, outfile, ...externals] = process.argv.slice(2);
if (!entry || !outfile) throw new Error("Usage: bundle-service <entry> <outfile> [external...]");

await build({
  entryPoints: [entry],
  outfile,
  bundle: true,
  platform: "node",
  target: "node22",
  format: "esm",
  sourcemap: true,
  external: externals,
  banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
});

console.log(`Bundled ${entry} -> ${outfile}`);
