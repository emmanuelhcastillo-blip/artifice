import {defineConfig} from 'vite';
import {resolve} from 'node:path';
export default defineConfig({build:{rollupOptions:{input:Object.fromEntries(['index','play','architecture','builder','character','face','hub','creator'].map(n=>[n,resolve(process.cwd(),n+'.html')]))}}});
