import {defineConfig} from 'vite';
import {resolve} from 'node:path';
export default defineConfig({build:{rollupOptions:{input:{studio:resolve(process.cwd(),'index.html'),play:resolve(process.cwd(),'play.html'),architecture:resolve(process.cwd(),'architecture.html'),builder:resolve(process.cwd(),'builder.html'),character:resolve(process.cwd(),'character.html')}}}});
