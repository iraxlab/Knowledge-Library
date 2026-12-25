# tiny black-on-white SVG helper: flow, cols, cycle, bars, stack, scale
import textwrap, html, math
OUT='/tmp/g/figs/'
F='font-family="Georgia,serif" fill="#000"'
def T(x,y,s,sz=20,b=False,a='middle',i=False):
    return f'<text x="{x:.0f}" y="{y:.0f}" font-size="{sz}" text-anchor="{a}" {F}{" font-weight=\"bold\"" if b else ""}{" font-style=\"italic\"" if i else ""}>{html.escape(s)}</text>'
def para(x,y,s,w,sz=18,b=False,a='middle'):
    L=[l for p in s.split('\n') for l in (textwrap.wrap(p,max(6,int(w/(sz*0.53)))) or [''])]
    return ''.join(T(x,y+k*sz*1.28,l,sz,b,a) for k,l in enumerate(L)),len(L)*sz*1.28
def lines(s,w,sz): return sum(len(textwrap.wrap(p,max(6,int(w/(sz*0.53)))) or ['']) for p in s.split('\n'))
def box(x,y,w,h,r=8,sw=2,fill='#fff'): return f'<rect x="{x:.0f}" y="{y:.0f}" width="{w:.0f}" height="{h:.0f}" rx="{r}" fill="{fill}" stroke="#000" stroke-width="{sw}"/>'
def arr(x1,y1,x2,y2): return f'<line x1="{x1:.0f}" y1="{y1:.0f}" x2="{x2:.0f}" y2="{y2:.0f}" stroke="#000" stroke-width="2.4" marker-end="url(#a)"/>'
def save(n,w,h,body):
    open(OUT+n+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" width="{w:.0f}" height="{h:.0f}"><defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs><rect width="100%" height="100%" fill="#fff"/>{body}</svg>')
def tb(x,y,w,h,head,sub='',hs=20,ss=16):
    n1=lines(head,w-20,hs)*hs*1.28; n2=lines(sub,w-20,ss)*ss*1.28 if sub else 0
    y0=y+(h-n1-n2)/2+hs*.95; a,_=para(x+w/2,y0,head,w-20,hs,True); b=para(x+w/2,y0+n1,sub,w-20,ss)[0] if sub else ''
    return box(x,y,w,h)+a+b
def need(items,w,hs=20,ss=16): return max(lines(a,w-20,hs)*hs*1.28+(lines(b,w-20,ss)*ss*1.28 if b else 0) for a,b in items)+30
def norm(it): return [(i,'') if isinstance(i,str) else i for i in it]
def flow(n,title,items,per=4):            # left-to-right boxes, wrapping rows
    items=norm(items);W=1000;per=min(per,len(items));g=34;w=(W-60-g*(per-1))/per;h=need(items,w);s=T(W/2,40,title,26,True)
    for k,(a,b) in enumerate(items):
        r,c=divmod(k,per);x=30+c*(w+g);y=66+r*(h+40);s+=tb(x,y,w,h,a,b)
        if k<len(items)-1:
            s+= arr(x+w+3,y+h/2,x+w+g-3,y+h/2) if c<per-1 else f'<path d="M{x+w/2:.0f} {y+h+2:.0f} V{y+h+20:.0f} H{30+w/2:.0f} V{y+h+37:.0f}" fill="none" stroke="#000" stroke-width="2.4" marker-end="url(#a)"/>'
    save(n,W,66+math.ceil(len(items)/per)*(h+40)-10,s)
def ladder(n,title,items):                # top-to-bottom steps
    items=norm(items);W=900;y=66;s=T(W/2,40,title,26,True)
    for k,(a,b) in enumerate(items):
        h=need([(a,b)],W-160)
        s+=tb(80,y,W-160,h,a,b)
        if k<len(items)-1:s+=arr(W/2,y+h+2,W/2,y+h+26)
        y+=h+28
    save(n,W,y,s)
def cols(n,title,cs):                     # side-by-side lists: [(head,[lines])]
    W=1000;c=len(cs);g=24;w=(W-60-g*(c-1))/c;H=0;parts=[];s=T(W/2,40,title,26,True)
    for k,(hd,ls) in enumerate(cs):
        x=30+k*(w+g);y=66;a,h1=para(x+w/2,y+32,hd,w-20,21,True);p=a;yy=y+32+h1+14
        p+=f'<line x1="{x:.0f}" x2="{x+w:.0f}" y1="{yy-24:.0f}" y2="{yy-24:.0f}" stroke="#000" stroke-width="1.5"/>'
        for l in ls:
            q,hh=para(x+16,yy+4,'• '+l,w-28,17,a='start');p+=q;yy+=hh+8
        parts.append(p);H=max(H,yy)
    for k in range(c): s+=box(30+k*(w+g),66,w,H-66,8,2)+parts[k]
    save(n,W,H+20,s)
def cycle(n,title,items,mid=''):
    items=norm(items);W=900;R=250;N=len(items);w=230;h=need(items,w,19,15);cy=66+h/2+R;s=T(W/2,40,title,26,True);P=[]
    for k in range(N):
        t=-math.pi/2+2*math.pi*k/N;P.append((W/2+R*1.22*math.cos(t),cy+R*math.sin(t)))
    for k in range(N):
        (x1,y1),(x2,y2)=P[k],P[(k+1)%N];dx,dy=x2-x1,y2-y1
        t=min((w/2+6)/abs(dx) if dx else 9,(h/2+6)/abs(dy) if dy else 9);
        if t<.5:s+=arr(x1+dx*t,y1+dy*t,x2-dx*t,y2-dy*t)
    for (x,y),(a,b) in zip(P,items): s+=tb(x-w/2,y-h/2,w,h,a,b,19,15)
    if mid:s+=para(W/2,cy-8,mid,230,19,True)[0]
    save(n,W,max(y for _,y in P)+h/2+24,s)
def bars(n,title,rows,unit='',note=''):
    W=1000;m=max(v for _,v,*_ in rows);y=72;s=T(W/2,40,title,26,True)
    for r in rows:
        l,v=r[:2];lab=r[2] if len(r)>2 else f'{v}{unit}';s+=T(330,y+24,l,18,a='end')+f'<rect x="345" y="{y+4}" width="{max(3,v/m*440):.0f}" height="28" fill="#fff" stroke="#000" stroke-width="2"/>'+T(355+v/m*440,y+25,lab,18,True,'start');y+=44
    if note:s+=T(W/2,y+20,note,16,i=True);y+=30
    save(n,W,y+12,s)
def stack(n,title,items):                 # layered levels, first = top
    items=norm(items);W=900;y=62;s=T(W/2,40,title,26,True)
    for a,b in items:
        h=need([(a,b)],W-100)-8;s+=box(50,y,W-100,h,0)+'';n1=lines(a,W-120,20)*25.6;s+=para(W/2,y+30,a,W-120,20,True)[0]+(para(W/2,y+30+n1-2,b,W-120,16)[0] if b else '');y+=h
    save(n,W,y+18,s)
