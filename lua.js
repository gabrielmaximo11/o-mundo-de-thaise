const $=s=>document.querySelector(s), app=$('#app'), modal=$('#modal'), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'), pad=n=>String(n).padStart(2,'0'),iso=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-'),today=iso(new Date),day=Date.parse(today)/86400000,dt=s=>new Date(s+'T12:00:00'),fmt=(s,options)=>dt(s).toLocaleDateString('pt-BR',options),money=x=>(x/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}),id=()=>crypto.randomUUID()
const icons=['M3 10L12 3L21 10V21H15V14H9V21H3Z','M3 6H21V21H3ZM7 3V8M17 3V8M3 11H21M8 16H10M14 16H16','M2 9L12 4L22 9L12 14ZM6 11V17Q12 21 18 17V11M22 9V16','M21 8H4Q1 5 5 4H18V8M3 6V20H21V8M21 12H15V16H21','M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20','M5 3H19V17L15 21H5ZM9 8H15M9 12H15M15 21V17H19','M20 15A9 9 0 0 1 9 3A9 9 0 1 0 20 15ZM17 3V9M14 6H20']
const icon=i=>'<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[i]+'"/></svg>',mark='<span class="mark">'+icon(6)+'</span>',brand='<div class="brand">'+mark+'<span>O mundo<br>de Thaise</span></div>',btn=(t,f,c='')=>`<button type="button" class="${c}" onclick="${f}">${t}</button>`,link=(u,t)=>`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)} ↗</a>`
// IDs já gravados permanecem estáveis. A ordem visual é independente.
const shiftOrder=[0,2,3,1,4]
const swapPeriods=[
 {code:'24',label:'24h',hours:24,abbr:'TP24',start:'07:00'},
 {code:'day',label:'12h dia',hours:12,abbr:'TP12D',start:'07:00'},
 {code:'night',label:'12h noite',hours:12,abbr:'TP12N',start:'19:00'}
]
function swapPeriod(s){return swapPeriods.find(o=>o.code===s.swap)||swapPeriods[0]}
function shiftHours(s){return s.t===1?swapPeriod(s).hours:hours[s.t]}
function shiftName(s){return types[s.t]+(s.t===1?' · '+swapPeriod(s).label:'')}
function shiftCode(s){return s.t===1?swapPeriod(s).abbr:abbr[s.t]}
const types=['Santa Rita 24h','Troca de Plantão','Morros dia 12h','Morros Noite 12h','Folga'],colors=['#178350','#2167cf','#ff912e','#8041b4','#eb629c'],abbr=['SR','TP','MD','MN','F'],hours=[24,null,12,12,0],tabs=['Início','Escala','Concursos','Finanças','Bíblia','Anotações']
let db,version=0,demo=false,key,secret,salt,tab=0,month=today.slice(0,7),saving=false,dirty=false,revision=0,timer
const empty=()=>({shifts:[],cash:[],notes:[],reads:[],custom:[],xp:0,wrong:[],history:[],sel:0})
const enc=new TextEncoder(),hex=a=>Array.from(new Uint8Array(a),v=>v.toString(16).padStart(2,'0')).join(''),sub=crypto.subtle,random=n=>crypto.getRandomValues(new Uint8Array(n))
async function api(op,extra={}){
 const response=await fetch('https://script.google.com/macros/s/AKfycbzRNGDbkQWYiusOGXyF7SWYbIOp_3M-82AAldFRZgfaVMPQXVe2LwGPVRZY3uwHZyJeZw/exec',{method:'POST',credentials:'omit',body:JSON.stringify({op,key,v:version,...extra}),signal:AbortSignal.timeout(30000)})
 if(!response.ok)throw Error('Google indisponível. Tente novamente.')
 const out=await response.json();if(out.error)throw Error(out.error);return out
}
async function seal(){
 let iv=random(12),buf=new Uint8Array(await sub.encrypt({name:'AES-GCM',iv},secret,enc.encode(JSON.stringify(db))))
 let str=String.fromCharCode(...iv);for(let i=0;i<buf.length;i+=8192)str+=String.fromCharCode(...buf.slice(i,i+8192));return btoa(str)
}
function gate(first=false){
 app.innerHTML=`<div class="gate"><div class="login"><div class="sky"><div><em>Seu cantinho particular</em><h1>O mundo<br>de Thaise</h1></div><span>Com amor, <i>Gabriel Maximo</i></span></div><form class="form" onsubmit="enter(event)"><div class="brand">${mark}Lua</div><br><h2>Bem-vinda, Thaise</h2><p class="sub">Sou a Lua, sua secretária virtual. Vamos organizar seus plantões, cuidar dos seus planos e reservar um tempo para a fé?</p><label>Usuário<input name="user" autocomplete="username" placeholder="Seu nome" required></label>${first?'<label>Código de 8 dígitos<input name="code" pattern="[0-9]{8}" maxlength="8" inputmode="numeric" autocomplete="one-time-code" required></label>':''}<label>${first?'Crie sua senha · mínimo de 12 caracteres':'Senha'}<input name="pass" type="password" autocomplete="${first?'new':'current'}-password" minlength="${first?12:1}" required></label>${first?'<label>Confirme a senha<input type="password" autocomplete="new-password" name="repeat" required></label><small>Guarde sua senha. O convite não recupera dados.</small>':''}<p id="err" role="alert"></p><button class="primary">${first?'Ativar minha conta':'Entrar no meu mundo'} →</button><br><br>${btn(first?'Já tenho senha':'Primeiro acesso · usar código','gate('+!first+')')}</form></div></div>`
 if(first){let node=$('#err');node.textContent='Verificando conexão…';api('status').then(r=>{if(node.textContent==='Verificando conexão…'){node.className='sub';node.style.color='#48674e';node.textContent=r.salt?'Conta já ativada. Use sua senha.':'Lua conectada. Use o código gerado pelo Gabriel.'}}).catch(()=>{if(node.textContent==='Verificando conexão…')node.textContent='Falha ao conectar com o Google. Verifique a rede.'})}
}
async function enter(e){
 e.preventDefault();let f=e.target,{user,pass,code,repeat}=Object.fromEntries(new FormData(f)),name=user.trim().toLowerCase()
 f.querySelectorAll('button').forEach(x=>x.disabled=true);$('#err').textContent='Conferindo acesso…'
 try{
 if(name==='gabriel maximo'&&!code&&hex(await sub.digest('SHA-256',enc.encode(pass)))==='a2738cb54c45dc156d814658a50c41cf87cf7d1b82d5f4fab64abd0893627fe8'){
 demo=true;db=JSON.parse(sessionStorage.luaDemo||'null')||empty()
 if(!sessionStorage.luaDemo){db.shifts=types.map((_,t)=>({id:id(),date:month+'-'+pad(2+t*5),t,obs:t===1?'Permuta confirmada · exemplo':'',start:['07:00','07:00','07:00','19:00',''][t]}));db.cash=['Salário','Fixo','Variável','Investimento','Caixinha'].map((kind,i)=>({id:id(),kind,date:today,title:['Exemplo de salário','Aluguel','Mercado','Aporte','Viagem'][i],value:[450000,120000,32000,20000,25000][i]}));let due=iso(new Date(dt(today).getTime()+4*86400000));Object.assign(db.cash[1],{due:true,paid:false,date:due});db.cash.push({id:id(),title:kinds[5],kind:kinds[5],date:today,value:30000},{id:id(),title:kinds[6],kind:kinds[6],date:today,value:240000});db.plans={[month]:{limit:240000,target:45000,goal:900000}};db.notes=[{id:id(),title:'Minha semana',body:'Conferir as permutas e separar um tempo para estudar.',pin:true,date:today}];sessionStorage.luaDemo=JSON.stringify(db)}
 }else{
 if(name!=='thaise cristian')throw Error('Confira usuário e senha.')
 if(code&&pass!==repeat)throw Error('As senhas precisam ser iguais.')
 salt=(await api('status')).salt
 if(!salt&&!code)throw Error('Use Primeiro acesso e informe o convite.')
 if(salt&&code)throw Error('Conta já ativada. Entre com sua senha.')
 salt=salt||hex(random(16))
 let material=await sub.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveBits']),bits=await sub.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:600000,hash:'SHA-256'},material,512)
 key=hex(bits.slice(0,32));secret=await sub.importKey('raw',bits.slice(32),'AES-GCM',false,['encrypt','decrypt'])
 if(code){db=empty();version=(await api('start',{code,salt,data:await seal()})).v}
 else{let result=await api('load'),bytes=Uint8Array.from(atob(result.data),c=>c.charCodeAt(0));db=JSON.parse(new TextDecoder().decode(await sub.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},secret,bytes.slice(12))));version=result.v}
 }
 show()
 if(demo)api('status').then(()=>{if(demo&&$('#check'))$('#check').textContent='Serviço da Lua conectado'}).catch(()=>{if($('#check'))$('#check').textContent='Serviço indisponível · teste local ativo'})
 }catch(ex){$('#err').textContent=ex instanceof SyntaxError||ex instanceof TypeError?'Sem resposta do serviço. Confira a conexão.':ex.message;f.querySelectorAll('button').forEach(x=>x.disabled=false)}
}
function change(){
 if(demo){sessionStorage.luaDemo=JSON.stringify(db);return}
 dirty=true;revision++;clearTimeout(timer);timer=setTimeout(sync,300);statusText()
}
function statusText(msg=''){if($('#status'))$('#status').innerHTML=demo?'Teste do Gabriel · dados temporários':msg?esc(msg)+' '+btn('Tentar novamente','sync()'):dirty?'Salvando…':'Sincronizado'}
async function sync(){
 if(saving||!dirty)return;saving=true;statusText()
 try{while(dirty){let r=revision;version=(await api('save',{data:await seal()})).v;dirty=r!==revision}statusText()}catch(ex){statusText('Não salvo. '+ex.message)}finally{saving=false}
}
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=''}}
function logout(){if(dirty){sync();return alert('Aguarde a confirmação de salvamento.')}if(demo)sessionStorage.removeItem('luaDemo');location.reload()}
function toggleMenu(open,focus=false){
 const trigger=document.getElementById('menuToggle')
 if(!trigger)return
 trigger.setAttribute('aria-expanded',String(open))
 document.getElementById('siteNav').classList.toggle('expanded',open)
 if(focus) (open?document.querySelector('#siteNav button.active')||document.querySelector('#siteNav button'):trigger).focus()
}
if(typeof matchMedia==='function'){
 const compact=matchMedia('(max-width:800px)')
 compact.addEventListener('change',()=>toggleMenu(false))
 function menuAway(e){
  if(document.querySelector('#siteNav.expanded')&&!e.target.closest('#siteNav,#menuToggle'))toggleMenu(false)
 }
 document.addEventListener('click',menuAway)
 document.addEventListener('focusin',menuAway)
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&document.querySelector('#siteNav.expanded'))toggleMenu(false,true)
 })
}
function show(i=tab){
 tab=i;modal.close()
 app.innerHTML=`<aside>${brand}<nav id="siteNav" aria-label="Navegação principal">${tabs.map((t,j)=>btn(icon(j)+t,'show('+j+')',j===tab?'active':'')).join('')}<button class="mobileExit" onclick="logout()">Sair</button></nav><div style="margin-top:auto"><small>Feito com amor por<br>Gabriel Maximo</small></div></aside><main><div class="bar"><div class="row">${mark}<div><b>Lua</b><br><small>Sua secretária virtual</small></div></div><button type="button" id="menuToggle" aria-expanded="false" aria-controls="siteNav" onclick="toggleMenu(this.getAttribute('aria-expanded')!=='true',true)"><svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 5h18M3 12h18M3 19h18"/></svg>Menu</button><div class="row account"><span id="status"></span>${btn('Sair','logout()')}</div></div><div id="check" class="sub"></div><div id="view"></div></main>`
 statusText();$('#view').innerHTML=[home,calendar,study,finance,bible,notes,Health.cyclePage,Health.medPage,Market.page][i]();window.scrollTo(0,0)
}
const dot=t=>'<span class="dot" style="background:'+colors[t]+'"></span>',dateLine=s=>s.slice(8)+'/'+s.slice(5,7),ordered=()=>db.shifts.slice().sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start))
function shiftRow(s){return `<div class="line">${dot(s.t)}<b>${dateLine(s.date)}</b><div class="grow">${shiftName(s)}<br><small>${s.start||''} ${esc(s.obs)}</small></div>${btn('Editar',"editShift('"+s.date+"','"+s.id+"')")}</div>`}
function home(){
 let d=devos[day%devos.length],n=db.notes.find(x=>x.pin)||db.notes[0]
 return `<section class="sky hero"><em>${fmt(today,{weekday:'long',day:'numeric',month:'long'})}</em><h1>Olá, Thaise Cristian</h1><p>Sou a Lua, sua secretária virtual. Vamos cuidar do seu dia, um passo de cada vez?</p>${btn('Minha escala →','show(1)')}</section>${duePanel()}<div class="grid"><article class="card soft"><em>Palavra do dia · ${d[0]}</em><h2 style="margin-top:14px">${d[2]}</h2><p>${d[3]}</p><b>${d[4]}</b><p>${btn('Abrir estudo bíblico','show(4)')}</p></article><article class="card"><div class="bar"><h3>Na sua agenda</h3>${btn('+ Marcar','editShift(today)')}</div>${ordered().filter(x=>x.date>=today).slice(0,3).map(shiftRow).join('')||'<p>Seus próximos plantões e folgas vão aparecer aqui.</p>'}</article></div><section class="grid"><div class="card muted"><em>Concursos · ${db.xp} XP</em><h3>${esc(selected()[0])}</h3>${btn('Continuar estudando →','show(2)')}</div><div class="card"><em>Anotações</em><h3>${esc(n?.title||'Um lembrete para hoje')}</h3><p>${esc(n?.body.slice(0,110))}</p>${btn('+ Anotar','editNote()')}</div></section>`
}
function monthBar(){return `<div class="row">${btn('‹','move(-1)')}<input type="month" aria-label="Mês" style="width:auto;margin:0" value="${month}" onchange="if(this.value){month=this.value;show()}">${btn('›','move(1)')}${btn('Hoje','month=today.slice(0,7);show()')}</div>`}
function move(n){let d=dt(month+'-01');d.setMonth(d.getMonth()+n);month=iso(d).slice(0,7);show()}
const monthly=arr=>arr.filter(x=>x.date.startsWith(month)),week=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'],first=()=>dt(month+'-01').getDay(),count=()=>new Date(+month.slice(0,4),+month.slice(5),0).getDate(),sum=a=>a.reduce((v,s)=>v+shiftHours(s),0)
function totals(a){return 'Santa Rita '+sum(a.filter(s=>s.t===0))+'h   •   Morros '+sum(a.filter(s=>s.t===2||s.t===3))+'h   •   Trocas '+sum(a.filter(s=>s.t===1))+'h   •   Total '+sum(a)+'h   •   Folgas '+a.filter(s=>s.t===4).length}
function calendar(){
 let a=monthly(ordered())
 return `<div class="bar"><h1>Minha escala</h1><div class="row">${btn('Exportar PDF','pdfOptions()')}${btn('+ Marcar dia',"editShift(month===today.slice(0,7)?today:month+'-01')",'primary')}</div></div>${monthBar()}<section class="card"><div class="row">${shiftOrder.map(t=>'<small>'+dot(t)+abbr[t]+' · '+types[t]+'</small>').join('')}</div><div class="cal">${week.map(x=>'<small>'+x+'</small>').join('')+'<span></span>'.repeat(first())+Array.from({length:count()},(_,i)=>{let d=month+'-'+pad(i+1);return btn((i+1)+a.filter(x=>x.date===d).map(x=>`<span class="tag" title="${shiftName(x)}" aria-label="${shiftName(x)}" style="background:${colors[x.t]};color:${[2,4].includes(x.t)?'#31172a':'white'}">${shiftCode(x)}</span>`).join(''),"pick('"+d+"')",d===today?'today':'')}).join('')}</div><b>${totals(a)}</b><p><small>TP24 = 24h · TP12D = 12h dia · TP12N = 12h noite. Horas por data de início. Toque no dia para lançar ou ajustar a escala.</small></p></section><section class="card"><h2>Detalhes do mês</h2>${a.map(shiftRow).join('')||'Nenhum dia marcado.'}</section>`
}
function pop(title,html){modal.innerHTML='<div class="bar"><h3>'+esc(title)+'</h3>'+btn('Fechar','modal.close()')+'</div>'+html;if(!modal.open)modal.showModal()}
function pick(d){let list=ordered().filter(x=>x.date===d);if(!list.length)return editShift(d);pop(fmt(d),list.map(shiftRow).join('')+btn('+ Marcar','editShift(\''+d+'\')'))}
function controls(k,x){return '<div class="bar"><button class="primary">Salvar</button>'+(x?btn('Excluir',"removeItem('"+k+"','"+x.id+"')","warn"):'')+'</div>'}
function removeItem(k,i){if(confirm('Excluir este registro?')){db[k]=db[k].filter(x=>x.id!==i);change();show()}}
function put(k,x){db[k]=[x,...db[k].filter(v=>v.id!==x.id)];change();show()}
function updateShiftFields(form){
 const {t,duration,swap,start}=form.elements
 const trading=t.value==='1',half=trading&&duration.value==='12'
 const group=form.querySelector('.swapChoice'),period=form.querySelector('.swapPeriod')
 group.hidden=group.disabled=!trading
 period.hidden=period.disabled=!half
 start.disabled=t.value==='4'
 if(!start.dataset.manual||!trading){
  start.value=trading?(half&&swap.value==='night'?'19:00':'07:00'):t.value==='3'?'19:00':t.value==='4'?'':'07:00'
  delete start.dataset.manual
 }
}
function swapButtons(s){
 const current=s?.t===1?swapPeriod(s):null
 const choices=(name,options,value)=>'<div>'+options.map(([code,label])=>`<label><input type="radio" name="${name}" required value="${code}" ${value===code?'checked':''} onchange="updateShiftFields(this.form)"><span>${label}</span></label>`).join('')+'</div>'
 return `<fieldset class="swapChoice" ${current?'':'hidden disabled'}><legend>Duração da troca</legend>
 ${choices('duration',[['24','24h'],['12','12h']],String(current?.hours))}
 <fieldset class="swapPeriod" ${current?.hours===12?'':'hidden disabled'}><legend>Turno</legend>
 ${choices('swap',[['day','Dia'],['night','Noite']],current?.code)}</fieldset></fieldset>`
}
function editShift(d,i){
 let s=db.shifts.find(x=>x.id===i)
 pop('Marcar escala',`<form onsubmit="saveShift(event,'${i||''}')"><label>Data<input type="date" required name="date" value="${d}"></label>${shiftOrder.map(t=>`<label><input type="radio" style="width:auto;accent-color:${colors[t]}" name="t" value="${t}" ${(s?.t??0)===t?'checked':''} onchange="updateShiftFields(this.form)"> ${dot(t)+types[t]}</label>${t===1?swapButtons(s):''}`).join('')}<label>Início do plantão<input type="time" name="start" required oninput="this.dataset.manual='1'" ${s?.t===1?'data-manual="1"':''} value="${s?.start||'07:00'}" ${s?.t===4?'disabled':''}></label><label>Observações da troca, folga ou plantão<textarea name="obs" maxlength="700" placeholder="Com quem trocou, data de origem ou motivo da folga">${esc(s?.obs)}</textarea></label><small>Para substituir um plantão, edite a marcação original. Não registre dados de pacientes.</small>${controls('shifts',s)}</form>`)
}
function interval(s){let a=Date.parse(s.date+'T'+(s.start||'00:00')+'Z');return [a,a+(shiftHours(s)||24)*3600000]}
function saveShift(e,i){e.preventDefault();let x=Object.fromEntries(new FormData(e.target));x.t=+x.t
 if(x.t===1&&x.duration==='24')x.swap='24'
 delete x.duration
 if(x.t===1&&!swapPeriods.some(o=>o.code===x.swap))return alert('Escolha 24h, 12h dia ou 12h noite.')
 if(x.t!==1)delete x.swap
 x.id=i||id();x.start=x.t===4?'':x.start
 let [a,b]=interval(x)
 let conflict=db.shifts.find(s=>{let [c,d]=interval(s);return s.id!==x.id&&c<b&&d>a})
 if(conflict&&!confirm('Conflito com '+shiftName(conflict)+' em '+fmt(conflict.date)+'. Manter os dois registros?'))return
 month=x.date.slice(0,7);put('shifts',x)
}
gate()
function pdfOptions(){pop('Escala mensal',`<p>${fmt(month+'-01',{month:'long',year:'numeric'})}</p><label><input style="width:auto" id="obs" type="checkbox"> Incluir observações pessoais</label>${btn('Baixar PDF',"exportPDF(document.getElementById('obs').checked)",'primary')}`)}
function exportPDF(obs){
 const pages=[],list=monthly(ordered()),name=fmt(month+'-01',{month:'long',year:'numeric'})
 let stream='',ink='#362955',rgb=c=>c.slice(1).match(/../g).map(v=>(parseInt(v,16)/255).toFixed(3)).join(' ')+' rg '
 function rect(x,y,w,h,c){stream+=rgb(c)+[x,595-y-h,w,h].join(' ')+' re f\n'}
 function write(x,y,n,str,c=ink){let s=Array.from(String(str),ch=>{let v=ch==='•'?149:ch.charCodeAt(0);return (v>255||v<32?32+31:v).toString(16).padStart(2,'0')}).join('');stream+=rgb(c)+'BT /F '+n+' Tf '+x+' '+(595-y)+' Td <'+s+'> Tj ET\n'}
 function head(title){rect(0,0,842,67,ink);write(26,30,19,'Thaise Cristian   /   '+title,'#ffffff');write(26,51,12,name+'    |    '+totals(list),'#ffdfbc');write(25,578,10,'O mundo de Thaise     /     Lua     /     Horas por data de início do plantão.');write(780,578,10,pages.length+1)}
 head('Escala mensal')
 shiftOrder.forEach((i,j)=>{let t=types[i],x=[26,174,338,515,732][j];rect(x,81,10,10,colors[i]);write(x+14,90,10,abbr[i]+' '+t)})
 week.forEach((n,i)=>write(30+113*i,116,12,n))
 let h=Math.floor(431/Math.ceil((first()+count())/7))
 for(let i=0;i<count();i++){let j=first()+i,x=25+j%7*113,y=125+Math.floor(j/7)*h;rect(x,y,110,h-3,'#f4f0f7');write(x+6,y+15,12,i+1)
 let shifts=list.filter(s=>s.date===month+'-'+pad(i+1))
 shifts.slice(0,3).forEach((s,k)=>{rect(x+4,y+19+16*k,102,14,colors[s.t]);write(x+8,y+30+16*k,10,s.t===1?'TP  '+s.start+'  '+swapPeriod(s).label:abbr[s.t]+'   '+s.start+'   '+(shiftHours(s)?shiftHours(s)+'h':'Folga'),[2,4].includes(s.t)?ink:'#ffffff')});if(shifts.length>3)write(x+50,y+14,9,'+'+(shifts.length-3)+' detalhes')}
 pages.push(stream)
 if(list.length){let y=600;for(let s of list){
 let lines=[dateLine(s.date)+'     '+(s.start||'         ')+'     '+shiftName(s)]
 if(obs&&s.obs)lines.push(...s.obs.split(/\r?\n/).flatMap(l=>l.match(/.{1,89}(?:\s|$)|.{1,89}/g)||[]))
 lines.forEach((line,j)=>{if(y>545){if(y!==600)pages.push(stream);stream='';head('Detalhes da escala');y=94}if(!j)rect(26,y-10,10,10,colors[s.t]);write(j?70:44,y,j?11:12,line);y+=16});y+=9}pages.push(stream)}
 let objs=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(4+i*2)+' 0 R').join(' ')+'] >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>']
 pages.forEach((s,i)=>objs.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /Font << /F 3 0 R >> >> /Contents '+(5+2*i)+' 0 R >>','<< /Length '+s.length+' >>\nstream\n'+s+'endstream'))
 let pdf='%PDF-1.4\n',xref='xref\n0 '+(objs.length+1)+'\n0000000000 65535 f \n'
 objs.forEach((s,i)=>{xref+=String(pdf.length).padStart(10,'0')+' 00000 n \n';pdf+=(i+1)+' 0 obj\n'+s+'\nendobj\n'})
 pdf+=xref+'trailer\n<< /Size '+(objs.length+1)+' /Root 1 0 R >>\nstartxref\n'+pdf.length+'\n%%EOF'
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([pdf],{type:'application/pdf'}));a.download='Escala_Thaise_'+month+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);modal.close()
}
const kinds=['Salário','Fixo','Variável','Investimento','Caixinha','Reserva de emergência','Saldo inicial da reserva']
const currentDay=()=>iso(new Date()),period=d=>d.slice(0,7),cashSum=a=>a.reduce((v,x)=>v+x.value,0)
function planFor(m){
 const key=Object.keys(db.plans||{}).filter(k=>k<=m).sort().pop()
 return db.plans?.[key]||{limit:0,target:0,goal:0}
}
function monthlyDate(date,n){
 const [y,m,d]=date.split('-').map(Number),last=new Date(y,m+n,0)
 last.setDate(Math.min(d,last.getDate()))
 return iso(last)
}
function dueList(now){
 return db.cash.filter(x=>x.kind==='Fixo'&&x.due&&!x.paid).map(x=>({...x,days:(Date.parse(x.date)-Date.parse(now))/86400000})).filter(x=>x.days<=10).sort((a,b)=>a.days-b.days)
}
function payment(i){
 const x=db.cash.find(a=>a.id===i)
 if(!x||x.kind!=='Fixo'||!x.due)return
 x.paid=!x.paid
 change();show()
}
function duePanel(now=currentDay()){
 const list=dueList(now),upcoming=list.filter(x=>x.days>=0),late=list.length-upcoming.length
 const old=db.cash.filter(x=>x.kind==='Fixo'&&!x.due&&period(x.date)===period(now))
 return `<section class="card"><div class="bar"><div><em>Lua · próximos 10 dias</em><h3 style="margin:6px 0">Contas a vencer</h3><small>${upcoming.length} a vencer · ${money(cashSum(upcoming))}${late?' · '+late+' em atraso':''}</small></div>${btn('Finanças →','month=period(currentDay());show(3)')}</div>
 ${!list.length?'<small>Nenhuma conta pendente com vencimento cadastrado neste período.</small>':''}
 ${list.map(x=>`<div class="line"><span class="pill ${x.days<=0?'warn soft':''}">${x.days<0?'Em atraso':x.days===0?'Hoje':x.days===1?'Amanhã':'Em '+x.days+' dias'}</span><div class="grow"><b>${esc(x.title)}</b><br><small>Vencimento em ${fmt(x.date)}</small></div><b>${money(x.value)}</b>${btn('Marcar como paga',"payment('"+x.id+"')")}</div>`).join('')}
 ${old.length?'<p class="sub">Há custos fixos do mês sem vencimento confirmado. Edite esses lançamentos em Finanças para ativar os lembretes.</p>':''}</section>`
}
function summary(m,now=currentDay()){
 const items=db.cash.filter(x=>period(x.date)===m),plan=planFor(m)
 const [salary,fixed,variable,invest,boxes,deposit]=kinds.map(k=>cashSum(items.filter(x=>x.kind===k)))
 const spend=fixed+variable,free=salary-spend-invest-boxes-deposit
 const saved=cashSum(db.cash.filter(x=>kinds.indexOf(x.kind)>=5&&period(x.date)<=m&&x.date<=now))
 return {items,plan,salary,fixed,variable,invest,boxes,deposit,spend,free,saved}
}
function profile(s){
 const {salary,fixed,variable,spend,free,deposit,plan,items}=s
 const gap=Math.max(0,plan.target-deposit),left=plan.limit-spend
 const big=items.filter(x=>x.kind==='Variável').sort((a,b)=>b.value-a.value)[0]
 const review=big?'Comece revisando “'+big.title+'”, seu maior gasto variável ('+money(big.value)+').':'Confira os compromissos fixos antes de assumir novas parcelas.'
 if(!salary)return ['Faltam dados','Registre os salários dos dois empregos para comparar sua renda com os gastos.']
 
 if(spend>salary)return ['Gastos acima da renda','As despesas ultrapassam os salários em '+money(spend-salary)+'. '+review]
 if(free<0)return ['Saldo negativo','Faltam '+money(-free)+' para cobrir gastos e aportes. Confira se registrou o mesmo aporte como investimento e reserva. '+review]
 if(!spend)return ['Orçamento incompleto','Inclua as contas fixas e as despesas do dia a dia para avaliar quanto pode guardar.']
 if(plan.limit&&left<0)return ['Acima do teto','Você passou do limite em '+money(-left)+'. '+review]
 if(!plan.limit)return ['Teto a definir','Restam '+money(free)+' após os lançamentos. Defina o teto de gastos e a meta de aporte em Planejar mês.']
 const room=Math.min(left,Math.max(0,free-gap))
 if(gap>free)return ['Meta de aporte em risco','Faltam '+money(gap-free)+' no orçamento para completar a meta. '+review]
 if(gap)return ['Dentro do teto · aporte pendente','Faltam '+money(gap)+' para a meta de aporte. Reservando esse valor, sobram '+money(room)+' para novos gastos dentro do teto.']
 if(!deposit)return ['Dentro do teto · sem aporte','A margem de gastos é de '+money(room)+'. Defina uma meta mensal de reserva que caiba no saldo de '+money(free)+'.']
 return ['Dentro do teto · com reserva','Você destinou '+money(deposit)+' à reserva'+(plan.target?' e cumpriu a meta do mês':'')+'. Para manter o orçamento, limite os novos gastos a '+money(room)+'.']
}
function meter(v,max,color='#75569c'){
 return max?'<div role="img" aria-label="'+Math.round(v/max*100)+' por cento" style="height:10px;background:#e9e3ee;border-radius:10px;overflow:hidden;margin:10px 0"><div style="height:100%;background:'+color+';width:'+Math.min(100,v/max*100)+'%"></div></div>':''
}
function finance(){
 const s=summary(month),{items,plan,salary,fixed,variable,spend,deposit,free,invest,boxes,saved}=s,[label,tip]=profile(s)
 const jars=new Map()
 for(let x of db.cash.filter(x=>x.kind==='Caixinha'&&period(x.date)<=month)){
  let o=jars.get(x.title)||{v:0,g:0,date:''};o.v+=x.value
  if(x.goal&&x.date>o.date){o.g=x.goal;o.date=x.date}jars.set(x.title,o)
 }
 const metrics=[['Salários',salary,'#267969'],['Fixos',fixed,'#8257a3'],['Variáveis',variable,'#bc6428'],['Teto de gastos',plan.limit||null,'#654788'],['Aporte na reserva',deposit,'#267969'],['Saldo do mês',free,free<0?'#a43754':'#342d44']]
 const pending=items.filter(x=>x.kind==='Fixo'&&x.due&&!x.paid)
 return `<div class="bar"><h1>Minhas finanças</h1><div class="row">${btn('Planejar mês','editPlan()')}${btn('+ Lançamento','editCash()','primary')}</div></div>${monthBar()}
 <section class="moneyCards">${metrics.map(([t,v,c])=>`<div class="card"><small>${t}</small><b style="color:${c}">${v===null?'A definir':money(v)}</b></div>`).join('')}</section>
 <section class="grid"><article class="card"><em>Orçamento mensal</em><h2 style="margin-top:12px">${money(spend)} em gastos</h2>${plan.limit?meter(spend,plan.limit,spend>plan.limit?'#ad3c57':'#75569c')+'<b>'+Math.round(spend/plan.limit*100)+'% do teto · '+money(Math.abs(plan.limit-spend))+(spend>plan.limit?' acima':' restantes')+'</b>':btn('Definir teto','editPlan()')}
 <p class="sub">O teto inclui custos fixos e variáveis, mesmo os que ainda vão vencer.</p>
 ${[['Fixos a pagar',cashSum(pending)],['Investimentos',invest],['Outras caixinhas',boxes]].map(([n,v])=>'<div class="line"><span class="grow">'+n+'</span><b>'+money(v)+'</b></div>').join('')}
 <p class="sub">O saldo desconta gastos, investimentos e aportes dos salários. Pagar uma conta já lançada apenas atualiza a situação.</p></article>
 <article class="card muted"><em>Lua · perfil do mês</em><h2 style="margin-top:12px">${label}</h2><p>${esc(tip)}</p><small>Leitura dos lançamentos do mês selecionado. Valores ausentes podem mudar a análise.</small></article></section>
 <section class="grid"><article class="card" style="background:#e9f5f1"><em style="color:#256854">Caixinha · reserva de emergência</em><h1 style="margin:12px 0">${money(saved)}</h1><small>Saldo inicial e aportes até ${month<period(currentDay())?'o fim deste mês':'hoje'}.</small>
 ${plan.goal?meter(saved,plan.goal,'#277b65')+'<b>Meta total de '+money(plan.goal)+'</b>':''}
 <p>Aporte do mês · <b>${money(deposit)}</b>${plan.target?' de '+money(plan.target):''}</p>${meter(deposit,plan.target,'#277b65')}
 <p class="sub">${plan.target?(deposit>=plan.target?'Meta mensal atingida.':'Faltam '+money(plan.target-deposit)+' para a meta mensal.'):'Defina a meta de aporte em Planejar mês.'}</p>
 <div class="row">${btn('+ Aportar',"editCash('',5)",'primary')}${db.cash.some(x=>x.kind===kinds[6])?'':btn('Informar saldo inicial',"editCash('',6)")}</div></article>
 <article class="card"><em>Outras caixinhas</em><h2 style="margin-top:12px">${money(Array.from(jars.values()).reduce((a,x)=>a+x.v,0))}</h2>${Array.from(jars,([t,o])=>'<b>'+esc(t)+'</b><p>'+money(o.v)+(o.g?' de '+money(o.g):'')+'</p>'+meter(o.v,o.g)).join('')||'<p>Crie uma caixinha para sua primeira meta.</p>'}<p class="sub">Acumulado até este mês. Use o mesmo nome para somar aportes. Se já guardava a reserva aqui, edite o tipo dos aportes em vez de lançá-los de novo.</p>${btn('+ Guardar dinheiro',"editCash('',4)")}</article></section>
 <div class="card"><h2>Movimentações</h2>${items.sort((a,b)=>b.date.localeCompare(a.date)).map(x=>`<div class="line"><div class="grow"><b>${esc(x.title)}</b><br><small>${dateLine(x.date)} · ${x.kind}${x.kind==='Fixo'?' · '+(!x.due?'Confirmar vencimento':x.paid?'Pago':x.date<currentDay()?'Em atraso':'A pagar'):''}</small></div><b>${money(x.value)}</b>${x.kind==='Fixo'&&x.due?btn(x.paid?'Reabrir':'Marcar como paga',"payment('"+x.id+"')"):''}${btn('Editar',"editCash('"+x.id+"')")}</div>`).join('')||'Nenhum lançamento neste mês.'}</div>`
}
function cashInput(name,title,value,required=false){
 return `<label>${title} (R$)<input name="${name}" type="number" min="${required?'.01':'0'}" max="999999999" step=".01" ${required?'required':''} value="${value?value/100:''}"></label>`
}
function editPlan(){
 const p=planFor(month)
 pop('Planejar mês',`<form onsubmit="savePlan(event)"><p class="sub">Válido a partir de ${fmt(month+'-01',{month:'long',year:'numeric'})} até o próximo plano registrado. Deixe em branco para ficar sem meta.</p>${cashInput('limit','Teto de gastos fixos e variáveis',p.limit)}${cashInput('target','Aporte mensal na reserva',p.target)}${cashInput('goal','Meta total da reserva',p.goal)}<p class="sub">A meta não movimenta dinheiro. Registre cada aporte realizado na caixinha de emergência.</p><button class="primary">Salvar plano</button></form>`)
}
const cents=v=>Math.round((Number(v)||0)*100)
function savePlan(e){
 e.preventDefault()
 let f=Object.fromEntries(new FormData(e.target))
 db.plans??={};db.plans[month]={limit:cents(f.limit),target:cents(f.target),goal:cents(f.goal)}
 change();show()
}
function cashFields(f){
 let k=kinds.indexOf(f.elements.kind.value)
 f.querySelector('[data-date]').textContent=k===1?'Vencimento':'Data'
 f.querySelector('[data-fixed]').hidden=k!==1
 f.elements.goal.parentElement.hidden=k!==4
 f.elements.title.required=k<5
 f.elements.title.parentElement.hidden=k>=5
 f.elements.date.max=k>=5?currentDay():'9999-12-31'
}
function editCash(i,k=0){
 let x=db.cash.find(a=>a.id===i),now=currentDay()
 if(x)k=kinds.indexOf(x.kind)
 if(!x&&k>=5&&month>period(now))return pop('Aporte futuro','Use Planejar mês para definir a meta. Registre o valor na data em que for guardado.')
 const date=x?.date||(now.startsWith(month)?now:month+'-01')
 const suggestion=k===5?Math.max(0,planFor(month).target-summary(month).deposit):0
 pop('Lançamento',`<form id="cashEntry" onsubmit="saveCash(event,'${i||''}')"><label>Tipo<select name="kind" onchange="cashFields(this.form)">${kinds.map((v,j)=>'<option '+(j===k?'selected':'')+'>'+v+'</option>').join('')}</select></label>
 <label>Descrição ou nome da caixinha<input name="title" maxlength="70" value="${esc(x?.title)}"></label>
 <label><span data-date>Data</span><input type="date" name="date" required value="${date}"></label>
 <div data-fixed>${x?.kind==='Fixo'&&!x.due?'<p class="sub">Confira a data de vencimento deste lançamento antigo antes de salvar.</p>':''}
 <label><input type="checkbox" style="width:auto" name="paid" ${x?.paid?'checked':''}> Conta já paga</label>
 ${!x?'<label>Repetir mensalmente<select name="months"><option value="1">Somente este mês</option><option value="3">3 meses</option><option value="6">6 meses</option><option value="12">12 meses</option></select></label><small>Inclui o mês inicial. Apenas a primeira conta pode começar paga. Cada vencimento pode ser editado separadamente.</small>':''}</div>
 ${cashInput('value','Valor',x?.value??suggestion,true)}${cashInput('goal','Meta da caixinha',x?.goal)}
 ${controls('cash',x)}</form>`)
 cashFields($('#cashEntry'))
}
function saveCash(e,i){
 e.preventDefault()
 const f=Object.fromEntries(new FormData(e.target)),k=kinds.indexOf(f.kind)
 const title=k>=5?kinds[k]:f.title.trim()
 if(!title)return alert('Informe a descrição.')
 if(k===6&&db.cash.some(x=>x.kind===kinds[6]&&x.id!==i))return alert('Já existe um saldo inicial. Edite o registro original ou escolha Reserva de emergência para um novo aporte.')
 if(k>=5&&f.date>currentDay())return alert('Registre somente valores já guardados.')
 const n=k===1&&!i?Number(f.months||1):1
 const rows=Array.from({length:n},(_,j)=>({
 id:i||id(),title,kind:f.kind,date:j?monthlyDate(f.date,j):f.date,value:cents(f.value),goal:k===4?cents(f.goal):0,
 ...(k===1?{due:true,paid:!j&&!!f.paid}:{})
 }))
 if(k===1&&rows.some(r=>db.cash.some(x=>x.id!==i&&x.kind==='Fixo'&&x.date===r.date&&x.title.toLowerCase()===title.toLowerCase()))&&!confirm('Já existe uma conta com esse nome e vencimento. Deseja continuar mesmo assim?'))return
 db.cash=rows.concat(db.cash.filter(x=>x.id!==i));month=period(f.date);change();show()
}
function notes(){return `<div class="bar"><h1>Anotações</h1>${btn('+ Nova nota','editNote()','primary')}</div><input type="search" placeholder="Buscar no título e nas anotações" oninput="document.querySelectorAll('.note').forEach(n=>n.hidden=!n.textContent.toLowerCase().includes(this.value.toLowerCase()))"><section class="grid">${db.notes.slice().sort((x,y)=>+y.pin-+x.pin).map(n=>`<article class="card note ${n.pin?'soft':''}"><em>${n.pin?'Fixada · ':''}${fmt(n.date)}</em><h2>${esc(n.title)}</h2><p>${esc(n.body)}</p>${btn('Editar',"editNote('"+n.id+"')")}</article>`).join('')||'<p>Guarde aqui suas ideias, lembretes e orações.</p>'}</section>`}
function editNote(i,title=''){let x=db.notes.find(a=>a.id===i);pop('Anotação',`<form onsubmit="saveNote(event,'${i||''}')"><label>Título<input name="title" maxlength="90" required value="${esc(x?.title||title)}"></label><label>Texto<textarea name="body" style="min-height:200px" required maxlength="6000">${esc(x?.body)}</textarea></label><label><input type="checkbox" name="pin" style="width:auto" ${x?.pin?'checked':''}> Fixar no início</label>${controls('notes',x)}</form>`)}
function saveNote(e,i){e.preventDefault();let x=Object.fromEntries(new FormData(e.target));x.id=i||id();x.date=today;x.pin=!!x.pin;put('notes',x)}

