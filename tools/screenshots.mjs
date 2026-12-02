#!/usr/bin/env node
/**
 * Capture the required landing-page screenshots from the built static site.
 * Uses Playwright if installed; otherwise prints the install instruction.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';

if (!existsSync('node_modules/@playwright/test')) {
  console.error('Playwright is not installed. Run: npm i -D @playwright/test && npx playwright install chromium');
  process.exit(1);
}
mkdirSync('screenshots', { recursive: true });
const result = spawnSync('npx', ['playwright', 'test', 'tests/e2e/screenshots.spec.ts', '--project=chromium'], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});
process.exit(result.status ?? 1);
