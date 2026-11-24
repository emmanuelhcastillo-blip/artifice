// node tools/qa/motor/correr.js  → compara WebGL2 propio vs Three.js r170 (necesita three.min.js: copia de three/build/three.cjs)
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] });
  const out = [];
  for (const n of [300, 1000]) for (const modo of ['raw', 'three']) {
    const p = await b.newPage(); await p.goto('file://' + path.join(__dirname, 'bench.html') + '?n=' + n + '&modo=' + modo);
    await p.waitForFunction(() => window.resultado, null, { timeout: 300000 }); const r = await p.evaluate(() => window.resultado); out.push(r); console.log(JSON.stringify(r)); await p.close();
  }
  fs.writeFileSync(path.join(__dirname, '..', '..', '..', 'docs', 'capturas', 'bench-motor.json'), JSON.stringify(out, null, 1)); await b.close();
})();
