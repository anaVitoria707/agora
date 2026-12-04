// Ágora — lógica da aplicação (extraída do index.html original).
/* 1. Estado global e utilitários */
const $=s=>document.querySelector(s),A={};
let mm=null,nid=null,dk=null,pty='recado',ptab='est',db,me=null,mode='signup',role='estudante',pre='',tab='hoje',sty='visual',sb=false,pyr=null;
const tries={},tm={mode:'livre',run:false,st:0,acc:0,hh:0,mi:0};
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-3);
const today=()=>new Date().toISOString().slice(0,10);
const plus=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hash=async p=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(p)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const load=()=>{db=null;try{db=JSON.parse(localStorage.getItem('agora'))}catch(e){}db=db||{users:[],links:[],tasks:[],cards:[],media:[],sends:[],sessions:[],revs:[]};['revs','decks','maps','notes'].forEach(k=>db[k]=db[k]||[])};
const save=()=>{try{localStorage.setItem('agora',JSON.stringify(db))}catch(e){}};
let tt;const toast=(t,k)=>{const m=$('#msg');m.textContent=t||'';m.className=k||'';clearTimeout(tt);if(t)tt=setTimeout(()=>{m.textContent=''},6000)};
const okUrl=u=>{try{return /^https?:$/.test(new URL(u).protocol)}catch(e){return false}};
const mins=id=>Math.round(db.sessions.filter(x=>x.uid===id).reduce((a,x)=>a+x.secs,0)/60);

/* 2. Renderização e componentes de autenticação */
function R(k){const sv={};if(k)document.querySelectorAll('#app input[id],#app textarea[id],#app select[id]').forEach(x=>{if(x.type!=='file')sv[x.id]=x.value});$('#app').innerHTML=!me?auth():me.role==='estudante'?stu():prof();for(const i in sv){const x=document.getElementById(i);if(x)x.value=sv[i]}if(me&&mm&&mm.items&&tab==='metodo'&&sty==='visual'&&$('#mms'))drawMM()}

const F=(id,l,h)=>`<div class="col" style="gap:6px"><label class="lbl" for="${id}">${l}</label>${h||`<input class="inp" id="${id}">`}</div>`;
const foot=()=>`<p class="note" style="margin-top:auto;padding:8px">Protótipo: dados só neste navegador. <button class="bt b2" style="height:34px;padding:0 10px;font-size:13px" data-a="reset">Apagar dados</button></p>`;
function auth(){const s=mode==='signup';
return `<div class="au"><div class="au-l"><div class="lg" style="padding:0"><span class="mk">Á</span>Ágora</div><div class="col" style="gap:18px"><h1 style="font-size:48px;line-height:1.1;font-weight:900">${s?'Estude do seu jeito.':'Que bom te ver de volta.'}</h1><p style="font-size:20px;line-height:1.5;font-weight:600">${s?'Você conhece seu jeito de aprender. O Ágora ajuda você a montar o seu método, com o apoio do seu professor.':'Seu plano de estudos está esperando por você.'}</p></div><span>Projeto Jovem Programador</span></div>
<div class="au-r"><div class="col" style="width:min(420px,100%);gap:16px"><div class="lg mob"><span class="mk">Á</span>Ágora</div><div class="pt"><button class="${s?'on':''}" data-a="mode" data-m="signup">Criar conta</button><button class="${s?'':'on'}" data-a="mode" data-m="login">Entrar</button></div>
${s?`<div class="row" style="gap:10px;flex-wrap:nowrap"><button class="rl ${role==='estudante'?'on':''}" data-a="role" data-r="estudante">Estudante</button><button class="rl ${role==='professor'?'on':''}" data-a="role" data-r="professor">Professor</button></div>${F('n','Nome')}`:''}
${F('e','E-mail',`<input class="inp" id="e" type="email" autocomplete="email" value="${esc(pre)}">`)}
${F('p','Senha',`<input class="inp" id="p" type="password" autocomplete="${s?'new-password':'current-password'}">`)}
${s?'<p class="gy" style="font-size:13px">Mínimo de 8 caracteres, com letra e número.</p>':'<button class="gy" style="align-self:flex-end;background:none;border:0;color:var(--pd);font:800 14px Nunito,sans-serif;cursor:pointer" data-a="esq">Esqueci minha senha</button>'}
${s&&role==='professor'?F('o','Instituição (opcional)'):''}
${s?'<p class="gy" style="font-size:13px">Estudante: você recebe um código pessoal para se vincular a professores. Professor: informe instituição e disciplina (opcional).</p>':''}
<button class="bt" style="height:52px" data-a="${s?'signup':'login'}">${s?'Criar conta':'Entrar'}</button>${foot()}</div></div></div>`}
A.esq=()=>toast('A recuperação de senha entra na versão com servidor de e-mail.');
A.mode=d=>{mode=d.m;toast('');R(1)};
A.role=d=>{role=d.r;R(1)};
A.signup=async()=>{const n=($('#n').value||'').trim(),e=$('#e').value.trim().toLowerCase(),p=$('#p').value;
if(!n)return toast('Informe seu nome.','er');
if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e))return toast('Digite um e-mail válido. Ex.: nome@email.com','er');
if(p.length<8||!/[A-Za-z]/.test(p)||!/\d/.test(p))return toast('A senha deve ter no mínimo 8 caracteres, com letra e número.','er');
if(db.users.some(u=>u.email===e))return toast('Este e-mail já está em uso. Tente entrar ou use outro e-mail.','er');
let c='';if(role==='estudante')do{c='AGO-'+Math.random().toString(36).slice(2,6).toUpperCase()}while(db.users.some(x=>x.code===c));
const salt=uid();
db.users.push({id:uid(),name:n,email:e,salt,hash:await hash(salt+p),role,org:role==='professor'?$('#o').value.trim():'',code:c});
save();pre=e;mode='login';R();toast('Conta criada! Agora entre com seu e-mail e senha.','ok')};
A.login=async()=>{const e=$('#e').value.trim().toLowerCase(),p=$('#p').value;
if((tries[e]||0)>=5)return toast('Muitas tentativas. Aguarde alguns minutos e tente novamente.','er');
const u=db.users.find(x=>x.email===e);
if(!u||u.hash!==await hash(u.salt+p)){tries[e]=(tries[e]||0)+1;return toast('E-mail ou senha incorretos. Verifique e tente novamente.','er')}
tries[e]=0;me=u;try{sessionStorage.setItem('agora_me',u.id)}catch(x){}tab='hoje';toast('');R()};
A.out=()=>{me=null;mm=null;nid=null;dk=null;mode='login';try{sessionStorage.removeItem('agora_me')}catch(x){}toast('');R()};
let rs=0;A.reset=()=>{if(Date.now()-rs>5e3){rs=Date.now();return toast('Isso apaga todas as contas e dados. Clique em “Apagar dados” de novo para confirmar.','er')}rs=0;mm=null;nid=null;dk=null;try{localStorage.removeItem('agora')}catch(e){}load();me=null;mode='signup';toast('Dados apagados.','ok');R()};

