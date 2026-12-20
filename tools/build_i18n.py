# Junta a lista de textos em português com as traduções (i18n_*.txt) e gera build/i18n_dict.js
import json,os,re,glob
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
src=json.load(open(os.path.join(R,'tools','i18n_src.json')))
src2=json.load(open(os.path.join(R,'tools','i18n_src2.json')))
en={};es={};seen=set()
for f in sorted(glob.glob(os.path.join(R,'tools','i18n_[a-z].txt'))):
    for ln in open(f,encoding='utf8'):
        ln=ln.rstrip('\n')
        if not ln.strip():continue
        p=ln.split('|')
        if p[0][:1]=='n' and p[0][1:].isdigit():
            pt=src2[int(p[0][1:])]
            if len(p)<3:continue
        elif p[0].isdigit():
            i=int(p[0]);seen.add(i);pt=src[i]
            if len(p)<3:continue
        else:pt=p[0]          # linhas extras: "texto em português|EN|ES"
        if len(p)<3:continue
        if p[1]!=pt:en[pt]=p[1]
        if p[2]!=pt:es[pt]=p[2]
miss=[i for i in range(len(src)) if i not in seen]
if miss:print('SEM TRADUÇÃO:',[src[i] for i in miss][:20])
open(os.path.join(R,'build','i18n_dict.js'),'w').write('const I18N_D='+json.dumps({'en':en,'es':es},ensure_ascii=False,separators=(',',':'))+';')
print('i18n:',len(en),'en',len(es),'es')
