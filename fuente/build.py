# Reconstruye ../www/index.html a partir de los módulos (opcional: npm i -g esbuild para minificar)
import os,subprocess,shutil
d=os.path.dirname(os.path.abspath(__file__))+os.sep
mods=['guardado.js', 'engine.js', 'matpack.js', 'mats.js', 'sdf.js', 'ciudad.js', 'game1.js', 'lex1.js', 'lex2.js', 'lex2b.js', 'lex3.js', 'fusion.js', 'lex4.js', 'events.js', 'game2.js', 'game4.js', 'game5.js', 'shadow.js', 'music.js', 'debris.js', 'space.js', 'extras.js', 'game3.js', 'settings.js', 'organico.js', 'mejoras.js', 'optimiza.js', 'rig-urbano.js', 'paisajes.js', 'visibilidad.js', 'transito.js', 'juego2.js', 'lore.js', 'juego3.js', 'juego4.js', 'juego5.js', 'juego6.js', 'juego7.js', 'juego8.js', 'modelos.js', 'juego9.js', 'modelos_blender.js', 'blender.js', 'armeria.js', 'modelos3d_indice.js', 'gltf3d.js', 'lobby_navegador.js', 'p2p.js', 'online.js', 'cooperativo.js', 'dispositivo.js', 'android.js', 'matanzas.js', 'mtz_mapa.js', 'mtz_libertad.js', 'mtz_vigia.js', 'mtz_iglesias.js', 'mtz_puentes.js','mtz_barrios.js','mtz_cuba.js','mtz_relieve.js', 'earcut.js', 'mundo_real.js', 'sector_libertad.js', 'objetos_calle.js', 'estilo80.js', 'rendimiento.js', 'arreglos.js', 'medidor.js']
js=''.join(open(d+f,encoding='utf8').read()+'\n' for f in mods if os.path.exists(d+f))
es=shutil.which('esbuild')
if es:
    tmp=d+'_all_%d.js'%os.getpid()
    open(tmp,'w',encoding='utf8').write(js)
    r=subprocess.run([es,tmp,'--minify','--target=es2017'],capture_output=True,text=True)
    if r.returncode==0 and len(r.stdout)>1000: js=r.stdout
    os.remove(tmp)
t=open(d+'template.html',encoding='utf8').read().replace('/*GAME*/',js.replace('</script>','<\\/script>'))
salida=os.environ.get('SALIDA') or d+'../www/index.html'
open(salida,'w',encoding='utf8').write(t)
print('listo',len(t))
