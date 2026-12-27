const pack=/*PACK*/,assets=/*ASSETS*/,shop=/*SHOP*/,offline=!!pack.model
const $=id=>document.getElementById(id),el=q=>document.querySelector(q),D=$('dialog'),F=$('form'),frame=el('iframe'),file=$('file'),E=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const paths={burger:'M3 10a9 7 0 0 1 18 0H3ZM2 14h6l3 2 3-2h8M3 18q0 4 4 4h10q4 0 4-4M9 6h.1M14 7h.1',store:'M3 10h18l-2-7H5L3 10Zm1 0v11h16V10M9 21v-7h6v7M3 10q3 5 6 0 3 5 6 0 3 5 6 0',menu:'M4 4h16v16H4zM8 9h8M8 13h5M8 17h4',image:'M3 3h18v18H3zM3 17l6-6 5 5 3-3 4 4M16 7h.1',palette:'M12 3a9 9 0 1 0 0 18c4 0-2-6 3-6 9 0 7-12-3-12ZM7 12h.1M10 8h.1M15 8h.1',cart:'M2 4h3l3 12h10l3-9H6M9 20h.1M18 20h.1',check:'M21 11v1a9 9 0 1 1-5-8M8 11l4 4 9-10',folder:'M2 6h8l2 2h10v12H2z',save:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',arrow:'M5 12h14m-6-6 6 6-6 6',back:'M19 12H5m6-6-6 6 6 6',help:'M12 3a9 9 0 1 0 .01 0M9 10a3 3 0 1 1 4 3l-1 1M12 17h.1',eye:'M2 12q10-16 20 0-10 16-20 0M9 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0',expand:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',reset:'M4 4v6h6M4 10a8 8 0 1 1 1 7',plus:'M12 5v14M5 12h14',upload:'M12 15V3M7 8l5-5 5 5M4 16v5h16v-5'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
const demo={name:'Brasa Burger',logo:'',phone:'',address:'',hours:'',insta:'',payment:'',tag:'Smash artesanal',title:'Duplo',em:'Brasa',desc:'Dois smashs na chapa, cheddar cremoso e o molho secreto da casa.',color:'#ff863c',light:false,star:0,mode:'both',fee:'',movie:'demo',video:'',items:[
['Duplo Brasa','31.90','Smash burgers','Dois smashs, cheddar, picles e molho especial.',0,1],
['Bacon & Mel','34.90','Smash burgers','Bacon crocante, cheddar e cebola caramelizada.',1,2],
['Brasa Clássico','23.90','Smash burgers','Brioche, smash de 100 g, queijo e picles.',0,0],
['Combo Duplo','43.90','Combos','Duplo Brasa com batata e uma bebida em lata.',0,'off'],
['Batata com cheddar','19.90','Porções','Batata dourada, cheddar e farofa de bacon.',2,'off'],
['Milk-shake','16.90','Bebidas','Chocolate cremoso e cobertura • 300 ml.',3,'off']
].map(([name,price,cat,desc,photo,model])=>({name,price,cat,desc,photo:String(photo),model:String(model),img:'',on:true}))}
const blankItem=()=>({name:'',price:'',cat:'Hambúrgueres',desc:'',img:'',photo:'none',model:'off',on:true})
function clean(obj){
const pick=(a,b)=>Object.fromEntries(Object.keys(b).map(k=>{if(typeof b[k]!==typeof a[k]||typeof a[k]==='string'&&a[k].length>(k==='video'?30000000:['img','logo'].includes(k)?6000000:1500))throw Error();return[k,a[k]]}))
let z=pick(obj,demo)
if(!Array.isArray(z.items)||z.items.length>120||!/^#[a-f0-9]{6}$/i.test(z.color)||!Number.isInteger(z.star)||!['pickup','delivery','both'].includes(z.mode)||!['demo','off','custom'].includes(z.movie)||z.video&&!/^data:video\/mp4;base64,[a-zA-Z0-9+/=]+$/.test(z.video))throw Error()
const image=t=>!t||/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(t)
if(!image(z.logo))throw Error()
z.items=z.items.map(p=>{let q=pick(p,blankItem());if(!image(q.img)||!['off','0','1','2'].includes(q.model)||!['none','0','1','2','3'].includes(q.photo))throw Error();return q})
return z
}
let x=structuredClone(demo),tab=0,focusItem=-1,busy=false,saveTimer,pTimer,nTimer,db,rev=0
const stages=['Sua loja','Cardápio','Destaque','Aparência','Pedidos','Revisão'],symbols=['store','menu','image','palette','cart','check'],subtitles=['Comece pela identidade e pelos canais de atendimento.','Cadastre os produtos e ajuste preços, fotos e categorias.','Escolha o lanche que abre o site e edite a chamada.','Combine a cor dos botões com a identidade da loja.','Defina como o cliente vai receber e pagar o pedido.','Confira os dados e teste a sacola antes de entregar.']
function toast(t){if(D.open){let p=$('feedback');if(p)p.textContent=t;return}$('toast').textContent=t;clearTimeout(nTimer);nTimer=setTimeout(()=>$('toast').textContent='',3600)}
function modal(title,body){D.innerHTML='<div class="bar"><h2>'+E(title)+'</h2><button class="square" aria-label="Fechar" onclick="D.close()">✕</button></div>'+body+'<p id="feedback" role="status"></p>';if(!D.open)D.showModal();D.scrollTop=0}
function saveLabel(t){$('saved').textContent=t;if($('mobileSave'))$('mobileSave').textContent=t}
function persist(){
clearTimeout(saveTimer)
if(!db){saveLabel('Salve uma cópia JSON');return}
try{let tx=db.transaction('drafts','readwrite'),r=rev;tx.objectStore('drafts').put(x,'last');tx.oncomplete=()=>{if(r===rev)saveLabel('✓ Rascunho salvo')};tx.onabort=()=>saveLabel('Sem espaço • salve JSON')}catch{saveLabel('Salve uma cópia JSON')}
}
function changed(immediate=false){rev++;saveLabel('Salvando…');clearTimeout(saveTimer);clearTimeout(pTimer);saveTimer=setTimeout(persist,380);if(immediate)preview();else pTimer=setTimeout(preview,260)}
function init(){
try{let req=indexedDB.open('nn-burger-1',1)
req.onupgradeneeded=()=>req.result.createObjectStore('drafts')
req.onsuccess=()=>{db=req.result;let get=db.transaction('drafts').objectStore('drafts').get('last');get.onsuccess=()=>{if(!rev&&get.result){try{x=clean(get.result);saveLabel('✓ Rascunho salvo');go(0);preview()}catch{saveLabel('Use uma cópia JSON')}}else if(rev)persist()}}
req.onerror=()=>saveLabel('Salve uma cópia JSON')}catch{saveLabel('Salve uma cópia JSON')}
}
addEventListener('pagehide',persist);document.addEventListener('visibilitychange',()=>{if(document.hidden)persist()})
function phone(){let n=x.phone.replace(/\D/g,'');if(n.startsWith('55')&&n.length>=12)n=n.slice(2);return '55'+n}
function site(data,pre){
let cfg={...x,phone:phone(),items:x.items.map(p=>({...p}))}
if(!pre){let item=cfg.items[cfg.star];cfg.items=cfg.items.filter(p=>p.on);cfg.star=Math.max(0,cfg.items.indexOf(item))}
if(cfg.movie!=='custom')cfg.video=''
if(pre&&offline)data=pack
return shop.replace(/\/\*(CONFIG|PREVIEW|PACK|ASSETS)\*\//g,(_,k)=>JSON.stringify(({CONFIG:cfg,PREVIEW:pre,PACK:data,ASSETS:assets})[k]).replaceAll('<','\\u003c'))
}
function preview(){clearTimeout(pTimer);if(innerWidth<=820&&!document.body.classList.contains('full'))return;frame.srcdoc=site({},true);frame.onload=()=>{try{if(tab===1){let doc=frame.contentDocument,n=x.items.slice(0,focusItem).filter(p=>p.on).length;let target=focusItem>=0&&x.items[focusItem]?.on?doc.querySelectorAll('article')[n]:doc.getElementById('menu');target?.scrollIntoView({block:focusItem<0?'start':'center'})}}catch{}}}
function full(){document.body.classList.add('full');preview()}
function closeView(){document.body.classList.remove('full');if(innerWidth<=820)frame.removeAttribute('srcdoc')}
addEventListener('keydown',e=>{if(e.key==='Escape'&&!D.open)closeView()})
matchMedia('(max-width:820px)').onchange=()=>preview()
function control(key,label,help='',type='text',p=x){
let id='f-'+key,addr=p===x?'x':'x.items['+focusItem+']',v=E(p[key]),value=type==='money'?"this.value.trim().replace(',','.')":'this.value',ev=' oninput="'+addr+'.'+key+'='+value+';changed()"'
return '<label for="'+id+'">'+label+'</label>'+(type==='area'?'<textarea maxlength="450" id="'+id+'"'+ev+'>'+v+'</textarea>':'<input id="'+id+'" maxlength="'+(type==='money'?10:110)+'" '+(type==='money'?'inputmode="decimal"':'type="'+type+'"')+' value="'+v+'"'+ev+'>')+(help?'<small>'+help+'</small>':'')
}
function select(k,label,opts,p=x,refresh=false){return '<label for="s'+k+'">'+label+'</label><select id="s'+k+'" onchange="'+(p===x?'x':'x.items['+focusItem+']')+'.'+k+'='+(k==='star'?'+':'')+'this.value;changed();'+(refresh?'render()':'')+'">'+opts.map(([v,t])=>'<option value="'+v+'" '+(String(p[k])===String(v)?'selected':'')+'>'+E(t)+'</option>').join('')+'</select>'}
function btn(t,fn,cl='',ic=''){return '<button class="'+cl+'" onclick="'+fn+'">'+(ic?icon(ic):'')+t+'</button>'}
function help(t,s){return '<details><summary>'+t+'</summary><p>'+s+'</p></details>'}
const hint=s=>'<div class="hint">'+s+'</div>'
function thumb(p){return p.img?'<img alt="" class="thumb" src="'+p.img+'">':p.photo==='none'?'<div class="thumb">'+icon('burger')+'</div>':'<div class="thumb" style="background-image:var(--image);background-size:204% 204%;background-position:'+['1% 1%','99% 1%','1% 99%','99% 99%'][p.photo]+'"></div>'}
function media(k,v){return '<div class="row">'+(k==='logo'?v?'<img class="logo" alt="Logo" src="'+v+'">':'<div class="logo">'+icon('burger')+'</div>':k==='img'?thumb(x.items[focusItem]):'')+btn(v?'Trocar arquivo':k==='logo'?'Enviar logo':k==='img'?'Enviar foto':'Enviar MP4',"upload('"+k+"')",'','upload')+(v?btn('Remover',"removeMedia('"+k+"')",'ghost bad'):'')+'</div>'}
function go(n,i=-1){if(busy)return toast('Aguarde a leitura do arquivo.');tab=n;focusItem=i;render();F.scrollTop=0;preview()}
function action(){if(tab===1&&focusItem>=0){let p=x.items[focusItem];if(!p.name.trim()||!price(p.price))return toast('Informe nome e preço maior que zero.');go(1)}else if(tab===5)review();else go(tab+1)}
function render(){
el('nav').innerHTML='<b>PERSONALIZAR</b>'+stages.map((s,i)=>'<button title="'+s+'" aria-label="'+s+'" class="'+(i===tab?'active':'')+'" onclick="go('+i+')">'+icon(symbols[i])+'<span>'+s+'</span></button>').join('')+'<div class="grow"></div><hr><button title="Como usar" onclick="guide()">'+icon('help')+'<span>Como usar</span></button>'
el('nav').querySelector('.active').scrollIntoView({block:'nearest',inline:'nearest'})
let h='<div class="eyebrow">ETAPA 0'+(tab+1)+' / 06</div><h1>'+(tab===1&&focusItem>=0?'Editar produto':stages[tab])+'</h1><p>'+subtitles[tab]+'</p>'
if(tab===0)h+=control('name','Nome da hamburgueria','Aparece no topo do site e no resumo do pedido.')+'<label>Logotipo</label>'+media('logo',x.logo)+'<small>PNG, JPG ou WebP. Sem logo, usamos o ícone de hambúrguer.</small>'+control('phone','WhatsApp de pedidos','DDD + número. Exemplo de formato: (11) 9XXXX-XXXX.','tel')+control('hours','Horários de atendimento','Ex.: terça a domingo, das 18h às 23h. Texto informativo.')+control('address','Endereço ou região atendida','Use o endereço comercial. Para retirada, informe rua e número.')+control('insta','Instagram • opcional','Só o usuário, como @sualoja.')+hint('Esta é uma loja de exemplo. Troque os dados da Brasa ou use Projetos → Novo em branco. Não coloque senhas ou chaves de pagamento.')+'<small class="cap" id="mobileSave">'+E($('saved').textContent)+'</small>'
if(tab===1&&focusItem<0)h+=btn('Adicionar produto','newItem()','primary wide','plus')+'<small>Toque em um item para editar. Use o mesmo nome de categoria para agrupar produtos.</small>'+x.items.map((p,i)=>'<button class="item" onclick="go(1,'+i+')">'+thumb(p)+'<span>'+E(p.name||'Sem nome')+'<small>'+E(p.cat)+' • '+(p.on?'R$ '+E(p.price.replace('.',',')):'Oculto')+(x.star===i?' • Destaque':'')+'</small></span>'+icon('arrow')+'</button>').join('')
if(tab===1&&focusItem>=0){
let p=x.items[focusItem],input=(k,l,t='text',d='')=>control(k,l,d,t,p)
h+=input('name','Nome do produto')+'<div class="split">'+input('price','Preço em R$','money','Ex.: 29,90')+input('cat','Categoria','text','Ex.: Combos')+'</div>'+input('desc','Descrição e ingredientes','area','Inclua peso, acompanhamentos e informações importantes.')+'<label>Foto do produto</label>'+media('img',p.img)+(p.img?'<small>A foto real substitui a ilustração.</small>':select('photo','Imagem de exemplo',[['none','Sem foto'],[0,'Duplo'],[1,'Bacon'],[2,'Batata'],[3,'Milk-shake']],p,true))+select('model','Visualização 360°',[['off','Desligada'],[0,'Clássico'],[1,'Duplo'],[2,'Bacon e cebola']],p)+'<small>Modelos fixos da Brasa. Uma foto não cria um modelo novo. Desative se os ingredientes forem diferentes.</small><label class="row"><input type=checkbox '+(p.on?'checked':'')+' onchange="x.items[focusItem].on=this.checked;changed()">Mostrar no cardápio</label><div class="row">'+btn('↑ Subir','move(-1)')+btn('↓ Descer','move(1)')+btn('Duplicar','newItem(true)')+btn('Excluir','dropItem()','bad')+'</div>'}
if(tab===2){
let opts=x.items.map((p,i)=>[i,p.name||'Sem nome']).filter(([i])=>x.items[i].on)
if(!x.items[x.star]?.on)opts.unshift([-1,'Escolha o destaque…'])
h+=opts.some(o=>o[0]>=0)?select('star','Produto principal',opts):btn('Cadastre um produto','go(1)','wide')
h+=control('tag','Texto acima do título','Ex.: Especial da casa')+'<div class="split">'+control('title','Título','Vazio usa o produto.')+control('em','Palavra colorida','Opcional.')+'</div>'+control('desc','Chamada da capa','Se ficar vazia, usamos a descrição do produto.','area')+select('movie','Filme da capa',[['off','Sem vídeo'],['demo','Filme original da Brasa'],['custom','Vídeo da loja']],x,true)+(x.movie==='custom'?media('video',x.video)+'<small>MP4 de até 20 MB. Prefira um vídeo curto em H.264.</small>':'')+hint('O destaque usa a foto e o preço do produto. Ao trocar o lanche, revise o título e o filme.')}
if(tab===3)h+='<h3>Tema do cardápio</h3><div class="row">'+btn('Escuro','x.light=false;changed();render()',!x.light?'primary':'')+btn('Claro','x.light=true;changed();render()',x.light?'primary':'')+'</div><h3>Cor de destaque</h3><div class="row">'+['#ff863c','#ffbf26','#e13d36','#a6e35b','#68cfee','#c7a3ff','#ff769e'].map(c=>'<button aria-label="Cor '+c+'" class="swatch '+(x.color===c?'chosen':'')+'" style="background:'+c+'" onclick="x.color=this.style.getPropertyValue(\'--hex\')||\''+c+'\';changed();render()"></button>').join('')+'</div><label for="tint">Cor personalizada • '+x.color+'</label><input type=color style="height:54px" id=tint value="'+x.color+'" oninput="x.color=this.value;changed()" onchange="render()">'+hint('Escolha uma cor que contraste com o fundo. Abra a prévia e confira se o título, os preços e os botões estão legíveis.')
if(tab===4)h+=select('mode','Como a loja atende?',[['both','Entrega e retirada'],['delivery','Só entrega'],['pickup','Só retirada']],x,true)+(x.mode!=='pickup'?control('fee','Taxa fixa de entrega • R$','Use 0 para grátis. Deixe vazio para combinar pelo WhatsApp.','money'):'')+control('payment','Formas de pagamento','Ex.: Pix, cartão ou dinheiro no recebimento.')+control('phone','WhatsApp de pedidos','Confira o DDD e teste com a loja antes de divulgar.','tel')+help('Como o pedido chega?','O cliente escolhe os produtos, informa nome e endereço se precisar e abre o WhatsApp com um resumo. Ele ainda precisa tocar em enviar. A loja confirma o pedido e cobra por fora.')+hint('A prévia simula o pedido. No arquivo final o botão abre o WhatsApp real. O site não recebe pagamentos, não verifica estoque e não bloqueia horários.')
if(tab===5)h+=checks()+btn('Testar a loja','full()','wide','eye')+btn('Salvar projeto editável','backup()','wide','save')+help('Como entregar o site?','Baixe o index.html e abra no navegador. Confira preços, número e sacola. Use o arquivo na raiz de uma hospedagem estática autorizada pelo cliente. Não publique o JSON. Para alterações, importe o JSON no editor e gere outro index.html.')
F.innerHTML=h
el('footer').innerHTML='<button id="back" aria-label="Voltar" '+(!tab?'disabled':'')+' onclick="go('+(focusItem>=0?1:tab-1)+')">'+icon('back')+'<span class="hideSm">Voltar</span></button><button id="mobile" onclick="full()">'+icon('eye')+'Prévia</button>'+btn(tab===5?'Exportar':focusItem>=0?'Concluir':'Continuar','action()','primary','arrow')
}
function newItem(dup=false){if(x.items.length>=120)return toast('Limite de 120 itens.');x.items.push(dup?{...x.items[focusItem],name:x.items[focusItem].name+' (cópia)'}:blankItem());changed();go(1,x.items.length-1)}
function dropItem(){if(!confirm('Excluir este produto do projeto?'))return;let star=x.items[x.star];x.items.splice(focusItem,1);x.star=Math.max(0,x.items.indexOf(star));changed();go(1)}
function move(d){let i=focusItem+d;if(i<0||i>=x.items.length)return toast('Você chegou ao limite da lista.');let star=x.items[x.star];[x.items[i],x.items[focusItem]]=[x.items[focusItem],x.items[i]];x.star=x.items.indexOf(star);changed();go(1,i);toast('Posição '+(i+1))}
function removeMedia(k){if(k==='img')x.items[focusItem].img='';else x[k]='';changed();render()}
const read=(f)=>new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)})
function upload(k){
if(busy)return
file.value='';file.accept=k==='json'?'.json,application/json':k==='video'?'video/mp4':'image/png,image/jpeg,image/webp'
file.onchange=async()=>{
let f=file.files[0];if(!f)return
busy=true
try{
if(k==='json'){
if(f.size>95000000)throw Error('Arquivo maior que 95 MB.')
let obj=JSON.parse(await f.text());if(obj.format!=='nn-burger-1')throw Error()
let safe=clean(obj.project)
if(!confirm('Substituir o rascunho atual pelo projeto '+safe.name+'?'))return
x=safe;D.close();tab=0;focusItem=-1
}else if(k==='video'){
if(f.size>20*1024*1024||f.type!=='video/mp4')throw Error('Selecione um MP4 de até 20 MB.')
x.video=await read(f)
}else{
if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>16000000)throw Error('Use uma foto JPG, PNG ou WebP de até 16 MB.')
let b=await createImageBitmap(f),canvas=document.createElement('canvas'),m=Math.min(1,(k==='logo'?420:1200)/Math.max(b.width,b.height))
canvas.width=Math.max(1,Math.round(b.width*m));canvas.height=Math.max(1,Math.round(b.height*m))
canvas.getContext('2d').drawImage(b,0,0,canvas.width,canvas.height);b.close()
let data=canvas.toDataURL('image/webp',.87)
if(data.length>6000000)throw Error('A imagem ficou grande. Escolha uma foto menor.')
if(k==='logo')x.logo=data;else x.items[focusItem].img=data
}
changed(true);render();toast('Arquivo carregado.')
}catch(e){toast(e.message?.startsWith('Use ')||e.message?.startsWith('Selecione')||e.message?.startsWith('A imagem')?e.message:'Arquivo inválido ou incompatível. Use o formato indicado nesta etapa.')}finally{busy=false}}
file.click()
}
function projects(){modal('Projetos','<p>O último rascunho fica neste navegador quando há espaço. Guarde um JSON por cliente em Arquivos ou no Drive antes de trocar de projeto.</p>'+btn('Salvar cópia editável (.json)','backup()','wide primary','save')+btn('Abrir projeto (.json)',"upload('json')",'wide','folder')+btn('Novo em branco','fresh(false)','wide','plus')+btn('Restaurar exemplo Brasa','fresh(true)','wide','reset')+(offline?'<p>Você está na edição offline.</p>':'<a class="btn wide" href="NN-Studio-Burger.html" download>Baixar editor offline completo ↓</a>')+'<p>O editor offline abre com a loja de exemplo. Importe seu JSON para continuar. O WhatsApp exige conexão.</p>')}
function fresh(example){if(busy||!confirm('Substituir o projeto atual? Se ainda não guardou o JSON, cancele e salve uma cópia.'))return
x=structuredClone(demo)
if(!example)Object.assign(x,{name:'',tag:'',title:'',em:'',desc:'',movie:'off',items:[blankItem()]})
D.close();changed();go(0)}
function guide(){modal('Guia rápido','<p><b>1. Comece por uma cópia.</b> Em Projetos, abra um JSON ou crie uma loja em branco. Para aprender, mantenha o exemplo e teste a prévia.</p><p><b>2. Peça o material.</b> Nome, logo, WhatsApp, horário, preços, ingredientes, fotos próprias e regras de entrega. Use apenas conteúdo autorizado.</p><p><b>3. Edite o cardápio.</b> Toque no produto e role até a foto, o modelo e a disponibilidade. Para trocar um item do exemplo, confira também a imagem e o texto da capa.</p><p><b>4. Simule.</b> Adicione dois itens, retire um, teste a taxa de entrega e a retirada. O botão da prévia não envia mensagens.</p><p><b>5. Entregue.</b> Guarde o JSON e exporte o site. Só o index.html vai para a hospedagem do cliente. O arquivo é independente do editor. A loja confirma e recebe os pedidos pelo WhatsApp.</p><p>Privacidade: qualquer pessoa pode abrir o editor público. Os projetos são locais. Não digite credenciais. Limpar dados do navegador apaga o rascunho.</p>'+btn('Entendi','D.close()','primary wide'))}
function download(name,data,type){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),90000)}
function backup(){if(busy)return toast('Aguarde o arquivo terminar de carregar.');let s=JSON.stringify({format:'nn-burger-1',project:x});if(new Blob([s]).size>95000000)return toast('Reduza as fotos ou o vídeo antes de salvar.');download('NN-'+(x.name.replace(/[^a-zA-Z0-9]+/g,'-').slice(0,48)||'loja')+'.json',s,'application/json');toast('Confira o JSON na pasta Downloads.')}
const price=s=>/^\d{1,6}(\.\d{1,2})?$/.test(s)&&Number(s)>0
function problems(){
let a=[]
if(!x.name.trim())a.push([0,'Preencha o nome da loja.'])
if(!/^55[1-9]\d(?:9\d{8}|[2-5]\d{7})$/.test(phone()))a.push([0,'Revise o WhatsApp brasileiro com DDD.'])
if(x.insta&&!/^@?[a-zA-Z0-9._]{1,30}$/.test(x.insta))a.push([0,'Use apenas o usuário do Instagram.'])
if(!x.items.some(p=>p.on))a.push([1,'Ative pelo menos um produto.'])
x.items.forEach((p,i)=>{if(p.on&&(!p.name.trim()||!price(p.price)))a.push([1,'Ajuste nome e preço do item '+(i+1)+'.',i])})
if(!x.items[x.star]?.on)a.push([2,'Escolha outro destaque disponível.'])
if(x.movie==='custom'&&!x.video)a.push([2,'Envie o MP4 ou selecione sem vídeo.'])
if(x.mode==='both'&&!x.address.trim())a.push([0,'Informe o endereço de retirada.'])
if(x.mode==='pickup'&&!x.address.trim())a.push([0,'Informe o endereço de retirada.'])
if(x.mode!=='pickup'&&x.fee!==''&&!/^\d{1,6}(\.\d{1,2})?$/.test(x.fee))a.push([4,'Confira a taxa de entrega.'])
return a}
function checks(){
let a=problems(),items=x.items.filter(p=>p.on)
return '<div class="card"><b>'+E(x.name||'Sem nome')+' • '+items.length+' itens</b><p>'+E(x.phone||'Sem WhatsApp')+'</p><small>'+items.filter(hasModel).length+' modelos ativos • '+(x.movie==='off'?'sem vídeo':x.movie==='demo'?'filme Brasa':'vídeo próprio')+'</small></div>'+(a.length?'<h3>'+a.length+' ajustes para exportar</h3>'+a.map(([n,t,i])=>btn(E(t),'D.close();go('+n+','+(i??-1)+')','wide','arrow')).join(''):'<p class="good">✓ Campos obrigatórios preenchidos.</p>')+hint('Confira fotos, textos de exemplo, horário, telefone e preços com a loja. Os modelos 3D são ilustrativos. Desative o que não combina com o pedido.') }
const hasModel=p=>p.model!=='off'&&p.on
function review(){if(busy)return toast('Aguarde o processamento.');modal('Exportar site',checks()+(problems().length?'':'<label class="row"><input type="checkbox" onchange="$(\'generate\').disabled=!this.checked">Revisei os dados e tenho permissão para usar os materiais.</label><button class="wide primary" id="generate" disabled onclick="generate()">Gerar index.html</button>')+btn('Salvar cópia JSON','backup()','wide')+'<p>O site final contém as fotos e os recursos escolhidos. O arquivo pode ser grande com filme e 3D. Feche esta janela para continuar editando.</p>')}
let finalFile
async function generate(){
if(busy||problems().length)return
busy=true;let g=$('generate');g.disabled=true;g.textContent='Preparando arquivos…'
let r=rev
try{
let data={}
for(let k of ['model','film'])if(k==='model'?x.items.some(hasModel):x.movie==='demo'){
data[k]=pack[k]||await fetch(k+'.json').then(a=>{if(!a.ok)throw Error();return a.json()})}
if(!D.open||!g.isConnected||r!==rev)return
finalFile=site(data,false)
modal('Site pronto','<p>Arquivo único • '+(new Blob([finalFile]).size/1048576).toFixed(1)+' MB. Abra no navegador e confira a sacola. O botão final já usa o WhatsApp real da loja.</p>'+btn('Baixar index.html',"download('index.html',finalFile,'text/html;charset=utf-8')",'primary wide','save')+btn('Guardar projeto JSON','backup()','wide')+'<p>Publique somente o index.html na raiz da hospedagem. Salve o JSON em uma pasta privada para editar depois.</p>')
}catch{g.disabled=false;g.textContent='Tentar de novo';toast('Não foi possível carregar todos os recursos. Verifique a conexão ou use a cópia offline.')}finally{busy=false}
}
$('mark').innerHTML=icon('burger')
document.documentElement.style.setProperty('--image','url('+assets.grid+')')
$('tools').innerHTML='<span id="saved">Rascunho local</span>'+btn('Projetos','projects()','','folder')+'<button class="ghost" aria-label="Salvar cópia" onclick="backup()">'+icon('save')+'<span>Salvar cópia</span></button>'+btn('Exportar site ↗','review()','primary')
$('viewtools').innerHTML='<button aria-label="Reiniciar prévia" onclick="preview()">'+icon('reset')+'</button><button id="expand" aria-label="Tela cheia" onclick="full()">'+icon('expand')+'</button><button class="exit" onclick="closeView()">← Editar</button>'
render();preview();init()
