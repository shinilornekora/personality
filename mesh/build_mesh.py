# Собирает фигуру из базовой модели MakeHuman (CC0): три возраста + опорные точки суставов.
# Запуск: python3 build_mesh.py <папка с base.obj и t/> [female]  ->  mesh.json или meshF.json
import sys,json,base64,os
import numpy as np
S=sys.argv[1];SEX=sys.argv[2] if len(sys.argv)>2 else 'male';V=[];G={};g=None
for l in open(S+'/base.obj'):
    if l[:2]=='v ':V.append(list(map(float,l.split()[1:4])))
    elif l[:2]=='g ':g=l.split()[1];G.setdefault(g,[])
    elif l[:2]=='f ':G[g].append([int(x.split('/')[0])-1 for x in l.split()[1:]])
V=np.array(V)
def tg(n):
    d=np.zeros_like(V)
    for l in open(f'{S}/t/macrodetails/{n}.target'):
        if l[0]!='#' and l.strip():
            p=l.split();d[int(p[0])]=list(map(float,p[1:4]))
    return d
def age(a,prop,thin):
    v=V+tg(f'caucasian-{SEX}-{a}')+tg(f'universal-{SEX}-{a}-averagemuscle-averageweight')*(1-thin)
    if thin:v=v+tg(f'universal-{SEX}-{a}-averagemuscle-minweight')*thin
    if prop:v=v+tg(f'proportions/{SEX}-{a}-averagemuscle-averageweight-idealproportions')*prop
    return v
A=[age('baby',0,0),age('child',.5,.35),age('young',.8,.35)]
body=[f for k in('body','helper-l-eye','helper-r-eye') for f in G[k]]
used=sorted({i for f in body for i in f});m={v:i for i,v in enumerate(used)}
idx=[]
for f in body:
    f=[m[i] for i in f];idx+=[f[0],f[1],f[2]]
    if len(f)==4:idx+=[f[0],f[2],f[3]]
J=[k for k in G if k.startswith('joint-') and not any(s in k for s in('toe','tongue','target','lid'))]
out={'n':len(used),'idx':base64.b64encode(np.array(idx,'<u2').tobytes()).decode(),'pos':[],'joints':{}}
for a in A:
    b=a[used];y0=b[:,1].min();H=b[:,1].max()-y0;cz=b[:,2].mean()
    f=lambda p:(p-[0,y0,cz])/H           # рост нормирован к 1
    out['pos'].append(base64.b64encode(np.round(f(b)*32000).astype('<i2').tobytes()).decode())
    for j in J:
        vi=sorted({i for q in G[j] for i in q});out['joints'].setdefault(j[6:],[]).append([round(float(x),4) for x in f(a[vi].mean(0))])
    print(H,f(b).min(0),f(b).max(0))
json.dump(out,open(os.path.dirname(os.path.abspath(__file__))+('/meshF.json' if SEX=='female' else '/mesh.json'),'w'),separators=(',',':'))
print(len(used),len(idx)//3)
