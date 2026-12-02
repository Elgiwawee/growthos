#!/usr/bin/env node
/**
 * Bootstrap a fresh clone: JS dependencies, a Python 3.12 virtual environment and a
 * local .env with generated development secrets. It never writes production secrets and
 * never contacts a cloud provider.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { platform } from 'node:process';

const isWindows = platform === 'win32';
const venvPython = isWindows ? '.venv\\Scripts\\python.exe' : '.venv/bin/python';

function run(command, args, options = {}) {
  process.stdout.write(`\n$ ${command} ${args.join(' ')}\n`);
  const result = spawnSync(command, args, { stdio: 'inherit', shell: isWindows, ...options });
  if (result.status !== 0) {
    process.stderr.write(`\nCommand failed: ${command} ${args.join(' ')}\n`);
    process.exit(result.status ?? 1);
  }
}

function findPython() {
  const candidates = isWindows
    ? [
        ['py', ['-3.12']],
        ['python', []],
      ]
    : [
        ['python3.12', []],
        ['python3', []],
      ];
  for (const [command, args] of candidates) {
    const result = spawnSync(command, [...args, '--version'], { encoding: 'utf8' });
    if (result.status === 0) return { command, args };
  }
  throw new Error('Python 3.12 was not found. Install it before running npm run setup.');
}

function ensureEnv() {
  const example = '.env.example';
  const target = '.env';
  if (existsSync(target)) {
    console.log('\n.env already exists; leaving it untouched.');
    return;
  }
  let contents = readFileSync(example, 'utf8');
  const secret = randomBytes(48).toString('base64url');
  const audit = randomBytes(48).toString('base64url');
  contents = contents
    .replace('replace-with-at-least-32-random-characters', secret)
    .replace('replace-with-a-different-32-character-key', audit);
  writeFileSync(target, contents, { encoding: 'utf8', mode: 0o600 });
  console.log('\nCreated .env with locally generated development secrets.');
}

console.log('GrowthOS AI — local bootstrap');
run('npm', ['install']);
ensureEnv();

if (!existsSync(venvPython)) {
  const python = findPython();
  run(python.command, [...python.args, '-m', 'venv', '.venv']);
}
run(venvPython, ['-m', 'pip', 'install', '--upgrade', 'pip']);
run(venvPython, ['-m', 'pip', 'install', '-r', 'apps/api/requirements-dev.txt']);

console.log(`
Setup complete.

Next:
  1. Start PostgreSQL 16 + pgvector and Redis (docker compose up -d db redis),
     or use the embedded PostgreSQL test runner described in docs/local-development.md.
  2. npm run migrate
  3. npm run dev        (API :8000, product web :5173, landing :5174)
  4. npm run quality
`);
