// Builds www/ for the Android app: the game page plus local copies of three.js and Rapier,
// so the installed app works with no internet connection.
import { mkdirSync, copyFileSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = join(dirname(new URL(import.meta.url).pathname), '..');
const www = join(root, 'www'), nm = join(root, 'node_modules');
rmSync(www, { recursive: true, force: true });

const files = {
  'lib/three/build/three.module.js': 'three/build/three.module.js',
  'lib/three/examples/jsm/controls/OrbitControls.js': 'three/examples/jsm/controls/OrbitControls.js',
  'lib/three/examples/jsm/environments/RoomEnvironment.js': 'three/examples/jsm/environments/RoomEnvironment.js',
  'lib/three/examples/jsm/geometries/RoundedBoxGeometry.js': 'three/examples/jsm/geometries/RoundedBoxGeometry.js',
  'lib/rapier/rapier.es.js': '@dimforge/rapier3d-compat/rapier.es.js',
};
for (const [to, from] of Object.entries(files)) {
  mkdirSync(dirname(join(www, to)), { recursive: true });
  copyFileSync(join(nm, from), join(www, to));
}

let html = readFileSync(join(root, 'index.html'), 'utf8');
const swaps = [
  ['https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js', './lib/three/build/three.module.js'],
  ['https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/', './lib/three/examples/jsm/'],
  ['https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.14.0/rapier.es.js', './lib/rapier/rapier.es.js'],
];
for (const [a, b] of swaps) {
  if (!html.includes(a)) throw new Error('import map entry not found: ' + a);
  html = html.replace(a, b);
}
writeFileSync(join(www, 'index.html'), html);
console.log('www/ ready');