// Registros dentro do mesmo conjunto de dados cifrado da conta.
const Health=(()=>{
 const days=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/86400000)
 const plus=(d,n)=>new Date(Date.parse(d)+86400000*n).toISOString().slice(0,10)
 const valid=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&plus(d,0)===d
 const labelMonth=m=>fmt(m+'-01',{month:'long',year:'numeric'})
 const shiftsOfMonth=(m,n)=>period(plus(m+'-01',n<0?-1:32))
 const demoNotice=()=>demo?'<p class="pill warn">Modo de teste · use apenas dados fictícios.</p>':''
 const note=(name,v,placeholder)=>'<label>Observações<textarea maxlength="600" name="'+name+'" placeholder="'+placeholder+'">'+esc(v)+'</textarea></label>'
 const field=(label,name,type,val='',options='')=>'<label>'+label+'<input name="'+name+'" type="'+type+'" value="'+esc(val)+'" '+options+'></label>'
 const option=(value,label,selected)=>'<option value="'+esc(value)+'" '+(value===selected?'selected':'')+'>'+esc(label)+'</option>'
 const action=(label,fn,cls='')=>btn(label,'Health.'+fn,cls)
 let cycleMonth=period(currentDay()),medDay=currentDay()
 const cycles=()=>[...(db.cycles||[])].sort((a,b)=>b.start.localeCompare(a.start))
 function overlaps(a,b,now){return a.start<=(b.end||now)&&b.start<=(a.end||now)}
 function stats(list,now){
  const starts=list.slice(0,7).map(x=>x.start)
  const gaps=starts.slice(1).map((v,i)=>days(v,starts[i]))
  const average=gaps.length>=2?Math.round(gaps.reduce((v,n)=>v+n,0)/gaps.length):0
  const next=average?plus(starts[0],average):''
  return {average,next:next&&next>=now&&list[0].end&&next>list[0].end?next:'',count:gaps.length}
 }
 function calendar(m,draw){
  const start=dt(m+'-01'),n=new Date(start.getFullYear(),start.getMonth()+1,0).getDate()
  return '<div class="cal health-cal">'+week.map(x=>'<small>'+x+'</small>').join('')+'<span></span>'.repeat(start.getDay())+Array.from({length:n},(_,i)=>draw(m+'-'+pad(i+1),i+1)).join('')+'</div>'
 }
 function monthNav(m,where){
  return '<div class="bar hnav"><button type="button" aria-label="Mês anterior" onclick="Health.moveMonth('+where+',-1)">‹</button><label>'+labelMonth(m)+'<input aria-label="Escolher mês" type="month" min="1900-01" max="9998-12" value="'+m+'" onchange="Health.goMonth('+where+',this.value)"></label><button type="button" aria-label="Próximo mês" onclick="Health.moveMonth('+where+',1)">›</button>'+action('Hoje','goToday('+where+')')+'</div>'
 }
 function goMonth(where,m){
  if(!/^\d{4}-(0[1-9]|1[012])$/.test(m)||m<'1900-01'||m>'9998-12')return
  if(where===6)cycleMonth=m
  else medDay=m===period(currentDay())?currentDay():m+'-01'
  show(where)
 }
 function goToday(where){goMonth(where,period(currentDay()))}
 function moveMonth(where,n){goMonth(where,shiftsOfMonth(where===6?cycleMonth:period(medDay),n))}
 function duration(x,now){const n=days(x.start,x.end||now)+1;return n+(n===1?' dia':' dias')+(x.end?'':' · em andamento')}
 function cyclePage(){
  const now=currentDay(),list=cycles(),last=list[0],s=stats(list,now),open=last&&!last.end
  const cal=calendar(cycleMonth,(date,i)=>{
   const x=list.find(v=>date>=v.start&&date<=(v.end||now)),est=date===s.next
   const info=x?'Menstruação registrada':est?'Estimativa de início':date>now?'Data futura':'Registrar início'
   return '<button class="'+(x?'bleed':est?'estimate':'')+(date===now?' today':'')+'" aria-label="'+fmt(date)+' · '+info+'" '+(date>now?'disabled':'onclick="Health.editCycle(\''+date+'\',\''+(x?.id||'')+'\')"')+'>'+i+'<small>'+(x?(date===x.start?'Início':date===x.end?'Fim':'●'):est?'Prev.':'')+'</small></button>'
  })
  let out='<div class="bar"><h1>Ciclo menstrual</h1>'+action(open?'Atualizar período':'+ Registrar início',open?"editCycle('"+last.start+"','"+last.id+"')":"editCycle('"+now+"')",'primary')+'</div>'+demoNotice()
  out+='<div class="grid"><article class="card rose"><em>Última menstruação</em><h2>'+(last?fmt(last.start):'Primeiro registro')+'</h2>'+(last?duration(last,now):'Toque no dia em que o sangramento começou.')+(open?'<p>'+action('Informar último dia',"editCycle('"+last.start+"','"+last.id+"')")+'</p>':'')+'</article>'
  out+='<article class="card muted"><em>Próximo início estimado</em><h2>'+(s.next?fmt(s.next):'Sem previsão')+'</h2>'+(s.average?'Média de '+s.average+' dias entre os inícios, com base em '+s.count+' ciclos. '+(open?'Registre o fim para ver a estimativa.':s.next?'':'Confira se há um início mais recente para registrar.'):'Registre pelo menos três inícios para calcular a média.')+'</article></div>'
  out+='<section class="card">'+monthNav(cycleMonth,6)+'<div class="row"><span class="pill rose">Menstruação</span><span class="pill estimate">Início estimado</span></div>'+cal+'<small>Toque em um dia passado ou em hoje para registrar. A estimativa usa até seis intervalos e pode variar. Não a use como método contraceptivo.</small></section>'
  out+='<section class="card"><div class="bar"><h2>Histórico</h2>'+action('Adicionar período',"editCycle('"+now+"')")+'</div>'+list.map(x=>'<div class="line"><div class="grow"><b>'+fmt(x.start)+(x.end?' a '+fmt(x.end):'')+'</b><br><small>'+duration(x,now)+(x.flow?' · Fluxo '+esc(x.flow):'')+'</small><p>'+esc([x.symptoms,x.obs].filter(Boolean).join('\n'))+'</p></div>'+action('Editar',"editCycle('"+x.start+"','"+x.id+"')")+'</div>').join('')+(!last?'Seu histórico aparecerá aqui.':'')+'</section>'
  return out
 }
 function editCycle(date,i=''){
  const x=cycles().find(v=>v.id===i),limits='min="1900-01-01" max="'+currentDay()+'"'
  pop(x?'Atualizar menstruação':'Registrar menstruação','<form onsubmit="Health.saveCycle(event,\''+i+'\')">'+field('Primeiro dia','start','date',x?.start||date,limits+' required')+field('Último dia · deixe em branco se ainda estiver menstruada','end','date',x?.end,limits)+'<label>Fluxo<select name="flow">'+['','leve','moderado','intenso','variável'].map(v=>option(v,v||'Não informado',x?.flow)).join('')+'</select></label>'+field('Sintomas (opcional)','symptoms','text',x?.symptoms,'maxlength="180"')+note('obs',x?.obs,'O que você deseja lembrar deste período?')+controls('cycles',x)+'</form>')
 }
 function saveCycle(e,i){
  e.preventDefault()
  const x=Object.fromEntries(new FormData(e.target)),now=currentDay()
  if(!valid(x.start)||x.start>now||x.end&&(!valid(x.end)||x.end>now||x.end<x.start))return alert('Confira as datas. O último dia deve ser igual ou posterior ao início, até hoje.')
  if(cycles().some(v=>v.id!==i&&overlaps(v,x,now)))return alert('Esse período coincide com outro registro. Confira as datas e informe o fim do período anterior.')
  x.id=i||id();cycleMonth=period(x.start);db.cycles??=[];put('cycles',x)
 }
 const meds=()=>db.meds||[]
 const locate=i=>meds().find(x=>x.id===i)
 function scheduled(x,date){
  if(date<x.start||x.end&&date>x.end)return false
  if(x.mode==='once')return date===x.start
  if(x.mode==='week')return x.week.includes(String(dt(date).getDay()))
  return x.mode==='daily'
 }
 function entries(date){
  return meds().filter(x=>scheduled(x,date)).flatMap(x=>x.times.map(t=>({x,t,state:x.log?.[date+'@'+t]||''}))).sort((a,b)=>a.t.localeCompare(b.t)||a.x.title.localeCompare(b.x.title))
 }
 const freq=x=>x.mode==='once'?'Data única':x.mode==='week'?x.week.map(i=>week[i]).join(', '):'Todos os dias'
 const description=x=>'<b>'+esc(x.title)+'</b><br><small>'+esc(x.type)+' · '+esc(x.dose)+'</small>'
 function medPage(){
  const now=currentDay(),dayItems=entries(medDay),n=dayItems.length,marked=dayItems.filter(a=>a.state).length
  let out='<div class="bar"><h1>Medicamentos</h1>'+action('+ Medicamento','editMed()','primary')+'</div>'+demoNotice()
  out+='<section class="card muted"><em>Agenda de '+fmt(medDay)+'</em><h2>'+ (n?marked+' de '+n+' horários registrados':'Sem horários neste dia')+'</h2><small>Use as informações da prescrição. Os horários são locais e aparecem dentro do site. Não há alarme em segundo plano.</small></section>'
  out+='<section class="card">'+monthNav(period(medDay),7)+calendar(period(medDay),(date,i)=>{
   const items=entries(date),total=items.length,done=items.filter(a=>a.state).length
   return '<button onclick="Health.pickDay(\''+date+'\')" aria-label="'+fmt(date)+' · '+total+' horários" aria-pressed="'+(date===medDay)+'" class="'+(date===now?'today ':'')+(date===medDay?'chosen':total?'with-med':'')+'">'+i+'<small>'+(total?done+'/'+total:'')+'</small></button>'
  })+'<small>O calendário mostra quantos horários foram registrados, inclusive doses marcadas como não tomadas.</small></section>'
  out+='<section class="card" id="med-day"><h2>'+fmt(medDay,{weekday:'long',day:'numeric',month:'long'})+'</h2>'
  for(const {x,t,state} of dayItems){
   const key="'"+x.id+"','"+medDay+"','"+t+"'"
   out+='<div class="line med-row"><strong>'+t+'</strong><div class="grow">'+description(x)+(x.obs?'<p>'+esc(x.obs)+'</p>':'')+'<span class="pill '+(state==='taken'?'with-med':state?'rose':'')+'">'+(state==='taken'?'Tomada':state?'Não tomada':medDay>now?'Agendada':'Sem registro')+'</span></div><div class="row">'+(medDay>now?'':state?action('Desfazer','mark('+key+",'')"):action('Tomei','mark('+key+",'taken')",'primary')+action('Não tomei','mark('+key+",'missed')"))+'</div></div>'
  }
  out+=(n?'':'Escolha outra data no calendário ou cadastre um horário.')+'</section><section class="card"><h2>Meus medicamentos</h2>'
  for(const x of meds())out+='<div class="line"><div class="grow">'+description(x)+'<p>'+freq(x)+' · '+x.times.join(' · ')+'<br>'+fmt(x.start)+(x.mode!=='once'?(x.end?' até '+fmt(x.end):' · sem data final'):'')+'</p></div>'+action('Editar',"editMed('"+x.id+"')")+'</div>'
  return out+(meds().length?'':'Nenhum medicamento cadastrado.')+'</section>'
 }
 function pickDay(date){medDay=date;show(7);document.querySelector('#med-day')?.scrollIntoView?.({block:'start'})}
 function mark(i,date,t,state){
  const x=locate(i)
  if(!x||date>currentDay()||!scheduled(x,date)||!x.times.includes(t)||!['','taken','missed'].includes(state))return
  const k=date+'@'+t
  if(state&&x.log?.[k])return
  x.log??={}
  if(state)x.log[k]=state
  else delete x.log[k]
  change();pickDay(date)
 }

 function timeInput(t=''){
  return '<div class="row med-time"><input type="time" required name="times" aria-label="Horário" value="'+esc(t)+'"><button type="button" aria-label="Remover horário" onclick="if(this.parentNode.parentNode.childElementCount>1)this.parentNode.remove();else alert(\'Mantenha pelo menos um horário.\')">Remover</button></div>'
 }
 function addTime(){document.querySelector('#med-times').insertAdjacentHTML('beforeend',timeInput())}
 function toggleMode(mode){
  document.querySelector('#med-week').hidden=mode!=='week'
  document.querySelector('#med-end').hidden=mode==='once'
  document.querySelector('#med-end input').disabled=mode==='once'
 }
 function editMed(i=''){
  const x=locate(i),mode=x?.mode||'once'
  let html='<form onsubmit="Health.saveMed(event,\''+i+'\')"><p class="sub">Transcreva os dados da receita. A agenda não calcula doses nem orienta mudanças de tratamento.</p>'
  html+=field('Medicamento','title','text',x?.title,'required maxlength="90"')+field('Tipo ou apresentação','type','text',x?.type,'required maxlength="65" list="med-types" placeholder="Comprimido, gotas, solução…"')+'<datalist id="med-types">'+['Comprimido','Cápsula','Gotas','Solução','Injetável','Pomada','Inalador','Adesivo'].map(t=>option(t,t)).join('')+'</datalist>'
  html+=field('Dose e unidade, conforme prescrição','dose','text',x?.dose,'required maxlength="100"')+field('Dia de início','start','date',x?.start||medDay,'required min="1900-01-01" max="9998-12-31"')
  html+='<label>Frequência<select name="mode" onchange="Health.toggleMode(this.value)">'+option('once','Uma data',mode)+option('daily','Todos os dias',mode)+option('week','Dias da semana',mode)+'</select></label>'
  html+='<div id="med-week" '+(mode==='week'?'':'hidden')+'><div class="row">'+week.map((w,j)=>'<label><input type="checkbox" name="week" value="'+j+'" '+(x?.week?.includes(String(j))?'checked':'')+'> '+w+'</label>').join('')+'</div></div><div id="med-end" '+(mode==='once'?'hidden':'')+'>'+field('Último dia (opcional)','end','date',x?.end,mode==='once'?'disabled':'')+'</div>'
  html+='<b>Horários</b><div id="med-times">'+(x?.times||['']).map(timeInput).join('')+'</div>'+action('+ Horário','addTime()')+note('obs',x?.obs,'Informações adicionais da prescrição')
  html+='<div class="bar"><button class="primary">Salvar</button>'+(x?action('Excluir',"deleteMed('"+i+"')",'warn'):'')+'</div></form>'
  pop(x?'Editar medicamento':'Novo medicamento',html)
 }
 function deleteMed(i){
  if(confirm('Excluir este medicamento, seus horários e todo o histórico de doses? Para preservar o histórico, defina um último dia em vez de excluir.')){db.meds=meds().filter(x=>x.id!==i);change();show()}
 }
 function validateMed(x,prev){
  if(!x.title||!x.type||!x.dose)return 'Preencha nome, tipo e dose com a unidade.'
  if(!valid(x.start)||x.end&&(!valid(x.end)||x.end<x.start))return 'Confira as datas de início e término.'
  if(!x.times.length||x.times.some(t=>!/^([01]\d|2[0-3]):[0-5]\d$/.test(t))||new Set(x.times).size!==x.times.length)return 'Informe horários válidos, sem repetição.'
  if(x.mode==='week'&&(!x.week.length||!Array.from({length:7},(_,j)=>plus(x.start,j)).some(d=>scheduled(x,d))))return 'Escolha pelo menos um dia da semana dentro do período.'
  const keys=Object.keys(prev?.log||{})
  if(keys.length&&(['title','dose','type'].some(k=>x[k]!==prev[k])||keys.some(k=>!scheduled(x,k.slice(0,10))||!x.times.includes(k.slice(11)))))return 'Essa mudança alteraria um registro de dose já feito. Preserve o histórico encerrando a agenda antiga após a última dose registrada e crie uma nova para a mudança.'
  return ''
 }
 function saveMed(e,i){
  e.preventDefault()
  const f=new FormData(e.target),prev=locate(i)
  const x={id:i||id(),title:f.get('title').trim(),type:f.get('type').trim(),dose:f.get('dose').trim(),mode:f.get('mode'),start:f.get('start'),end:f.get('end')||'',week:f.getAll('week'),times:f.getAll('times').sort(),obs:f.get('obs').trim(),log:prev?.log||{}}
  const issue=validateMed(x,prev)
  if(issue)return alert(issue)
  const similar=meds().some(a=>a.id!==i&&a.title.toLowerCase()===x.title.toLowerCase()&&a.times.some(t=>x.times.includes(t))&&Array.from({length:7},(_,j)=>plus(a.start>x.start?a.start:x.start,j)).some(d=>scheduled(x,d)&&scheduled(a,d)))
  if(similar&&!confirm('Já existe um horário coincidente para esse nome. Confira a receita para evitar duplicidade. Deseja salvar mesmo assim?'))return
  const firstDay=Array.from({length:7},(_,j)=>plus(x.start,j)).find(d=>scheduled(x,d))
  if(!i||!scheduled(x,medDay))medDay=firstDay
  db.meds??=[];put('meds',x)
 }
 return {cyclePage,medPage,editCycle,saveCycle,goMonth,goToday,moveMonth,pickDay,mark,editMed,deleteMed,saveMed,addTime,toggleMode}
})()
tabs.push('Ciclo','Medicamentos')
icons.push('M20 13a8 8 0 1 1-16 0C4 8 12 2 12 2S20 8 20 13ZM8 14q0 3 3 3','M4 12L12 4a5.7 5.7 0 0 1 8 8l-8 8a5.7 5.7 0 0 1-8-8ZM8 8l8 8')

