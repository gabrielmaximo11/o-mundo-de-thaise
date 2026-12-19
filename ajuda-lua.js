// Ajuda local. Os atalhos abrem páginas e formulários sem gravar alterações.
(()=>{
const guides={}
function guide(key,page,title,pattern,answer,action,label){
 guides[key]={key,page,title,pattern,answer,action,label}
}
guide('login',0,'Senha e acesso',/senha|login|codigo|primeiro acesso|entrar no site|outro (celular|aparelho)/,
 'No primeiro acesso, use o código de 8 dígitos do Gabriel e crie uma senha com pelo menos 12 caracteres. Depois, use seu nome e a mesma senha em outros aparelhos. O convite não recupera uma senha perdida. Nunca envie senhas ou códigos aqui.')
guide('sync',0,'Como saber se salvou?',/sincron|salvou|salvamento|salvo|salv[ao] automatic|nao salv|conexao|offline|internet|sumiu|perdi|sair do site|deslog|teste do gabriel/,
 'Depois de salvar, aguarde “Sincronizado” antes de sair. Se aparecer “Não salvo”, confira a conexão e toque em “Tentar novamente”. Evite editar em dois aparelhos ao mesmo tempo. Na conta de teste, os dados são temporários.')
guide('import',2,'Importar um edital',/import|upload|anex|digitaliz|escanead|conteudo programatico|(?:pdf.*(?:edital|concurso)|(?:edital|concurso).*pdf)/,
 'Em Concursos, toque em “Importar edital”. Escolha um PDF com texto de até 20 MB. Se o arquivo for uma imagem, cole o conteúdo programático. Confira as matérias e toque em “Montar trilha”. O site seleciona questões do banco pelos temas marcados e não guarda o PDF.',()=>importExam(),'Importar edital')
guide('pdf',1,'Baixar a escala em PDF',/export|imprim|compartilh|baixar|mandar.*escala|enviar.*escala/,
 'Escolha o mês na Escala e toque em “Exportar PDF”. Marque a opção de observações somente se quiser incluí-las. Toque em “Baixar PDF”. Para enviar, compartilhe o arquivo baixado pelo celular.')
guide('swap',1,'Trocar um plantão',/permut|tro[cq](?!ar de mes)|substitu/,
 'Toque no dia do plantão original e em “Editar”. Escolha “Troca de Plantão” em azul. Toque em “24h” ou “12h”. Para 12h, escolha “Dia” ou “Noite”. Confira a data e ajuste o campo “Início do plantão” e anote com quem trocou em “Observações”. Salve. Editar o registro original evita somar as horas duas vezes.')
guide('colors',1,'Cores e siglas',/\b(cor|cores|siglas?|legenda|sr|cir|md|mn|verde|azul|roxo|laranja|rosa)\b/,
 'SR · verde · Santa Rita 24h\nMD · laranja · Morros dia 12h\nMN · roxo · Morros Noite 12h\nTP · azul · Troca de Plantão. TP24 para 24h, TP12D para 12h dia e TP12N para 12h noite.\nF · rosa · Folga, sem horas trabalhadas.')
guide('off',1,'Marcar uma folga',/folg|descanso/,
 'Na Escala, toque no dia e selecione “Folga” em rosa. Use “Observações” para registrar o motivo e salve. Se a folga substitui um plantão, edite a marcação existente. A folga conta como zero hora.')
guide('hours',1,'Total de horas',/total.*hora|quantas horas|carga horaria|horas trabalh|som[aá].*hora|conflit|sobrepos|virada da noite/,
 'Veja os totais logo abaixo do calendário. As horas entram no mês de início do plantão, mesmo quando ele termina no mês seguinte. Confira os horários antes de confirmar uma sobreposição. Duas marcações mantidas contam separadamente.')
guide('past',1,'Ver escalas anteriores',/anterio|historico|mes passado|proximo mes|outro mes|trocar de mes|mudar de mes|retroativ/,
 'Use as setas ao lado do mês ou escolha mês e ano no seletor. Trocar de mês mantém os registros anteriores. Em “Hoje”, você volta ao mês atual. Também pode exportar meses antigos.')
guide('shift',1,'Marcar um plantão',/escala|planta|planto|morros|santa rita|calendario|turno|observac|agend/,
 'Na Escala, selecione o mês e toque no dia. Escolha o plantão, confira o horário de início, acrescente uma observação se precisar e salve. Em um dia já marcado, use “Editar” para corrigir ou “+ Marcar” para adicionar outro turno. Evite incluir dados de pacientes.')
guide('news',2,'Buscar concursos',/radar|noticia|selec[oa]|vagas|buscar.*(?:concurso|edital)|procurar.*(?:concurso|edital)/,
 'No fim de Concursos, abra “Pesquisar novas seleções de enfermagem”. Escolha a região e toque em “Atualizar notícias”. Confira o prazo e eventuais retificações no órgão responsável antes de se inscrever.')
guide('review',2,'Revisar erros e cartões',/cartoes|cartao|flashcard|rever|revis|errei|erros/,
 'Escolha o edital em Concursos. Em “Cartões de revisão”, pense na resposta e vire o cartão para conferir. “Rever erros” reúne questões que você errou nos temas desse edital. Ao acertar, a questão sai da lista.')
guide('game',2,'Desafio e pontos',/desafio|vidas|\bxp\b|pontos.*(?:nivel|jogo)|gamific|jogo|nivel/,
 'Selecione um edital e toque em “Desafio · 3 vidas”. Cada erro consome uma vida. Cada acerto rende 10 XP e a cada 100 XP você sobe um nível. Veja o histórico da trilha em “Meu progresso”.')
guide('exam',2,'Fazer um simulado',/edita[l i]|concurs|simulad|quest[oãa]|prova|materia|trein|estudar|trilha/,
 'Em Concursos, escolha o edital na lista e toque em “Simulado” para responder até dez questões. Leia a explicação após cada resposta e toque em “Continuar”. Para praticar só uma matéria, abra o assunto e escolha “Treinar”.')
guide('paid',3,'Dar baixa em uma conta',/ja pag|paguei|paga[s]?\b|dar baixa|reabrir|quitei|quitar|marcar.*pag/,
 'No Início, toque em “Marcar como paga” na conta certa. Em Finanças, você também pode fazer isso em “Movimentações”. Se marcou por engano, escolha “Reabrir”. O valor já está no orçamento, então não precisa lançá-lo novamente.')
guide('due',3,'Lembrete de vencimento',/venc|atras|lembret|lembrar|avis|alert|recorr|repetir|fix[oa]|notific/,
 'Abra “+ Lançamento” em Finanças e selecione “Fixo”. Informe descrição, vencimento e valor. Você pode repetir por 3, 6 ou 12 meses. Salve. O Início mostra contas pendentes com até 10 dias de antecedência e as atrasadas. Os avisos aparecem dentro do site. Para contas antigas, confirme a data em “Editar”.',()=>editCash('',1),'Cadastrar custo fixo')
guide('pay',3,'Cadastrar dois salários',/salario|renda|receita|vencimento salarial|emprego|pagamento.*receb/,
 'Em Finanças, registre um lançamento do tipo “Salário” para cada emprego. Use o nome do local na descrição, informe a data e o valor e salve. O painel soma os dois salários do mês.',()=>editCash(),'Lançar salário')
guide('plan',3,'Definir teto e metas',/teto|limite|planejar|planejamento|meta.*(?:reserva|aporte)|definir.*meta/,
 'Escolha o mês em Finanças e toque em “Planejar mês”. Preencha o teto de gastos fixos e variáveis, o aporte mensal desejado e a meta total da reserva. Salve o plano. Ele vale até o próximo plano registrado. Registre separadamente cada aporte realizado.',()=>editPlan(),'Planejar mês')
guide('reserve',3,'Aportar na reserva',/reserva|emergencia|aport|saldo inicial/,
 'Em Finanças, use “Informar saldo inicial” uma vez para o dinheiro que já tinha. Depois, toque em “+ Aportar” na reserva, confira data e valor e salve. A meta mensal é um plano. Só o aporte registrado aumenta a reserva e reduz o saldo do mês. Evite lançar o mesmo valor em outra caixinha.')
guide('jar',3,'Criar uma caixinha',/caixinha|poup|guardar dinheiro|viagem/,
 'Em Finanças, toque em “+ Guardar dinheiro”. Informe o nome da caixinha, a data, o valor e a meta opcional. Repita exatamente o mesmo nome nos próximos aportes para somá-los. Para emergências, use a caixinha própria.',()=>editCash('',4),'Criar caixinha')
guide('balance',3,'Entender o painel',/perfil|painel|dashboard|saldo|sobr|dica|orcamento|negativo|disponivel/,
 'O saldo do mês é a soma dos salários menos gastos fixos, variáveis, investimentos e aportes. O teto considera só gastos fixos e variáveis. Leia “Lua · perfil do mês” para ver a dica calculada a partir dos lançamentos daquele mês.')
guide('cash',3,'Registrar um gasto',/financ|dinheiro|conta|cust|gasto|despesa|variavel|invest|lancamento|movimentac/,
 'Em Finanças, toque em “+ Lançamento”. Escolha “Fixo” para uma conta com vencimento, “Variável” para uma compra ou “Investimento” para um aporte fora das caixinhas. Preencha descrição, data e valor e salve. Veja ou edite o registro em “Movimentações”.',()=>editCash('',2),'Novo lançamento')
guide('books',4,'Livros e temperamentos',/temperamento|fluxograma|livro|biblioteca|spurgeon|piper|yago|lahaye|la haye|wilson|nicodemus|marsili|olavo|personalidade|cinco pontos/,
 'Abra Bíblia e desça até “Biblioteca de estudos”. Toque no autor para abrir o guia. Em Tim LaHaye, escolha um dos quatro temperamentos no fluxograma para consultar características e uma prática sugerida.')
guide('bible',4,'Leitura bíblica diária',/biblia|biblic|devocional|palavra|versiculo|pregac|orar|oracao|leitura|reflexao|almeida|\bara\b|casamento|fe\b/,
 'No Início, toque em “Abrir estudo bíblico” ou vá à aba Bíblia. A referência abre o capítulo na ARA. Volte ao estudo para ler a reflexão, use “Anotar reflexão” para escrever e “Concluir leitura” para marcar o dia. Os estudos se repetem em um ciclo de dez dias.')
guide('note',5,'Criar e fixar uma nota',/anot|nota|fixar|recado|escrever|rascunho/,
 'Em Anotações, toque em “+ Nova nota”, preencha título e texto e salve. Marque “Fixar no início” para destacar a nota. A busca consulta o título e o conteúdo. Toque em “Editar” para corrigir, desafixar ou excluir.',()=>editNote(),'Nova nota')
guide('home',0,'Conhecer o Início',/inicio|inicial|comecar|funciona o site|o que (voce|vc) faz|quem e|como usar o site/,
 'No Início você encontra os próximos plantões, contas a vencer, a palavra do dia, o atalho de estudos e uma anotação em destaque. Escolha uma área no menu lateral ou, no celular, na barra inferior. Posso explicar cada ferramenta e abrir a página para você.')


const cvm='https://www.gov.br/investidor/pt-br/investir/antes-de-investir/defina-seus-objetivos/emergencias-e-aposentadoria'
const norm=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
const months=['janeiro','fevereiro','marco','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro']
const monthName=m=>fmt(m+'-01',{month:'long',year:'numeric'})
function periodOf(q,base){
 const named=months.findIndex(n=>new RegExp('\\b'+n+'\\b').test(q))
 const explicit=q.match(/\b(0?[1-9]|1[012])\/(20\d\d)\b/)
 if(explicit)return explicit[2]+'-'+pad(explicit[1])
 if(named>=0)return (q.match(/\b20\d\d\b/)?.[0]||base.slice(0,4))+'-'+pad(named+1)
 if(!/compar|mais que|menos que|evolucao/.test(q)&&/mes passado|mes anterior|ultimo mes/.test(q))return period(monthlyDate(base+'-01',-1))
 if(/proximo mes|mes que vem/.test(q))return period(monthlyDate(base+'-01',1))
 if(/este mes|esse mes|mes atual|hoje/.test(q))return period(currentDay())
 return base
}
function amount(q){
 let nums=q.match(/\d[\d.,]*/g)||[]
 if(nums.length!==1||/parcela|\d\s*x\b|%|\bmil(h|ao|oes)?\b|por (dia|semana|mes)/.test(q))return 0
 const raw=nums[0].replace(/[.,]+$/,'')
 const parsed=/^(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d{1,2})?$/.test(raw)?raw.replace(/\./g,'').replace(',','.'): /^\d+\.\d{1,2}$/.test(raw)?raw:''
 const value=cents(parsed)
 return value>0&&value<1e11?value:0
}
function margin(s){
 const gap=Math.max(0,s.plan.target-s.deposit)
 const byLimit=s.plan.limit?s.plan.limit-s.spend:Infinity
 return {gap,byLimit,room:Math.max(0,Math.min(s.free-gap,byLimit))}
}
function analysis(q,m){
 const s=summary(m),{salary,fixed,variable,free,spend,deposit,plan,items,saved,invest,boxes}=s
 const {room,gap,byLimit}=margin(s),cash=money
 const result=(answer,key='cash',source=false)=>({page:3,key,answer,source,m,label:'Ver Finanças'})
 const noData='Preciso dos salários e gastos desse mês para estimar uma margem. Registre os dois empregos e confira se incluiu as contas que ainda vão vencer.'
 const cap=plan.limit?(byLimit<0?'Você ultrapassou o teto em '+cash(-byLimit)+'.':'Ainda cabem '+cash(byLimit)+' no teto de gastos.'):'Você ainda não definiu um teto.'
 const gapText=gap?'Ainda faltam '+cash(gap)+' para o aporte planejado.':plan.target?'A meta de aporte foi atingida.':'Não há meta de aporte definida.'
 if(/divida|endividad|juros|emprestimo|cartao de credito|renegoci/.test(q))return result('Para organizar dívidas, liste o saldo, o vencimento e o custo efetivo total de cada contrato. Preserve despesas essenciais e compare o total a pagar antes de renegociar. Em Finanças, registre cada parcela no mês em que vence. Se já lançou as compras, evite contar a fatura toda de novo. Não tenho acesso a contratos ou faturas.')
 if(/onde (aplicar|investir|guardar)|qual investimento|melhor investimento|rendimento|rentabilidade|tesouro|cdb|acoes\b/.test(q))return result('Para a reserva, priorize baixo risco e acesso rápido ao dinheiro. Confira carência, prazo de resgate e custos. Para outros objetivos, considere o prazo e a possibilidade de perdas. Os valores do painel são os aportes que você informou, sem atualização automática de rendimentos.','reserve',true)
 if(/venc|atras|a pagar|pagar primeiro|contas pendentes|devo pagar/.test(q)){
  const current=/10 dias|dez dias|hoje|proxim.*conta|que vem primeiro/.test(q)
  const pending=current?dueList(currentDay()):items.filter(x=>x.kind==='Fixo'&&x.due&&!x.paid).sort((a,b)=>a.date.localeCompare(b.date))
  const old=items.filter(x=>x.kind==='Fixo'&&!x.due).length
  const lines=pending.slice(0,6).map(x=>fmt(x.date)+' · '+x.title+' · '+cash(x.value)+(x.date<currentDay()?' (em atraso)':''))
  const answer=(current?'Hoje, próximos 10 dias e atrasadas':'Contas fixas pendentes no mês')+'\n'+(pending.length?lines.join('\n')+'\nTotal de '+pending.length+' conta(s) · '+cash(cashSum(pending)):'Nenhum vencimento pendente confirmado.')+(pending.length>6?'\nMostrei as seis primeiras.':'')+(old?'\nHá lançamentos antigos sem vencimento confirmado. Edite a data em Finanças.':'')
  return current?{page:0,key:'due',answer,label:'Ver lembretes'}:result(answer,'due')
 }
 if(/compar|mes a mes|mais que|menos que|evolucao/.test(q)){
  const last=period(monthlyDate(m+'-01',-1)),p=summary(last)
  if(!p.spend||!spend)return result('Para comparar os gastos de '+monthName(last)+' e '+monthName(m)+', preciso de despesas registradas nos dois meses.')
  const diff=spend-p.spend
  return result('Gastos em '+monthName(last)+' · '+cash(p.spend)+'\nGastos em '+monthName(m)+' · '+cash(spend)+'\n'+(diff?'A diferença foi de '+cash(Math.abs(diff))+(diff>0?' a mais.':' a menos.'):'Os totais são iguais.')+' Confira se os meses estão completos antes de avaliar a mudança.')
 }
 if(/reserv|emergenc|aport|juntar|quanto.*guardar|poupar/.test(q)){
  return reserveGuide(m,s)
 }
 if(/compr|posso gastar|gastasse|se eu gastar|simul.*(gasto|valor|r\$)|cabe.*(orcamento|r\$)|me sobra|quanto.*(gastar|livre|disponivel)|por dia|sobra pra/.test(q)){
  const value=amount(q)
  if(!salary||!spend)return result(noData)
  if(!value&&(/compr|r\$|parcela|simul|\d/.test(q)))return result('Simulo uma compra à vista por vez. Digite, por exemplo, “Posso gastar R$ 180,50?”. A simulação não cria lançamentos.')
  let text=cap+'\nSaldo após lançamentos · '+cash(free)+'\n'+gapText+'\nMargem para novos gastos · '+cash(room)+'.'
  if(value){
   const extra=Math.max(0,value-room)
   text+='\nCom a compra de '+cash(value)+', seu saldo seria '+cash(free-value)+'. '+(extra?'A compra excede a margem em '+cash(extra)+'.':'Ela cabe na margem e ainda restariam '+cash(room-value)+' para novos gastos.')+' Nenhum lançamento foi feito.'
  }else if(m===period(currentDay())){
   const days=new Date(+m.slice(0,4),+m.slice(5),0).getDate()-Number(currentDay().slice(-2))+1
   text+='\nDividindo pelos '+days+' dias restantes, incluindo hoje, são até '+cash(Math.floor(room/days))+' por dia.'
  }
  return result(text+'\nAntes de decidir, confira as despesas ainda não lançadas.')
 }
 if(/maior|mais gast|gast.*mais|onde.*(cortar|reduzir)|economiz|reduzir|cortar|pesando/.test(q)){
  const top=items.filter(x=>['Fixo','Variável'].includes(x.kind)).sort((a,b)=>b.value-a.value)
  const v=top.find(x=>x.kind==='Variável')
  return result(top.length?'Maiores despesas lançadas\n'+top.slice(0,3).map(x=>x.title+' · '+cash(x.value)+' · '+x.kind).join('\n')+(v?'\nSe “'+v.title+'” for ajustável, reduzir esse gasto em 10% liberaria '+cash(Math.round(v.value/10))+'. É uma simulação.':'\nConfira se há cobranças recorrentes que você já não usa.'):'Registre as despesas fixas e variáveis para eu identificar os maiores lançamentos.')
 }
 if(/caixinha/.test(q))return result('As caixinhas fora da reserva somam '+cash(cashSum(db.cash.filter(x=>x.kind==='Caixinha'&&period(x.date)<=m)))+' até o fim do mês escolhido. Você registrou '+cash(boxes)+' em aportes nelas neste mês.','jar')
 const [label,tip]=profile(s)
 return result(label+'\nSalários · '+cash(salary)+'\nFixos · '+cash(fixed)+'\nVariáveis · '+cash(variable)+'\nGastos totais · '+cash(spend)+'\nInvestimentos · '+cash(invest)+'\nOutras caixinhas · '+cash(boxes)+'\nAporte na reserva · '+cash(deposit)+'\nSaldo do mês · '+cash(free)+'\n'+cap+'\n'+tip)
}


function reserveGuide(m,s=summary(m),manual=0){
 const {saved,plan,deposit,free,salary,spend}=s
 const prior=[1,2,3].map(i=>summary(period(monthlyDate(m+'-01',-i))))
 const full=prior.every(a=>a.fixed>0&&a.variable>0)
 const avg=full?Math.round(prior.reduce((v,a)=>v+a.spend,0)/3):0
 const base=manual||avg||spend
 const rows=[1,3,6,12]
 const next=rows.find(n=>n*base>saved)
 const goal=plan.goal||base*6
 const gap=Math.max(0,plan.target-deposit)
 let message='Thaise, cada aporte aumenta o tempo que você pode passar sem depender dos próximos plantões.'
 message+='\n\nReserva acumulada · '+money(saved)+'\nAportado no mês · '+money(deposit)
 if(deposit)message+='\nVocê já deu um passo neste mês. Reconheça esse avanço.'
 if(base){
  message+='\n\nBase de cálculo · '+money(base)+' por mês. '+(manual?'Usei o custo essencial que você informou para esta simulação.':avg?'Usei a média dos gastos fixos e variáveis lançados nos três meses anteriores.':'Usei os gastos fixos e variáveis do mês escolhido. Um mês incompleto pode subestimar a meta.')
  message+='\nCobertura atual · '+(saved/base).toLocaleString('pt-BR',{maximumFractionDigits:2})+' mês(es).\n\n'+rows.map(n=>n+(n===1?' mês':' meses')+' · '+money(n*base)+(saved>=n*base?' · atingido':'')).join('\n')
  message+=next?'\n\nFaltam '+money(next*base-saved)+' para alcançar '+next+(next===1?' mês.':' meses.'):'\n\nVocê já cobre 12 meses desta base. Revise a meta quando seus gastos mudarem.'
 }else message+='\n\nAinda não há despesas suficientes. Informe abaixo o custo essencial de um mês, incluindo moradia, alimentação, transporte, saúde e compromissos que continuariam sem renda.'
 message+='\n\nA CVM indica de 6 a 12 meses de gastos como referência. Se a renda dos dois vínculos for estável e houver apoio em casa, comece mirando 6 meses. Se os plantões variarem, os vínculos forem incertos ou outras pessoas dependerem de você, considere aproximar-se de 12. Para a reserva, priorize baixo risco e acesso rápido, sem carência.'
 if(goal){
  const missing=Math.max(0,goal-saved)
  message+='\n\n'+(plan.goal?'Sua meta cadastrada':'Referência de 6 meses')+' · '+money(goal)+'. '+(missing?'Faltam '+money(missing)+'.':'Meta atingida.')
  if(missing&&plan.target)message+=' Com novos aportes de '+money(plan.target)+', seriam '+Math.ceil(missing/plan.target)+' aportes mensais, sem rendimentos ou retiradas.'
 }
 if(plan.target&&gap===0)message+='\nVocê cumpriu o aporte deste mês. Mantenha a regularidade.'
 else if(!salary||!spend)message+='\nConfira seus salários e despesas antes de escolher um aporte.'
 else if(free<=0)message+='\nSeu saldo está sem margem. Priorize as contas essenciais e reveja os gastos antes de aportar.'
 else if(gap)message+='\nFaltam '+money(gap)+' para o aporte mensal. '+(free<gap?'O saldo não cobre tudo. Evite se endividar para completar a meta.':'Se todas as contas já estiverem lançadas, confira o saldo bancário antes de separar esse valor.')
 else if(!goal||goal>saved)message+='\nEscolha um aporte que caiba no orçamento e separe-o quando receber. Mesmo um valor pequeno conta.'
 return {key:'reserve',page:3,m,answer:message,source:true,calculator:true,label:'Ver reserva',base,next}
}
guide('cycle',6,'Registrar a menstruação',/menstr|ciclo|fluxo menstrual|colica/,'Em Ciclo, toque no primeiro dia da menstruação. Se ela ainda estiver em andamento, deixe o último dia vazio. Você pode anotar fluxo, sintomas e observações. Depois, use “Informar último dia” e salve. Toque nos dias coloridos para editar.')
guide('forecast',6,'Como funciona a previsão?',/previsao do ciclo/,'Depois de três inícios registrados, a Lua calcula a média dos últimos intervalos, até seis. A previsão aparece depois que você informa o fim do último período. É uma estimativa e não deve ser usada como método contraceptivo.')
guide('meds',7,'Organizar medicamentos',/medicamento|remedio|dose|comprimido/,'Em Medicamentos, toque em “+ Medicamento”. Copie da prescrição o nome, o tipo, a dose e a unidade. Escolha a data, a frequência e os horários. Use “+ Horário” para incluir mais de um. A agenda não envia alarmes com o site fechado. Para dúvidas sobre dose ou esquecimento, consulte seu médico ou farmacêutico.')
guide('taken',7,'Registrar uma dose',/tomei|tomada/,'Em Medicamentos, toque no dia e confira o horário. Use “Tomei” ou “Não tomei” apenas para registrar o que aconteceu. Se marcou por engano, toque em “Desfazer”. A agenda não orienta reposição de dose.')
guide('grocery',8,'Montar a lista',/supermercado|lista de compras|carrinho/,'Em Compras, toque em “+ Item”. Preencha nome, categoria, quantidade e unidade. O preço pode ficar em branco. Se comprar por peso, use a unidade indicada na etiqueta. Marque cada produto que pegar. Use o filtro “Faltam” para ver o que ainda precisa buscar.')
guide('groceryLimit',8,'Limite da compra',/limite da compra/,'Toque em “Definir limite” na aba Compras. Acompanhe o valor do carrinho e o da lista inteira. Os totais ignoram itens sem preço. O limite dessa compra é independente do teto mensal.')
guide('checkout',8,'Finalizar e repetir',/finalizar compra/,'Marque os itens do carrinho, toque em “Finalizar compra” e confira a data e o total pago. Marque a opção de Finanças apenas se quiser criar um gasto variável. Os itens pendentes continuam na lista. Em “Compras anteriores”, use “Repetir lista” para trazer os produtos sem os preços antigos.')
const shortcuts=[
 ['shift','due','exam','reserve','bible','note','sync','login'],
 ['shift','swap','off','colors','hours','past','pdf'],
 ['exam','game','review','import','news'],
 ['cash','pay','due','paid','plan','reserve','jar','balance'],
 ['bible','books'],['note'],['cycle','forecast'],['meds','taken'],['grocery','groceryLimit','checkout']
]
const prompts=['Como está minha reserva?','Quanto posso gastar?','Como está meu orçamento?','Quais contas vencem em 10 dias?','Posso gastar R$ 150?','Onde posso economizar?','Comparar com o mês anterior']
let context=null
function resolve(text,area,base,previous){
 const q=norm(text),m=periodOf(q,base)
 if(/supermercado|lista (de |do )?(compras|mercado)|carrinho|finalizar compra|compras anteriores|repetir compra|limite da compra/.test(q)||area===8&&/produto|item|preco|quantidade|limite|finaliz|repetir/.test(q))return /finaliz|repetir|historico|financ|registrar compra/.test(q)?guides.checkout:/limite|preco|total|valor/.test(q)?guides.groceryLimit:guides.grocery
 if(/menstr|ciclo|ovulac|fertil|colica/.test(q)||area===6&&/fluxo|periodo|previsao|sintoma/.test(q))return /previs|estim|proxim|fertil|ovul|atras|quantos dias/.test(q)?guides.forecast:guides.cycle
 if(/medicamento|medicacao|remedio|dose|comprimido|capsula|tomei|tomar|farmaco/.test(q)||area===7&&/horario|agenda|alarme/.test(q))return /tomei|esqueci|tomada|desfazer|registrar.*dose/.test(q)?guides.taken:guides.meds
 if(/(gasto|cust|despesa).*essencia|custo de vida|simular.*reserva/.test(q)&&amount(q))return reserveGuide(m,summary(m),amount(q))
 if(/(reserva|juntar|poupar|guardar|aportar|meta)/.test(q)&&/em [0-9]{1,3} meses/.test(q)&&!/(reserva (de|para) [0-9]|cobrir [0-9])/.test(q)){
  const n=Number(q.match(/em ([0-9]{1,3}) meses/)[1]),s=summary(m),calc=reserveGuide(m,s)
  const requested=q.replace(/em [0-9]{1,3} meses/,'').trim()
  const target=amount(requested)||s.plan.goal||calc.base*6
  if(n&&target){
   const monthly=Math.ceil(Math.max(0,target-s.saved)/n)
   const caution=!s.spend||!s.salary?'Confira a renda e as despesas antes de assumir o compromisso.':monthly>s.free+s.deposit?'Esse ritmo supera a margem do mês antes dos aportes na reserva. Considere um prazo maior.':'Confira se esse ritmo cabe também nos próximos meses.'
   calc.answer='Para atingir '+money(target)+' em '+n+' meses, partindo de '+money(s.saved)+', '+(monthly?'seriam necessários '+money(monthly)+' por mês, sem rendimentos ou retiradas. '+caution:'a meta já está coberta.')+'\n\n'+calc.answer
   return calc
  }
 }
 if(/quanto falta|quanto tempo|em quanto tempo/.test(q)&&previous?.calculator&&!/teto|pagar|gastar/.test(q))return reserveGuide(previous.m)
 if(/semana|plantao|plant[oõ]es|escala/.test(q)&&/hora[s]? trabalh|total.*hora|carga horaria/.test(q))return guides.hours
 if(/financ|despes|gastos/.test(q)&&/anot.*gast|anot.*despesa/.test(q))return guides.cash
 const nav=/como (eu )?(fac[o]? (para |pra )?)?(cadastr|registr|marc|defin|alter|cri|inclu|lanc|add|inser|us|abr|configur|apag|exclu|edit|coloc|adicion|mex|baix|troc)|onde (fic|cadastr|registr|lanc|defin)|como (funcion|acess)|como (fazer (um )?)?(aport|paga)|qual botao|passo a passo/.test(q)
 const financeWords=/financ|orcam|dinheir|poupar|contas?|venc|salar|renda|receita|compr|gast|cust|sobr|disponivel|reserv|emergenc|econom|aport|meta|teto|saldo|caixinh|poup|divida|juros|despes|invest|emprest|fatura|cdb|tesouro|onde aplicar|cartao de credito|guardar|fixos?|variave|atrasad|rendiment|comparar.*mes|r\$|perfil|meu painel|reduzir|pagar primeiro/.test(q)
 if(/senha|login|codigo de acesso|sincron|salvamento|nao salv/.test(q))return /senha|login|codigo de acesso/.test(q)?guides.login:guides.sync
 if(/pdf/.test(q))return /concurso|edital|import|anex|envi.*arquivo/.test(q)||(!/escala|plant|export/.test(q)&&(area===2||previous?.page===2))?guides.import:guides.pdf
 if(/fixar|anota|nota\b/.test(q)&&!/observa|plant|troca|folga/.test(q))return guides.note
 if(/mes anterior|mes passado|outro mes|trocar de mes|mudar de mes/.test(q)&&/escala|plant/.test(q))return guides.past
 if(/paguei|dar baixa|marcar.*paga|ja pag|reabrir/.test(q))return guides.paid
 if(/lembrete|notific|recorrente|repetir conta|cadastrar.*fix/.test(q))return guides.due
 if(/como.*(troca|permut)|trocar.*plant/.test(q))return guides.swap
 if(/simulado|estudar|questoes|edital|concurso/.test(q)&&!nav)return guides.exam.pattern.test(q)&&!/rever|revis|import|buscar|notici|procurar|desafio|cartoes/.test(q)?guides.exam:Object.values(guides).find(g=>g.page===2&&g.pattern.test(q))||guides.exam
 if(!nav&&/reserv|emergencia|quanto.*(guardar|juntar|poupar)/.test(q)&&!/onde investir|onde guardar|como (registrar|fazer)|como criar|rendimento|melhor investimento/.test(q))return reserveGuide(m)
 if(!nav&&(financeWords||((previous?.m||area===3)&&/mes anterior|mes passado|compar|e em |^e (se )?\d|por dia/.test(q))))return analysis(/^e (se )?\d|^r\$\s*\d/.test(q)?'posso gastar '+q:q,m)
 if(/editar|exclu|apag|corrig|remov|delet/.test(q)){
  const p=financeWords?3:/plant|escala|folga/.test(q)?1:previous?.page??area
  if([1,3,5].includes(p))return {page:p,answer:({1:'Selecione o dia na Escala.',3:'Em Finanças, escolha o mês e localize o item em Movimentações.',5:'Encontre a nota pela busca.'})[p]+' Toque em “Editar”. Corrija e salve ou escolha “Excluir” e confirme. Confira o registro antes de excluir.'}
 }
 if(nav&&financeWords&&/reserva|aport/.test(q)&&!/meta|teto/.test(q))return guides.reserve
 if(nav&&financeWords&&/caixinha/.test(q))return guides.jar
 if(/trocar de mes|mudar de mes/.test(q)&&area===3)return {page:3,answer:'Use as setas ao lado do mês em Finanças ou toque no seletor para escolher mês e ano.'}
 const hit=Object.values(guides).find(g=>g.pattern.test(q))
 if(hit)return hit
 if(/^(oi|ola|bom dia|boa noite|boa tarde|lua|ajuda|obrigad[ao])\b/.test(q))return {answer:'Oi, Thaise. Posso te guiar pelas ferramentas ou analisar seu orçamento. Quer ver quanto falta para a sua reserva?'}
 return {answer:'Ainda não entendi essa dúvida. Tente incluir o nome da ferramenta, como “trocar plantão”, “importar edital” ou “quanto posso gastar?”. Também pode escolher um assunto abaixo.'}
}


const node=(tag,cls='',text='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;return n}
function button(text,click,cls=''){
 const n=node('button',cls,text);n.type='button';n.onclick=click;return n
}
const panel=node('dialog'),fab=button('Lua',()=>openChat()),log=node('div','lua-log'),tools=node('div','lua-tools'),form=node('form','lua-form'),field=node('input'),send=node('button','primary','Enviar')
panel.id='lua-dialog';panel.setAttribute('aria-label','Conversa com a Lua')
fab.id='lua-fab';fab.setAttribute('aria-label','Conversar com a Lua');fab.setAttribute('aria-haspopup','dialog')
fab.insertAdjacentHTML('afterbegin','<span class="lua-bird" aria-hidden="true"></span>')
field.placeholder='Pergunte à Lua…';field.maxLength=300;field.autocomplete='off';field.setAttribute('aria-label','Sua pergunta')
form.append(field,send)
log.setAttribute('role','log');log.setAttribute('aria-label','Conversa');log.setAttribute('aria-live','polite')
const head=node('div','lua-top'),title=node('div','grow')
title.append(node('b','','Lua'),node('div','','Guia do site e das finanças'))
head.insertAdjacentHTML('afterbegin','<span class="lua-bird" aria-hidden="true"></span>')
head.append(title,button('Limpar',()=>{log.replaceChildren();field.value='';context=null;start()}),button('Fechar',()=>panel.close()))
panel.append(head,log,tools,form)
document.body.append(fab,panel)
function latest(n){log.scrollTop=Math.max(0,Math.min(log.scrollHeight-log.clientHeight,n.offsetTop-12))}
function bubble(text,user=false){
 const n=node('div',user?'lua-user':'lua-answer',text);log.append(n)
 while(log.childElementCount>32)log.firstElementChild.remove()
 return n
}
function suggestions(area){
 tools.replaceChildren()
 const select=node('select');select.setAttribute('aria-label','Ver outros assuntos')
 const add=(v,label)=>{const o=node('option','',label);o.value=v;select.append(o)}
 add('','Escolha uma dúvida…')
 tabs.forEach((t,i)=>shortcuts[i].forEach(k=>add(k,t+' · '+guides[k].title)))
 prompts.forEach((p,i)=>add('p'+i,p))
 select.onchange=()=>{let v=select.value;select.value='';if(guides[v])ask(guides[v].title,guides[v]);else if(v)ask(prompts[Number(v.slice(1))])}
 const quick=node('div','lua-quick')
 quick.append(button('Minha reserva',()=>ask(prompts[0])),button('Quanto posso gastar?',()=>ask(prompts[1])))
 if(area===6||area===7||area===8){quick.replaceChildren();for(const k of shortcuts[area])quick.append(button(guides[k].title,()=>ask(guides[k].title,guides[k])));tools.append(quick,select);return}
 const key=shortcuts[area][0];quick.append(button(guides[key].title,()=>ask(guides[key].title,guides[key])))
 tools.append(quick,select)
}
function start(){
 const first=bubble('Oi, Thaise. Sou a Lua. Posso explicar como usar o site e ajudar com as suas finanças.\n\nVamos cuidar da sua reserva de emergência? Podemos começar com um mês de despesas e avançar aos poucos.')
 first.append(button('Calcular minha meta',()=>ask(prompts[0]),'primary'))
 first.append(node('small','','Uso os lançamentos disponíveis nesta sessão. A conversa fica neste navegador até recarregar ou sair. Não envie senhas nem dados de pacientes.'))
}
function openChat(question){
 if(!document.querySelector('main'))return
 if(!log.childElementCount)start()
 suggestions(tab);panel.showModal()
 if(question)ask(question)
 else log.scrollTop=log.scrollHeight
}
let poseTimer
function ask(text,chosen){
 text=text.trim();if(!text)return
 const reply=chosen||resolve(text,tab,month,context)
 clearTimeout(poseTimer)
 head.className='lua-top responding'
 poseTimer=setTimeout(()=>{head.className='lua-top'},900)
 context=reply
 bubble(text,true)
 const box=bubble('')
 if(reply.m)box.append(node('small','',monthName(reply.m)+(demo?' · exemplo fictício':' · valores registrados')))
 box.append(node('div','',reply.answer))
 if(reply.calculator){
  const calc=node('form','lua-calc'),input=node('input'),submit=node('button','','Calcular')
  input.placeholder='Ex. 2.500,00';input.inputMode='decimal';input.required=true;input.maxLength=17
  input.setAttribute('aria-label','Custo mensal essencial em reais')
  calc.append(node('label','','Simular com meu custo essencial mensal (R$)'),input,submit)
  calc.onsubmit=e=>{e.preventDefault();const val=amount(input.value);if(!val){input.setCustomValidity('Informe um valor positivo, como 2.500,00.');input.reportValidity();return}ask('Simular com '+money(val)+' por mês',reserveGuide(reply.m,summary(reply.m),val))}
  input.oninput=()=>input.setCustomValidity('')
  box.append(calc)
 }
 if(reply.source){let ref=node('a','','Consultar orientação da CVM ↗');ref.href=cvm;ref.target='_blank';ref.rel='noopener noreferrer';box.append(ref)}
 if(reply.page!==undefined){
  const go=action=>{panel.close();if(reply.m)month=reply.m;show(reply.page);if(action)action()}
  box.append(button((reply.label||'Abrir '+tabs[reply.page])+' →',()=>go(reply.action),'primary'))
  if(reply.calculator)box.append(button('Planejar mês',()=>go(editPlan)),button('Registrar aporte',()=>go(()=>editCash('',5))))
 }
 if(reply.m)box.append(node('small','','Estimativa com os dados lançados. Confira despesas pendentes e o saldo no banco.'))
 latest(box)
}
form.onsubmit=e=>{e.preventDefault();const text=field.value;field.value='';ask(text)}
panel.addEventListener('click',e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}})
function attach(){
 const view=document.querySelector('#view')
 fab.hidden=!view
 if(!view){panel.close();context=null;log.replaceChildren();field.value='';return}
 if(view.querySelector('.lua-nudge'))return
 if(tab===0||tab===3){
  const card=node('div','lua-nudge'),s=summary(tab===0?period(currentDay()):month)
  if(s.plan.target>0&&s.deposit>=s.plan.target)card.className+=' celebrate'
  const note=!s.plan.target?'Que tal escolher uma meta de aporte que caiba no mês?':s.deposit>=s.plan.target?'Você cumpriu o aporte do mês. Vamos conferir o próximo marco?':s.free<=0?'Revise suas contas antes de separar o próximo aporte.':'Vamos conferir quanto falta para o aporte do mês?'
  card.insertAdjacentHTML('afterbegin','<span class="lua-bird" aria-hidden="true"></span>');card.append(node('span','grow',note),button('Minha reserva →',()=>openChat(tab===0?'Como está minha reserva este mês?':prompts[0])))
  const anchor=tab===0?view.querySelector('.hero'):view.querySelector('.moneyCards')
  if(anchor)anchor.after(card)
 }
}
new MutationObserver(attach).observe(app,{childList:true,subtree:true})
attach()
})()

