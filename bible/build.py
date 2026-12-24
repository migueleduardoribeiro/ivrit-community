from sources import *
import unicodedata as ud,sys
from functools import lru_cache
out=Path(sys.argv[1])
out.mkdir(exist_ok=True,parents=True)
gloss=json.loads(Path('gloss.json').read_text(encoding='utf8'))
override={
'1':'pai','430':'Deus, deuses','1254a':'criar, formar','853':'marca o objeto direto definido','8064':'céus, céu','776':'terra, país, solo','7225':'princípio, começo','1961':'ser, estar, acontecer','4210':'salmo, cântico','1732':'Davi','7462b':'apascentar, pastorear','3808':'não','2637':'faltar, ter necessidade','3068':'SENHOR, nome divino (YHWH)','3069':'nome divino (YHWH)','3478':'Israel','559':'dizer, falar','7307':'espírito, sopro, vento','216':'luz','2822':'trevas, escuridão','4325':'água, águas','8414':'desolação, falta de forma','922':'vazio','5921':'sobre, acima de','6440':'face, presença','8415':'abismo, profundezas','7363':'pairar, mover-se','7200':'ver, perceber','3588':'que, pois, porque','2896':'bom, agradável','914':'separar, dividir','996':'entre','7121':'chamar, proclamar','3117':'dia, tempo','3915':'noite','6153':'tarde, entardecer','1242':'manhã','259':'um, único','7549':'firmamento, expansão','6213':'fazer, realizar','834':'que, quem, o qual','1697':'palavra, assunto, coisa','410':'Deus, poderoso','413':'a, para, em direção a','1121':'filho','120':'ser humano, humanidade','121':'Adão','802':'mulher, esposa','376':'homem, marido','4872':'Moisés','157':'amar','8085':'ouvir, escutar, obedecer','7965':'paz, bem-estar, integridade','2617':'bondade, amor leal','5315':'alma, vida, pessoa','3820':'coração, mente','3824':'coração, entendimento','4428':'rei','1004':'casa, família','1288':'abençoar','8034':'nome','6664':'justiça, retidão','6666':'justiça, retidão','136':'Senhor','4687':'mandamento','8451':'lei, instrução','3212':'ir, andar','1980':'andar, caminhar','5414':'dar, colocar','935':'vir, entrar','3318':'sair','3605':'todo, tudo','4480':'de, desde','5973':'com, junto a','589':'eu','595':'eu','1931':'ele, ela','859':'tu, você','2088':'este, isto','4100':'o quê, como','4310':'quem','369':'não há','5927':'subir','3389':'Jerusalém','85':'Abraão','3290':'Jacó','3327':'Isaque','4999':'pasto, morada','1877':'relva, vegetação','7257':'deitar, repousar','4496':'repouso, descanso','5095':'conduzir, guiar','7725':'voltar, restaurar','5148':'guiar, conduzir','4570':'trilha, caminho','4616':'para que, por causa de','1571':'também, até mesmo','1516':'vale','6757':'sombra da morte, escuridão profunda','3372':'temer, reverenciar','7451':'mal, mau','854':'com, junto de','7626':'vara, tribo','4938':'cajado, apoio','5162':'consolar, arrepender-se','2142':'lembrar','6944':'santidade, coisa sagrada','6918':'santo, sagrado','7227':'muito, numeroso','4305':'fazer chover','4975':'lombos','3789':'escrever','1870':'caminho, conduta','5650':'servo','430':'Deus, deuses'}
special={'יהוה':'Adonái','אלהים':'Elohím','בראשית':'Bereshít','השמים':'hashamáyim','הארץ':'haárets','והארץ':'vehaárets','ויאמר':'vaiômer','משה':'Moshê','ישראל':'Issraêl','דוד':'Davíd','לדוד':'leDavíd','ירושלם':'Ierushaláyim','אברהם':'Avrahám','יצחק':'Itskhák','יעקב':'Iaakóv','מים':'máyim','המים':'hamáyim','שמים':'shamáyim','אדני':'Adonái','רוח':'rúakh','ורוח':'verúakh','מזמור':'mizmôr','רעי':'roí','אחסר':'ekhssár','שמע':'shemá','אחד':'ekhád','אלהינו':'Elohênu','הוא':'hu','היא':'hi','כל':'kol','לא':'lô','את':'et','ואת':'veêt','על':'al','פני':'penêi','יהי':'iehí','ויהי':'vaiehí','אור':'or','היתה':'haitá','תהו':'tôhu','ובהו':'vavôhu','וחשך':'vekhôshekh','תהום':'tehôm','מרחפת':'merakhéfet','כי':'ki','טוב':'tov','בין':'bên','וירא':'vaiár','אשר':'ashêr','אני':'aní','אמר':'amár','יום':'iom','לילה':'láila','בקר':'bôker','ערב':'érev'}
override.update({'5971':'povo, nação','1696':'falar, declarar','3947':'tomar, receber','7971':'enviar','2009':'eis, veja','428':'estes, estas','5375':'erguer, carregar','251':'irmão','6965':'levantar-se, permanecer','7760':'pôr, colocar','3541':'assim, deste modo','1992':'eles','2022':'monte, montanha','1419':'grande','5975':'ficar de pé, permanecer','1368':'poderoso, guerreiro','3130':'José','1285':'aliança','559':'dizer, falar'})