;
tabs.push('Compras')
icons.push('M2 3h3l3 13h11l3-9H6M10 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0M20 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0')
const Market=(()=>{
 const categories=['Hortifruti','Padaria','Carnes e peixes','Laticínios e ovos','Mercearia','Bebidas','Congelados','Higiene','Limpeza','Outros']
 const units=['un','kg','g','L','mL','pacote','caixa','dúzia','bandeja','frasco']
 const data=()=>db.market||{items:[],history:[],limit:0}
 const button=(t,f,c='')=>btn(t,'Market.'+f,c)
 const qty=x=>x.quantity.toLocaleString('pt-BR',{maximumFractionDigits:3})+' '+x.unit
 const amount=x=>Math.round(Math.round(x.quantity*1000)*x.price/1000)
 const sum=a=>a.reduce((v,x)=>v+amount(x),0)
 const missing=a=>a.filter(x=>x.price===null).length
 const options=(list,selected)=>list.map(x=>'<option '+(x===selected?'selected':'')+'>'+x+'</option>').join('')
 let filter='all'
 function refresh(s,reset=false){
  db.market=s;change();modal.close()
  if(reset)filter='all'
  document.querySelector('#view').innerHTML=page()
 }
 function choose(v){filter=v;document.querySelector('#view').innerHTML=page()}
 function page(){
  const {items,limit,history}=data(),cart=items.filter(x=>x.done),total=sum(items),inside=sum(cart),unknown=missing(items)
  const visible=items.filter(x=>filter==='all'||x.done===(filter==='cart'))
  let out='<div class="bar"><h1>Lista de supermercado</h1><div class="row">'+button('Definir limite','budget()')+button('+ Item','edit()','primary')+'</div></div>'
  out+='<section class="card muted"><div class="bar"><div><em>No carrinho</em><h2>'+money(inside)+'</h2>'+cart.length+' de '+items.length+' produtos</div><div><em>Lista completa</em><h2>'+money(total)+'</h2><small>Valores informados</small></div></div>'
  if(limit)out+=meter(inside,limit,inside>limit?'#a43754':'#267969')+'<b>Limite da compra · '+money(limit)+'</b><p class="'+(inside>limit?'warn':'sub')+'">'+(inside>limit?'Carrinho acima do limite em '+money(inside-limit):'Margem no carrinho · '+money(limit-inside))+(total>limit?' · Lista acima do limite em '+money(total-limit):'')+'</p>'
  if(unknown)out+='<p class="warn">'+unknown+' produto(s) sem preço, fora dos totais. No carrinho, '+missing(cart)+' sem preço.</p>'
  out+='<div class="bar"><small>Faltam '+(items.length-cart.length)+' produto(s)</small>'+(cart.length?button('Finalizar compra','finish()','primary'):'')+'</div></section>'
  out+='<div class="row">'+[['all','Todos'],['todo','Faltam'],['cart','No carrinho']].map(([k,t])=>button(t,"choose('"+k+"')",filter===k?'primary':'')).join('')+'</div>'
  if(!visible.length)out+='<section class="card"><h3>'+(items.length?'Nenhum produto neste filtro':'O que falta em casa?')+'</h3>'+button('+ Adicionar produto','edit()')+'</section>'
  for(const group of categories){
   const rows=visible.filter(x=>x.category===group)
   if(!rows.length)continue
   out+='<section class="card"><div class="bar"><h3 style="margin:0">'+group+'</h3><small>'+money(sum(rows))+'</small></div>'
   for(const x of rows)out+='<div class="line groceries"><label class="grow"><input type="checkbox" '+(x.done?'checked':'')+' onchange="Market.toggle(\''+x.id+'\')"><span><b>'+esc(x.title)+'</b><br><small>'+qty(x)+(x.price===null?' · sem preço':' × '+money(x.price))+'</small></span></label><b>'+(x.price===null?'—':money(amount(x)))+'</b>'+button('Editar',"edit('"+x.id+"')")+'</div>'
   out+='</section>'
  }
  out+='<section class="card"><h2>Compras anteriores</h2>'
  for(const h of history)out+='<details><summary>'+fmt(h.date)+' · '+money(h.value)+' · '+h.items.length+' produto(s)</summary><p>'+h.items.map(x=>esc(x.title)+' · '+qty(x)+(x.price===null?'':' · '+money(amount(x)))).join('\n')+'</p><small>'+(h.cashId?'Despesa registrada na finalização.':'Sem lançamento na finalização.')+'</small><div class="row">'+button('Repetir lista',"repeatList('"+h.id+"')")+button('Excluir histórico',"erase('"+h.id+"')",'warn')+'</div></details>'
  return out+(history.length?'':'Aqui você poderá consultar e repetir as compras finalizadas.')+'</section>'
 }
 function budget(){
  pop('Limite desta compra','<form onsubmit="Market.setBudget(event)">'+cashInput('limit','Quanto deseja gastar?',data().limit)+'<p class="sub">Em branco remove o limite. Esse valor não altera o teto mensal de Finanças.</p><button class="primary">Salvar</button></form>')
 }
 function setBudget(e){e.preventDefault();const s=data();s.limit=cents(e.target.elements.limit.value);refresh(s)}
 function edit(i=''){
  const x=data().items.find(x=>x.id===i)
  pop(x?'Editar produto':'Novo produto','<form onsubmit="Market.save(event,\''+i+'\')"><label>Produto<input name="title" required maxlength="85" placeholder="Ex. Banana" value="'+esc(x?.title)+'"></label><label>Categoria<select name="category">'+options(categories,x?.category||'Mercearia')+'</select></label><div class="row"><label class="grow">Quantidade<input name="quantity" type="number" required min="0.001" max="9999" step="0.001" value="'+(x?.quantity??1)+'"></label><label class="grow">Unidade<select name="unit">'+options(units,x?.unit)+'</select></label></div><label>Preço por unidade escolhida (R$)<input type="number" name="price" min="0" max="999999" step="0.01" placeholder="Opcional" value="'+(x?.price==null?'':x.price/100)+'"></label><small>Para 500 g a preço por quilo, informe 0,5 kg e o preço do quilo.</small><div class="bar"><button class="primary">Salvar</button>'+(x?button('Excluir',"remove('"+i+"')",'warn'):'')+'</div></form>')
 }
 function save(e,i){
  e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),s=data(),prev=s.items.find(x=>x.id===i)
  if(!f.title.trim()||!(+f.quantity>0)||!units.includes(f.unit)||!categories.includes(f.category))return alert('Confira o nome, a categoria e a quantidade.')
  const x={id:i||id(),title:f.title.trim(),quantity:+f.quantity,unit:f.unit,category:f.category,price:f.price===''?null:cents(f.price),done:prev?.done||false}
  if(prev)Object.assign(prev,x);else s.items.push(x)
  refresh(s,!prev)
 }
 function toggle(i){const s=data(),x=s.items.find(x=>x.id===i);if(x){x.done=!x.done;refresh(s)}}
 function remove(i){if(confirm('Retirar este produto da lista?')){const s=data();s.items=s.items.filter(x=>x.id!==i);refresh(s)}}
 function finish(){
  const cart=data().items.filter(x=>x.done)
  if(!cart.length)return
  pop('Finalizar compra','<form onsubmit="Market.checkout(event)"><p>'+cart.length+' produto(s) no carrinho. Os itens que faltam continuam na lista.</p>'+(missing(cart)?'<p class="warn">Há produtos sem preço. Informe o total pago no caixa.</p>':'')+cashInput('total','Valor pago no caixa',missing(cart)?0:sum(cart),true)+'<label>Data da compra<input name="date" type="date" max="'+currentDay()+'" value="'+currentDay()+'" required></label><label><input type="checkbox" style="width:auto" name="expense"> Registrar em Finanças como gasto variável</label><p class="sub">Se já registrou esta compra, deixe a opção desmarcada.</p><button class="primary">Confirmar compra</button></form>')
 }
 function checkout(e){
  e.preventDefault();const s=data(),cart=s.items.filter(x=>x.done),f=Object.fromEntries(new FormData(e.target))
  if(!cart.length||!f.date||f.date>currentDay()||!(cents(f.total)>0))return
  const h={id:id(),date:f.date,value:cents(f.total),items:cart}
  if(f.expense){
   if(db.cash.some(x=>x.kind==='Variável'&&x.date===h.date&&x.value===h.value)&&!confirm('Já existe um gasto variável com essa data e valor. Registrar outro?'))return
   h.cashId=id();db.cash.unshift({id:h.cashId,title:'Supermercado',date:h.date,value:h.value,kind:'Variável'})
  }
  s.history.unshift(h);s.items=s.items.filter(x=>!x.done);s.limit=0;refresh(s,true)
 }
 function repeatList(i){
  const s=data(),h=s.history.find(v=>v.id===i);if(!h)return
  const fresh=h.items.filter(x=>!s.items.some(y=>x.title.toLowerCase()===y.title.toLowerCase()&&x.unit===y.unit))
  if(!fresh.length)return alert('Esses produtos já estão na lista.')
  s.items.push(...fresh.map(x=>({...x,id:id(),done:false,price:null})));refresh(s,true);window.scrollTo(0,0)
 }
 function erase(i){
  if(!confirm('Remover esta compra do histórico? Os lançamentos de Finanças serão preservados.'))return
  const s=data();s.history=s.history.filter(h=>h.id!==i);refresh(s)
 }
 return {page,choose,budget,setBudget,edit,save,toggle,remove,finish,checkout,repeatList,erase}
})();
