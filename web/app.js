const $=s=>document.querySelector(s), el=id=>document.getElementById(id)
for(const a of document.querySelectorAll('[data-i]'))a.insertAdjacentHTML('afterbegin','<svg style="display:block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="#'+a.dataset.i+'"/></svg>')
const key=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9\p{L}]+/gu,' ').trim()
const local=new Map()
for(const line of `Olá, tudo bem?|שלום, מה נשמע?|Shalôm, má nishmá?
Bom dia|בוקר טוב|Bôker tov
Boa tarde|צהריים טובים|Tsohoráyim tovím
Boa noite|לילה טוב|Láila tov|Ao chegar à noite, diga ערב טוב (érev tov).
Eu te amo/Te amo/Eu amo você|אני אוהב אותך|Aní ohêv otákh|Homem falando com mulher.\nHomem para homem · אני אוהב אותך · Aní ohêv otkhá\nMulher para homem · אני אוהבת אותך · Aní ohévet otkhá\nMulher para mulher · אני אוהבת אותך · Aní ohévet otákh
Muito obrigado/Muito obrigada|תודה רבה|Todá rabá
Quanto custa?/Quanto custa isso?|כמה זה עולה?|Káma zê olê?
Onde fica o banheiro?/Onde é o banheiro?|איפה השירותים?|Êifo hasherutím?
Olá/Oi/Paz/Shalom|שלום|Shalôm
Tudo bem?/Como vai?/Como você está?/Tudo bom?|מה נשמע?|Má nishmá?
Oi tudo bem/Oi tudo bom/Olá como vai/Olá como você está|שלום, מה נשמע?|Shalôm, má nishmá?
Obrigado/Obrigada|תודה|Todá
Por favor/De nada|בבקשה|Bevakashá
Sim|כן|Ken
Não|לא|Lô
Até logo/Tchau/Adeus/Até mais|להתראות|Lehitraôt
Até amanhã|נתראה מחר|Nitraê makhár
Desculpe/Com licença/Desculpa|סליחה|Slikhá
Qual é o seu nome?/Como você se chama?/Qual seu nome?|איך קוראים לך?|Êikh kor'ím lekhá?|Para uma mulher, diga “Êikh kor'ím lákh?”.
Meu nome é Miguel/Me chamo Miguel|קוראים לי מיגל|Kor'ím li Miguél
Prazer em conhecer você/Muito prazer|נעים מאוד|Naím meód
Feliz aniversário/Parabéns pelo aniversário|יום הולדת שמח|Iôm hulédet samêakh
Feliz ano novo|שנה טובה|Shaná tová
Feliz Natal|חג מולד שמח|Khag molád samêakh
Eu sou brasileiro/Sou brasileiro|אני ברזילאי|Aní brazilái
Eu sou brasileira/Sou brasileira|אני ברזילאית|Aní brazilaít
Eu não falo hebraico/Não falo hebraico|אני לא מדבר עברית|Aní lô medabêr ivrít|Se quem fala é mulher · אני לא מדברת עברית · Aní lô medabéret ivrít
Você fala português?|אתה מדבר פורטוגזית?|Atá medabêr portuguezít?|Para uma mulher · את מדברת פורטוגזית? · At medabéret portuguezít?
Preciso de ajuda/Eu preciso de ajuda|אני צריך עזרה|Aní tsaríkh ezrá|Se quem fala é mulher · אני צריכה עזרה · Aní tsrikhá ezrá
Socorro|הצילו!|Hatsílu!
Água|מים|Máyim
Água por favor|מים בבקשה|Máyim bevakashá
A conta por favor|חשבון בבקשה|Kheshbôn bevakashá
Amor|אהבה|Ahavá
Deus|אלוהים|Elohím
Deus te abençoe/Que Deus te abençoe|אלוהים יברך אותך|Elohím ievarêkh otkhá|Para uma mulher, troque “otkhá” por “otákh”.
Bom dia meu amor|בוקר טוב אהוב שלי|Bôker tov ahúv shelí|Para uma mulher · בוקר טוב אהובה שלי · Bôker tov ahuvá shelí
Boa viagem|נסיעה טובה|Nessiá tová
Estou bem/Eu estou bem|אני בסדר|Aní bessêder
Brasil|ברזיל|Brazíl
Israel|ישראל|Issraêl
Hebraico|עברית|Ivrít`.split(/\n(?=[^\n|]+\|)/)){
const [aliases,...values]=line.split('|')
for(const s of aliases.split('/'))if(!local.has(key(s)))local.set(key(s),values)
}
const known={אני:'aní',את:'et',הוא:'hu',היא:'hi',הם:'hem',לא:'lô',מה:'má',איפה:'êifo',יש:'iêsh',טוב:'tov',טובה:'tová',בוקר:'bôker',בבוקר:'babôker',שלום:'shalôm',תודה:'todá',רבה:'rabá',למחר:'lemakhár',לישראל:'leissraêl',לנסוע:'linssôa',לחזור:'lakhzôr',הביתה:'habáita',תלמד:'tilmád',מחר:'makhár',היום:'haiôm',אתמול:'etmól',מים:'máyim',ירושלים:'ierushaláyim',עברית:'ivrít',ישראל:'issraêl',ברזיל:'brazíl',שלי:'shelí',מאוד:'meód',לקנות:'liknôt',כרטיס:'kartís',לרכבת:'larakévet',רכבת:'rakévet',מסעדה:'missadá',בבקשה:'bevakashá',עכשיו:'akhsháv',איך:'êikh',עם:'im',לך:'lekhá',זה:'zê',זאת:'zôt',בית:'báit',אתה:'atá',אנחנו:'anákhnu',צריכה:'tsrikhá',צריך:'tsaríkh',עזרה:'ezrá',אוהב:'ohêv',אוהבת:'ohévet',יום:'iôm',כל:'kol',כאן:'kan',כדי:'kedêi',כמה:'káma',אוכל:'ôkhel',שעה:'shaá',הזה:'hazê',שמש:'shémesh',שבת:'shabát',שמחה:'simkhá',שמח:'samêakh',חיים:'khayím',משפחה:'mishpakhá',ספר:'sêfer',כסף:'késsef',בדרך:'badérekh',תל:'tel',אביב:'avív',הים:'haiám',בעולם:'baolám',בעברית:'beivrít',השם:'hashêm',אלוהים:'elohím',היכן:'heikhán',מתי:'matái',למה:'láma',כי:'ki',עוד:'od',בשביל:'bishvíl',רק:'rak',גם:'gam',יודע:'iodêa',יודעת:'iodáat',נוסע:'nossêa',מגיע:'maguía',להגיע:'lehaguía'}
function word(w){
const bare=w.replace(/[^א-ת]/g,'')
if(bare==='רוצה')return w.includes('ָ')?'rotsá':'rotsê';if(bare==='את'&&w.includes('ַ'))return 'at';if(bare==='לך'&&w.includes('ָ'))return 'lákh';if(known[bare])return known[bare]
const cells=w.match(/[א-ת][^א-ת]*/g)||[]
let out=''
for(let i=0;i<cells.length;i++){
let c=cells[i],l=c[0],dot=c.includes('ּ'),last=i===cells.length-1
let v=/[ֲַָ]/.test(c)?'a':/[ֱֵֶ]/.test(c)?'e':c.includes('ִ')?'i':/[ֳׇֹ]/.test(c)?'o':c.includes('ֻ')?'u':''
let k=({'א':'','ב':dot?'b':'v','ג':'g','ד':'d','ה':last&&!v?'':'h','ו':'v','ז':'z','ח':'kh','ט':'t','י':'i','כ':dot?'k':'kh','ך':'kh','ל':'l','מ':'m','ם':'m','נ':'n','ן':'n','ס':'s','ע':'','פ':dot?'p':'f','ף':'f','צ':'ts','ץ':'ts','ק':'k','ר':'r','ש':c.includes('ׂ')?'s':'sh','ת':'t'})[l]
if(l==='ו'&&(v==='o'||(dot&&!v))) {out+=v||'u';continue}
if(l==='י'&&!v&&/[ie]$/.test(out)&&!c.includes('ְ'))continue
if(c.includes('ְ')&&!last&&((!i&&'בלמוהיש'.includes(l))||cells[i-1]?.includes('ְ')))v='e'
if(last&&'חע'.includes(l)&&v==='a'){out+='a'+k;continue}
if(k==='g'&&/[ei]/.test(v))k='gu'
if(k==='s'&&/[aeiou]$/.test(out)&&v)k='ss'
out+=k+v
}
return out||w
}
const src=el('source'),go=el('translate'),modal=el('modal')
let recent=[],ticket=0,timer
try{recent=JSON.parse(localStorage.ivrit1||'[]')}catch{}
function show(h='',p='',e='',msg=''){
stopVoice();el('speak').disabled=!h;el('he').textContent=h;el('pt').textContent=p;el('extra').textContent=e
el('status').hidden=!msg;el('status').textContent=msg
for(const b of document.querySelectorAll('.copy'))b.disabled=!el(b.dataset.target).textContent
}
function update(){
ticket++;show();go.disabled=!src.value.trim();el('count').textContent=src.value.length+' / 240'
}
function use(s,save=true){src.value=s;update();run(save)}
async function run(save=true){
const s=src.value.trim(),id=++ticket
if(!s)return
go.disabled=true
try{
let result=local.get(key(s))||recent.find(a=>a[0]===s)?.slice(1)
if(!result){
if(new TextEncoder().encode(s).length>500)throw Error('Encurte o texto para continuar.')
show('','Traduzindo…')
const r=await fetch('https://api.mymemory.translated.net/get?langpair=pt-BR%7Che&q='+encodeURIComponent(s),{signal:timeoutSignal()})
const j=await r.json()
if(id!==ticket)return
if(j.quotaFinished||+j.responseStatus===429)throw Error('Cota diária atingida. Use as frases locais ou tente amanhã.')
const h=j.responseData?.translatedText?.trim()
if(!r.ok||+j.responseStatus!==200||!/[א-ת]/.test(h))throw Error('Não encontrei uma tradução em hebraico. Tente reformular a frase.')
show(h,'Preparando a pronúncia…')
try{
let marked=await vowels(h.replace(/[\u0591-\u05bd\u05bf\u05c1\u05c2\u05c7]/g,''))
let p=marked.replace(/[א-ת][א-ת\u05b0-\u05bd\u05c1\u05c2\u05c7]*/g,word).replace(/(^|[.!?]\s+)([a-záéêíóôú])/g,x=>x.toUpperCase())
result=[h,p]
}catch(err){console.error(err);if(id===ticket)show(h,'','','Não foi possível calcular a pronúncia. Tente traduzir novamente.');return}
}
if(id!==ticket)return
show(...result)
if(save){recent=[[s,...result],...recent.filter(a=>a[0]!==s)].slice(0,20);persist()}
}catch(e){if(id===ticket)show('','','',e.name==='Error'?e.message:'Sem conexão com o tradutor. Tente novamente ou escolha uma frase abaixo.')}
finally{if(id===ticket)go.disabled=false}
}
function persist(){try{localStorage.ivrit1=JSON.stringify(recent)}catch{}}
src.oninput=update;go.onclick=()=>run();src.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();if(!go.disabled)run()}}
el('clear').onclick=()=>{src.value='';update();src.focus()}
function button(box,label,fn){let b=document.createElement('button');b.textContent=label;b.onclick=fn;box.append(b);return b}
for(const s of ['Bom dia','Boa noite','Muito obrigado','Eu te amo','Quanto custa?','Onde fica o banheiro?'])button($('.chips'),s,()=>use(s))
function openDialog(guide){
el('guide').hidden=!guide;el('title').textContent=guide?'Guia de leitura':'Histórico'
let box=el('items');box.replaceChildren()
if(!guide){
for(const [s,h] of recent){let b=button(box,'',()=>{modal.close();use(s)});for(const t of [s,h]){let a=document.createElement('span');a.textContent=t;a.dir='auto';b.append(a)}}
if(recent.length)button(box,'Limpar histórico',()=>{recent=[];persist();modal.close()})
else box.textContent='Suas traduções aparecerão aqui.'
}
modal.showModal()
}
el('closeBtn').onclick=()=>modal.close();el('help').onclick=()=>openDialog(true);el('historyBtn').onclick=()=>openDialog(false)
for(const b of document.querySelectorAll('.copy'))b.onclick=async()=>{
const a=el(b.dataset.target),toast=el('toast')
try{await navigator.clipboard.writeText(a.textContent);toast.textContent='Texto copiado'}catch{let r=document.createRange();r.selectNodeContents(a);getSelection().removeAllRanges();getSelection().addRange(r);toast.textContent=document.execCommand('copy')?'Texto copiado':'Selecione Copiar'}
toast.hidden=false;clearTimeout(timer);timer=setTimeout(()=>toast.hidden=true,1800)
}



