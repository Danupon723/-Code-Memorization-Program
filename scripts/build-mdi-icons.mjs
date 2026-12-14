// Writes public/mdi-icons.json: the names of all non-deprecated
// Material Design Icons, used for "mdi-" autocomplete in the editor.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const meta = JSON.parse(readFileSync(require.resolve("@mdi/svg/meta.json"), "utf8"));
const names = meta.filter((m) => !m.deprecated).map((m) => m.name).sort();
writeFileSync(new URL("../public/mdi-icons.json", import.meta.url), JSON.stringify(names));
console.log(`wrote ${names.length} icon names`);
