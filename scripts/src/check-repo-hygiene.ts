import fs from 'fs';
import path from 'path';

/**
 * A simple repository hygiene checker.  It ensures that no forbidden files or
 * directories are committed.  Run via `npm run hygiene` (after building).
 */
const banned = [
  'node_modules',
  'dist',
  '.tsbuildinfo',
  'reports',
];

// Read gitignore patterns once at startup.  Lines starting with # are comments.
const gitignorePath = path.resolve(__dirname, '..', '..', '.gitignore');
let gitignorePatterns: string[] = [];
if (fs.existsSync(gitignorePath)) {
  const lines = fs
    .readFileSync(gitignorePath, 'utf8')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'));
  gitignorePatterns = lines;
}

function isIgnored(rel: string): boolean {
  // A path is considered ignored if any gitignore pattern exactly matches
  // the banned name or its prefix.  This is a simplified check – it does not
  // implement full glob semantics but suffices for our purposes.
  for (const pat of gitignorePatterns) {
    if (rel === pat || rel.startsWith(`${pat}/`)) {
      return true;
    }
  }
  return false;
}

async function scan(dir: string, root: string, violations: string[]): Promise<void> {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const rel = path.relative(root, path.join(dir, entry.name));
    // Skip the .git directory
    if (rel.startsWith('.git')) {
      continue;
    }
    for (const ban of banned) {
      if (rel === ban || rel.startsWith(`${ban}${path.sep}`)) {
        // Only report as a violation if the path is not ignored via .gitignore
        if (!isIgnored(ban)) {
          violations.push(rel);
        }
      }
    }
    if (entry.isDirectory()) {
      await scan(path.join(dir, entry.name), root, violations);
    } else {
      // Check for generated JS or DTS in source dirs (excluding dist)
      if ((entry.name.endsWith('.js') || entry.name.endsWith('.d.ts')) && rel.includes('/src/')) {
        violations.push(rel);
      }
    }
  }
}

async function main(): Promise<void> {
  const projectRoot = path.resolve(__dirname, '..', '..');
  const violations: string[] = [];
  await scan(projectRoot, projectRoot, violations);
  if (violations.length > 0) {
    console.error('Repository hygiene check failed.  The following files or directories should not be committed:');
    for (const v of violations) {
      console.error(`  - ${v}`);
    }
    process.exit(1);
  } else {
    console.log('Repository hygiene check passed.');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});