function timeoutSignal(){
 const c=new AbortController()
 setTimeout(()=>c.abort(),18000)
 return c.signal
}
async function api(route,text){
 const r=await fetch('/api/'+route,{method:'POST',headers:{'X-Ivrit':'1'},body:text,signal:timeoutSignal()})
 if(!r.ok)throw Error(r.status===429?'Limite de uso atingido. Tente mais tarde.':'Serviço indisponível. Tente novamente.')
 return r
}
async function vowels(text){return (await api('vowels',text)).text()}
const player=new Audio(),speaker=el('speak'),speed=el('speed')
let seq=0,rate=1,lastText='',url='',playing=false
function stopVoice(){
 seq++;playing=false;player.pause();el('listenText').textContent='Ouvir'
}
player.onended=stopVoice
speed.onclick=()=>{rate=rate===1?.75:1;player.playbackRate=rate;speed.textContent=rate===1?'1×':'0,75×'}
speaker.onclick=async()=>{
 if(playing){stopVoice();return}
 const raw=el('he').textContent,id=++seq;const text=raw==='אני אוהב אותך' && el('pt').textContent.includes('otákh')?'אֲנִי אוֹהֵב אוֹתָךְ':raw
 playing=true;el('listenText').textContent='Carregando…'
 el('status').hidden=true
 try{
  if(lastText!==text){
   const blob=await (await api('speech',text)).blob()
   if(seq!==id)return
   if(url)URL.revokeObjectURL(url)
   player.src=url=URL.createObjectURL(blob);lastText=text
  }
  player.currentTime=0;player.playbackRate=rate
  await player.play()
  if(seq===id)el('listenText').textContent='Parar'
 }catch(e){
  if(seq!==id)return
  stopVoice();el('status').hidden=false
  el('status').textContent=e.name==='Error'?e.message:'Não foi possível ouvir. Confira a conexão e toque em Ouvir.'
 }
}
use(src.value,false)

