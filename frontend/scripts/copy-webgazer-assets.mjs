import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const sourceDirectory = resolve('node_modules/webgazer/src/mediapipe');
const targetDirectory = resolve('public/mediapipe');

if (!existsSync(sourceDirectory)) {
  throw new Error('WebGazer MediaPipe assets are not installed. Run npm install first.');
}

mkdirSync(targetDirectory, { recursive: true });
cpSync(sourceDirectory, targetDirectory, { recursive: true, force: true });
