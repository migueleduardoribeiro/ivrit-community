from pathlib import Path
import json
folder=Path(__file__).resolve().parents[1]/'web'/'text'
def read(key):
    return json.loads((folder/(key+'.json')).read_text(encoding='utf8'))
books=read('books')
lex=read('lex')
assert len(books)==39
verses=chapters=words=0
for code,(name,counts) in books.items():
    for i,count in enumerate(counts,1):
        ch=read(code+str(i))
        assert len(ch)==count
        chapters+=1
        verses+=count
        for pt,row in ch:
            assert pt.strip() and row and chr(92) not in pt
            assert len(' '.join(w[0] for w in row))<=480
            for he,k,roman in row:
                assert he and roman and k in lex and lex[k][1]
                words+=1
assert chapters==929 and verses==23145
assert [w[1] for w in read('Gen1')[0][1]]==['7225','1254a','430','853','8064','853','776']
assert read('Deut6')[3][1][-1][2]=='ekhád'
assert read('Ps23')[0][1][3][1]=='7462b'
assert read('Neh7')[67][1]==read('Ezra2')[65][1]
print(chapters,verses,words)
