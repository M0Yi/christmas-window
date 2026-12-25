// Keep the render self-contained while leaving GSAP distribution to npm.
import { copyFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
await copyFile(
  require.resolve('gsap/dist/gsap.min.js'),
  new URL('./assets/gsap.min.js', import.meta.url),
);