special.update({'בנאות':'binôt','דשא':'déshe','ירביצני':'iarbitsêni','מי':'mêi','מנחות':'menukhôt','ינהלני':'ienahalêni','נפשי':'nafshí','ישובב':'ieshovêv','ינחני':'iankhêni','במעגלי':'vemaaguelêi','צדק':'tsédek','למען':'lemáan','שמו':'shemô','בגיא':'veguê','צלמות':'tsalmávet','עמדי':'imadí','אתה':'atá','המה':'hêma','ינחמני':'ienakhamúni','ויאמר':'vaiômer','בכל':'bekhol','ובכל':'uvekhol','מאד':'meód','ואהבת':'veahavtá','אלהיך':'Elohêkha','עליו':'aláv','אליו':'eláv','בני':'benêi','לפני':'lifnêi','איש':'ish','האלהים':'haElohím','שלום':'shalôm'})
override.update({
'8104':'guardar, observar, obedecer','5769':'eternidade, duração indefinida','6310':'boca, abertura','6680':'ordenar, mandar','5307':'cair','8269':'príncipe, governante','175':'Arão','7704b':'campo, terreno','5493':'desviar-se, afastar, remover','6485a':'contar, inspecionar, visitar','3899':'pão, alimento','8010':'Salomão','6635b':'exércitos','5930a':'holocausto, oferta queimada','7126':'aproximar-se, apresentar','639':'nariz, ira','6629':'rebanho de ovelhas ou cabras','894':'Babilônia','4294':'tribo, vara','4390':'encher, completar','520a':'côvado, medida de comprimento','5288':'menino, jovem, servo','2398':'pecar, errar','4639':'obra, trabalho, ação','2428':'força, valor, riqueza, exército','5771':'iniquidade, culpa','2233':'semente, descendência','7130':'interior, meio','127':'solo, terra','4150':'tempo marcado, reunião','3091':'Josué','5186':'estender, inclinar','7901':'deitar-se','3254':'acrescentar, tornar a fazer','905':'separação, parte, vara','3709':'palma da mão, planta do pé','1540':'revelar, descobrir, exilar','5612a':'livro, rolo, documento','3383':'Jordão','669':'Efraim','6942':'santificar, consagrar','1144':'Benjamim','1984b':'louvar, gloriar-se','2490c':'começar, profanar','2803':'pensar, planejar, considerar','1166':'possuir, casar-se','3063':'Judá','8283':'Sara','8535':'íntegro, irrepreensível','2351':'exterior, rua','5002':'declaração, oráculo','1696':'falar, declarar','4725':'lugar, local','7999':'completar, retribuir, pagar','376':'homem, marido','2421':'viver, conservar a vida','3559a':'firmar, preparar','241':'ouvido, orelha','5975':'ficar de pé, permanecer','3701':'prata, dinheiro','6258':'agora','517':'mãe','4941':'juízo, direito, justiça','1241':'gado bovino','1288':'abençoar','1697':'palavra, coisa, assunto'})
@lru_cache(None)
def roman(w,k):
 bare=re.sub('[^א-ת]','',w)
 if k in ('3068','3069') and bare.endswith('יהוה'):
  return {'ו':'va','ב':'ba','ל':'la','מ':'me','כ':'ka'}.get(bare[:-4],'')+('Elohím' if k=='3069' else 'Adonái')
 if bare=='לא' and k=='l':return 'lô'
 if bare=='כל' and 'ֹ' in w:return 'kol'
 if k=='1254a' and bare=='ברא':return 'bará'
 if bare=='מי' and k!='4325':return 'mi'
 if bare=='בני' and 'ִ' in w:return 'bení'
 if bare=='הוא' and 'ִ' in w:return 'hi'
 if bare=='מנחות' and k!='4496':return 'menakhôt'
 if bare in special and (bare not in ['רעי','שמע','אדני','וירא','בקר','את','ואת','אמר'] or k in ['7462b','8085','136','7200','1242','853','559']):return special[bare]
 cells=re.findall('[א-ת][^א-ת]*',w)
 result=''
 for i,c in enumerate(cells):
  a=c[0];d='ּ' in c;last=i==len(cells)-1
  v=next((v for v,x in [('a','ֲַָ'),('e','ֱֵֶ'),('i','ִ'),('o','ֳׇֹֺ'),('u','ֻ')] if any(y in c for y in x)),'')
  b={'א':'','ב':'b' if d else 'v','ג':'g','ד':'d','ה':'' if last and not v else 'h','ו':'v','ז':'z','ח':'kh','ט':'t','י':'i','כ':'k' if d else 'kh','ך':'kh','ל':'l','מ':'m','ם':'m','נ':'n','ן':'n','ס':'s','ע':'','פ':'p' if d else 'f','ף':'f','צ':'ts','ץ':'ts','ק':'k','ר':'r','ש':'s' if 'ׂ' in c else 'sh','ת':'t'}[a]
  if a=='ו' and (v=='o' or (d and not v)):result+=v or 'u';continue
  if a=='י' and not v and i==len(cells)-2 and cells[-1]=='ו' and result.endswith('a'):continue
  if a=='י' and not v and result.endswith(('i','e')) and 'ְ' not in c:continue
  if 'ְ' in c and not last and (i==0 or d or 'ְ' in cells[i-1]):v='e'
  if last and a in 'חע' and v=='a':result+='a'+b;continue
  if b=='g' and v in ('e','i'):b='gu'
  if b=='s' and result.endswith(tuple('aeiou')) and v:b='ss'
  result+=b+v
 return result or bare
