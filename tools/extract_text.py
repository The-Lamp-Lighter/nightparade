import re,json,sys,os
SRC=['src/game.html','src/adv_data.js','src/adv_engine.js','src/adv_play.js','src/adv_sfx.js','src/adv3d.js','src/adv_vila.js','src/adv_ui.js']
def literals(s):
    out=[];i=0;n=len(s)
    while i<n:
        c=s[i]
        if c=='/' and i+1<n and s[i+1]=='/':
            j=s.find('\n',i);i=n if j<0 else j;continue
        if c=='/' and i+1<n and s[i+1]=='*':
            j=s.find('*/',i+2);i=n if j<0 else j+2;continue
        if c in '\'"':
            j=i+1;buf=''
            while j<n and s[j]!=c:
                if s[j]=='\\':buf+=s[j:j+2];j+=2;continue
                if s[j]=='\n':break
                buf+=s[j];j+=1
            out.append(buf);i=j+1;continue
        if c=='`':
            j=i+1;buf='';depth=0
            while j<n:
                if s[j]=='\\':buf+=s[j:j+2];j+=2;continue
                if s[j]=='$' and s[j+1]=='{':
                    # pula expressão, mas extrai literais dentro dela
                    k=j+2;d=1;start=k
                    while k<n and d>0:
                        if s[k]=='{':d+=1
                        elif s[k]=='}':d-=1
                        elif s[k] in '\'"`':
                            q=s[k];k+=1
                            if q=='`':
                                dd=0
                                while k<n and not (s[k]=='`' and dd==0):
                                    if s[k]=='\\':k+=1
                                    elif s[k]=='$' and s[k+1]=='{':dd+=1;k+=1
                                    elif s[k]=='}' and dd>0:dd-=1
                                    k+=1
                            else:
                                while k<n and s[k]!=q:
                                    if s[k]=='\\':k+=1
                                    k+=1
                        k+=1
                    out.extend(literals(s[start:k-1]))
                    buf+='\x00';j=k;continue
                if s[j]=='`':break
                buf+=s[j];j+=1
            out.append(buf);i=j+1;continue
        i+=1
    return out
frags=set()
PTW=re.compile(r'[áàâãéêíóôõúçÁÉÍÓÚÂÊÔÃÕÇ]|\b(de|do|da|dos|das|um|uma|para|com|sem|que|não|seu|sua|ao|os|as|no|na|por|mais|menos|é|e)\b',re.I)
import subprocess
LITS=json.loads(subprocess.run(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'i18n_lits.js')]+SRC,capture_output=True,text=True).stdout)
for f in SRC[:1]:
    s=open(f).read()
    if f.endswith('.html'):
        # texto de HTML fora de <script>
        html=re.sub(r'<script[\s\S]*?</script>|<style[\s\S]*?</style>','',s)
        for t in re.split(r'<[^>]*>',html):
            t=t.strip()
            if t:frags.add(t)
for lit in LITS:
    if True:
        for part in re.split(r'<[^>]*>|\x00',lit):
            t=part.strip(' \n·:—-(),.!?·')
            if len(t)<2 or not re.search(r'[A-Za-zÀ-ú]{2}',t):continue
            if re.fullmatch(r'[a-z0-9_\-\.#%:;\s\(\)=,\'"/]+',t) and ' ' not in t:continue   # identificadores
            if re.search(r'[{};=]|\bfunction\b|=>|px;|rgba|#[0-9a-f]{3}|^(on[a-z]+|class|style|data:)',t):continue
            if re.fullmatch(r'[a-z_]+(\.[a-z_]+)+',t):continue
            frags.add(t)
# só o que tem cara de texto para o jogador
JUNK=set(open('tools/i18n_junk.txt').read().split()) if os.path.exists('tools/i18n_junk.txt') else set()
keep=[]
for t in frags:
    if ' ' in t or PTW.search(t) or re.match(r'^[A-ZÀ-Ú]?[a-zà-ú]{3,}$',t):
        if ' ' not in t and t.lower() in JUNK:continue
        if re.search(r'^\.|\d(px|em|vh|vw|rem|ms)\b|^\d|!important|^[a-z]+-[a-z]|var\(|translate|cubic|linear|ease|solid|inherit|absolute|relative|flex|none|block|hidden|center|pointer|nowrap|bold',t):continue
        if re.search(r'\.(png|ogg|json|js|html)$|^https?:|^[A-Z_]+$',t):continue
        keep.append(t)
keep.sort(key=lambda x:(-len(x),x))
old=json.load(open('tools/i18n_src.json'))
olds=set(old)|set(json.load(open('tools/i18n_src2.json')))|{l.split('|')[0] for l in open('tools/i18n_x.txt',encoding='utf8') if '|' in l};new=[x for x in keep if x not in olds]
json.dump(new,open('build/strings_new.json','w'),ensure_ascii=False,indent=0)
print('novos',len(new),sum(len(x) for x in new))
print(len(keep),sum(len(x) for x in keep))
