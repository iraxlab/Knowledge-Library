# builds /home/user/pub: the live site's shared files. Covers (24 a file) and new books' diagrams are grouped, because an artifact holds at most 512 files.
import json,re,os,shutil,base64
K='/home/user/kl/';P='/home/user/pub/';H='feeling-is-the-secret'
J=lambda p:json.load(open(p));W=lambda p,o:open(p,'w').write(json.dumps(o,ensure_ascii=False,separators=(',',':')))
shutil.rmtree(P,ignore_errors=True)
for d in ('texts','covers','figs','assets'):os.makedirs(P+d)
m=[b for b in J(K+'manifest.json') if b['slug']!=H]
has=lambda s:os.path.exists(K+f'assets/covers/{s}.jpg')
B=J(K+'bundles.json') if os.path.exists(K+'bundles.json') else {'covers':{},'figs':{}}
c=B['covers'];new=[b for b in m if b['slug'] not in c and has(b['slug'])]
if not c:new.sort(key=lambda b:(b['category'],b['rank']))
for b in new:
    n=max(c.values(),default=1); n+= sum(v==n for v in c.values())>=24; c[b['slug']]=n
f=B['figs'];size={}
OLD=set(J('/tmp/work/oldfigs.json'))
own=[b for b in m if b.get('figs') and b['figs'] not in OLD]
sz=lambda s:os.path.getsize(K+f'figs/{s}.json')
for b in own:
    if b['slug'] not in f:
        n=max(f.values(),default=1); n+= sum(sz(s) for s,v in f.items() if v==n)+sz(b['slug'])>1300000; f[b['slug']]=n
W(K+'bundles.json',B)
# the original books' diagrams, grouped the same way in figs/old-NN.json
fo=B.setdefault('old',{})
for q in sorted(OLD):
    if q not in fo:
        z=lambda s:os.path.getsize(K+s)
        n=max(fo.values(),default=1); n+= sum(z(s) for s,v in fo.items() if v==n)+z(q)>1300000; fo[q]=n
W(K+'bundles.json',B)
cv={};fg={}
for b in m:
    s=b['slug']
    if s not in c: continue
    n=c[s];b['cv']=f'covers/{n:02}.json'
    cv.setdefault(b['cv'],{})[s]='data:image/jpeg;base64,'+base64.b64encode(open(K+f'assets/covers/{s}.jpg','rb').read()).decode()
    if s in f: b['figs']=f'figs/new-{f[s]:02}.json'; fg.setdefault(b['figs'],{}).update(J(K+f'figs/{s}.json'))
for x in m:
    q=x.get('figs')
    if q in fo: x['figs']=f'figs/old-{fo[q]:02}.json'; fg.setdefault(x['figs'],{}).update(J(K+q))
for k,v in {**cv,**fg}.items():W(P+k,v)
W(P+'manifest.json',m);W(P+'search-index.json',[b for b in J(K+'search-index.json') if b['slug']!=H])
for t in os.listdir(K+'texts'):
    if H not in open(K+'texts/'+t).read(): shutil.copy(K+'texts/'+t,P+'texts/'+t); continue
    d=J(K+'texts/'+t);d.pop(H,None);W(P+'texts/'+t,d)
shutil.copy(K+'assets/app.js',P+'assets/app.js')
n=sum(b['category']!='Start here' and not b.get('own') for b in m)
open(P+'index.html','w').write(re.sub(r'A library of \d+ book entries',f'A library of {n} book entries',open(K+'index.html').read()))
# what differs from the last publish
import hashlib
L=J('/tmp/work/live.json') if os.path.exists('/tmp/work/live.json') else {}
ch=[]
for r,_,fs in os.walk(P):
    for x in fs:
        p=os.path.join(r,x);h=hashlib.sha256(open(p,'rb').read()).hexdigest();q=p[len(P):]
        if L.get(q)!=h:ch.append((q,p))
for b in m:
    q=f"pdf/{b['slug']}.pdf"
    if not os.path.exists(K+q): continue
    if L.get(q)!=hashlib.sha256(open(K+q,'rb').read()).hexdigest():ch.append((q,K+q))
print(n,'books;',len(cv),'cover files;',len(fg),'new figs files');print(json.dumps([{'as':a,'path':b} for a,b in sorted(ch)]))
