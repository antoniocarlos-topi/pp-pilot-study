import fs from "node:fs";
import path from "node:path";

const outDir = path.resolve(process.cwd(), "out");

function walkAndFlatten(currentDir, baseParentDir = null, prefixParts = []) {
  if (!fs.existsSync(currentDir)) return 0;
  let copied = 0;

  for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
    const fullPath = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      if (baseParentDir !== null) {
        copied += walkAndFlatten(fullPath, baseParentDir, [...prefixParts, entry.name]);
      } else if (entry.name.startsWith("__next")) {
        copied += walkAndFlatten(fullPath, currentDir, [entry.name]);
      } else {
        copied += walkAndFlatten(fullPath, null, []);
      }
    } else if (entry.isFile() && baseParentDir !== null && entry.name.endsWith(".txt")) {
      const flatName = [...prefixParts, entry.name].join(".");
      const targetPath = path.join(baseParentDir, flatName);
      if (!fs.existsSync(targetPath)) {
        fs.copyFileSync(fullPath, targetPath);
        copied += 1;
      }
    }
  }

  return copied;
}

const totalCopied = walkAndFlatten(outDir);
console.log(`Static export RSC payload aliases created: ${totalCopied}`);