const NAV=[['hoje','Painel'],['metodo','Meu método'],['estudar','Estudar'],['prog','Progresso']];
function shell(items,cur,act,body){return `<div class="app ${act==='tab'&&tab==='metodo'?'ns':''}"><div class="sd"><div class="lg"><span class="mk">Á</span>Ágora</div>${items.map(([k,l])=>`<button class="nv ${cur===k?'on':''}" data-a="${act}" data-t="${k}">${l}</button>`).join('')}<button class="nv" data-a="out">Sair</button>${foot()}</div><div class="mn">${body}</div></div>`}
/* 3. Área do estudante */
function stu(){return shell(NAV,tab,'tab',tab==='hoje'?hoje():tab==='metodo'?metodo():tab==='estudar'?estudar():prog())}
A.tab=d=>{tab=d.t;toast('');R()};

function hoje(){const T=db.tasks.filter(x=>x.uid===me.id),dn=T.filter(x=>x.done).length,pc=T.length?Math.round(dn*100/T.length):0;
const S=db.sends.filter(x=>x.to===me.id&&x.st==='pendente'),V=db.links.filter(x=>x.stu===me.id&&x.st!=='recusado');
return `<div class="row" style="justify-content:space-between;align-items:center"><div><h1 class="t">Olá, ${esc(me.name)}!</h1><p class="gy" style="margin-top:2px;font-size:16px">Seu código: ${me.code}</p></div><button class="bt" data-a="tab" data-t="estudar">Estudar agora</button></div>
<div class="row" style="align-items:stretch"><div class="cd" style="flex:3 1 340px"><div class="row" style="justify-content:space-between;gap:8px"><h2 class="h3">Para hoje</h2><span class="gy">${dn} de ${T.length} concluídas</span></div><div class="bar" style="margin:10px 0"><i style="width:${pc}%"></i></div>
${T.map(x=>`<div class="it"><label class="ckl"><input type="checkbox" data-a="tg" data-i="${x.id}" ${x.done?'checked':''}><span class="${x.done?'gy':''}" style="${x.done?'text-decoration:line-through':''}">${esc(x.t)}</span></label><span class="chip" style="${x.src==='Plano'||x.src==='Você'?'':'background:#FFE6F0;color:#8F1D52'}">${esc(x.src)}</span></div>`).join('')||'<p class="gy">Nenhuma tarefa ainda.</p>'}
<div class="row" style="margin-top:14px;flex-wrap:nowrap"><input class="inp" id="nt" aria-label="Nova tarefa" style="flex:1"><button class="bt b2" data-a="ta">Adicionar</button></div></div>
<div class="col" style="flex:2 1 280px"><div class="cd col yl"><h2 class="h3">Atividades</h2><p class="gy">${S.length} envio${S.length===1?'':'s'} pendente${S.length===1?'':'s'}</p>
${S.map(x=>{const p=db.users.find(u=>u.id===x.from);return `<div class="cd col" style="padding:14px;gap:8px"><b>${esc(x.title)}</b><span class="gy">${esc(p.name)} · ${x.type}</span><div class="row" style="gap:8px"><button class="bt" style="height:38px" data-a="sa" data-i="${x.id}" data-v="ok">Aceitar</button><button class="bt b2" style="height:38px" data-a="sa" data-i="${x.id}" data-v="no">Ignorar</button></div></div>`}).join('')}</div>
<div class="cd col"><h2 class="h3">Professores vinculados</h2>${V.map(x=>{const p=db.users.find(u=>u.id===x.prof);return `<div class="it" style="flex-wrap:wrap"><b style="flex:1">${esc(p.name)}</b>${x.st==='pendente'?`<button class="bt" style="height:38px" data-a="lv" data-i="${x.id}" data-v="ok">Aceitar</button><button class="bt b2" style="height:38px" data-a="lv" data-i="${x.id}" data-v="no">Recusar</button>`:`<span class="chip">Vinculado</span><button class="bt b2" style="height:38px" data-a="lr" data-i="${x.id}">Remover</button>`}</div>`}).join('')||'<p class="gy">Passe seu código a um professor para ele pedir o vínculo.</p>'}</div></div></div>`}
A.tg=d=>{const t=db.tasks.find(x=>x.id===d.i&&x.uid===me.id);if(t){t.done=!t.done;save()}R()};
A.ta=()=>{const t=$('#nt').value.trim();if(!t)return toast('Escreva a tarefa.','er');db.tasks.push({id:uid(),uid:me.id,t,done:false,src:'Você'});save();toast('');R()};
A.sa=d=>{const s=db.sends.find(x=>x.id===d.i);if(!s||s.to!==me.id)return;const p=db.users.find(u=>u.id===s.from).name;
if(d.v==='ok'){const L=s.body.split('\n').map(x=>x.trim()).filter(Boolean);
if(s.type==='tarefa')(L.length?L:[s.title]).forEach(t=>db.tasks.push({id:uid(),uid:me.id,t,done:false,src:p}));
if(s.type==='flashcards')L.forEach(l=>{const[f,...v]=l.split('=');if(v.length)db.cards.push({id:uid(),uid:me.id,f:f.trim(),v:v.join('=').trim(),due:today(),lv:0,lr:0})});
if(s.type==='link')db.media.push({id:uid(),uid:me.id,kind:'video',t:s.title,u:s.body});
if(s.type==='recado')db.tasks.push({id:uid(),uid:me.id,t:'Recado: '+s.title,done:false,src:p})}
s.st=d.v==='ok'?'aceito':'ignorado';save();R()};
A.lv=d=>{const l=db.links.find(x=>x.id===d.i&&x.stu===me.id);if(l){l.st=d.v==='ok'?'aceito':'recusado';save()}R()};
A.lr=d=>{db.links=db.links.filter(x=>!(x.id===d.i&&x.stu===me.id));save();R()};

