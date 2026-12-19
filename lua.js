const $=s=>document.querySelector(s), app=$('#app'), modal=$('#modal'), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'), pad=n=>String(n).padStart(2,'0'),iso=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-'),today=iso(new Date),day=Date.parse(today)/86400000,dt=s=>new Date(s+'T12:00:00'),fmt=(s,options)=>dt(s).toLocaleDateString('pt-BR',options),money=x=>(x/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}),id=()=>crypto.randomUUID()
const icons=['M3 10L12 3L21 10V21H15V14H9V21H3Z','M3 6H21V21H3ZM7 3V8M17 3V8M3 11H21M8 16H10M14 16H16','M2 9L12 4L22 9L12 14ZM6 11V17Q12 21 18 17V11M22 9V16','M21 8H4Q1 5 5 4H18V8M3 6V20H21V8M21 12H15V16H21','M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20','M5 3H19V17L15 21H5ZM9 8H15M9 12H15M15 21V17H19','M20 15A9 9 0 0 1 9 3A9 9 0 1 0 20 15ZM17 3V9M14 6H20']
const icon=i=>'<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[i]+'"/></svg>',mark='<span class="mark">'+icon(6)+'</span>',brand='<div class="brand">'+mark+'<span>O mundo<br>de Thaise</span></div>',btn=(t,f,c='')=>`<button type="button" class="${c}" onclick="${f}">${t}</button>`,link=(u,t)=>`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)} ↗</a>`
const types=['Santa Rita · 24h','Santa Rita · troca para cirurgia · 24h','Morros · dia · 12h','Morros · noite · 12h','Folga'],colors=['#178350','#2167cf','#ff912e','#8041b4','#eb629c'],abbr=['SR','CIR','MD','MN','F'],hours=[24,24,12,12,0],tabs=['Início','Escala','Concursos','Finanças','Bíblia','Anotações']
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
 if(!sessionStorage.luaDemo){db.shifts=types.map((_,t)=>({id:id(),date:month+'-'+pad(2+t*5),t,obs:t===1?'Permuta confirmada · exemplo':'',start:['07:00','07:00','07:00','19:00',''][t]}));db.cash=['Salário','Fixo','Variável','Investimento','Caixinha'].map((kind,i)=>({id:id(),kind,date:today,title:['Exemplo de salário','Aluguel','Mercado','Aporte','Viagem'][i],value:[450000,120000,32000,20000,25000][i]}));db.notes=[{id:id(),title:'Minha semana',body:'Conferir as permutas e separar um tempo para estudar.',pin:true,date:today}];sessionStorage.luaDemo=JSON.stringify(db)}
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
function show(i=tab){
 tab=i;modal.close()
 app.innerHTML=`<aside>${brand}<nav>${tabs.map((t,j)=>btn(icon(j)+t,'show('+j+')',j===tab?'active':'')).join('')}</nav><div style="margin-top:auto"><small>Feito com amor por<br>Gabriel Maximo</small></div></aside><main><div class="bar"><div class="row">${mark}<div><b>Lua</b><br><small>Sua secretária virtual</small></div></div><div class="row"><span id="status"></span>${btn('Sair','logout()')}</div></div><div id="check" class="sub"></div><div id="view"></div></main>`
 statusText();$('#view').innerHTML=[home,calendar,study,finance,bible,notes][i]();window.scrollTo(0,0)
}
const dot=t=>'<span class="dot" style="background:'+colors[t]+'"></span>',dateLine=s=>s.slice(8)+'/'+s.slice(5,7),ordered=()=>db.shifts.slice().sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start))
function shiftRow(s){return `<div class="line">${dot(s.t)}<b>${dateLine(s.date)}</b><div class="grow">${types[s.t]}<br><small>${s.start||''} ${esc(s.obs)}</small></div>${btn('Editar',"editShift('"+s.date+"','"+s.id+"')")}</div>`}
function home(){
 let d=devos[day%devos.length],n=db.notes.find(x=>x.pin)||db.notes[0]
 return `<section class="sky hero"><em>${fmt(today,{weekday:'long',day:'numeric',month:'long'})}</em><h1>Olá, Thaise Cristian</h1><p>Sou a Lua, sua secretária virtual. Vamos cuidar do seu dia, um passo de cada vez?</p>${btn('Minha escala →','show(1)')}</section><div class="grid"><article class="card soft"><em>Palavra do dia · ${d[0]}</em><h2 style="margin-top:14px">${d[2]}</h2><p>${d[3]}</p><b>${d[4]}</b><p>${btn('Abrir estudo bíblico','show(4)')}</p></article><article class="card"><div class="bar"><h3>Na sua agenda</h3>${btn('+ Marcar','editShift(today)')}</div>${ordered().filter(x=>x.date>=today).slice(0,3).map(shiftRow).join('')||'<p>Seus próximos plantões e folgas vão aparecer aqui.</p>'}</article></div><section class="grid"><div class="card muted"><em>Concursos · ${db.xp} XP</em><h3>${esc(selected()[0])}</h3>${btn('Continuar estudando →','show(2)')}</div><div class="card"><em>Anotações</em><h3>${esc(n?.title||'Um lembrete para hoje')}</h3><p>${esc(n?.body.slice(0,110))}</p>${btn('+ Anotar','editNote()')}</div></section>`
}
function monthBar(){return `<div class="row">${btn('‹','move(-1)')}<input type="month" aria-label="Mês" style="width:auto;margin:0" value="${month}" onchange="if(this.value){month=this.value;show()}">${btn('›','move(1)')}${btn('Hoje','month=today.slice(0,7);show()')}</div>`}
function move(n){let d=dt(month+'-01');d.setMonth(d.getMonth()+n);month=iso(d).slice(0,7);show()}
const monthly=arr=>arr.filter(x=>x.date.startsWith(month)),week=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'],first=()=>dt(month+'-01').getDay(),count=()=>new Date(+month.slice(0,4),+month.slice(5),0).getDate(),sum=a=>a.reduce((v,s)=>v+hours[s.t],0)
function totals(a){return 'Santa Rita '+sum(a.filter(s=>s.t<2))+'h   •   Morros '+sum(a.filter(s=>s.t>=2))+'h   •   Total '+sum(a)+'h   •   Folgas '+a.filter(s=>s.t===4).length}
function calendar(){
 let a=monthly(ordered())
 return `<div class="bar"><h1>Minha escala</h1><div class="row">${btn('Exportar PDF','pdfOptions()')}${btn('+ Marcar dia',"editShift(month===today.slice(0,7)?today:month+'-01')",'primary')}</div></div>${monthBar()}<section class="card"><div class="row">${types.map((v,t)=>'<small>'+dot(t)+abbr[t]+' · '+v+'</small>').join('')}</div><div class="cal">${week.map(x=>'<small>'+x+'</small>').join('')+'<span></span>'.repeat(first())+Array.from({length:count()},(_,i)=>{let d=month+'-'+pad(i+1);return btn((i+1)+a.filter(x=>x.date===d).map(x=>`<span class="tag" style="background:${colors[x.t]};color:${[2,4].includes(x.t)?'#31172a':'white'}">${abbr[x.t]}</span>`).join(''),"pick('"+d+"')",d===today?'today':'')}).join('')}</div><b>${totals(a)}</b><p><small>Horas por data de início. Toque no dia para lançar ou ajustar a escala.</small></p></section><section class="card"><h2>Detalhes do mês</h2>${a.map(shiftRow).join('')||'Nenhum dia marcado.'}</section>`
}
function pop(title,html){modal.innerHTML='<div class="bar"><h3>'+esc(title)+'</h3>'+btn('Fechar','modal.close()')+'</div>'+html;if(!modal.open)modal.showModal()}
function pick(d){let list=ordered().filter(x=>x.date===d);if(!list.length)return editShift(d);pop(fmt(d),list.map(shiftRow).join('')+btn('+ Marcar','editShift(\''+d+'\')'))}
function controls(k,x){return '<div class="bar"><button class="primary">Salvar</button>'+(x?btn('Excluir',"removeItem('"+k+"','"+x.id+"')","warn"):'')+'</div>'}
function removeItem(k,i){if(confirm('Excluir este registro?')){db[k]=db[k].filter(x=>x.id!==i);change();show()}}
function put(k,x){db[k]=[x,...db[k].filter(v=>v.id!==x.id)];change();show()}
function editShift(d,i){
 let s=db.shifts.find(x=>x.id===i)
 pop('Marcar escala',`<form onsubmit="saveShift(event,'${i||''}')"><label>Data<input type="date" required name="date" value="${d}"></label>${types.map((n,t)=>`<label><input type="radio" style="width:auto;accent-color:${colors[t]}" name="t" value="${t}" ${(s?.t??0)===t?'checked':''} onchange="this.form.start.value=${t===3?"'19:00'":"'07:00'"};this.form.start.disabled=${t===4}"> ${dot(t)+n}</label>`).join('')}<label>Início do plantão<input type="time" name="start" required value="${s?.start||'07:00'}" ${s?.t===4?'disabled':''}></label><label>Observações da troca, folga ou plantão<textarea name="obs" maxlength="700" placeholder="Com quem trocou, data de origem ou motivo da folga">${esc(s?.obs)}</textarea></label><small>Para substituir um plantão, edite a marcação original. Não registre dados de pacientes.</small>${controls('shifts',s)}</form>`)
}
function interval(s){let a=Date.parse(s.date+'T'+(s.start||'00:00')+'Z');return [a,a+(hours[s.t]||24)*3600000]}
function saveShift(e,i){e.preventDefault();let x=Object.fromEntries(new FormData(e.target));x.t=+x.t;x.id=i||id();x.start=x.start||'';let [a,b]=interval(x)
 let conflict=db.shifts.find(s=>{let [c,d]=interval(s);return s.id!==x.id&&c<b&&d>a})
 if(conflict&&!confirm('Conflito com '+types[conflict.t]+' em '+fmt(conflict.date)+'. Manter os dois registros?'))return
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
 types.forEach((t,i)=>{let x=[26,163,419,575,741][i];rect(x,81,10,10,colors[i]);write(x+14,90,10,abbr[i]+' '+t)})
 week.forEach((n,i)=>write(30+113*i,116,12,n))
 let h=Math.floor(431/Math.ceil((first()+count())/7))
 for(let i=0;i<count();i++){let j=first()+i,x=25+j%7*113,y=125+Math.floor(j/7)*h;rect(x,y,110,h-3,'#f4f0f7');write(x+6,y+15,12,i+1)
 let shifts=list.filter(s=>s.date===month+'-'+pad(i+1))
 shifts.slice(0,3).forEach((s,k)=>{rect(x+4,y+19+16*k,102,14,colors[s.t]);write(x+8,y+30+16*k,10,abbr[s.t]+'   '+s.start+'   '+(hours[s.t]?hours[s.t]+'h':'Folga'),[2,4].includes(s.t)?ink:'#ffffff')});if(shifts.length>3)write(x+50,y+14,9,'+'+(shifts.length-3)+' detalhes')}
 pages.push(stream)
 if(list.length){let y=600;for(let s of list){
 let lines=[dateLine(s.date)+'     '+(s.start||'         ')+'     '+types[s.t]]
 if(obs&&s.obs)lines.push(...s.obs.split(/\r?\n/).flatMap(l=>l.match(/.{1,89}(?:\s|$)|.{1,89}/g)||[]))
 lines.forEach((line,j)=>{if(y>545){if(y!==600)pages.push(stream);stream='';head('Detalhes da escala');y=94}if(!j)rect(26,y-10,10,10,colors[s.t]);write(j?70:44,y,j?11:12,line);y+=16});y+=9}pages.push(stream)}
 let objs=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(4+i*2)+' 0 R').join(' ')+'] >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>']
 pages.forEach((s,i)=>objs.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /Font << /F 3 0 R >> >> /Contents '+(5+2*i)+' 0 R >>','<< /Length '+s.length+' >>\nstream\n'+s+'endstream'))
 let pdf='%PDF-1.4\n',xref='xref\n0 '+(objs.length+1)+'\n0000000000 65535 f \n'
 objs.forEach((s,i)=>{xref+=String(pdf.length).padStart(10,'0')+' 00000 n \n';pdf+=(i+1)+' 0 obj\n'+s+'\nendobj\n'})
 pdf+=xref+'trailer\n<< /Size '+(objs.length+1)+' /Root 1 0 R >>\nstartxref\n'+pdf.length+'\n%%EOF'
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([pdf],{type:'application/pdf'}));a.download='Escala_Thaise_'+month+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);modal.close()
}
const kinds=['Salário','Fixo','Variável','Investimento','Caixinha']
function finance(){
 let a=monthly(db.cash),v=kinds.map(k=>a.reduce((n,x)=>n+(x.kind===k?x.value:0),0)),free=v[0]-v.slice(1).reduce((x,y)=>x+y,0),boxes=new Map()
 for(let x of db.cash.filter(x=>x.kind==='Caixinha'&&x.date.slice(0,7)<=month)){let o=boxes.get(x.title)||{v:0,g:0,date:''};o.v+=x.value;if(x.goal&&x.date>o.date){o.g=x.goal;o.date=x.date}boxes.set(x.title,o)}
 return `<div class="bar"><h1>Minhas finanças</h1>${btn('+ Lançamento','editCash()','primary')}</div>${monthBar()}<section class="grid"><div class="card muted"><em>Disponível no mês</em><h1 class="${free<0?'warn':''}">${money(free)}</h1><small>Salários menos gastos, aportes e valores guardados no mês.</small>${kinds.map((k,i)=>'<div class="line"><span class="grow">'+k+'</span><b>'+money(v[i])+'</b></div>').join('')}</div><div class="card"><h2>Minhas caixinhas</h2>${Array.from(boxes,([t,o])=>'<div><b>'+esc(t)+'</b><p>'+money(o.v)+(o.g?' de '+money(o.g)+'</p><progress value="'+o.v+'" max="'+o.g+'"></progress>':'</p>')+'</div>').join('')||'<p>Crie uma caixinha para sua primeira meta.</p>'}<small>Acumulado até este mês. Use o mesmo nome para somar aportes.</small><p>${btn('+ Guardar dinheiro',"editCash('',4)")}</p></div></section><div class="card"><h2>Movimentações</h2>${a.sort((x,y)=>y.date.localeCompare(x.date)).map(x=>`<div class="line"><span class="grow">${esc(x.title)}<br><small>${dateLine(x.date)} · ${x.kind}</small></span><b>${money(x.value)}</b>${btn('Editar',"editCash('"+x.id+"')")}</div>`).join('')||'Nenhum lançamento neste mês.'}</div>`
}
function editCash(i,k=0){let x=db.cash.find(a=>a.id===i)
 pop('Lançamento',`<form onsubmit="saveCash(event,'${i||''}')"><label>Tipo<select name="kind" onchange="this.form.goal.parentElement.hidden=this.value!=='Caixinha'">${kinds.map(v=>'<option '+(v===(x?.kind||kinds[k])?'selected':'')+'>'+v+'</option>').join('')}</select></label><label>Descrição ou nome da caixinha<input name="title" maxlength="70" required pattern=".*\\S.*" value="${esc(x?.title)}"></label><label>Data<input type="date" name="date" required value="${x?.date||(today.startsWith(month)?today:month+'-01')}"></label><label>Valor em R$<input name="value" required type="number" min=".01" max="999999999" step=".01" value="${x?x.value/100:''}"></label><label ${(x?.kind||kinds[k])==='Caixinha'?'':'hidden'}>Meta em R$ (opcional)<input name="goal" type="number" min=".01" step=".01" value="${x?.goal?x.goal/100:''}"></label>${controls('cash',x)}</form>`)}
