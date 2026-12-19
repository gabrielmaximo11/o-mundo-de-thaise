// Lua — camada de interação. O chat original continua como alternativa.
;(()=>{
                               
                                                                            
                                                            
                                                                  
 const fab=document.getElementById('lua-fab')                     
 if(!fab||!window.React||!window.ReactDOM)return
 const h=React.createElement,host=document.createElement('div')
 host.id='lua-livre'
 document.body.append(host)
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const phone=matchMedia('(max-width: 800px)')
 const clamp=(x       ,l       ,r       )=>Math.max(l,Math.min(r,x))
 function fit(p      ,b       ){return {x:clamp(p.x,b.left,b.right),y:clamp(p.y,b.top,b.bottom)}}
 function bounds()       {
  const size=phone.matches?78:106
  const edge=phone.matches?document.querySelector('aside')?.getBoundingClientRect().top:innerHeight
  const bottom=Math.max(0,Math.min(innerHeight,edge??innerHeight)-size-5)
  return {size,bottom,left:3,right:Math.max(3,innerWidth-size-3),top:Math.min(bottom,32)}
 }
 function nearby(p      ,b       ){
  const els=document.querySelectorAll('main button,main input,main a,main select,main textarea,nav button,summary,#status')
  for(const el of els){
   const r=el.getBoundingClientRect()
   if(r.width&&r.height&&r.left<p.x+b.size-6&&r.right>p.x+6&&r.top<p.y+b.size-4&&r.bottom>p.y+3)return true
  }
  return false
 }
 function landing(old      ,b       ){
  const spots=[b.right,b.left]
  if(old.x>b.right*.5)spots.reverse()
  const order=[.28,.55,.82,1,.08,.4,.68]
  const start=Math.floor(Math.random()*order.length)
  for(const x of spots)for(let j=0;j<order.length;j++){
   const y=b.top+(b.bottom-b.top)*order[(j+start)%order.length]
   if(Math.hypot(x-old.x,y-old.y)>b.size&&!nearby({x,y},b))return {x,y}
  }
  return old
 }
 function loadPlace(){
  try{const v=JSON.parse(localStorage.getItem('lua-place-v1')||'null')
   if(v&&Number.isFinite(v.x)&&Number.isFinite(v.y))return v
  }catch{}
  return null
 }
 function savePlace(p           ){
  try{if(p){const b=bounds();localStorage.setItem('lua-place-v1',JSON.stringify({x:p.x/Math.max(1,b.right),y:p.y/Math.max(1,b.bottom)}))}
   else localStorage.removeItem('lua-place-v1')
  }catch{}
 }
 function Friend(){
  const btn=React.useRef(null)
  React.useEffect(()=>{
   const bird=btn.current                     
   const speech=host.querySelector('.lua-fala')               
   const toggle=document.getElementById('lua-parar')                     
   const portrait=document.querySelector('#lua-dialog .lua-top .lua-bird')               
   const b=bounds(),saved=loadPlace()
   let pinned=!!saved,active=false,paused=false
   let p=fit(saved?{x:saved.x*b.right,y:saved.y*b.bottom}:{x:b.right,y:b.bottom},b)
   let drag          =null,skipClick=false,rest=0,lastScroll=0
   let toastTimer=0,poseTimer=0,escapeTimer=0
   let mood     ='idle',wasGoal=false,lastMonth='',lastRead=0,lastError=''
   const clean                =[]
   function on(target            ,type       ,handler    ,opts     ){
    target.addEventListener(type,handler,opts);clean.push(()=>target.removeEventListener(type,handler,opts))
   }
   function paint(where      ,fly=false){
    const b=bounds()
    p=fit(where,b)
    host.classList.toggle('flying',fly&&!motion.matches)
    host.style.transform='translate3d('+Math.round(p.x)+'px,'+Math.round(p.y)+'px,0)'
    host.classList.toggle('facing-left',p.x+b.size/2>innerWidth/2)
    host.classList.toggle('low',p.y>innerHeight*.5)
    host.style.setProperty('--bird-size-live',b.size+'px')
   }
   function pose(next     ,ms=1300,text=''){
    if(!active)return
    clearTimeout(poseTimer)
    mood=next;host.dataset.mood=next
    if(text){
     clearTimeout(toastTimer)
     speech.textContent=text
     toastTimer=window.setTimeout(()=>speech.textContent='',4200)
     rest=Date.now()+4800
    }
    poseTimer=window.setTimeout(()=>{mood='idle';host.dataset.mood=mood},ms)
   }
   function pin(value        ){
    pinned=value
    if(value)paint(p)
    savePlace(value?p:null)
    toggle.textContent=value?'Soltar a Lua':'Fixar a Lua'
    toggle.setAttribute('aria-pressed',String(value))
    toggle.title=value?'Voltar a passear pela tela':'Ficar na posição atual'
   }
   function reposition(){
    const b=bounds(),saved=pinned?loadPlace():null
    paint(saved?{x:b.right*saved.x,y:b.bottom*saved.y}:p)
   }
   function settle(){
    if(!host.classList.contains('flying'))return
    const r=host.getBoundingClientRect()
    paint({x:r.left,y:r.top})
   }
   function stroll(){
    if(!active||paused||pinned||drag||motion.matches||document.hidden||mood!=='idle'||Date.now()<rest||Date.now()-lastScroll<2000||document.activeElement?.matches('input,textarea,select,[contenteditable],#lua-touch'))return
    const dest=landing(p,bounds())
    if(dest===p)return
    speech.textContent=''
    pose('flight',1760);paint(dest,true)
   }
   function moveEnd(e             ){
    if(!drag||e.pointerId!==drag.pointer)return
    if(drag.moved){
     skipClick=true;clearTimeout(escapeTimer)
     escapeTimer=window.setTimeout(()=>skipClick=false,480)
     pin(true);pose('wave',1000,'Fico aqui. Para voltar a passear, toque em “Soltar a Lua” no chat.')
    }
    drag=null;host.classList.remove('dragging')
   }
   on(bird,'pointerdown',(e             )=>{
    if(!e.isPrimary||e.button!==0)return
    settle();skipClick=false;rest=Date.now()+7000
    drag={start:{x:e.clientX,y:e.clientY},origin:p,pointer:e.pointerId,moved:false}
    bird.setPointerCapture(e.pointerId)
   })
   on(bird,'pointermove',(e             )=>{
    if(!drag||e.pointerId!==drag.pointer)return
    const dx=e.clientX-drag.start.x,dy=e.clientY-drag.start.y
    if(!drag.moved&&Math.hypot(dx,dy)<7)return
    if(!drag.moved){host.classList.add('dragging');speech.textContent='';drag.moved=true;pose('curious')}
    paint({x:drag.origin.x+dx,y:drag.origin.y+dy})
   })
   for(const name of ['pointerup','pointercancel','lostpointercapture'])on(bird,name,moveEnd)
   on(bird,'pointerenter',(e             )=>{if(e.pointerType==='mouse'&&!drag){settle();rest=Date.now()+3200;if(mood!=='happy')pose('curious')}})
   on(bird,'keydown',(e              )=>{
    if(!e.key.startsWith('Arrow'))return
    e.preventDefault();settle()
    paint({x:p.x+(e.key==='ArrowRight'?24:e.key==='ArrowLeft'?-24:0),y:p.y+(e.key==='ArrowDown'?24:e.key==='ArrowUp'?-24:0)})
    pin(true)
   })
   on(bird,'click',(e           )=>{
    if(skipClick&&e.detail!==0){skipClick=false;return}
    speech.textContent='';fab.click()
   })
   on(toggle,'click',()=>{pin(!pinned);rest=Date.now()+2500})
   on(portrait,'animationend',(e               )=>{if(e.animationName==='lua-cabeca')portrait.classList.remove('lua-greet')})
   on(portrait,'click',()=>{
    portrait.classList.remove('lua-greet');void portrait.offsetWidth;portrait.classList.add('lua-greet')
   })
   on(portrait,'keydown',(e              )=>{if(['Enter',' '].includes(e.key)){e.preventDefault();portrait.click()}})
   on(window,'resize',reposition)
   on(window,'scroll',()=>{lastScroll=Date.now()},{passive:true})
   on(motion,'change',()=>{settle();reposition()})
   const modal=document.querySelector('#modal')                     
   const chat=document.querySelector('#lua-dialog')                     
   function insideDialog(good        ,msg       ){
    if(!modal.open)return
    let helper=modal.querySelector('.lua-feedback')
    if(!helper){helper=document.createElement('div');helper.setAttribute('role','status');modal.append(helper)}
    helper.className='lua-feedback '+(good?'joy':'care')
    helper.textContent=msg
   }
   function problem(){
    if(modal.open)insideDialog(false,'Vamos com calma. Confira os campos antes de continuar.')
    else if(active)pose('gentle',3300,'Vamos com calma. Confira a mensagem e tente de novo.')
   }
   on(document,'invalid',problem,true)
   on(window,'lua:care',problem)
   let priorResult=''
   function modalChange(){
    paused=modal.open||chat.open
    if(paused)settle()
    if(!modal.open){priorResult='';return}
    const t=modal.querySelector('h3')?.textContent||''
    const a=modal.querySelector('#answers b')?.textContent||''
    const result=t==='Treino concluído'?'finish':a
    if(priorResult===result)return
    priorResult=result
    if(result==='finish')insideDialog(true,'Treino concluído. Mais um passo, Thaise.')
    else if(result==='Vamos revisar')insideDialog(false,'Tudo bem errar. Vamos olhar a explicação juntas?')
    else if(result.includes('Correto'))insideDialog(true,'Boa, Thaise. Você acertou.')
   }
   const dialogObserver=new MutationObserver(modalChange)
   dialogObserver.observe(modal,{childList:true,subtree:true,attributes:true,attributeFilter:['open']})
   dialogObserver.observe(chat,{attributes:true,attributeFilter:['open']})
   function check(){
    const view=document.querySelector('#view')
    const first=!!view&&!active
    active=!!view;host.hidden=!active
    if(!active)return
    const status=document.querySelector('#status')?.textContent||''
    const failed=status.includes('Não salvo')
    const current=tab===0?period(currentDay()):month
    const s=summary(current)
    const goal=s.plan.target>0&&s.deposit>=s.plan.target
    const reads=db.reads.length
    if(first){
     reposition();pin(pinned)
     pose('wave',2200,'Oi, Thaise. Toque para conversar ou me arraste para outro cantinho.')
    }else if(failed&&status!==lastError)pose('gentle',3600,'Ainda não consegui salvar. Confira a conexão e tente novamente.')
    else if(lastMonth===current&&goal&&!wasGoal)pose('happy',2600,'Você alcançou a meta de aporte do mês, Thaise.')
    else if(reads>lastRead)pose('happy',2400,'Leitura concluída. Que bom ter esse tempo para você.')
    lastError=status;lastMonth=current;wasGoal=goal;lastRead=reads
   }
   const observer=new MutationObserver(check)
   observer.observe(document.getElementById('app') ,{childList:true,subtree:true})
   const clock=setInterval(stroll,21000)
   check();modalChange()
   document.body.classList.add('lua-on')
   return ()=>{clearInterval(clock);clearTimeout(toastTimer);clearTimeout(poseTimer);clearTimeout(escapeTimer);observer.disconnect();dialogObserver.disconnect();clean.forEach(fn=>fn());document.body.classList.remove('lua-on')}
  },[])
  return h(React.Fragment,null,
   h('button',{id:'lua-touch',ref:btn,type:'button',title:'Conversar com a Lua · arraste para posicionar','aria-label':'Conversar com a Lua. Arraste ou use as setas para mover.','aria-haspopup':'dialog'},
    h('span',{className:'lua-hopbox','aria-hidden':true},h('span',{className:'lua-plume'},h('i',{className:'lua-topete'}),h('i',{className:'lua-corpo'}),h('i',{className:'lua-asa'})))),
   h('span',{className:'lua-fala',role:'status','aria-live':'polite'}))
 }
 const heading=document.querySelector('#lua-dialog .lua-top')
 if(!heading)return
 const avatar=heading.querySelector('.lua-bird')
 avatar.removeAttribute('aria-hidden');avatar.setAttribute('role','button');avatar.setAttribute('tabindex','0');avatar.setAttribute('aria-label','Pedir um aceno da Lua')
 const control=document.createElement('button')
 control.id='lua-parar';control.type='button';control.textContent='Fixar a Lua'
 heading.querySelector('.grow').append(control)
 host.hidden=true
 ReactDOM.createRoot(host).render(h(Friend))
})()

