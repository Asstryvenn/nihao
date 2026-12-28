"""Термины CSCA: tools/csca/terms.txt -> site/data/terms.json. Запуск: python3 tools/build_terms.py"""
import json
from pathlib import Path
R=Path(__file__).resolve().parent; o={};k='';bad=[]
for i,l in enumerate((R/'csca/terms.txt').read_text('utf-8').splitlines(),1):
    if not l.strip(): continue
    if l[0]=='#': k=l[1:]; o[k]=[]; continue
    a=l.split('|')
    if len(a)!=10: bad.append((i,len(a),l[:40])); continue
    for c in a[5].split(';'):
        if c[0] not in 'XOLACDPTRBEGV': bad.append((i,'рисунок',c))
    if len({x[0] for x in o[k]}&{a[0]}): bad.append((i,'повтор',a[0]))
    o[k].append(a)
json.dump(o,open(R.parent/'site/data/terms.json','w'),ensure_ascii=False,separators=(',',':')); print({k:len(v) for k,v in o.items()},'ошибок',len(bad),bad[:8])
