#!/usr/bin/env node
/** Run a Python command with the project virtual environment, if it exists. */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { platform } from 'node:process';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const isWindows = platform === 'win32';
const venv = join(root, isWindows ? '.venv\\Scripts\\python.exe' : '.venv/bin/python');
const fallback = isWindows ? 'python' : 'python3';
const python = existsSync(venv) ? venv : fallback;

if (!existsSync(venv)) {
  process.stderr.write(
    `[growthos] No .venv found; falling back to "${fallback}". Run "npm run setup" for a reproducible environment.\n`,
  );
}

const args = process.argv.slice(2);
let cwd = root;
if (args[0] === '--cwd') {
  if (!args[1]) {
    process.stderr.write('Usage: node tools/py.mjs --cwd <dir> <python-args...>\n');
    process.exit(2);
  }
  cwd = resolve(root, args[1]);
  args.splice(0, 2);
}
if (args.length === 0) {
  process.stderr.write('Usage: node tools/py.mjs [--cwd <dir>] <python-args...>\n');
  process.exit(2);
}

const result = spawnSync(python, args, { stdio: 'inherit', shell: false, cwd });
process.exit(result.status ?? 1);
