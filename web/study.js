(()=>{
const id=x=>document.getElementById(x),book=id('bookPick'),chap=id('chapterPick'),verse=id('versePick'),lines=id('lines'),info=id('info'),root=id('study')
let books,dict,version=0,voiceId=0,current,voiceURL,pace=1
const audio=new Audio()
function elem(tag,value,cls){
 const a=document.createElement(tag)
 if(value!=null)a.textContent=value
 if(cls)a.className=cls
 return a
}
function action(t,f,cls){
 const b=elem('button',t,cls);b.onclick=f;return b
}
async function read(k){
 const r=await fetch('/text/'+k+'.json')
 if(!r.ok)throw Error()
 return r.json()
}
function silence(){
 voiceId++;audio.pause()
 if(current)current.textContent=current.dataset.idle
 if(voiceURL){URL.revokeObjectURL(voiceURL);voiceURL=null}
 current=null
}
audio.onended=silence
function spoken([w,k]){
 if(k==='3068'||k==='3069')return w.replace(/י[\u05b0-\u05c7]*ה[\u05b0-\u05c7]*ו[\u05b0-\u05c7]*ה[\u05b0-\u05c7]*$/,k==='3068'?'אֲדֹנָי':'אֱלֹהִים')
 return w
}
function playButton(text,key){
 const idle='▷ Ouvir'
 const b=action(idle,async()=>{
  const old=current;silence()
  document.querySelectorAll('.voiceError').forEach(a=>a.remove())
  if(old===b)return
  const token=voiceId;current=b;b.textContent='Carregando…'
  try{
   let cache,res
   const path='/ivrit-audio/v1/'+encodeURIComponent(key)
   try{cache=await caches.open('ivrit-v1');res=await cache.match(path)}catch{}
   if(token!==voiceId)return
   if(!res){
    res=await api('speech',text)
    if(cache){
     try{
      const keys=await cache.keys()
      if(keys.length>=80)await cache.delete(keys[0])
      await cache.put(path,res.clone())
     }catch{}
    }
   }
   const blob=await res.blob()
   if(token!==voiceId)return
   audio.src=voiceURL=URL.createObjectURL(blob)
   audio.playbackRate=pace;await audio.play()
   if(token===voiceId)b.textContent='■ Parar'
  }catch(e){
   if(token!==voiceId)return
   silence()
   b.parentElement.after(elem('p',e.name==='Error'?e.message:'Confira sua conexão e toque em Ouvir novamente.','voiceError'))
  }
 },'say')
 b.dataset.idle=idle;return b
}
function details(w){
 silence()
 const [h,k,pron]=w,[lemma,gloss,en]=dict[k]||[h,'Sem glosa disponível','']
 id('sources').hidden=true;id('definition').hidden=false
 id('lexTitle').textContent=/^\d/.test(k)?'Strong H'+k:'Partícula gramatical'
 const panel=id('definition'),row=elem('div',null,'lexSound'),word=elem('b',h)
 word.lang='he';word.dir='rtl'
 row.append(word,elem('strong',pron),playButton(spoken(w),'w-'+k+'-'+h))
 panel.replaceChildren(row,elem('p',gloss,'meaning'),elem('p','Forma de dicionário  ·  '+lemma),elem('p','Glosa original  ·  '+en),elem('small','O sentido varia conforme o contexto. A forma do versículo pode incluir prefixos e sufixos.'))
 info.showModal();info.scrollTop=0
}
function numbers(s,n,val){
 s.replaceChildren()
 for(let i=1;i<=n;i++)s.add(new Option(i,i))
 s.value=String(Math.min(n,Math.max(1,Number(val)||1)))
}
function step(dir){
 const keys=Object.keys(books),i=keys.indexOf(book.value)
 let b=book.value,c=+chap.value+dir
 if(c<1){b=keys[i-1];c=books[b][1].length}
 else if(c>books[b][1].length){b=keys[i+1];c=1}
 load(b,c,1)
}
function remember(){
 const path='#biblia/'+book.value+'/'+chap.value+'/'+verse.value
 history.replaceState(null,'',path)
 try{localStorage.ivritVerse=path}catch{}
}
function jump(){
 const a=id('v'+verse.value)
 if(!a)return
 lines.querySelector('.selected')?.classList.remove('selected')
 if(verse.value==='1')window.scrollTo(0,0)
 else{a.classList.add('selected');a.scrollIntoView({block:'start'})}
 remember()
}
async function load(b,c,v){
 silence();const ticket=++version
 lines.replaceChildren(elem('p','Abrindo a passagem…'));id('more').hidden=true
 try{
  books=books||await read('books')
  if(ticket!==version)return
  if(!book.length)for(const [code,[name]] of Object.entries(books))book.add(new Option(name,code))
  if(!Object.prototype.hasOwnProperty.call(books,b))b='Gen'
  book.value=b;const [name,counts]=books[b]
  numbers(chap,counts.length,c);c=+chap.value
  numbers(verse,counts[c-1],v)
  id('before').disabled=b==='Gen'&&c===1;id('after').disabled=b==='Mal'&&c===4
  const [rows,glosses]=await Promise.all([read(b+c),dict||read('lex')])
  if(ticket!==version)return
  dict=glosses
  const frag=document.createDocumentFragment()
  rows.forEach(([meaning,ws],i)=>{
   const a=elem('article',null,'verse'),bar=elem('div',null,'verseBar'),he=elem('div',null,'hebrew')
   a.id='v'+(i+1);he.lang='he';he.dir='rtl'
   const ref=name+' '+c+':'+(i+1)
   bar.append(elem('span',ref),playButton(ws.map(spoken).join(' '),ref))
   for(const w of ws)he.append(action(w[0],()=>details(w)),' ')
   const roman=ws.map(w=>w[2]).join(' ')
   a.append(bar,he,elem('p',roman.charAt(0).toUpperCase()+roman.slice(1),'readingPT'),elem('p',meaning,'meaning'))
   if(b==='Neh'&&c===7&&i===67)a.append(elem('small','O hebraico e a pronúncia deste versículo vêm da passagem paralela de Esdras 2:66.'))
   frag.append(a)
  })
  lines.replaceChildren(frag);id('more').hidden=id('after').disabled;jump()
 }catch(e){
  console.error(e)
  if(ticket===version)lines.replaceChildren(elem('p','Não foi possível abrir a passagem.'),action('Tentar novamente',()=>load(b,c,v)))
 }
}
function switchMode(path){
 const on=path.startsWith('#biblia')
 document.body.classList.toggle('study',on)
 document.querySelector('main').hidden=on;root.hidden=!on
 id('studyBtn').textContent=on?'← Tradutor':'Bíblia Strong'
 stopVoice();silence();window.scrollTo(0,0)
 document.title=on?'Bíblia de Strong · Ivrit':'Ivrit · Tradutor de hebraico'
 if(on){const [,b,c,v]=path.split('/');load(b,c,v)}
 else{version++;history.replaceState(null,'',location.pathname)}
}
id('studyBtn').onclick=()=>{
 let path='#biblia/Gen/1/1'
 try{path=localStorage.ivritVerse||path}catch{}
 switchMode(root.hidden?path:'')
}
id('doneStudy').onclick=()=>info.close()
info.onclose=silence
id('credits').onclick=()=>{
 silence();id('lexTitle').textContent='Fontes e leitura';id('definition').hidden=true;id('sources').hidden=false
 info.showModal();info.scrollTop=0
}
id('before').onclick=()=>step(-1);id('after').onclick=id('more').onclick=()=>step(1)
book.onchange=()=>load(book.value,1,1)
chap.onchange=()=>load(book.value,chap.value,1)
verse.onchange=()=>{silence();jump()}
document.querySelector('.changeRate').onclick=e=>{
 pace=pace===1?.75:1;audio.playbackRate=pace;e.currentTarget.textContent=pace===1?'1×':'0,75×'
}
window.addEventListener('hashchange',()=>switchMode(location.hash))
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
if(location.hash.startsWith('#biblia'))switchMode(location.hash)
})()
