# manual.py : puts Five's Mind Techniques Manual (own sheets, not a library book) on the library's main page.
# Run after build.py of the manual, then stage.py. The PDF is Five's own file, unchanged.
import sys,json,subprocess,io,base64,shutil,os,re
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mtparse import load
from PIL import Image
K='/home/user/kl/';S='mind-techniques-manual';SRC='/mnt/project-files/mind-techniques-manual/Mind-Techniques-Manual.pdf'
J=lambda p:json.load(open(K+p));W=lambda p,o:open(K+p,'w').write(json.dumps(o,ensure_ascii=False,separators=(',',':')))
T=load();cap=lambda s:' '.join(w if w[:1].isdigit() else '-'.join(p.capitalize() for p in w.split('-')) for w in s.split())
fix=lambda t:re.sub(r'(?<!^)\b(Of|And|For|From)\b',lambda m:m[0].lower(),cap(t))
md=[];figs={}
for f,n,t,src,secs in T:
    png=subprocess.run(['pdftoppm','-r','130','-png','-singlefile',f],capture_output=True).stdout
    b=io.BytesIO();Image.open(io.BytesIO(png)).convert('RGB').quantize(48).convert('RGB').save(b,'WEBP',lossless=True)
    k=f'{S}-{n}';figs[k]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
    md+=[f'## {n} {fix(t)}',f'*{src}*',f'![Technique {n}]({k})']
    out=[]
    for i,(h,L) in enumerate(secs,1):
        J2=[]
        for l in L:
            if J2 and l[0].islower(): J2[-1]+=' '+l
            else: J2.append(l)
        assert len(J2)==3,(n,h,J2)
        out.append(f'{i}. **{h.capitalize()}.** '+' '.join(J2).replace('___','\u2026'))
    assert len(out)==6,n
    md.append('\n'.join(out))
body='\n\n'.join(md)+'\n'
m=J('manifest.json');idx=J('search-index.json');old=next((b for b in m if b['slug']==S),None)
file=old['file'] if old else 'texts/own.json'
e=dict(slug=S,title='Mind Techniques Manual',author='Signal over Noise',credit=f'Working draft, techniques {T[0][1]} to {T[-1][1]}',category='My manuals',rank=0,year='',tags=['state','neuroplasticity','concentration'],summary=f'All {len(T)} technique sheets in one place, each shown as you made it with its six steps written out below. The PDF holds the same sheets.',words=len(body.split()),own=True,file=file,figs=f'figs/{S}.json')
if old: m[m.index(old)]=e
else: m.append(e)
t=J(file) if os.path.exists(K+file) else {}
t[S]=f'---\ntitle: {e["title"]}\n---\n'+body
W(file,t);W(e['figs'],figs);W('manifest.json',m)
idx=[x for x in idx if x['slug']!=S]+[{'slug':S,'t':(e['title']+' '+e['author']+' '+e['summary']+' '+' '.join(x[2]+' '+x[3]+' '+' '.join(h for h,_ in x[4]) for x in T)).lower()}]
W('search-index.json',idx);shutil.copy(SRC,K+f'pdf/{S}.pdf');shutil.copy('/tmp/g/covers/'+S+'.jpg',K+f'assets/covers/{S}.jpg')
print(len(T),'techniques',sum(map(len,figs.values()))//1000,'KB figs');print(body[:1100])
