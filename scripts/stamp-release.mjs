import { execSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';

function buildId() {
  if (process.env.VERCEL_GIT_COMMIT_SHA) return process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 12);
  try {
    return execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim().slice(0, 12);
  } catch {
    return String(Date.now());
  }
}

const id = buildId();
const versionFile = 'public/version.json';
const version = JSON.parse(await readFile(versionFile, 'utf8'));
version.buildId = id;
await writeFile(versionFile, `${JSON.stringify(version, null, 2)}\n`);

const constantsFile = 'src/constants/release.ts';
let constants = await readFile(constantsFile, 'utf8');
if (constants.includes('currentBuildId')) {
  constants = constants.replace(/currentBuildId = '[^']*'/, `currentBuildId = '${id}'`);
} else {
  constants = constants.replace(
    /export const currentVersion = '[^']+';/,
    `export const currentVersion = '${version.version}';\nexport const currentBuildId = '${id}';`,
  );
}
await writeFile(constantsFile, constants);
console.log(`Stamped build ${id} for release ${version.release} (${version.version}).`);
