const accessBox=el('accessBox'),account=el('account'),login=el('loginForm')
function renderAccess(member){
 el('accessLabel').textContent=member?'Acesso pessoal · Miguel':'Demonstração'
 account.textContent=member?'Sair':'Entrar'
 login.hidden=member
 el('demoDetails').hidden=member
 try{localStorage.ivritMember=member?'1':''}catch{}
}
function explainDemo(){
 renderAccess(false)
 if(!accessBox.open)accessBox.showModal()
 el('demoTitle').textContent='Limite da demonstração atingido'
}
account.onclick=async()=>{
 if(!login.hidden){
  el('demoTitle').textContent='Acesso pessoal'
  accessBox.showModal()
  return
 }
 try{await api('logout','-');location.reload()}catch{account.textContent='Tentar sair'}
}
el('accessClose').onclick=()=>accessBox.close()
el('demoInfo').onclick=()=>{
 el('demoTitle').textContent='Sobre a demonstração'
 accessBox.showModal()
}
login.onsubmit=async e=>{
 e.preventDefault()
 el('loginMsg').textContent='Entrando…'
 try{
  await api('login',JSON.stringify([el('username').value.trim(),el('password').value]))
  if(await (await api('session','-')).text()!=='member')throw Error('Ative os cookies para entrar.')
  el('password').value=''
  el('loginMsg').textContent=''
  renderAccess(true);accessBox.close()
 }catch(err){el('loginMsg').textContent=err.message}
}
try{
 if(localStorage.ivritMember==='1')api('session','-').then(r=>r.text()).then(s=>renderAccess(s==='member')).catch(()=>{})
}catch{}
