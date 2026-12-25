import subprocess,glob,re
def load(D='/mnt/project-files/mind-techniques-manual/originals'):
    out=[]
    for f in sorted(glob.glob(D+'/technique-*.pdf')):
        L=[x.strip() for x in subprocess.run(['pdftotext','-raw',f,'-'],capture_output=True,text=True).stdout.replace('\f','').split('\n') if x.strip()]
        num=re.search(r'TECHNIQUE (\d+)',L[0])[1];title=L[1];src=L[2].replace('Source: ','')
        r=L[3:];acc=''
        while r and acc.replace(' ','').replace('-','')!=title.replace(' ','').replace('-',''): acc+=' '+r.pop(0)
        S=[]
        for l in r:
            up=l.upper()==l and re.search('[A-Z]',l)
            if up:
                if S and not S[-1][1]: S[-1][0]+=' '+l
                else: S.append([l,[]])
            else: S[-1][1].append(l)
        out.append((f,num,title,src,S))
    return out
if __name__=='__main__':
    for f,n,t,s,S in load(): print(n,t,'|',s,'|',[len(x[1]) for x in S]);print('   ',S[0],S[-1])