lex={'l':['לְ','a, para','to, for'],'b':['בְּ','em, com','in, with'],'m':['מִ','de, desde','from'],'k':['כְּ','como, conforme','like'],'i':['הֲ','partícula interrogativa','question marker']}; missing=collections.Counter()
for k,(h,p,e) in gloss.items():
 p=' '.join(p.replace('▁',' ').strip('. ').split())
 p=re.sub('^para ','',p,flags=re.I)
 if ': ' in p and p.split(': ')[0].lower()==p.split(': ')[1].lower():p=p.split(': ')[0]
 if '-P' in p or len(p)>75:p=e
 lex[k]=[h,override.get(k,override.get(re.sub('[a-z]','',k),p or e)),e]
for k in list(lex):lex.setdefault(re.sub('[a-z]','',k),lex[k])
def word(a):
 h=ud.normalize('NFC',re.sub('[^א-ת\u05b0-\u05bc\u05c1\u05c2\u05c7]','',''.join(a.itertext())))
 lm=a.get('lemma','').split('/')[-1].replace(' ','').lstrip('0')
 k=lm if lm in lex else re.sub('[^0-9]','',lm)
 if not k and lm in lex:k=lm
 if k not in lex:missing[lm]+=1
 return [h,k,roman(h,k)]
def save(name,data):
 (out/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')),encoding='utf8')
vers=collections.defaultdict(list)
for book in books:
 for v in ET.parse(base/(book+'.xml')).findall('.//{*}verse'):
  ref=v.get('osisID');target=mapping.get(ref,ref)
  if ref=='1Kgs.22.44':target='1Kgs.22.43'
  ket=[]
  for el in v:
   if el.tag.endswith('}note') and ref in ['Ps.13.6','Isa.63.19'] and (el.text or '').startswith('KJV:'):target=el.text[4:]
   if el.tag.endswith('}w'):
    if el.get('type')=='x-ketiv':ket.append(el);continue
    if ket:vers[target].extend(word(x) for x in ket);ket=[]
    vers[target].append(word(el))
   if el.tag.endswith('}note') and el.get('type')=='variant':
    q=el.findall(".//{*}rdg[@type='x-qere']/{*}w")
    if q:vers[target].extend(word(x) for x in q);ket=[]
  if ket:vers[target].extend(word(x) for x in ket)
assert set(pt)-set(vers)=={'Neh.7.68'},set(pt)-set(vers)
vers['Neh.7.68']=vers['Ezra.2.66']
refmap={};chapters=collections.defaultdict(list)
for key,t in pt.items():
 b,c,n=key.split('.');c=int(c);n=int(n)
 if n==1 and f'{b}.{c}' in titles:t=titles[f'{b}.{c}']+' '+t
 words=[x for x in vers[key] if x[0]]
 assert words and n==len(chapters[b,c])+1,key
 chapters[b,c].append([t,words])
for (b,c),ch in chapters.items():
 save(b+str(c),ch);refmap.setdefault(b,[names[b],[]])[1].append(len(ch))
assert not missing,missing
assert len(chapters)==929 and len(pt)==23145
assert all(h and k in lex and p for ws in vers.values() for h,k,p in ws)
save('books',refmap);save('lex',lex)
print(len(vers),len(chapters),len(lex),missing.most_common(40),sum(missing.values()))
print('longest',max((sum(len(w[0])+1 for w in vs),k) for k,vs in vers.items()))
