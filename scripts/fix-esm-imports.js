import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');

if (!fs.existsSync(distDir)) {
  console.log('dist directory not found, skipping ESM import fix.');
  process.exit(0);
}

function getAllFiles(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      getAllFiles(fullPath, files);
    } else if (entry.name.endsWith('.js') || entry.name.endsWith('.d.ts')) {
      files.push(fullPath);
    }
  }
  return files;
}

const allFiles = getAllFiles(distDir);
let modifiedCount = 0;

for (const filePath of allFiles) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const fileDir = path.dirname(filePath);

  const resolveImport = (match, prefix, specifier, suffix) => {
    // Skip if already has an extension or is a package import
    if (
      specifier.endsWith('.js') ||
      specifier.endsWith('.mjs') ||
      specifier.endsWith('.cjs') ||
      specifier.endsWith('.json') ||
      specifier.endsWith('.node')
    ) {
      return match;
    }

    const targetPath = path.resolve(fileDir, specifier);
    // If it's a directory containing index.js
    if (
      fs.existsSync(targetPath) &&
      fs.statSync(targetPath).isDirectory() &&
      fs.existsSync(path.join(targetPath, 'index.js'))
    ) {
      modifiedCount++;
      return `${prefix}${specifier}/index.js${suffix}`;
    }

    modifiedCount++;
    return `${prefix}${specifier}.js${suffix}`;
  };

  const updatedContent = content
    .replace(
      /((?:import|export)\s+(?:[\s\S]*?from\s+)?['"])(\.[^'"]+)(['"])/g,
      resolveImport
    )
    .replace(
      /(import\s*\(\s*['"])(\.[^'"]+)(['"]\s*\))/g,
      resolveImport
    );

  if (updatedContent !== content) {
    fs.writeFileSync(filePath, updatedContent, 'utf-8');
  }
}

console.log(`[fix-esm-imports] Updated ${modifiedCount} relative import specifiers in dist.`);

