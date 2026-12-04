import { copyFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const distDir = resolve(process.cwd(), 'dist');
mkdirSync(distDir, { recursive: true });
copyFileSync(resolve(process.cwd(), 'src/index.d.ts'), resolve(distDir, 'index.d.ts'));
copyFileSync(resolve(process.cwd(), 'src/react.d.ts'), resolve(distDir, 'react.d.ts'));