function saveCash(e,i){e.preventDefault();let x=Object.fromEntries(new FormData(e.target));x.id=i||id();x.title=x.title.trim();x.value=Math.round(x.value*100);x.goal=Math.round(x.goal*100);month=x.date.slice(0,7);put('cash',x)}
function notes(){return `<div class="bar"><h1>Anotações</h1>${btn('+ Nova nota','editNote()','primary')}</div><input type="search" placeholder="Buscar no título e nas anotações" oninput="document.querySelectorAll('.note').forEach(n=>n.hidden=!n.textContent.toLowerCase().includes(this.value.toLowerCase()))"><section class="grid">${db.notes.slice().sort((x,y)=>+y.pin-+x.pin).map(n=>`<article class="card note ${n.pin?'soft':''}"><em>${n.pin?'Fixada · ':''}${fmt(n.date)}</em><h2>${esc(n.title)}</h2><p>${esc(n.body)}</p>${btn('Editar',"editNote('"+n.id+"')")}</article>`).join('')||'<p>Guarde aqui suas ideias, lembretes e orações.</p>'}</section>`}
function editNote(i,title=''){let x=db.notes.find(a=>a.id===i);pop('Anotação',`<form onsubmit="saveNote(event,'${i||''}')"><label>Título<input name="title" maxlength="90" required value="${esc(x?.title||title)}"></label><label>Texto<textarea name="body" style="min-height:200px" required maxlength="6000">${esc(x?.body)}</textarea></label><label><input type="checkbox" name="pin" style="width:auto" ${x?.pin?'checked':''}> Fixar no início</label>${controls('notes',x)}</form>`)}
function saveNote(e,i){e.preventDefault();let x=Object.fromEntries(new FormData(e.target));x.id=i||id();x.date=today;x.pin=!!x.pin;put('notes',x)}
