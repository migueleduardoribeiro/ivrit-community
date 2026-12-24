from pathlib import Path
import re,xml.etree.ElementTree as ET,json,collections
base=Path("morphhb-master/wlc")
books="Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal".split()
pt={}; titles={}; names={}
for book,f in zip(books,sorted(Path('por').glob('*.usfm'))):
 for l in f.read_text(encoding='utf8').splitlines():
  if l.startswith('\\h '):names[book]=l[3:].strip()
  if l.startswith('\\c '):ch=int(l.split()[1])
  if l.startswith('\\d '):titles[f'{book}.{ch}']=l[3:].strip()
  if l.startswith('\\v '):
   _,n,t=l.split(maxsplit=2)
   pt[f'{book}.{ch}.{n}']=' '.join(re.sub(r'\\f .*?\\f\*|\\add\*?', '',t).split()).replace(' ,',',').replace(' .','.')
mapping={v.get('wlc'):v.get('kjv') for v in ET.parse(base/'VerseMap.xml').findall('.//{*}verse') if '!' not in str(v.attrib)}
