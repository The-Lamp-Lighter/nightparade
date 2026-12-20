import os, subprocess, base64, json, os
AU=os.environ.get('NINJA_PACK','ninja-adventure')+'/Audio/'
B=os.path.join(os.path.dirname(__file__),'..','build')
SFX={'hit':'Sounds/Hit & Impact/Hit2.wav','kill':'Sounds/Hit & Impact/Impact.wav','gem':'Sounds/Menu/Move1.wav','coin':'Sounds/Bonus/Coin.wav',
 'hurt':'Sounds/Hit & Impact/Hit9.wav','level':'Sounds/Bonus/PowerUp1.wav','heal':'Sounds/Magic & Skill/Heal.wav','boom':'Sounds/Elemental/Explosion.wav',
 'boss':'Sounds/Alert/Alert.wav','chest':'Sounds/Bonus/Bonus.wav','slash':'Sounds/Whoosh & Slash/Slash.wav','throw':'Sounds/Whoosh & Slash/Whoosh.wav',
 'fire':'Sounds/Elemental/Fireball.wav','ice':'Sounds/Magic & Skill/Magic2.wav','water':'Sounds/Elemental/Water1.wav','thunder':'Sounds/Magic & Skill/Magic3.wav',
 'click':'Sounds/Menu/Accept.wav','back':'Sounds/Menu/Cancel.wav','win':'Jingles/Success1.wav','lose':'Jingles/GameOver.wav','bell':'Sounds/Magic & Skill/Spirit.wav',
 'bounce':'Sounds/Jump & Bounce/Bounce.wav','evo':'Jingles/Secret1.wav','buy':'Sounds/Bonus/Gold1.wav','break':'Sounds/Hit & Impact/Impact3.wav'}
out={}
for k,p in SFX.items():
  dur='3' if k in('win','lose','evo') else '1.2'
  r=subprocess.run(['ffmpeg','-v','error','-i',AU+p,'-t',dur,'-ac','1','-ar','22050','-c:a','libvorbis','-q:a','2','-f','ogg','-'],capture_output=True,check=True)
  out[k]='data:audio/ogg;base64,'+base64.b64encode(r.stdout).decode()
json.dump(out,open(os.path.join(B,'sfx.json'),'w'),separators=(',',':'))
print('sfx',sum(len(v) for v in out.values())//1024,'KB')
MUS={'menu':'1 - Adventure Begin','s0':'35 - Adventure','s1':'22 - Dream','s2':'12 - Temple','s3':'38 - Intro','s4':'18 - Aquatic',
 's5':'17 - Fight','s6':'40 - Crypt','s7':'14 - Curse','boss':'34  - Fight'}
for k,n in MUS.items():
  dst=os.path.join(B,'music',k+'.ogg')
  subprocess.run(['ffmpeg','-v','error','-y','-i',AU+'Musics/'+n+'.ogg','-ac','1','-ar','32000','-c:a','libvorbis','-q:a','0',dst],check=True)
  print(k,os.path.getsize(dst)//1024,'KB')
