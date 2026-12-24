import sys,json,re
sys.path.insert(0,'mt')
import ctranslate2 as ct,sentencepiece as sp
p="translate-en_pt-1_9/"
model=ct.Translator(p+'model',device='cpu',compute_type='int8',intra_threads=4)
s=sp.SentencePieceProcessor(model_file=p+'sentencepiece.model')
data={}
for l in open('lex.txt',encoding='utf8'):
 a=l.strip().split('\t')
 if len(a)<7 or not re.fullmatch(r'H\d{4}[a-z]?',a[0]):continue
 k=a[0][1:].lstrip('0')
 if int(k.rstrip('abcdefghijklmnopqrstuvwxyz') or 0)>8674:continue
 data.setdefault(k,[a[3],a[6],a[5]])
terms=sorted(set(v[1] for v in data.values() if '-P' not in v[2] and v[1]))
out={}
print(len(terms),len(data),flush=True)
for i in range(0,len(terms),128):
 batch=terms[i:i+128]
 result=model.translate_batch([s.encode(t,out_type=str) for t in batch],beam_size=2,max_decoding_length=24,max_batch_size=32)
 for t,r in zip(batch,result):out[t]=s.decode(r.hypotheses[0])
 if i%1024==0:print(i,flush=True)
json.dump({k:[h,out.get(v,v),v] for k,(h,v,c) in data.items()},open('gloss.json','w',encoding='utf8'),ensure_ascii=False)
