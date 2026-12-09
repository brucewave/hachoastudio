import { cp, mkdir, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { movies } from '../data.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.resolve(root, 'dist');
const publicFiles = ['index.html', 'styles.css', 'app.js', 'requests.js', 'data.js', 'assets'];

// Fail before touching the existing build if any required source asset is missing.
for (const file of [...publicFiles, ...movies.map(movie => movie.image)]) {
  await stat(path.join(root, file));
}

// Only clean this project's known generated output directory.
if (path.dirname(output) !== root || path.basename(output) !== 'dist') {
  throw new Error('Build output must be the project dist directory.');
}
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const file of publicFiles) {
  await cp(path.join(root, file), path.join(output, file), { recursive: true });
}
console.log('Static website built in dist/ (no server functions).');