const STY={visual:['Visual','#E6F0FF','#2F6FD6','Mapa mental'],auditivo:['Auditivo','#FFEFD9','#D9780F','Áudios e links'],leitura:['Leitura e escrita','#E3F6EA','#1F8A4C','Escrita e anexos'],cines:['Cinestésico','#FFE6F0','#C93A7A','Flashcards']};
const COL=['#2B2D42','#6C4CF1','#C93A32','#1F8A4C','#D9780F'];
const mine=c=>db[c].filter(x=>x.uid===me.id),kb=b=>(b/1024).toFixed(0)+' KB';
const audList=()=>mine('media').filter(x=>x.kind==='video'||(x.s==='auditivo'&&['anexo','audio','link'].includes(x.kind))).map(x=>{const u=x.u&&okUrl(x.u)?esc(x.u):'';return `<div class="it" style="flex-wrap:wrap"><span class="chip" style="flex:none">${x.kind==='audio'?'Áudio':x.kind==='anexo'?'Arquivo':'Link'}</span><div class="col" style="flex:1 1 200px;gap:6px;min-width:0"><b style="overflow-wrap:anywhere">${u?`<a href="${u}" target="_blank" rel="noopener noreferrer" style="color:var(--pd)">${esc(x.t)}</a>`:esc(x.t)}</b>${x.kind==='audio'&&/^data:audio\//.test(x.d||'')?`<audio controls preload="none" src="${x.d}" style="width:100%;max-width:420px"></audio>`:''}</div>${rm('media',x.id)}</div>`}).join('');
const aud=f=>{if(!/^audio\//.test(f.type)&&!/\.(mp3|m4a|wav|ogg)$/i.test(f.name))return toast('Use um arquivo de áudio (MP3, M4A, WAV ou OGG).','er');if(f.size>1048576)return toast('O áudio passa de 1 MB (limite do protótipo).','er');const r=new FileReader();r.onload=()=>{db.media.push({id:uid(),uid:me.id,kind:'audio',s:'auditivo',t:f.name,size:f.size,d:r.result});try{localStorage.setItem('agora',JSON.stringify(db))}catch(e){db.media.pop();return toast('Sem espaço no navegador para guardar este áudio.','er')}toast('Áudio adicionado.','ok');R()};r.readAsDataURL(f)};
const sm='height:40px;padding:0 12px;font-size:13px';
const rm=(c,i)=>`<button class="bt b2" style="${sm}" data-a="del" data-c="${c}" data-i="${i}">Remover</button>`;
const lst=h=>`<div style="overflow:auto;min-height:0;flex:1">${h||'<p class="gy">Nada salvo ainda.</p>'}</div>`;
const anxList=()=>mine('media').filter(x=>x.kind==='anexo'&&x.s===sty).map(x=>`<div class="it"><span style="flex:1">${esc(x.t)} <span class="gy">${kb(x.size)}</span></span>${rm('media',x.id)}</div>`).join('');
const anxIn=()=>`<label class="cd up" style="border-style:dashed;display:flex;align-items:center;gap:12px;flex-wrap:wrap;cursor:pointer;padding:14px"><span class="bt" style="display:inline-flex;align-items:center">Escolher arquivo</span><span class="gy" style="font-size:13px">PDF, PNG ou JPG, até 1 MB.</span><input type="file" id="fl" class="sr" accept=".pdf,.png,.jpg,.jpeg"></label>`;
function metodo(){let b;
if(sty==='visual')b=mm?editor():maps();
else if(sty==='auditivo')b=`<div><h2 class="h3">Áudios e links</h2><p class="gy">Guarde áudios, vídeos e podcasts para estudar ouvindo.</p></div>
<div class="row" style="align-items:stretch;flex:none"><label class="cd col up" style="flex:1 1 240px;border-style:dashed;align-items:flex-start;gap:10px;cursor:pointer"><span class="h3">Enviar áudio</span><span class="gy" style="font-size:13px">MP3, M4A, WAV ou OGG, até 1 MB.</span><span class="bt" style="display:inline-flex;align-items:center">Escolher áudio</span><input type="file" id="fl" class="sr" accept=".mp3,.m4a,.wav,.ogg,audio/*"></label>
<div class="cd col" style="flex:2 1 320px"><span class="h3">Adicionar link</span><div class="row" style="gap:8px"><input class="inp" id="lt" aria-label="Título do link" placeholder="Título (opcional)" style="flex:1 1 140px"><input class="inp" id="lu" aria-label="Link" placeholder="https://… vídeo ou podcast" style="flex:2 1 200px"><button class="bt" data-a="lnk">Adicionar</button></div><span class="gy" style="font-size:13px">Vale YouTube, Spotify, Apple Podcasts ou qualquer link que comece com https://</span></div></div>${lst(audList())}`;
else if(sty==='leitura')b=escr();
else b=flash();
return `<div><h1 class="t">Monte seu método</h1><p class="gy" style="margin-top:2px;font-size:16px">Escolha o estilo e use a ferramenta abaixo.</p></div>
<div class="row" style="align-items:stretch;flex:none">${Object.entries(STY).map(([k,v])=>`<button class="cd sc" data-a="sty" data-k="${k}" style="padding:12px 16px;gap:4px;background:${v[1]};border:2px solid ${v[2]};box-shadow:${sty===k?`0 0 0 3px ${v[2]}`:'none'}" aria-pressed="${sty===k}"><span class="h3">${v[0]}</span><span class="chip" style="align-self:flex-start;background:#F0ECFF;color:#4B30C4">${v[3]}</span></button>`).join('')}</div>
<div class="cd col fill">${b}</div>`}
function maps(){return `<div class="row" style="justify-content:space-between;align-items:center"><div><h2 class="h3">Mapa mental</h2><p class="gy">Escreva em uma folha branca ou use uma imagem, e puxe setas coloridas.</p></div><button class="bt" data-a="mmnew">Adicionar</button></div>${lst(mine('maps').map(x=>`<div class="it"><b style="flex:1">${esc(x.name)}</b><button class="bt b2" style="${sm}" data-a="mmopen" data-i="${x.id}">Abrir</button>${rm('maps',x.id)}</div>`).join(''))}`}
function editor(){
if(mm.choose)return `<h2 class="h3">Novo mapa mental</h2><div class="row" style="flex:1;align-items:stretch"><button class="cd sc" style="justify-content:center;align-items:center;text-align:center" data-a="mmblank"><span class="h3">Folha em branco</span><span class="gy">Escreva textos e puxe setas.</span></button><label class="cd sc up" style="justify-content:center;align-items:center;text-align:center;border-style:dashed"><span class="h3">Adicionar uma imagem</span><span class="gy">PNG ou JPG, até 700 KB.</span><span class="bt" style="display:inline-flex;align-items:center">Escolher imagem</span><input type="file" id="mi" class="sr" accept=".png,.jpg,.jpeg"></label></div><div><button class="bt b2" data-a="mmx">Cancelar</button></div>`;
return `<div class="row" style="gap:8px;align-items:center;flex:none"><input class="inp" id="mnm" aria-label="Nome do mapa" placeholder="Nome do mapa" value="${esc(mm.name||'')}" style="width:170px;height:40px">${[['sel','Selecionar'],['txt','Texto'],['arr','Seta']].map(([k,l])=>`<button class="chip ${mm.tool===k?'sel':''}" data-a="mmt" data-k="${k}">${l}</button>`).join('')}${COL.map(c=>`<button aria-label="Cor ${c}" data-a="mmc" data-c="${c}" style="width:32px;height:32px;border-radius:50%;background:${c};cursor:pointer;border:2px solid var(--bd);box-shadow:${mm.color===c?'0 0 0 2px var(--sf),0 0 0 5px var(--pd)':'none'}"></button>`).join('')}<button class="chip" data-a="mmd">Apagar item</button><label class="chip" style="cursor:pointer;display:inline-flex;align-items:center">${mm.img?'Trocar imagem':'Adicionar imagem'}<input type="file" id="mi2" accept=".png,.jpg,.jpeg" hidden></label><button class="bt" style="height:40px" data-a="mms">Salvar</button><button class="bt b2" style="height:40px" data-a="mmx">Fechar</button></div>
<p class="note" style="flex:none">${mm.tool==='sel'?(mm.sel==='img'?'Cantos mudam o tamanho, bordas cortam e arrastar move a imagem.':'Clique num item para mexer nele. Dê dois cliques no texto para editar.'):mm.tool==='txt'?'Clique no mapa para escrever.':'Arraste no mapa para desenhar a seta.'}</p><div style="flex:1;min-height:0;border:2px solid var(--bd);border-radius:14px;background:#fff;overflow:hidden"><svg id="mms" viewBox="0 0 900 420" style="width:100%;height:100%;display:block;touch-action:none"><g id="mmg"></g></svg></div>`}
const imr=()=>{const m=mm.im;return{x:m.x,y:m.y,w:m.bw*m.k,h:m.bh*m.k}};
function imgSvg(){if(!mm.img)return '';const m=mm.im;if(!m)return `<image href="${mm.img}" x="0" y="0" width="900" height="420" preserveAspectRatio="xMidYMid meet"/>`;const r=imr();return `<clipPath id="cp"><rect x="${r.x+m.cl*r.w}" y="${r.y+m.ct*r.h}" width="${r.w*(1-m.cl-m.cr)}" height="${r.h*(1-m.ct-m.cb)}"/></clipPath><image data-id="img" href="${mm.img}" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" preserveAspectRatio="none" clip-path="url(#cp)"/>`}
function ovSvg(){let o='';const it=mm.items.find(q=>q.id===mm.sel);
if(it&&it.k==='a')o+=[['a1',it.x,it.y],['a2',it.x2,it.y2]].map(([h,x,y])=>`<circle data-h="${h}" cx="${x}" cy="${y}" r="9" fill="#fff" stroke="#6C4CF1" stroke-width="3" style="cursor:crosshair"/>`).join('');
if(mm.sel==='img'&&mm.im&&mm.tool==='sel'){const m=mm.im,r=imr(),x1=r.x+m.cl*r.w,y1=r.y+m.ct*r.h,x2=r.x+r.w*(1-m.cr),y2=r.y+r.h*(1-m.cb),cx=(x1+x2)/2,cy=(y1+y2)/2;
o+=`<rect x="${x1}" y="${y1}" width="${x2-x1}" height="${y2-y1}" fill="none" stroke="#6C4CF1" stroke-width="2" pointer-events="none"/>`;
o+=[['l',x1,cy,8,26,'ew'],['r',x2,cy,8,26,'ew'],['t',cx,y1,26,8,'ns'],['b',cx,y2,26,8,'ns']].map(([h,x,y,w,hh,c])=>`<rect data-h="${h}" x="${x-w/2}" y="${y-hh/2}" width="${w}" height="${hh}" rx="4" fill="#6C4CF1" stroke="#fff" stroke-width="2" style="cursor:${c}-resize"/>`).join('');
o+=[['tl',x1,y1,'nwse'],['tr',x2,y1,'nesw'],['bl',x1,y2,'nesw'],['br',x2,y2,'nwse']].map(([h,x,y,c])=>`<circle data-h="${h}" cx="${x}" cy="${y}" r="9" fill="#fff" stroke="#6C4CF1" stroke-width="3" style="cursor:${c}-resize"/>`).join('')}
return o}
function drag([x,y]){const g=mm.g,m=mm.im;
if(g.t==='mv'){m.x=g.ox+x-g.x;m.y=g.oy+y-g.y}
else if(g.t==='mi'){const it=g.it;it.x=g.o.x+x-g.x;it.y=g.o.y+y-g.y;if(it.k==='a'){it.x2=g.o.x2+x-g.x;it.y2=g.o.y2+y-g.y}}
else if(g.h==='a1'){g.it.x=x;g.it.y=y}else if(g.h==='a2'){g.it.x2=x;g.it.y2=y}
else if(g.h.length===2){const k=Math.min(8,Math.max(.05,g.k0*Math.max(30,Math.abs(x-g.ax))/g.vw));m.k=k;m.x=g.ax-g.fx*m.bw*k;m.y=g.ay-g.fy*m.bh*k}
else{const r=imr(),fx=Math.min(1,Math.max(0,(x-r.x)/r.w)),fy=Math.min(1,Math.max(0,(y-r.y)/r.h)),e=.05;
if(g.h==='l')m.cl=Math.min(fx,1-m.cr-e);else if(g.h==='r')m.cr=Math.min(1-fx,1-m.cl-e);else if(g.h==='t')m.ct=Math.min(fy,1-m.cb-e);else m.cb=Math.min(1-fy,1-m.ct-e)}
drawMM()}
const mkim=(src,fn)=>{const g=new Image();g.onload=()=>{const q=Math.min(900/g.naturalWidth,420/g.naturalHeight),w=g.naturalWidth*q,h=g.naturalHeight*q;fn({x:(900-w)/2,y:(420-h)/2,bw:w,bh:h,k:1,cl:0,ct:0,cr:0,cb:0})};g.onerror=()=>toast('Não foi possível ler a imagem.','er');g.src=src};
function drawMM(){const g=$('#mmg');if(!g)return;
g.innerHTML=imgSvg()+mm.items.concat(mm.dr?[mm.dr]:[]).map(x=>{const sl=mm.sel===x.id;
if(x.k==='a'){const a=Math.atan2(x.y2-x.y,x.x2-x.x),h=d=>`${x.x2-16*Math.cos(a+d)},${x.y2-16*Math.sin(a+d)}`;return `<g data-id="${x.id}"><line x1="${x.x}" y1="${x.y}" x2="${x.x2}" y2="${x.y2}" stroke="transparent" stroke-width="18"/><line x1="${x.x}" y1="${x.y}" x2="${x.x2}" y2="${x.y2}" stroke="${x.c}" stroke-width="${sl?6:3}" stroke-linecap="round"/><polygon points="${x.x2},${x.y2} ${h(.45)} ${h(-.45)}" fill="${x.c}"/></g>`}
if(mm.ed===x.id)return `<foreignObject x="${x.x}" y="${x.y-20}" width="260" height="40"><input id="mti" value="${esc(x.txt)}" style="width:250px;height:34px;font:800 20px Nunito,sans-serif;color:${x.c};border:2px solid #6C4CF1;border-radius:8px;background:#fff;padding:0 8px"></foreignObject>`;
return `<text data-id="${x.id}" x="${x.x}" y="${x.y}" fill="${x.c}" font-size="22" font-weight="800" font-family="Nunito,sans-serif"${sl?' text-decoration="underline"':''}>${esc(x.txt)}</text>`}).join('')+ovSvg();
const i=$('#mti');if(i){i.focus();i.onkeydown=e=>{if(e.key==='Enter')i.blur()};i.onblur=()=>{const x=mm.items.find(y=>y.id===mm.ed);mm.ed=null;if(x){x.txt=i.value.trim();if(!x.txt)mm.items=mm.items.filter(y=>y!==x)}drawMM()}}}
const sv=()=>{const n=$('#mnm');if(n&&mm)mm.name=n.value};
const pt=e=>{const s=$('#mms'),q=new DOMPoint(e.clientX,e.clientY).matrixTransform(s.getScreenCTM().inverse());return[q.x,q.y]};
const newMM=img=>({name:'',img:img||'',items:[],tool:'txt',color:COL[0]});
A.mmnew=()=>{mm={choose:true};R()};A.mmblank=()=>{mm=newMM();R()};A.mmx=()=>{mm=null;R()};
A.mmopen=d=>{const x=db.maps.find(y=>y.id===d.i&&y.uid===me.id);if(x){mm={...JSON.parse(JSON.stringify(x)),tool:'sel',color:COL[0]};R();if(mm.img&&!mm.im)mkim(mm.img,im=>{mm.im=im;R()})}};
A.mmt=d=>{sv();mm.tool=d.k;R()};
A.mmc=d=>{sv();mm.color=d.c;const x=mm.items.find(y=>y.id===mm.sel);if(x)x.c=d.c;R()};
A.mmd=()=>{sv();if(mm.sel==='img'){mm.img='';mm.im=null}mm.items=mm.items.filter(y=>y.id!==mm.sel);mm.sel=null;R()};
A.mms=()=>{sv();if(!mm.name.trim())return toast('Dê um nome ao mapa mental.','er');const o={id:mm.id||uid(),uid:me.id,name:mm.name.trim(),img:mm.img,im:mm.im,items:mm.items},i=db.maps.findIndex(x=>x.id===o.id&&x.uid===me.id);if(i<0)db.maps.push(o);else db.maps[i]=o;mm.id=o.id;save();toast('Mapa mental salvo.','ok')};
A.mimg=i=>{const f=i.files[0];if(!f)return;if(!['image/png','image/jpeg'].includes(f.type))return toast('Use uma imagem PNG ou JPG.','er');if(f.size>716800)return toast('A imagem passa de 700 KB (limite do protótipo).','er');const r=new FileReader();r.onload=()=>mkim(r.result,im=>{if(mm.choose)mm=newMM(r.result);else{sv();mm.img=r.result}mm.im=im;mm.tool='sel';mm.sel='img';R()});r.readAsDataURL(f)};

function escr(){const n=db.notes.find(x=>x.id===nid&&x.uid===me.id)||{t:'',b:''};
return `<div class="row" style="flex:1;min-height:0;align-items:stretch"><div class="col" style="flex:3 1 300px;min-height:0"><h2 class="h3">Escrita</h2>${F('ntt','Título',`<input class="inp" id="ntt" value="${esc(n.t)}">`)}<div class="col" style="flex:1;min-height:0;gap:6px"><label class="lbl" for="nbd">Texto</label><textarea class="inp" id="nbd" style="flex:1;height:auto;resize:none">${esc(n.b)}</textarea></div><div class="row" style="gap:8px"><button class="bt" data-a="nsave">Salvar anotação</button><button class="bt b2" data-a="nnew">Nova</button></div></div>
<div class="col" style="flex:2 1 260px;min-height:0"><h2 class="h3">Anotações salvas</h2>${lst(mine('notes').map(x=>`<div class="it"><b style="flex:1">${esc(x.t)}</b><button class="bt b2" style="${sm}" data-a="nopen" data-i="${x.id}">Abrir</button>${rm('notes',x.id)}</div>`).join(''))}<h2 class="h3">Anexos</h2>${anxIn()}${lst(anxList())}</div></div>`}
A.nsave=()=>{const t=$('#ntt').value.trim(),b=$('#nbd').value;if(!t)return toast('Dê um título à anotação.','er');const n=db.notes.find(x=>x.id===nid&&x.uid===me.id);if(n){n.t=t;n.b=b}else{nid=uid();db.notes.push({id:nid,uid:me.id,t,b})}save();toast('Anotação salva.','ok');R()};
A.nnew=()=>{nid=null;R()};A.nopen=d=>{nid=d.i;R()};

function flash(){const D=mine('decks'),cur=D.find(x=>x.id===dk),C=cur?mine('cards').filter(x=>x.d===cur.id):[];
return `<div class="row" style="flex:1;min-height:0;align-items:stretch"><div class="col" style="flex:1 1 240px;min-height:0"><h2 class="h3">Baralhos</h2><div class="row" style="gap:8px;flex-wrap:nowrap"><input class="inp" id="dn" aria-label="Nome do baralho" placeholder="Nome do baralho" style="flex:1"><button class="bt" data-a="deck">Criar</button></div>${lst(D.map(x=>`<div class="it"><button class="chip ${dk===x.id?'sel':''}" style="flex:1;text-align:left" data-a="dsel" data-i="${x.id}">${esc(x.name)}</button><span class="gy" style="font-size:13px">${mine('cards').filter(c=>c.d===x.id).length} cartões</span></div>`).join('')||'<p class="gy">Crie seu primeiro baralho.</p>')}</div>
<div class="col" style="flex:2 1 320px;min-height:0">${cur?`<div class="row" style="justify-content:space-between;align-items:center"><h2 class="h3">${esc(cur.name)}</h2><button class="bt b2" style="${sm}" data-a="ddel" data-i="${cur.id}">Excluir baralho</button></div><div class="row" style="gap:8px;flex-wrap:nowrap"><input class="inp" id="cf" aria-label="Pergunta" placeholder="Pergunta" style="flex:1"><input class="inp" id="cv" aria-label="Resposta" placeholder="Resposta" style="flex:1"><button class="bt" data-a="card">Adicionar</button></div>${lst(C.map(x=>`<div class="it"><span style="flex:1">${esc(x.f)} <span class="gy">→ ${esc(x.v)}</span></span>${rm('cards',x.id)}</div>`).join(''))}`:'<p class="gy">Crie ou escolha um baralho para adicionar perguntas e respostas.</p>'}</div></div>`}
A.deck=()=>{const n=$('#dn').value.trim();if(!n)return toast('Dê um nome ao baralho.','er');if(mine('decks').some(x=>x.name.toLowerCase()===n.toLowerCase()))return toast('Você já tem um baralho com esse nome.','er');const id=uid();db.decks.push({id,uid:me.id,name:n});dk=id;save();R()};
A.dsel=d=>{dk=d.i;R()};
A.ddel=d=>{db.decks=db.decks.filter(x=>!(x.id===d.i&&x.uid===me.id));db.cards=db.cards.filter(x=>!(x.d===d.i&&x.uid===me.id));dk=null;save();R()};
A.lnk=()=>{const u=$('#lu').value.trim(),t=$('#lt').value.trim();if(!okUrl(u))return toast('Use um link que comece com http:// ou https://','er');let h='';try{h=new URL(u).hostname.replace(/^www\./,'')}catch(e){}db.media.push({id:uid(),uid:me.id,kind:'link',s:'auditivo',t:t||h||u,u});save();toast('Link adicionado.','ok');R()};
A.sty=d=>{sty=d.k;toast('');R()};
A.del=d=>{if(['media','cards','maps','notes'].includes(d.c)){db[d.c]=db[d.c].filter(x=>!(x.id===d.i&&x.uid===me.id));save()}R()};
A.card=()=>{const f=$('#cf').value.trim(),v=$('#cv').value.trim();if(!mine('decks').some(x=>x.id===dk))return toast('Escolha um baralho.','er');if(!f||!v)return toast('Preencha a pergunta e a resposta.','er');db.cards.push({id:uid(),uid:me.id,d:dk,f,v,due:today(),lv:0,lr:0});save();R()};
A.file=i=>{const f=i.files[0];if(!f)return;if(sty==='auditivo')return aud(f);const ok=sty==='auditivo'?['application/pdf','audio/mpeg']:['application/pdf','image/png','image/jpeg'];if(!ok.includes(f.type))return toast('Tipo não permitido neste estilo.','er');if(f.size>1048576)return toast('O arquivo passa de 1 MB (limite do protótipo).','er');db.media.push({id:uid(),uid:me.id,kind:'anexo',s:sty,t:f.name,size:f.size});save();toast('Anexo adicionado.','ok');R()};
const tgt=()=>tm.mode==='regress'?tm.hh*60+tm.mi:0;
const el=()=>tm.acc+(tm.run?Date.now()-tm.st:0);
function fmt(){let ms=el();const g=tgt();if(g)ms=Math.max(0,g*6e4-ms);const s=Math.floor(ms/1000),h=Math.floor(s/3600),p=n=>String(n).padStart(2,'0');return(g||h)?p(h)+':'+p(Math.floor(s/60)%60)+':'+p(s%60):p(Math.floor(s/60))+':'+p(s%60)}
function estudar(){const hj=db.sessions.filter(x=>x.uid===me.id&&new Date(x.at).toDateString()===new Date().toDateString()).reduce((a,x)=>a+x.secs,0);
const md=[['livre','Livre'],['regress','Regressivo']];
return `<div class="col" style="width:min(700px,100%);align-self:center;gap:16px"><p class="gy" style="font-size:13px;font-weight:800">ESTUDO</p>
<div class="cd col" style="align-items:center"><div class="row" style="gap:8px;justify-content:center">${md.map(([k,l])=>`<button class="chip ${tm.mode===k?'sel':''}" data-a="md" data-k="${k}">${l}</button>`).join('')}</div>
${tm.mode==='regress'&&!tm.run&&!tm.acc?`<div style="display:flex;align-items:baseline;justify-content:center;font-size:64px;font-weight:900;line-height:1"><input id="th" class="tin" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" aria-label="Horas" value="${String(tm.hh).padStart(2,'0')}"><span>:</span><input id="tn" class="tin" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" aria-label="Minutos" value="${String(tm.mi).padStart(2,'0')}"><span>:00</span></div>`:`<p style="font-size:64px;font-weight:900;line-height:1" id="tm">${fmt()}</p>`}<p class="gy">${tm.mode==='livre'?'Tempo livre':'Contagem regressiva'}</p>
<div class="row" style="gap:10px;justify-content:center"><button class="bt ${tm.run?'b2':''}" data-a="go">${tm.run?'Pausar':tm.acc?'Continuar':'Iniciar'}</button><button class="bt" style="background:#C93A32;box-shadow:0 4px 0 #8F2620" data-a="fin">Finalizar</button></div>
<p class="gy" style="font-size:13px">Hoje: ${Math.round(hj/60)} min · Total: ${mins(me.id)} min</p></div>
</div>`}
const fh=s=>{const m=Math.round(s/60);return Math.floor(m/60)+'h'+String(m%60).padStart(2,'0')};
function prog(){const S=db.sessions.filter(x=>x.uid===me.id),ds=new Set(S.map(x=>new Date(x.at).toDateString()));let st=0,d=new Date();if(!ds.has(d.toDateString()))d.setDate(d.getDate()-1);while(ds.has(d.toDateString())){st++;d.setDate(d.getDate()-1)}
const n=new Date(),mon=new Date(n);mon.setHours(0,0,0,0);mon.setDate(n.getDate()-((n.getDay()+6)%7));const wk=[0,0,0,0,0,0,0];S.forEach(x=>{const i=Math.floor((new Date(x.at).setHours(0,0,0,0)-mon)/864e5);if(i>=0&&i<7)wk[i]+=x.secs});
const tot=wk.reduce((a,b)=>a+b,0),mx=Math.max(...wk,1),rv=db.revs.filter(x=>x.uid===me.id).length,md={livre:0,regress:0};S.forEach(x=>{if(x.mode in md)md[x.mode]+=x.secs});const ts=(md.livre+md.regress)||1;
const stat=(l,v)=>`<div class="cd" style="flex:1 1 180px"><p class="gy">${l}</p><p style="font-size:34px;font-weight:900">${v}</p></div>`;
return `<div class="row" style="justify-content:space-between;align-items:center"><div><h1 class="t">Seu progresso</h1><p class="gy" style="margin-top:2px;font-size:16px">Veja como foi sua semana.</p></div><button class="bt b2" data-a="yr" aria-expanded="${pyr?'true':'false'}">${pyr?'Ocultar o ano':'Ver o ano'}</button></div>
<div class="row" style="align-items:stretch">${stat('Sequência',st+(st===1?' dia':' dias'))}${stat('Tempo de estudo (semana)',fh(tot))}${stat('Cartões revisados',rv)}</div>
<div class="row" style="align-items:stretch"><div class="cd" style="flex:3 1 340px"><h3 class="h3">Minutos por dia</h3><div style="height:190px;display:flex;align-items:flex-end;gap:10px;margin-top:16px">${wk.map(v=>`<i title="${Math.round(v/60)} min" style="flex:1;height:${Math.max(2,Math.round(v*100/mx))}%;background:#6C4CF1;border-radius:8px 8px 0 0"></i>`).join('')}</div><div style="display:flex;gap:10px;margin-top:8px" class="gy">${['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map((x,i)=>`<span style="flex:1;text-align:center">${x}<br><small>${Math.round(wk[i]/60)}</small></span>`).join('')}</div></div>
<div class="cd col" style="flex:2 1 260px"><h3 class="h3">Por modo de estudo</h3>${[['livre','Livre'],['regress','Regressivo']].map(([k,l])=>`<div><p>${l}</p><div class="bar" style="margin-top:6px"><i style="width:${Math.round(md[k]*100/ts)}%"></i></div></div>`).join('')}</div></div>${pyr?yearCard(S):''}`}
function yearCard(S){const cy=new Date().getFullYear(),y=pyr,minY=Math.min(cy,...S.map(x=>new Date(x.at).getFullYear())),ky=d=>d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate(),mp={};
S.forEach(x=>{const d=new Date(x.at);if(d.getFullYear()===y)mp[ky(d)]=(mp[ky(d)]||0)+x.secs});
const j1=new Date(y,0,1),off=(j1.getDay()+6)%7,nd=Math.round((new Date(y+1,0,1)-j1)/864e5),cols=Math.ceil((off+nd)/7),now=new Date().setHours(0,0,0,0);let cells='',tot=0,dias=0;
for(let i=0;i<nd;i++){const d=new Date(y,0,1+i),s=mp[ky(d)]||0,m=s?Math.max(1,Math.round(s/60)):0;tot+=s;if(s)dias++;const lv=!s?0:m<=30?1:m<=60?2:m<=120?3:4,st=(i===0&&off?'grid-row-start:'+(off+1)+';':'')+(d.getTime()>now?'opacity:.4':'');
cells+=`<i class="hm l${lv}" title="${d.toLocaleDateString('pt-BR')}: ${m} min"${st?` style="${st}"`:''}></i>`}
const mo=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'].map((n,k)=>`<span class="${k%2?'mo2':''}" style="position:absolute;left:${(Math.floor((off+Math.round((new Date(y,k,1)-j1)/864e5))/7)/cols*100).toFixed(2)}%">${n}</span>`).join('');
return `<div class="cd col"><div class="row" style="justify-content:space-between;align-items:center"><h2 class="h3">Desempenho em ${y}</h2><div class="row" style="gap:8px;align-items:center"><button class="bt b2" style="height:38px;padding:0 14px" data-a="yy" data-v="-1" aria-label="Ano anterior" ${y<=minY?'disabled':''}>‹</button><b>${y}</b><button class="bt b2" style="height:38px;padding:0 14px" data-a="yy" data-v="1" aria-label="Próximo ano" ${y>=cy?'disabled':''}>›</button></div></div>
<p class="gy">${fh(tot)} de estudo em ${dias} ${dias===1?'dia':'dias'}</p>
<div style="display:flex;gap:6px"><div class="gy hl" style="display:grid;grid-template-rows:repeat(7,1fr);font-size:10px;line-height:1;padding-top:19px;align-items:center"><span class="wl">Seg</span><span></span><span class="wl">Qua</span><span></span><span class="wl">Sex</span><span></span><span></span></div><div style="flex:1;min-width:0"><div class="gy" style="position:relative;height:16px;font-size:11px">${mo}</div><div class="hg" style="display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,auto);grid-template-columns:repeat(${cols},minmax(0,1fr));margin-top:3px">${cells}</div></div></div>
<div class="gy" style="display:flex;align-items:center;gap:4px;font-size:12px;justify-content:flex-end">Menos ${[0,1,2,3,4].map(v=>`<i class="hm l${v}" style="width:14px"></i>`).join('')} Mais</div></div>`}
A.md=d=>{if(tm.run||tm.acc)return toast('Finalize a sessão antes de trocar de modo.','er');tm.mode=d.k;toast('');R()};
A.go=()=>{if(tm.run){tm.acc+=Date.now()-tm.st;tm.run=false}else{const h=$('#th'),n=$('#tn');if(h&&n){tm.hh=Math.min(99,parseInt(h.value)||0);tm.mi=Math.min(59,parseInt(n.value)||0);if(!tgt())return toast('Defina um tempo maior que zero.','er')}tm.st=Date.now();tm.run=true}R()};
function fin(){const s=Math.round(Math.min(el(),tgt()?tgt()*6e4:1e12)/1000);tm.run=false;tm.acc=0;if(s>=1){db.sessions.push({id:uid(),uid:me.id,secs:s,mode:tm.mode,at:Date.now()});save()}R();toast(s>=1?'Sessão registrada: '+Math.max(1,Math.round(s/60))+' min.':'Nenhum tempo para registrar.',s>=1?'ok':'')}
A.fin=fin;
A.show=()=>{sb=true;R()};
A.yr=()=>{pyr=pyr?null:new Date().getFullYear();R()};
A.yy=d=>{if(pyr){pyr=Math.min(new Date().getFullYear(),pyr+(+d.v));R()}};
A.rate=d=>{const c=db.cards.find(x=>x.id===d.i&&x.uid===me.id);if(c){const v=+d.v;c.lr=Date.now();db.revs.push({uid:me.id,at:Date.now()});if(v===0){c.lv=0;c.due=today()}else if(v===1)c.due=plus(1);else{c.due=plus([1,3,7,14,30][Math.min(c.lv,4)]);c.lv++}save()}sb=false;R()};
setInterval(()=>{if(!me||!tm.run)return;if(tgt()&&el()>=tgt()*6e4)return fin();const x=$('#tm');if(x)x.textContent=fmt()},500);

const PNAV=[['est','Estudantes'],['env','Enviar'],['vin','Vínculos']];
/* 4. Área do professor */
function prof(){const L=db.links.filter(x=>x.prof===me.id),acc=L.filter(x=>x.st==='aceito');
const st=`<div class="cd col" style="flex:3 1 340px"><h2 class="h3">Meus estudantes</h2>${L.map(l=>{const s=db.users.find(u=>u.id===l.stu);let inf='';if(l.st==='aceito'){const T=db.tasks.filter(x=>x.uid===s.id),p=T.length?Math.round(T.filter(x=>x.done).length*100/T.length):0;inf=`<div class="bar" style="width:140px"><i style="width:${p}%"></i></div><span class="gy" style="font-size:13px">${mins(s.id)} min</span>`}return `<div class="it" style="flex-wrap:wrap"><b style="flex:1">${esc(s.name)}</b>${inf}<span class="chip" style="${l.st==='aceito'?'background:#E3F6EA;color:#14653A':'background:#FFF6D6;color:#7A5A00'}">${l.st==='aceito'?'Vinculado':l.st[0].toUpperCase()+l.st.slice(1)}</span></div>`}).join('')||'<p class="gy">Nenhum estudante ainda.</p>'}<p class="gy" style="font-size:13px">Você só vê o progresso depois que o estudante aceita.</p></div>`;
const T=[['recado','Recado'],['tarefa','Tarefas'],['flashcards','Flashcards'],['link','Link ou anexo']],hint={recado:'Escreva o recado.',tarefa:'Uma tarefa por linha.',flashcards:'Um cartão por linha, no formato pergunta = resposta.',link:'Cole o link (https://…).'}[pty];
const sd=`<div class="cd col" style="flex:2 1 280px"><h2 class="h3">Enviar material</h2>${acc.length?`<div class="row" style="gap:8px">${T.map(([k,l])=>`<button class="chip ${pty===k?'sel':''}" data-a="pty" data-k="${k}">${l}</button>`).join('')}</div>${F('st','Para',`<select class="inp" id="st">${acc.map(l=>`<option value="${l.stu}">${esc(db.users.find(u=>u.id===l.stu).name)}</option>`).join('')}</select>`)}${F('tt','Título')}${F('bd','Mensagem','<textarea class="inp" id="bd"></textarea>')}<p class="gy" style="font-size:13px">${hint}</p><div><button class="bt" data-a="send">Enviar</button></div>`:'<p class="gy">Vincule um estudante e espere o aceite para enviar materiais.</p>'}</div>`;
return shell(PNAV,ptab,'ptab',`<div class="row" style="justify-content:space-between;align-items:center"><div><h1 class="t">Olá, prof. ${esc(me.name)}!</h1><p class="gy" style="margin-top:2px;font-size:16px">Acompanhe seus estudantes e envie materiais.</p></div><div class="row" style="gap:8px;flex-wrap:nowrap"><input class="inp" id="cd" aria-label="Código do estudante" placeholder="AGO-XXXX" style="width:200px"><button class="bt" data-a="vinc">Vincular</button></div></div><div class="row" style="align-items:stretch">${ptab==='env'?sd:ptab==='vin'?st:st+sd}</div>`)}
A.pty=d=>{pty=d.k;R(1)};A.ptab=d=>{ptab=d.t;toast('');R()};
A.vinc=()=>{const c=$('#cd').value.trim().toUpperCase(),s=db.users.find(u=>u.code===c&&u.role==='estudante');
if(!s)return toast('Código não encontrado.','er');
if(db.links.some(l=>l.prof===me.id&&l.stu===s.id&&l.st!=='recusado'))return toast('Este vínculo já foi cadastrado.','er');
db.links.push({id:uid(),prof:me.id,stu:s.id,st:'pendente'});save();toast('Pedido enviado. O estudante precisa aceitar.','ok');R()};
A.send=()=>{const to=$('#st').value,title=$('#tt').value.trim(),body=$('#bd').value.trim(),type=pty;
if(!acc_ok(to))return toast('Você não tem vínculo com este estudante.','er');
if(!title)return toast('Dê um título ao envio.','er');
if(type==='link'&&!okUrl(body))return toast('Use um link que comece com http:// ou https://','er');
if(type==='flashcards'&&!body.split('\n').some(l=>l.includes('=')))return toast('Escreva os cartões no formato pergunta = resposta.','er');
db.sends.push({id:uid(),from:me.id,to,type,title,body,st:'pendente'});save();toast('Enviado. O estudante decide se aceita.','ok');R()};
const acc_ok=id=>db.links.some(l=>l.prof===me.id&&l.stu===id&&l.st==='aceito');

/* 5. Eventos globais e inicialização */
document.addEventListener('pointerdown',e=>{if(!mm||!mm.items||!e.target.closest||!e.target.closest('#mms')||e.target.id==='mti')return;const[x,y]=pt(e);
if(mm.tool==='sel'){const hd=e.target.dataset&&e.target.dataset.h,t=e.target.closest('[data-id]'),m=mm.im;
if(hd){const it=mm.items.find(q=>q.id===mm.sel);mm.g={t:'h',h:hd,x,y,it};if(hd.length===2&&m&&mm.sel==='img'){const r=imr(),L=hd[1]==='l',T=hd[0]==='t',fx=L?1-m.cr:m.cl,fy=T?1-m.cb:m.ct;Object.assign(mm.g,{k0:m.k,fx,fy,ax:r.x+fx*r.w,ay:r.y+fy*r.h,vw:r.w*(1-m.cl-m.cr)})}}
else{mm.sel=t?t.dataset.id:null;if(t&&mm.sel==='img'&&m)mm.g={t:'mv',x,y,ox:m.x,oy:m.y};else if(t){const it=mm.items.find(q=>q.id===mm.sel);if(it)mm.g={t:'mi',x,y,it,o:{x:it.x,y:it.y,x2:it.x2,y2:it.y2}}}}
drawMM()}
else if(mm.tool==='arr'){mm.dr={id:'dr',k:'a',x,y,x2:x,y2:y,c:mm.color};drawMM()}});
document.addEventListener('pointermove',e=>{if(!mm||!$('#mms'))return;if(mm.dr){[mm.dr.x2,mm.dr.y2]=pt(e);drawMM()}
else if(mm.g)drag(pt(e))});
document.addEventListener('pointerup',()=>{if(mm)mm.g=null;if(mm&&mm.dr){const d=mm.dr;mm.dr=null;if(Math.hypot(d.x2-d.x,d.y2-d.y)>20){d.id=uid();mm.items.push(d)}drawMM()}});
document.addEventListener('click',e=>{if(!mm||!mm.items||mm.tool!=='txt'||!e.target.closest||!e.target.closest('#mms')||e.target.id==='mti')return;const[x,y]=pt(e),id=uid();mm.items.push({id,k:'t',x,y,c:mm.color,txt:''});mm.ed=id;mm.sel=null;drawMM()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&A[b.dataset.a])A[b.dataset.a](b.dataset)});
document.addEventListener('input',e=>{const id=e.target.id;if(id!=='th'&&id!=='tn')return;let v=e.target.value.replace(/\D/g,'').slice(0,2);if(id==='tn'&&parseInt(v)>59)v='59';if(v!==e.target.value)e.target.value=v;if(id==='th')tm.hh=parseInt(v)||0;else tm.mi=parseInt(v)||0});
document.addEventListener('focusin',e=>{if(e.target.classList&&e.target.classList.contains('tin'))e.target.select()});
document.addEventListener('change',e=>{if(e.target.id==='th')e.target.value=String(tm.hh).padStart(2,'0');if(e.target.id==='tn')e.target.value=String(tm.mi).padStart(2,'0');if(e.target.id==='fl')A.file(e.target);if(e.target.id==='mi'||e.target.id==='mi2')A.mimg(e.target)});
document.addEventListener('dblclick',e=>{const t=e.target.closest&&e.target.closest('#mms [data-id]');if(!mm||!mm.items||!t||mm.tool!=='sel')return;const x=mm.items.find(q=>q.id===t.dataset.id);if(x&&x.k==='t'){mm.ed=x.id;mm.sel=null;drawMM()}});
document.addEventListener('keydown',e=>{if(!mm||!mm.items||!$('#mms')||!mm.sel||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();A.mmd()}});
load();try{const id=sessionStorage.getItem('agora_me');me=db.users.find(u=>u.id===id)||null}catch(e){}
R();
