import os, subprocess, base64, json, os
AU=os.environ.get('NINJA_PACK','ninja-adventure')+'/Audio/'
B=os.path.join(os.path.dirname(__file__),'..','build')
SFX={'hit':'Sounds/Hit & Impact/Hit2.wav','kill':'Sounds/Hit & Impact/Impact.wav','gem':'Sounds/Menu/Move1.wav','coin':'Sounds/Bonus/Coin.wav',
 'hurt':'Sounds/Hit & Impact/Hit9.wav','level':'Sounds/Bonus/PowerUp1.wav','heal':'Sounds/Magic & Skill/Heal.wav','boom':'Sounds/Elemental/Explosion.wav',
 'boss':'Sounds/Alert/Alert.wav','chest':'Sounds/Bonus/Bonus.wav','slash':'Sounds/Whoosh & Slash/Slash.wav','throw':'Sounds/Whoosh & Slash/Whoosh.wav',
 'fire':'Sounds/Elemental/Fireball.wav','ice':'Sounds/Magic & Skill/Magic2.wav','water':'Sounds/Elemental/Water1.wav','thunder':'Sounds/Magic & Skill/Magic3.wav',
 'click':'Sounds/Menu/Accept.wav','back':'Sounds/Menu/Cancel.wav','win':'Jingles/Success1.wav','lose':'Jingles/GameOver.wav','bell':'Sounds/Magic & Skill/Spirit.wav',
 'bounce':'Sounds/Jump & Bounce/Bounce.wav','evo':'Jingles/Secret1.wav','buy':'Sounds/Bonus/Gold1.wav','break':'Sounds/Hit & Impact/Impact3.wav'}
# sons da Aventura: cortes secos (sem silêncio no começo), variações e volumes acertados
SFX.update({'a_hit1':'Sounds/Hit & Impact/Impact.wav','a_hit2':'Sounds/Hit & Impact/Hit7.wav','a_hit3':'Sounds/Hit & Impact/Impact4.wav',
 'a_sw1':'Sounds/Whoosh & Slash/Sword2.wav','a_sw2':'Sounds/Whoosh & Slash/Slash4.wav','a_sw3':'Sounds/Whoosh & Slash/Slash.wav',
 'a_kill':'Sounds/Hit & Impact/Impact5.wav','a_pot':'Sounds/Hit & Impact/Impact3.wav','a_roll':'Sounds/Whoosh & Slash/Whoosh2.wav','a_bow':'Sounds/Whoosh & Slash/Launch.wav',
 'a_coin':'Sounds/Bonus/Coin3.wav','a_gold':'Sounds/Bonus/Gold2.wav','a_open':'Sounds/Bonus/Bonus3.wav','a_rare':'Jingles/Secret3.wav','a_uniq':'Jingles/Secret4.wav','a_secret':'Jingles/Secret2.wav',
 'a_lvl':'Jingles/LevelUp2.wav','a_alert':'Sounds/Alert/Alert2.wav','a_boss':'Sounds/Alert/Alert5.wav','a_fire':'Sounds/Elemental/Fireball2.wav','a_ice':'Sounds/Magic & Skill/Magic4.wav',
 'a_magic':'Sounds/Magic & Skill/Magic1.wav','a_heal':'Sounds/Magic & Skill/Heal2.wav','a_portal':'Sounds/Magic & Skill/Magic5.wav','a_explo':'Sounds/Elemental/Explosion2.wav',
 'a_hurt':'Sounds/Hit & Impact/Hit9.wav','a_ehit':'Sounds/Hit & Impact/Hit3.wav','a_water':'Sounds/Elemental/Water2.wav','a_bell':'Sounds/Magic & Skill/Spirit.wav','a_success':'Jingles/Success3.wav'})
LONG=('win','lose','evo','a_rare','a_uniq','a_secret','a_lvl','a_success','a_boss','a_bell')
out={}
for k,p in SFX.items():
  dur='3' if k in LONG else '1.2'
  af='silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.004,afade=t=in:d=0.003'
  r=subprocess.run(['ffmpeg','-v','error','-i',AU+p,'-af',af,'-t',dur,'-ac','1','-ar','22050','-c:a','libvorbis','-q:a','2','-f','ogg','-'],capture_output=True,check=True)
  out[k]='data:audio/ogg;base64,'+base64.b64encode(r.stdout).decode()
json.dump(out,open(os.path.join(B,'sfx.json'),'w'),separators=(',',':'))
print('sfx',sum(len(v) for v in out.values())//1024,'KB')
MUS={'a0':'11 - Clearing','a1':'26 - Lost Village','a2':'12 - Temple','a3':'9 - Quiet','a4':'2 - The Cave','a5':'10 - Dark Castle','a6':'40 - Crypt','a7':'24 - Final Area','a8':'20 - Good Time','a9':'22 - Dream','afight':'17 - Fight','atense':'28 - Tension','camp':'33 - Calm Village',
 'menu':'1 - Adventure Begin','s0':'35 - Adventure','s1':'22 - Dream','s2':'12 - Temple','s3':'38 - Intro','s4':'18 - Aquatic',
 's5':'17 - Fight','s6':'40 - Crypt','s7':'14 - Curse','boss':'34  - Fight'}
for k,n in MUS.items():
  dst=os.path.join(B,'music',k+'.ogg')
  subprocess.run(['ffmpeg','-v','error','-y','-i',AU+'Musics/'+n+'.ogg','-ac','1','-ar','32000','-c:a','libvorbis','-q:a','0',dst],check=True)
  print(k,os.path.getsize(dst)//1024,'KB')

AMB={'amb_wind':'Sounds/Ambient/Wind2.wav','amb_river':'Sounds/Ambient/River.wav','amb_rain':'Sounds/Ambient/Rain2.wav','amb_wave':'Sounds/Ambient/WaveFar.wav','amb_storm':'Sounds/Ambient/Storm.wav'}
for k,p in AMB.items():
  dst=os.path.join(B,'music',k+'.ogg')
  subprocess.run(['ffmpeg','-v','error','-y','-i',AU+p,'-ac','1','-ar','22050','-c:a','libvorbis','-q:a','0',dst],check=True)
  print(k,os.path.getsize(dst)//1024,'KB')
