# order.py: sets each book's place on its shelf from shelf-order.txt (authors together, best-known first) and its short author name "by"
import json,os,re
D=os.path.dirname(os.path.abspath(__file__));P='/home/user/kl/manifest.json'
m=json.load(open(P));cat=None;G={}
for l in open(D+'/shelf-order.txt'):
    l=l.strip()
    if l.startswith('## '): cat=l[3:];G[cat]=[]
    elif l and l[0]!='#': a,s=l.rsplit(':',1);G[cat].append((a,s.split()))
B={b['slug']:b for b in m};seen=set()
start={'Magick & Thelema':2,'Influence & Intelligence':3,'Astrology':3}   # keeps the shelves themselves in the order they had
for c,g in G.items():
    r=start.get(c,1)
    here=[b for b in m if b['category']==c]; listed={s for _,x in g for s in x}
    late=[b for b in here if b['slug'] not in listed]
    for a,x in g:
        x=x+[b['slug'] for b in late if b['author'].startswith(a)]
        for s in x:
            if s not in B: print('order: no such book',s) if s!='return-to-life' else 0; continue
            if B[s]['category']!=c: print('order: wrong shelf',s,B[s]['category']); continue
            if s in seen: print('order: twice',s)
            seen.add(s);B[s]['rank']=r;B[s]['by']=a;r+=1
    for b in late:
        if b['slug'] not in seen: print('order: STOP, add to shelf-order.txt:',c,b['slug'],'|',b['author']);b['rank']=r;b['by']=b['author'];r+=1;seen.add(b['slug'])
for b in m: b.setdefault('by',b['author'])
json.dump(m,open(P,'w'),ensure_ascii=False,separators=(',',':'))
