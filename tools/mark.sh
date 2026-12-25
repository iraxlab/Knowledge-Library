# mark.sh : run after a successful publish. Records what is live.
python3 -I - <<'P'
import json,os,hashlib
L=json.load(open('/tmp/work/live.json'));h=lambda p:hashlib.sha256(open(p,'rb').read()).hexdigest()
P='/home/user/pub/';K='/home/user/kl/'
L={k:v for k,v in L.items() if not k.startswith('assets/covers/')}
for r,_,f in os.walk(P):
    for x in f:p=os.path.join(r,x);L[p[len(P):]]=h(p)
for b in json.load(open(P+'manifest.json')):
    q=f"pdf/{b['slug']}.pdf"
    if os.path.exists(K+q):L[q]=h(K+q)
json.dump(L,open('/tmp/work/live.json','w'));print(len(L),'files live')
P
M=/mnt/project-files/knowledge-library; cp /tmp/work/stage.py $M/tools/; cp /tmp/work/oldfigs.json /tmp/work/live.json $M/tools/; cp /home/user/kl/bundles.json $M/; cp /home/user/kl/assets/app.js $M/assets/
