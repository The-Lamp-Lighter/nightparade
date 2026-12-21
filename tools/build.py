#!/usr/bin/env python3
"""Monta o jogo: dist/game/index.html (com arte, fonte e efeitos embutidos) + música + version.json."""
import base64, json, os, shutil, hashlib, sys, subprocess
subprocess.run([sys.executable,os.path.join(os.path.dirname(os.path.abspath(__file__)),"build_i18n.py")],check=True)
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
cfg=json.load(open(os.path.join(R,'version.json')))
src=open(os.path.join(R,'src','game.html')).read()
font=base64.b64encode(open(os.path.join(R,'build','NPFont.ttf'),'rb').read()).decode()
adv=''.join(open(os.path.join(R,'src',f)).read()+'\n' for f in ['adv_data.js','adv_engine.js','adv_play.js','adv_sfx.js','adv3d.js','adv_vila.js','adv_ui.js'])
i18n=open(os.path.join(R,'src','i18n.js')).read().replace('/*I18N_DICT*/',open(os.path.join(R,'build','i18n_dict.js')).read())
out=src.replace('/*SPLASH*/',open(os.path.join(R,'src','splash.js')).read().replace('/*SPLASH_ART*/',open(os.path.join(R,'src','splash_art.js')).read())).replace('/*I18N*/',i18n).replace('/*ADV*/',adv).replace('/*FONT*/',font).replace('/*THREE*/',open(os.path.join(R,'build','three.iife.js')).read().replace('</script>','<\\/script>')).replace('/*VERSION*/',cfg['version']).replace('/*ASSETS*/',open(os.path.join(R,'build','assets.json')).read()).replace('/*SFX*/',open(os.path.join(R,'build','sfx.json')).read())
D=os.path.join(R,'game');os.makedirs(os.path.join(D,'music'),exist_ok=True)
open(os.path.join(D,'index.html'),'w').write(out)
for f in os.listdir(os.path.join(R,'build','music')):shutil.copy(os.path.join(R,'build','music',f),os.path.join(D,'music',f))
files={}
for root,_,fs in os.walk(D):
  for f in fs:
    if f=='version.json':continue
    p=os.path.join(root,f);rel=os.path.relpath(p,D).replace(os.sep,'/')
    files[rel]={'h':hashlib.sha1(open(p,'rb').read()).hexdigest()[:16],'s':os.path.getsize(p)}
man=dict(cfg);man['files']=files
json.dump(man,open(os.path.join(D,'version.json'),'w'),indent=1,ensure_ascii=False)
print('ok',cfg['version'],sum(v['s'] for v in files.values())//1024,'KB')
