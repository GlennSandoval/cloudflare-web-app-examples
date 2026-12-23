import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const packageDir = dirname(require.resolve("swagger-ui-dist/package.json"));
const targetDir = fileURLToPath(
  new URL("../public/swagger-ui/", import.meta.url),
);

mkdirSync(targetDir, { recursive: true });

for (const file of [
  "swagger-ui.css",
  "swagger-ui-bundle.js",
  "swagger-ui-standalone-preset.js",
]) {
  copyFileSync(join(packageDir, file), join(targetDir, file));
}
