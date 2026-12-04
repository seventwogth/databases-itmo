import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const outdir = fileURLToPath(new URL("../web/", import.meta.url));
await build({
  entryPoints: { app: "app.jsx", style: "style.css" },
  outdir,
  bundle: true,
  minify: true,
  format: "esm",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  external: [fileURLToPath(new URL("../web/game.js", import.meta.url))],
  legalComments: "linked",
});
