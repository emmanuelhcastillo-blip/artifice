import {defineConfig} from 'vite';import {resolve} from 'node:path';
export default defineConfig({publicDir:false,build:{outDir:'offline-dist',emptyOutDir:true,cssCodeSplit:false,modulePreload:false,lib:{entry:resolve(process.cwd(),'play.js'),name:'ArtificeStandalone',formats:['iife'],fileName:()=> 'play.iife.js',cssFileName:'play'},rollupOptions:{output:{inlineDynamicImports:true}}}});
