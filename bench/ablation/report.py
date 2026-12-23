import json,glob,os,collections
D=os.path.dirname(os.path.abspath(__file__))+'/'
names=sorted({os.path.basename(f).split('-')[0] for f in glob.glob(D+'*-verdicts.jsonl')})
for n in names:
    A=[json.loads(l) for f in glob.glob(D+n+'-*-answers.jsonl') for l in open(f)]; A=[a for a in A if a['method']=='small_fast']
    V=[json.loads(l) for f in glob.glob(D+n+'-*-verdicts.jsonl') for l in open(f)]
    w=lambda o:(sum(v['win']=='small_fast' for v in V if v['other']==o),sum(v['other']==o for v in V))
    t=sorted(a['ms']/1000 for a in A); print(f"{n:12} n={len(A)} median {t[len(t)//2]:.0f}s mean {sum(t)/len(t):.0f}s max {t[-1]:.0f}s | vs Sonnet {w('plain')} | vs full {w('small_full')}")
