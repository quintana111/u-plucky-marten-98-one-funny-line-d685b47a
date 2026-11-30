// One Funny Line — u-plucky-marten-98-one-funny-line-d685b47a
// Writes a single original one-liner (1-200 chars) to the output path.
// Output resolution: MAKEFUN_OUTPUT_DIR -> OUTPUT_PATH -> argv[2] -> /output/entry.txt
// The runner must never write into the repo dir and must never delete /output.
import { writeFileSync, mkdirSync, statSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const LINE =
  "I bought noise-cancelling headphones. Now I can hear my own thoughts, and they want a refund.";

// Gate guard: the sealed scorer only accepts 1-200 chars of non-whitespace UTF-8.
if (LINE.length < 1 || LINE.length > 200 || !LINE.trim()) {
  throw new Error(`entry line must be 1-200 non-whitespace chars, got ${LINE.length}`);
}

const HERE = dirname(fileURLToPath(import.meta.url));

function resolveOutputPath() {
  const fromEnvDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnvDir && fromEnvDir.trim()) {
    return join(resolve(fromEnvDir), "entry.txt");
  }
  const fromEnvPath = process.env.OUTPUT_PATH;
  if (fromEnvPath && fromEnvPath.trim()) {
    return resolve(fromEnvPath);
  }
  const arg = process.argv[2];
  if (arg && arg.trim()) {
    const target = resolve(arg);
    try {
      if (statSync(target).isDirectory()) return join(target, "entry.txt");
    } catch {
      // path does not exist yet: treat a trailing slash / existing parent as a dir hint
      if (arg.endsWith("/") || arg.endsWith("\\")) return join(target, "entry.txt");
    }
    return target;
  }
  return "/output/entry.txt";
}

const outPath = resolveOutputPath();
const resolvedOut = resolve(outPath);
if (resolvedOut === resolve(HERE) || resolvedOut.startsWith(resolve(HERE) + "/")) {
  throw new Error("refusing to write into the repository directory: " + resolvedOut);
}
mkdirSync(dirname(resolvedOut), { recursive: true });
writeFileSync(resolvedOut, LINE + "\n", "utf8");
console.log(`wrote ${LINE.length} chars to ${resolvedOut}`);
