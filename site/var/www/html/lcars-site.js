(function(){
'use strict';

// Never translate route keys, IDs or API values: only visible labels.
function uiT(label){
  return (typeof window!=='undefined' && window.CASAI18n) ? window.CASAI18n.t(label) : label;
}
function uiSections(sections){return sections.map(section=>({...section,title:uiT(section.title),items:section.items.map(item=>({...item,label:uiT(item.label)}))}));}
function uiStatuses(){return STATUS.map(s=>({...s,label:uiT(s.label),value:uiT(s.value)}));}

const GROUP_ICONS={
  'SEGURANÇA':'◆',
  'OPERAÇÕES':'◈',
  'DISPOSITIVOS':'▣',
  'AUTOMAÇÃO':'⚙',
  'IA & VOZ':'✦',
  'FAMÍLIA':'●',
  'SISTEMA':'⌘'
};

const STATUS=[
  {label:'WATCH',value:'OK'},
  {label:'SISTEMA',value:'ONLINE'}
];

const GROUPS={
  'SEGURANÇA':{
    subtitle:'Proteção, perímetro, câmeras, acessos e eventos.',
    sections:[
      {title:'PERÍMETRO',items:[
        {id:'seguranca',label:'Defesa & anti-intrusão',module:'security'},
        {id:'cameras',label:'Câmeras & visão',module:'cameras'},
        {id:'acessos',label:'Acessos pessoais',url:'/casa/dispositivos_pessoais.php'},
        {id:'familia',label:'Família & presença',url:'/casa/familia.php'}
      ]},
      {title:'EVENTOS',items:[
        {id:'sensores-sec',label:'Sensores & telemetria',module:'sensors'},
        {id:'api-sec',label:'Acesso web & API segura',module:'external'}
      ]},
      {title:'MANUTENÇÃO',items:[
        {id:'atualizacoes',label:'Atualizações',module:'updates'}
      ]}
    ]
  },
  'OPERAÇÕES':{
    subtitle:'Rotinas, agenda, ambientes e execução diária.',
    sections:[
      {title:'ROTINAS',items:[
        {id:'agendamentos',label:'Agendamentos',module:'schedules'},
        {id:'devices-op',label:'Dispositivos & relés',module:'devices'},
        {id:'iot-op',label:'ESP32 / Arduino / IoT',module:'iot'},
        {id:'cenas',label:'Cenas e regras',module:'automation'}
      ]},
      {title:'MONITORAMENTO',items:[
        {id:'sensores-op',label:'Sensores',module:'sensors'},
        {id:'cameras-op',label:'Câmeras',module:'cameras'},
        {id:'historico-op',label:'Frases & avisos',module:'phrases'}
      ]}
    ]
  },
  'DISPOSITIVOS':{
    subtitle:'Inventário, nós, IoT, celular, relógio e equipamentos.',
    sections:[
      {title:'EQUIPAMENTOS',items:[
        {id:'devices',label:'Dispositivos & relés',module:'devices'},
        {id:'iot',label:'ESP32 / Arduino / IoT',module:'iot'},
        {id:'gh-devices',label:'Google Home & Áudio',module:'agents'},
        {id:'add-google-home',label:'+ Adicionar Google Home',module:'addGoogleHome'},
        {id:'nodes',label:'Cluster ARM',module:'nodes'}
      ]},
      {title:'PESSOAIS',items:[
        {id:'mobile-dev',label:'Celular',url:'/casa/celular.php'},
        {id:'watch-dev',label:'Watch',url:'/casa/watch.php'},
        {id:'family-dev',label:'Dispositivos da família',url:'/casa/familia.php'},
        {id:'bin-dev',label:'Downloads & APKs (/bin)',url:'/casa/bin/'}
      ]}
    ]
  },
  'AUTOMAÇÃO':{
    subtitle:'Ações, agendas e integrações responsáveis por executar a casa.',
    sections:[
      {title:'EXECUÇÃO',items:[
        {id:'automation-dev',label:'Dispositivos & relés',module:'devices'},
        {id:'automation-ag',label:'Agendamentos',module:'schedules'},
        {id:'automation-iot',label:'ESP32 / Arduino / IoT',module:'iot'},
        {id:'automation-scenes',label:'Cenas e regras',module:'automation'}
      ]},
      {title:'INTEGRAÇÃO',items:[
        {id:'automation-agents',label:'Google Home & Integrações',module:'agents'},
        {id:'automation-add-gh',label:'+ Adicionar Google Home',module:'addGoogleHome'},
        {id:'automation-api',label:'Acesso Web & API',module:'external'}
      ]}
    ]
  },
  'IA & VOZ':{
    subtitle:'COMPUTER, reconhecimento, voz, RunPod e agentes.',
    sections:[
      {title:'COMPUTER',items:[
        {id:'jarvis',label:'Núcleo de reconhecimento & voz',module:'jarvis'},
        {id:'mordomo',label:'Mordomo da casa',module:'butler'},
        {id:'frases',label:'Frases & avisos',module:'phrases'},
        {id:'agentes',label:'Google Home & Áudio',module:'agents'},
        {id:'add-gh-ia',label:'+ Adicionar Google Home',module:'addGoogleHome'}
      ]},
      {title:'INTELIGÊNCIA',items:[
        {id:'modelos-ia',label:'Conexões & Modelos de IA',url:'/casa/ia_modelos.php'},
        {id:'runpod',label:'Configurações de IA',module:'config'},
        {id:'webapi',label:'Acesso Web & API segura',module:'external'}
      ]}
    ]
  },
  'FAMÍLIA':{
    subtitle:'Pessoas, presença e dispositivos pessoais.',
    sections:[
      {title:'PESSOAS',items:[
        {id:'family',label:'Família',url:'/casa/familia.php'},
        {id:'mobile-person',label:'Celular',url:'/casa/celular.php'},
        {id:'watch-person',label:'Watch',url:'/casa/watch.php'}
      ]},
      {title:'CONTROLE',items:[
        {id:'users',label:'Usuários & senhas',module:'users'}
      ]}
    ]
  },
  'SISTEMA':{
    subtitle:'Infraestrutura, telemetria, configuração e diagnóstico.',
    sections:[
      {title:'INFRAESTRUTURA',items:[
        {id:'nodes-sys',label:'Cluster ARM',module:'nodes'},
        {id:'orchestration-sys',label:'Orquestração de serviços',module:'orchestration'},
        {id:'sensors-sys',label:'Telemetria operacional',module:'telemetryOps'},
        {id:'iot-sys',label:'ESP32 / Arduino / IoT',module:'iot'},
        {id:'bin-sys',label:'Central de Binários & APKs (/bin)',url:'/casa/bin/'}
      ]},
      {title:'ADMINISTRAÇÃO',items:[
        {id:'users-sys',label:'Usuários & senhas',module:'users'},
        {id:'config-sys',label:'Configurações RunPod / IA',module:'config'},
        {id:'api-sys',label:'Acesso Web & API',module:'external'},
        {id:'health',label:'Saúde do sistema',module:'health'}
      ]}
    ]
  }
};

let currentGroup=null;
let currentItem=null;
let suppressHistory=false;
const moduleState={};

function setRoute(group,item){
  if(suppressHistory) return;
  const u=new URL(location.href);
  if(group) u.searchParams.set('grupo',group); else u.searchParams.delete('grupo');
  if(item) u.searchParams.set('item',item); else u.searchParams.delete('item');
  history.pushState({group:group||null,item:item||null},'',u);
}

function topGroupCards(){
  return Object.keys(GROUPS).map(name=>({title:uiT(name),description:uiT(GROUPS[name].subtitle),id:name,icon:GROUP_ICONS[name]||'•'}));
}

let dashboardMetrics = null;

async function loadDashboardMetrics(){
  try {
    const j = await getJson('/casa/api/iot_dashboard.php');
    if (j && j.status === 'ok') {
      dashboardMetrics = j.summary || {};
      if (!currentGroup && !currentItem) {
        updateDashboardCardsInDOM(dashboardMetrics);
      }
    }
  } catch (e) {
    console.warn('Dashboard telemetria:', e);
  }
}

function updateDashboardCardsInDOM(summary){
  if (!summary) return;
  const cards = document.querySelectorAll('#app .ja-card');
  cards.forEach(card => {
    const title = card.querySelector('h3')?.textContent || '';
    const metric = card.querySelector('.metric');
    const sub = card.querySelector('.sub');
    if (!metric) return;
    if ((title.includes(uiT('DISPOSITIVOS & IOT')) || title.includes('DISPOSITIVOS & IOT'))) {
      const on = summary.online_devices ?? 0;
      const tot = summary.total_devices ?? 0;
      const relOn = summary.relays_on ?? 0;
      metric.textContent = on + ' / ' + tot + ' ONLINE';
      if (sub) sub.textContent = (summary.relays_count || 0) + ' relés (' + relOn + ' ligados) · Sensores ativos';
    } else if ((title.includes(uiT('TEMPERATURA & CLIMA')) || title.includes('TEMPERATURA & CLIMA'))) {
      if (summary.temperature_c != null) {
        metric.textContent = summary.temperature_c + ' °C';
        if (sub) sub.textContent = 'Umidade: ' + (summary.humidity_pct != null ? summary.humidity_pct + '%' : '—') + ' · Conforto térmico';
      }
    } else if ((title.includes(uiT('CELULAR & PRESENÇA')) || title.includes('CELULAR & PRESENÇA'))) {
      const mobOn = summary.mobiles_online ?? 0;
      metric.textContent = mobOn > 0 ? (mobOn + ' ONLINE') : 'MONITORANDO';
      if (sub) sub.textContent = 'Casa Mobile · ' + (mobOn > 0 ? 'Dispositivo conectado' : 'Aguardando ping');
    } else if ((title.includes(uiT('JARVIS WATCH')) || title.includes('JARVIS WATCH'))) {
      const wOn = summary.watch_online ?? 0;
      metric.textContent = wOn > 0 ? 'CONECTADO' : 'AGUARDANDO';
      if (sub) sub.textContent = wOn > 0 ? 'LilyGo T-Watch ativo · Telemetria OK' : 'Aguardando telemetria do relógio';
    }
  });
}

function home(updateRoute=true){
  currentGroup=null; currentItem=null;
  const devMetric = dashboardMetrics ? (dashboardMetrics.online_devices + ' / ' + dashboardMetrics.total_devices + ' ONLINE') : 'ONLINE';
  const tempMetric = (dashboardMetrics && dashboardMetrics.temperature_c != null) ? (dashboardMetrics.temperature_c + ' °C') : '-- °C';
  const mobMetric = (dashboardMetrics && dashboardMetrics.mobiles_online > 0) ? (dashboardMetrics.mobiles_online + ' ATIVO(S)') : 'CONECTADO';
  const watchMetric = (dashboardMetrics && dashboardMetrics.watch_online > 0) ? 'ONLINE' : 'OK';

  const homeRail = [
    {label:'DASHBOARD',action:'home',level:0,levelNav:true,active:true},
    {label:'DISPOSITIVOS',action:'open-group:DISPOSITIVOS',level:1},
    {label:'OPERAÇÕES',action:'open-group:OPERAÇÕES',level:1},
    {label:'SEGURANÇA',action:'open-group:SEGURANÇA',level:1},
    {label:'IA & VOZ',action:'open-group:IA & VOZ',level:1},
    {label:'FAMÍLIA',action:'open-group:FAMÍLIA',level:1},
    {label:'SISTEMA',action:'open-group:SISTEMA',level:1}
  ];

  const dashboardCards = [
    {
      title: 'DISPOSITIVOS & IOT',
      description: 'Controle de iluminação, relés e equipamentos ESP32',
      icon: '▣',
      value: devMetric,
      status: 'ONLINE',
      actions: [{label:'CONTROLAR', action:'open-direct:DISPOSITIVOS:devices', variant:'primary'}]
    },
    {
      title: 'TEMPERATURA & CLIMA',
      description: 'Leituras ambientais dos sensores IoT da residência',
      icon: '◈',
      value: tempMetric,
      status: 'OK',
      actions: [{label:'SENSORES', action:'open-direct:OPERAÇÕES:sensores-op', variant:'primary'}]
    },
    {
      title: 'CELULAR & PRESENÇA',
      description: 'Casa Mobile, credenciais pareadas e presença na residência',
      icon: '📱',
      value: mobMetric,
      status: 'OK',
      actions: [{label:'CELULARES', action:'open-direct:DISPOSITIVOS:mobile-dev', variant:'primary'}]
    },
    {
      title: 'JARVIS WATCH',
      description: 'LilyGo T-Watch, telemetria biométrica, SOS e bateria',
      icon: '⌚',
      value: watchMetric,
      status: 'OK',
      actions: [{label:'WATCH', action:'open-direct:DISPOSITIVOS:watch-dev', variant:'primary'}]
    },
    {
      title: 'DEFESA & PERÍMETRO',
      description: 'Câmeras de vídeo, anti-intrusão e eventos de segurança',
      icon: '◆',
      value: 'ATIVO',
      status: 'SEGURO',
      actions: [{label:'CÂMERAS', action:'open-direct:SEGURANÇA:cameras', variant:'primary'}]
    },
    {
      title: 'VOZ & INTELIGÊNCIA IA',
      description: 'Central de comandos, síntese de voz e Google Home',
      icon: '✦',
      value: 'PRONTO',
      status: 'JARVIS',
      actions: [
        {label:'FALAR', action:'open-direct:IA & VOZ:jarvis', variant:'primary'},
        {label:'GOOGLE HOME', action:'open-direct:DISPOSITIVOS:gh-devices'}
      ]
    },
    {
      title: 'AUTOMAÇÃO & CENAS',
      description: 'Rotinas, agendamentos automáticos e regras operacionais',
      icon: '⚙',
      value: 'AGENDADO',
      status: 'ATIVO',
      actions: [{label:'ROTINAS', action:'open-direct:OPERAÇÕES:agendamentos', variant:'primary'}]
    },
    {
      title: 'SISTEMA & SERVIDORES',
      description: 'Cluster ARM, saúde da infraestrutura e banco de dados',
      icon: '⌘',
      value: '100% OK',
      status: 'ONLINE',
      actions: [{label:'SAÚDE', action:'open-direct:SISTEMA:health', variant:'primary'}]
    },
    {
      title: 'EXPLORAR GRUPOS',
      description: 'Acesse o menu completo de todos os 7 módulos do CASA',
      icon: '●',
      value: '7 MÓDULOS',
      status: 'MENU',
      actions: [{label:'GRUPOS', action:'open-groups-overview', variant:'primary'}]
    }
  ];

  CASALcars.render('#app',{
    layout:'dashboard',group:'DASHBOARD',title:uiT('CASA / COMPUTER · DASHBOARD'),subtitle:uiT('Painel de controle operacional e monitoramento residencial em tempo real.'),
    breadcrumb:[uiT('CASA'),uiT('DASHBOARD')],groups:homeRail.map(g=>({...g,label:uiT(g.label)})),status:uiStatuses(),columns:3,
    items:dashboardCards.map(c=>({...c,title:uiT(c.title),description:uiT(c.description),value:uiT(c.value),status:uiT(c.status),actions:c.actions?.map(a=>({...a,label:uiT(a.label)}))})),
    footer:{hint:uiT('Interface operacional central: use os cartões para ação rápida ou os grupos à esquerda.')}
  });

  if(updateRoute) setRoute(null,null);
  loadDashboardMetrics();
}

function renderGroupsMenu(){
  currentGroup='GRUPOS'; currentItem=null;
  CASALcars.render('#app',{
    layout:'dashboard',group:'GRUPOS',title:uiT('CASA / COMPUTER · MÓDULOS'),subtitle:uiT('Escolha um grupo. A interface adapta o miolo conforme a tarefa.'),
    breadcrumb:[uiT('CASA'),uiT('GRUPOS')],groups:[{label:uiT('DASHBOARD'),action:'home',level:0,levelNav:true},{label:uiT('GRUPOS'),action:'open-groups-overview',level:1,levelNav:true,active:true}],status:uiStatuses(),columns:3,
    items:topGroupCards().map(g=>({title:g.title,description:g.description,icon:g.icon,actions:[{label:uiT('ACESSAR'),action:'open-group:'+g.id,variant:'primary'}]})),
    footer:{hint:'Interface em tela cheia: use grupos e paginação, sem rolagem.'}
  });
  setRoute('GRUPOS',null);
}

function groupRail(group){
  const flat=[];
  GROUPS[group].sections.forEach(s=>s.items.forEach(it=>flat.push(it)));
  const nav=[
    {label:'CASA',action:'home',level:0,levelNav:true},
    {label:uiT(group),action:'open-current-group',level:1,levelNav:true,active:!currentItem}
  ];
  if(currentItem){
    const selected=findItem(group,currentItem);
    if(selected) nav.push({label:uiT(selected.label),id:selected.id,action:'open-item',level:2,levelNav:true,active:true});
  }
  const choices=flat.filter(it=>!currentItem || it.id!==currentItem).slice(0,Math.max(0,8-nav.length)).map(it=>({
    label:uiT(it.label),id:it.id,action:'open-item',level:2,active:false
  }));
  return nav.concat(choices);
}

function openGroup(group,updateRoute=true){
  if(!GROUPS[group]) return home(updateRoute);
  currentGroup=group; currentItem=null;
  CASALcars.render('#app',{
    layout:'menu-grid',kind:'menu',group,title:uiT(group),subtitle:uiT(GROUPS[group].subtitle),
    breadcrumb:[],groups:groupRail(group),status:uiStatuses(),sections:uiSections(GROUPS[group].sections),
    footer:{hint:'Escolha uma opção. O painel usa toda a tela e não rola.'}
  });
  if(updateRoute) setRoute(group,null);
}

function findItem(group,id){
  if(!GROUPS[group]) return null;
  for(const sec of GROUPS[group].sections){ for(const it of sec.items){ if(it.id===id) return it; } }
  return null;
}

function openItem(item,updateRoute=true){
  if(currentItem==='jarvis' && (!item || item.id!=='jarvis')){
    if(activeRecognition){try{activeRecognition.abort();}catch(_){}activeRecognition=null;}
    stopComputerSpeech();
    mobileVoiceEnabled=false;
  }
  if(!item || !currentGroup) return;
  currentItem=item.id;
  CASALcars.render('#app',{
    layout:'focus',group:currentGroup,title:uiT(item.label),subtitle:uiT(GROUPS[currentGroup].subtitle),
    breadcrumb:[],groups:groupRail(currentGroup),status:uiStatuses(),
    items:[{title:item.label,description:'Módulo funcional do CASA no layout atual.'}],
    footer:{hint:'Use os controles do módulo; dados extensos são paginados para evitar rolagem.'}
  });
  if(updateRoute) setRoute(currentGroup,item.id);
  if(item.module) mountNativeModule(item);
  else if(item.url) mountPageModule(item);
  else showModuleError('Módulo não configurado.');
}

function contentNode(){ return document.querySelector('#app .ja-content'); }
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function attr(v){return esc(v).replace(/\n/g,' ');}

async function getJson(url,opt){
  const r=await fetch(url,opt);
  if(r.status===401 || r.status===403) throw new Error('Sessão expirada ou acesso negado.');
  const j=await r.json().catch(()=>({}));
  if(!r.ok) throw new Error(j.mensagem||j.error||('HTTP '+r.status));
  return j;
}
async function postJson(url,data){
  const headers={'Content-Type':'application/json'};
  if(window.CASA_SESSION_TOKEN) headers['X-CASA-Session-Token']=window.CASA_SESSION_TOKEN;
  return getJson(url,{method:'POST',headers,body:JSON.stringify(data||{})});
}
function crud(table,action='listar',extra=''){
  return getJson('/casa/api/crud.php?tabela='+encodeURIComponent(table)+'&acao='+encodeURIComponent(action)+(extra||''));
}

function moduleShell(title,body,actions=''){
  const c=contentNode(); if(!c) return;
  c.innerHTML='<section class="ja-native-module"><header class="ja-native-head"><strong>'+esc(uiT(title))+'</strong><div class="ja-native-actions">'+actions+'</div></header><div class="ja-native-body">'+body+'</div></section>';
}
function showModuleError(msg){ moduleShell('Módulo','<div class="ja-empty">'+esc(msg)+'</div>'); }
function loading(title){ moduleShell(title,'<div class="ja-empty">'+esc(uiT('Carregando...'))+'</div>'); }

function paginate(name,items,pageSize=6){
  const st=moduleState[name]||(moduleState[name]={page:0});
  const pages=Math.max(1,Math.ceil(items.length/pageSize));
  st.page=Math.max(0,Math.min(st.page,pages-1));
  return {slice:items.slice(st.page*pageSize,(st.page+1)*pageSize),page:st.page,pages,total:items.length};
}
function pager(name,p,rerender){
  if(p.pages<=1) return '';
  return '<div class="ja-pager"><button data-page="-1">‹</button><span>'+(p.page+1)+' / '+p.pages+'</span><button data-page="1">›</button></div>';
}
function bindPager(name,p,rerender){
  document.querySelectorAll('.ja-pager button').forEach(b=>b.onclick=()=>{moduleState[name].page+=Number(b.dataset.page||0);rerender();});
}
function cards(items,render){
  return '<div class="ja-native-grid">'+items.map(render).join('')+'</div>';
}
function actionBtn(label,act,variant=''){return '<button class="ja-mini '+variant+'" data-act="'+attr(act)+'">'+esc(uiT(label))+'</button>';}

async function mountNativeModule(item){
  const m=item.module;
  try{
    if(m==='devices') return renderDevices();
    if(m==='sensors') return renderSensors();
    if(m==='telemetryOps') return renderOperationalTelemetry();
    if(m==='nodes') return renderNodes();
    if(m==='orchestration') return renderOrchestration();
    if(m==='schedules') return renderSchedules();
    if(m==='automation') return renderAutomation();
    if(m==='updates') return renderUpdates(false);
    if(m==='iot') return renderIoT();
    if(m==='security') return renderSecurity();
    if(m==='agents') return renderAgents();
    if(m==='addGoogleHome') return renderAddGoogleHome();
    if(m==='phrases') return renderPhrases();
    if(m==='users') return renderUsers();
    if(m==='config') return renderConfig();
    if(m==='external') return renderExternal();
    if(m==='jarvis') return renderJarvis();
    if(m==='cameras') return renderCameras();
    if(m==='health') return renderHealth();
    if(m==='butler') return renderButler();
    showModuleError('Módulo não reconhecido: '+m);
  }catch(e){showModuleError(e.message||String(e));}
}

// Dispositivos & relés: lista somente equipamentos que anunciam capacidade
// "relay"/"switch" (dispositivos_cluster) e permite ligar/desligar gravando o
// estado desejado via /casa/api/iot_dashboard.php. O firmware (ex.: ESP01 Relay)
// consulta /api/v1/device_desired_state.php e aplica o estado.
function relayStateLabel(v){return v===true?'LIGADO':v===false?'DESLIGADO':'—';}
async function renderDevices(){
  loading('Dispositivos & relés');
  let relays=[];
  try{
    const j=await getJson('/casa/api/iot_dashboard.php');
    relays=(j.devices||[]).filter(d=>d.is_relay);
  }catch(e){
    moduleShell('Dispositivos & relés','<div class="ja-empty">'+esc(e.message||'Falha ao carregar relés.')+'</div>','<button id="relay-retry" class="ja-mini">Tentar novamente</button>');
    const r=document.getElementById('relay-retry'); if(r) r.onclick=renderDevices;
    return;
  }
  const p=paginate('devices',relays,6);
  const online=relays.filter(d=>String(d.status||'').toLowerCase()==='online').length;
  const summary='<p>'+esc(relays.length)+' equipamento(s) de acionamento · '+esc(online)+' online. O comando grava o estado desejado; o equipamento aplica na próxima consulta (≈3 s).</p>';
  const body=relays.length?cards(p.slice,d=>{
    const isOn=String(d.status||'').toLowerCase()==='online';
    const pending=d.relay_desired!==null&&d.relay_actual!==null&&d.relay_desired!==d.relay_actual;
    return '<article class="ja-native-card ja-iot-card is-relay">'+
      '<header class="ja-iot-card-head"><div><small>'+esc(String(d.tipo||'IoT').toUpperCase())+'</small><h3>'+esc(d.nome||d.model||d.device_id)+'</h3></div>'+
      '<span class="ja-state '+(isOn?'ok':'off')+'">'+esc(String(d.status||'offline').toUpperCase())+'</span></header>'+
      '<section class="ja-iot-relay">'+
        '<div class="ja-iot-readout"><span>ESTADO FÍSICO</span><strong>'+relayStateLabel(d.relay_actual)+'</strong></div>'+
        '<div class="ja-iot-readout"><span>ESTADO DESEJADO</span><strong>'+relayStateLabel(d.relay_desired)+(pending?' ⏳':'')+'</strong></div>'+
        '<div class="ja-row-actions">'+
          '<button class="ja-mini primary" data-relay="1" data-device="'+attr(d.device_id)+'"'+(d.relay_actual===true&&!pending?' disabled':'')+'>LIGAR</button>'+
          '<button class="ja-mini" data-relay="0" data-device="'+attr(d.device_id)+'"'+(d.relay_actual===false&&!pending?' disabled':'')+'>DESLIGAR</button>'+
        '</div>'+
      '</section>'+
      '<dl class="ja-iot-meta"><dt>Local</dt><dd>'+esc(d.localizacao||'—')+'</dd><dt>Modelo</dt><dd>'+esc(d.model||'—')+'</dd><dt>IP</dt><dd>'+esc(d.ip_address||'—')+'</dd></dl>'+
      '<footer>Heartbeat: '+esc(d.ultimo_heartbeat||'—')+(d.desired_updated?' · Comando: '+esc(d.desired_updated):'')+'</footer>'+
    '</article>';
  })+pager('devices',p):
  '<div class="ja-empty">Nenhum equipamento com relé registrado. Dispositivos que anunciam a capacidade "relay" ou "switch" no heartbeat aparecem aqui automaticamente.</div>';
  moduleShell('Dispositivos & relés',summary+body,'<button id="relay-refresh" class="ja-mini">Atualizar</button>');
  bindPager('devices',p,renderDevices);
  const rf=document.getElementById('relay-refresh'); if(rf) rf.onclick=renderDevices;
  document.querySelectorAll('#app .ja-content [data-relay]').forEach(b=>b.onclick=async()=>{
    const all=document.querySelectorAll('#app .ja-content [data-device="'+CSS.escape(b.dataset.device)+'"]');
    all.forEach(x=>x.disabled=true);
    try{
      await postJson('/casa/api/iot_dashboard.php',{acao:'relay_state',device_id:b.dataset.device,relay_on:b.dataset.relay==='1'});
      await renderDevices();
      setTimeout(()=>{ if(document.getElementById('relay-refresh')) renderDevices(); },4000);
    }catch(e){
      alert(e.message||'Falha ao acionar o relé.');
      all.forEach(x=>x.disabled=false);
    }
  });
}

async function renderSensors(){
  loading('Sensores & telemetria');
  try {
    let all = [];
    try {
      const j = await crud('sensores_telemetria', 'listar', '&limite=50');
      if (j && Array.isArray(j.dados)) all = j.dados;
    } catch(errCrud) {
      console.warn('Falha ao consultar sensores_telemetria:', errCrud);
    }

    // Se sensores_telemetria nao tiver registros, busca de iot_leituras como fallback
    if (!all.length) {
      try {
        const jEnv = await crud('iot_leituras', 'listar', '&limite=50');
        if (jEnv && Array.isArray(jEnv.dados) && jEnv.dados.length) {
          all = jEnv.dados.map(item => ({
            id: item.id,
            sensor_nome: (item.tipo_sensor || 'Sensor IoT').toUpperCase(),
            valor_numerico: item.temperatura_c != null ? item.temperatura_c : (item.umidade_pct != null ? item.umidade_pct : item.rssi),
            unidade: item.temperatura_c != null ? '°C' : (item.umidade_pct != null ? '%' : (item.rssi != null ? 'dBm' : '')),
            data_hora: item.data_hora,
            detalhes: item.temperatura_c != null && item.umidade_pct != null ? (item.temperatura_c + '°C • ' + item.umidade_pct + '% UR') : ''
          }));
        }
      } catch(eEnv) {}
    }

    const p = paginate('sensors', all, 12);
    const summary = '<p>' + esc(all.length) + ' leitura(s) de sensores registradas • Exibindo página ' + p.page + ' de ' + p.pages + '</p>';

    const body = all.length ? 
      cards(p.slice, s => '<article class="ja-native-card metric" style="position:relative;">' +
        '<div style="position:absolute;top:10px;right:10px;"><span class="ja-state ok" style="font-size:0.7rem;padding:2px 6px;">ATIVO</span></div>' +
        '<h3>' + esc(s.sensor_nome || 'Sensor') + '</h3>' +
        '<strong style="font-size:1.6rem;color:#00e5ff;font-family:monospace;display:block;margin:6px 0;">' + esc(s.valor_numerico != null ? s.valor_numerico : '—') + ' ' + esc(s.unidade || '') + '</strong>' +
        (s.detalhes ? '<div style="font-size:0.8rem;color:#a5f3fc;margin-bottom:4px;">' + esc(s.detalhes) + '</div>' : '') +
        '<p style="opacity:0.75;font-size:0.75rem;margin:0;">Leitura: ' + esc(s.data_hora || 'Recente') + '</p>' +
      '</article>') + pager('sensors', p) :
      '<div class="ja-empty">Nenhuma leitura de sensor registrada ainda no sistema.<br><br>' +
      'Sensores IoT (temperatura, umidade, presença, luminosidade, DHT22/ESP32) alimentarão este painel automaticamente via telemetria.' +
      '<div style="margin-top:15px;"><button type="button" id="sensors-add-mock" class="ja-mini primary" style="cursor:pointer;padding:6px 14px;font-weight:bold;">+ REGISTRAR LEITURA DE TESTE</button></div>' +
      '</div>';

    moduleShell('Sensores & telemetria', summary + body, '<button type="button" id="sensors-refresh" class="ja-mini">Atualizar</button>');
    bindPager('sensors', p, renderSensors);

    const btnRefresh = document.getElementById('sensors-refresh');
    if (btnRefresh) btnRefresh.onclick = renderSensors;

    const btnMock = document.getElementById('sensors-add-mock');
    if (btnMock) {
      btnMock.onclick = async () => {
        btnMock.disabled = true;
        btnMock.textContent = 'Registrando...';
        try {
          await crud('sensores_telemetria', 'criar', '', {
            sensor_nome: 'DHT22 Sala',
            valor_numerico: 24.5,
            unidade: '°C',
            raw_data: JSON.stringify({temperatura: 24.5, umidade: 62.0, status: 'ok'})
          });
          await crud('sensores_telemetria', 'criar', '', {
            sensor_nome: 'Umidade Sala',
            valor_numerico: 62.0,
            unidade: '%',
            raw_data: JSON.stringify({umidade: 62.0})
          });
          renderSensors();
        } catch(err) {
          alert('Erro ao registrar leitura: ' + (err.message || String(err)));
          btnMock.disabled = false;
          btnMock.textContent = '+ REGISTRAR LEITURA DE TESTE';
        }
      };
    }
  } catch(e) {
    moduleShell('Sensores & telemetria', '<div class="ja-empty">' + esc(e.message || 'Falha ao carregar sensores.') + '</div>', '<button type="button" id="sensors-retry" class="ja-mini">Tentar novamente</button>');
    const btnRetry = document.getElementById('sensors-retry');
    if (btnRetry) btnRetry.onclick = renderSensors;
  }
}


function telemetryDateInputValue(d){
  const pad=n=>String(n).padStart(2,'0');
  return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes());
}

function openTelemetryChatModal(question){
  document.getElementById('ja-telemetry-chat-modal')?.remove();
  const back=document.createElement('div');
  back.id='ja-telemetry-chat-modal';
  back.className='ja-ai-chat-backdrop';
  back.innerHTML=
    '<section class="ja-ai-chat-modal" role="dialog" aria-modal="true">'+
      '<header><div><strong>COMPUTER · TELEMETRIA</strong><span>Análise em andamento</span></div><button type="button" data-close>FECHAR</button></header>'+
      '<div class="ja-ai-chat-body" id="ja-ai-chat-body">'+
        '<div class="ja-ai-msg user"><b>Você</b><div>'+esc(question)+'</div></div>'+
        '<div class="ja-ai-msg assistant pending" id="ja-ai-msg-assistant"><b>COMPUTER</b><div>Analisando sua pergunta...</div></div>'+
      '</div>'+
      '<aside class="ja-ai-task-panel"><strong>EXECUÇÃO</strong><div id="ja-ai-task-list"><div class="ja-ai-task pending">Criando tarefa principal...</div></div></aside>'+
    '</section>';
  document.body.appendChild(back);
  const close=()=>back.remove();
  back.querySelector('[data-close]').onclick=close;
  back.addEventListener('click',e=>{if(e.target===back)close();});
  return back;
}
function updateTelemetryChatModal(modal,result,errorText){
  if(!modal)return;
  const msg=modal.querySelector('#ja-ai-msg-assistant');
  const tasks=modal.querySelector('#ja-ai-task-list');
  const status=modal.querySelector('header span');
  if(errorText){
    if(msg){msg.className='ja-ai-msg assistant error';msg.querySelector('div').textContent=errorText;}
    if(status)status.textContent='Erro na execução';
    if(tasks)tasks.innerHTML='<div class="ja-ai-task error">A tarefa não pôde ser concluída.</div>';
    return;
  }
  if(msg){
    msg.className='ja-ai-msg assistant';
    msg.querySelector('div').textContent=(result&&result.resposta)?result.resposta:'Sem resposta.';
  }
  if(status)status.textContent='Concluído';
  if(tasks){
    const arr=(result&&Array.isArray(result.tarefas_execucao))?result.tarefas_execucao:[];
    tasks.innerHTML=arr.length?arr.map(t=>
      '<div class="ja-ai-task '+((t.status||'').match(/CONCL/i)?'ok':((t.status||'').match(/ERRO/i)?'error':'pending'))+'">'+
      '<span>#'+esc(t.ordem||'')+'</span><b>'+esc(t.titulo||'Tarefa')+'</b><em>'+esc(t.status||'')+'</em></div>'
    ).join(''):'<div class="ja-ai-task ok">Resposta concluída.</div>';
  }
}

async function renderOperationalTelemetry(page=1){
  loading('Telemetria operacional');
  const state=moduleState.telemetryOps||(moduleState.telemetryOps={});
  if(!state.ini){
    const fim=new Date(), ini=new Date(fim.getTime()-24*60*60*1000);
    state.ini=telemetryDateInputValue(ini);
    state.fim=telemetryDateInputValue(fim);
    state.origem='';
    state.busca='';
    state.aiQuestion='';
    state.aiAnswer='';
    state.aiSql='';
  }

  const qs=new URLSearchParams({
    inicio:state.ini||'',
    fim:state.fim||'',
    origem:state.origem||'',
    busca:state.busca||'',
    pagina:String(page),
    limite:'20'
  });

  const j=await getJson('/casa/api/telemetria_operacional.php?'+qs.toString());
  const rows=j.dados||[];
  const pages=Math.max(1,Number(j.paginas||1));

  const metrics=
    '<div class="ja-telemetry-metrics">'+
      '<div><span>EVENTOS</span><strong>'+esc(j.total??rows.length)+'</strong></div>'+
      '<div><span>PÁGINA</span><strong>'+page+' / '+pages+'</strong></div>'+
      '<div class="period"><span>PERÍODO</span><strong>'+esc((state.ini||'').replace('T',' ')+' → '+(state.fim||'').replace('T',' '))+'</strong></div>'+
    '</div>';

  const filters=
    '<div class="ja-telemetry-filters">'+
      '<label><span>INÍCIO</span><input id="tel-ini" type="datetime-local" value="'+attr(state.ini)+'"></label>'+
      '<label><span>FIM</span><input id="tel-fim" type="datetime-local" value="'+attr(state.fim)+'"></label>'+
      '<label><span>ORIGEM</span><input id="tel-origem" value="'+attr(state.origem)+'" placeholder="web, COMPUTER..."></label>'+
      '<label class="search"><span>OPERAÇÃO / TEXTO</span><input id="tel-busca" value="'+attr(state.busca)+'" placeholder="comando, resposta, ação..."></label>'+
      '<button id="tel-filtrar">FILTRAR</button>'+
    '</div>';

  const aiPanel=
    '<section class="ja-telemetry-ai">'+
      '<div class="ja-telemetry-ai-head">'+
        '<strong>ANÁLISE POR IA</strong>'+
        '<span>Somente SELECT · tabela telemetria_operacional</span>'+
      '</div>'+
      '<div class="ja-telemetry-ai-row">'+
        '<input id="tel-ai-q" value="'+attr(state.aiQuestion||'')+'" placeholder="Ex.: Quais falhas ocorreram hoje e de quais IPs vieram?">'+
        '<button id="tel-ai-ask">PERGUNTAR À IA</button>'+
        '<button id="tel-ai-auto">ANALISAR PERÍODO</button>'+
      '</div>'+
      '<div id="tel-ai-answer" class="ja-telemetry-ai-answer">'+esc(state.aiAnswer||'')+'</div>'+
      '<details id="tel-ai-details" '+(state.aiSql?'open':'')+'>'+
        '<summary>SQL gerado</summary>'+
        '<pre id="tel-ai-sql">'+esc(state.aiSql||'')+'</pre>'+
      '</details>'+
    '</section>';

  const list=
    '<div class="ja-telemetry-list">'+
      (rows.length?rows.map(r=>
        '<article class="ja-telemetry-event">'+
          '<header><strong>'+esc(r.data_hora||'')+'</strong><span class="ja-state '+((r.status||'').match(/SUCESS|OK|CONCL/i)?'ok':'')+'">'+esc(r.status||'—')+'</span></header>'+
          '<dl>'+
            '<dt>Origem</dt><dd>'+esc(r.origem||'—')+'</dd>'+
            '<dt>Canal</dt><dd>'+esc(r.canal||r.fonte||'—')+'</dd>'+
            '<dt>IP cliente</dt><dd>'+esc(r.ip_cliente||'—')+'</dd>'+
            '<dt>Operação</dt><dd>'+esc(r.operacao||'—')+'</dd>'+
            '<dt>Solicitado</dt><dd class="wide">'+esc(r.solicitacao||'—')+'</dd>'+
            '<dt>Resposta IA</dt><dd class="wide">'+esc(r.resposta_ia||'—')+'</dd>'+
            '<dt>O que foi feito</dt><dd class="wide">'+esc(r.acao_executada||r.resultado||'—')+'</dd>'+
            '<dt>Modelo</dt><dd>'+esc(r.modelo||'—')+'</dd>'+
            '<dt>Duração</dt><dd>'+esc(r.duracao_ms!=null?(r.duracao_ms+' ms'):'—')+'</dd>'+
          '</dl>'+
        '</article>'
      ).join(''):'<div class="ja-telemetry-empty">Nenhum evento encontrado neste período.</div>')+
    '</div>';

  const nav=
    '<div class="ja-telemetry-pages">'+
      '<button id="tel-prev" '+(page<=1?'disabled':'')+'>‹ ANTERIOR</button>'+
      '<span>'+page+' / '+pages+'</span>'+
      '<button id="tel-next" '+(page>=pages?'disabled':'')+'>PRÓXIMA ›</button>'+
    '</div>';

  moduleShell(
    'Telemetria operacional',
    '<div class="ja-telemetry-layout">'+metrics+filters+aiPanel+list+nav+'</div>'
  );

  document.getElementById('tel-filtrar').onclick=()=>{
    state.ini=document.getElementById('tel-ini').value;
    state.fim=document.getElementById('tel-fim').value;
    state.origem=document.getElementById('tel-origem').value.trim();
    state.busca=document.getElementById('tel-busca').value.trim();
    renderOperationalTelemetry(1);
  };

  document.getElementById('tel-busca').onkeydown=e=>{
    if(e.key==='Enter')document.getElementById('tel-filtrar').click();
  };

  const runTelemetryAI=async(autoMode)=>{
    const answer=document.getElementById('tel-ai-answer');
    const sqlBox=document.getElementById('tel-ai-sql');
    const details=document.getElementById('tel-ai-details');
    const askBtn=document.getElementById('tel-ai-ask');
    const autoBtn=document.getElementById('tel-ai-auto');
    const qInput=document.getElementById('tel-ai-q');

    const question=autoMode
      ? 'Analise este período da telemetria. Identifique falhas, operações mais frequentes, origens, IPs externos relevantes, respostas da IA, ações executadas, tempos anormais e padrões que mereçam atenção.'
      : qInput.value.trim();

    if(!question){
      answer.textContent='Digite uma pergunta sobre a telemetria.';
      answer.className='ja-telemetry-ai-answer error';
      return;
    }

    if(!autoMode) state.aiQuestion=question;
    const chatModal=openTelemetryChatModal(question);
    answer.textContent='Analisando a telemetria...';
    answer.className='ja-telemetry-ai-answer pending';
    askBtn.disabled=true;
    autoBtn.disabled=true;

    try{
      const r=await postJson('/casa/api/telemetria_ia.php',{
        pergunta:question,
        inicio:state.ini||'',
        fim:state.fim||''
      });
      updateTelemetryChatModal(chatModal,r,null);
      state.aiAnswer=r.resposta||'Sem resposta.';
      state.aiSql=r.sql||'';
      answer.textContent=state.aiAnswer;
      answer.className='ja-telemetry-ai-answer ok';
      sqlBox.textContent=state.aiSql;
      if(state.aiSql) details.open=true;
    }catch(e){
      updateTelemetryChatModal(chatModal,null,e.message||'Falha ao analisar a telemetria.');
      state.aiAnswer='';
      state.aiSql='';
      answer.textContent=e.message||'Falha ao analisar a telemetria.';
      answer.className='ja-telemetry-ai-answer error';
      sqlBox.textContent='';
    }finally{
      askBtn.disabled=false;
      autoBtn.disabled=false;
    }
  };

  document.getElementById('tel-ai-ask').onclick=()=>runTelemetryAI(false);
  document.getElementById('tel-ai-auto').onclick=()=>runTelemetryAI(true);
  document.getElementById('tel-ai-q').onkeydown=e=>{
    if(e.key==='Enter')runTelemetryAI(false);
  };

  document.getElementById('tel-prev').onclick=()=>renderOperationalTelemetry(Math.max(1,page-1));
  document.getElementById('tel-next').onclick=()=>renderOperationalTelemetry(Math.min(pages,page+1));
}

function openNewNodeModal(){
  document.getElementById('ja-node-new-modal')?.remove();
  const modal=document.createElement('div');
  modal.id='ja-node-new-modal';
  modal.className='ja-schedule-backdrop';
  modal.innerHTML=
    '<section class="ja-schedule-modal" style="width:min(580px,96vw);" role="dialog" aria-modal="true">'+
      '<header><strong>CADASTRAR NOVO NÓ DO CLUSTER</strong><button type="button" data-close>FECHAR</button></header>'+
      '<div class="ja-schedule-form">'+
        '<label class="wide"><span>Identificador (Device ID)</span><input id="node-new-devid" placeholder="Ex.: cluster-rpi4-hub (gerado automaticamente se vazio)"></label>'+
        '<label class="wide"><span>Nome de Exibição *</span><input id="node-new-nome" placeholder="Ex.: Raspberry Pi 4B (Hub Principal)"></label>'+
        '<label><span>Endereço IP</span><input id="node-new-ip" placeholder="Ex.: 192.168.2.14"></label>'+
        '<label><span>Hostname</span><input id="node-new-hostname" placeholder="Ex.: rpi4-hub"></label>'+
        '<label class="wide"><span>Função / Papel</span><input id="node-new-papel" placeholder="Ex.: Gateway Automacao / Agente ARM"></label>'+
        '<div id="node-new-msg" class="ja-schedule-message"></div>'+
      '</div>'+
      '<footer><button type="button" data-save style="background:var(--ja-cyan, #38bdf8);color:#000;">CADASTRAR NÓ</button></footer>'+
    '</section>';
  document.body.appendChild(modal);

  const close=()=>modal.remove();
  modal.querySelector('[data-close]').onclick=close;
  modal.addEventListener('click',e=>{if(e.target===modal)close();});

  const btnSave=modal.querySelector('[data-save]');
  const msgBox=modal.querySelector('#node-new-msg');

  btnSave.onclick=async()=>{
    const devId=modal.querySelector('#node-new-devid').value.trim();
    const nome=modal.querySelector('#node-new-nome').value.trim();
    const ip=modal.querySelector('#node-new-ip').value.trim();
    const hostname=modal.querySelector('#node-new-hostname').value.trim();
    const papel=modal.querySelector('#node-new-papel').value.trim();

    if(!nome){
      msgBox.className='ja-schedule-message error';
      msgBox.textContent='O nome do nó é obrigatório.';
      return;
    }

    btnSave.disabled=true;
    btnSave.textContent='CADASTRANDO...';
    msgBox.className='ja-schedule-message';
    msgBox.textContent='';

    try{
      const payload={
        acao: 'criar',
        device_id: devId,
        nome: nome,
        ip_address: ip,
        hostname: hostname,
        papel: papel
      };
      const res=await postJson('/casa/api/arm_nodes.php', payload);
      if(res && res.status==='ok'){
        msgBox.className='ja-schedule-message ok';
        msgBox.style.color='#4ade80';
        msgBox.textContent='Nó cadastrado com sucesso!';
        setTimeout(()=>{
          close();
          renderNodes();
        }, 800);
      }else{
        throw new Error(res?.mensagem||'Erro ao cadastrar nó.');
      }
    }catch(err){
      msgBox.className='ja-schedule-message error';
      msgBox.textContent=err.message||'Falha ao cadastrar nó.';
      btnSave.disabled=false;
      btnSave.textContent='CADASTRAR NÓ';
    }
  };
}

function openNodeEditor(node){
  document.getElementById('ja-node-edit-modal')?.remove();
  const modal=document.createElement('div');
  modal.id='ja-node-edit-modal';
  modal.className='ja-schedule-backdrop';
  modal.innerHTML=
    '<section class="ja-schedule-modal" style="width:min(580px,96vw);" role="dialog" aria-modal="true">'+
      '<header><strong>EDITAR NÓ DO CLUSTER</strong><button type="button" data-close>FECHAR</button></header>'+
      '<div class="ja-schedule-form">'+
        '<label class="wide"><span>Identificador (Device ID)</span><input id="node-edit-devid" value="'+attr(node.device_id||'')+'" readonly style="opacity:0.7;cursor:not-allowed;background:#181818;"></label>'+
        '<label class="wide"><span>Nome de Exibição</span><input id="node-edit-nome" value="'+attr(node.nome||'')+'" placeholder="Ex.: Raspberry Pi 4B (Hub Principal)"></label>'+
        '<label><span>Endereço IP</span><input id="node-edit-ip" value="'+attr(node.ip_address||'')+'" placeholder="Ex.: 192.168.2.14"></label>'+
        '<label><span>Hostname</span><input id="node-edit-hostname" value="'+attr(node.hostname||'')+'" placeholder="Ex.: cubieboard"></label>'+
        '<label class="wide"><span>Função / Papel</span><input id="node-edit-papel" value="'+attr(node.papel||'')+'" placeholder="Ex.: Gateway Automacao / Serial"></label>'+
        '<div id="node-edit-msg" class="ja-schedule-message"></div>'+
      '</div>'+
      '<footer>'+
        '<button type="button" data-del style="background:#ef4444;color:#fff;margin-right:auto;border:none;border-radius:4px;padding:6px 12px;font-size:0.8rem;font-weight:bold;cursor:pointer;">EXCLUIR NÓ</button>'+
        '<button type="button" data-save style="background:var(--ja-cyan, #38bdf8);color:#000;">SALVAR ALTERAÇÕES</button>'+
      '</footer>'+
    '</section>';
  document.body.appendChild(modal);

  const close=()=>modal.remove();
  modal.querySelector('[data-close]').onclick=close;
  modal.addEventListener('click',e=>{if(e.target===modal)close();});

  const btnSave=modal.querySelector('[data-save]');
  const btnDel=modal.querySelector('[data-del]');
  const msgBox=modal.querySelector('#node-edit-msg');

  if(btnDel){
    btnDel.onclick=async()=>{
      if(!confirm('Deseja realmente excluir o nó "'+(node.nome||node.device_id)+'" do cluster?\n\nEsta ação removerá o nó permanentemente do cluster e do banco de dados.')) return;
      btnDel.disabled=true;
      btnDel.textContent='EXCLUINDO...';
      try{
        const res=await postJson('/casa/api/arm_nodes.php', {
          acao: 'excluir',
          device_id: node.device_id||'',
          id: node.id||''
        });
        if(res && res.status==='ok'){
          msgBox.className='ja-schedule-message ok';
          msgBox.style.color='#4ade80';
          msgBox.textContent='Nó excluído com sucesso!';
          setTimeout(()=>{
            close();
            renderNodes();
          }, 600);
        }else{
          throw new Error(res?.mensagem||'Erro ao excluir nó.');
        }
      }catch(err){
        msgBox.className='ja-schedule-message error';
        msgBox.textContent=err.message||'Falha ao excluir nó.';
        btnDel.disabled=false;
        btnDel.textContent='EXCLUIR NÓ';
      }
    };
  }

  btnSave.onclick=async()=>{
    const nome=modal.querySelector('#node-edit-nome').value.trim();
    const ip=modal.querySelector('#node-edit-ip').value.trim();
    const hostname=modal.querySelector('#node-edit-hostname').value.trim();
    const papel=modal.querySelector('#node-edit-papel').value.trim();

    if(!nome){
      msgBox.className='ja-schedule-message error';
      msgBox.textContent='O nome do nó não pode estar vazio.';
      return;
    }

    btnSave.disabled=true;
    btnSave.textContent='SALVANDO...';
    msgBox.className='ja-schedule-message';
    msgBox.textContent='';

    try{
      const payload={
        device_id: node.device_id||'',
        id: node.id||'',
        nome: nome,
        ip_address: ip,
        hostname: hostname,
        papel: papel
      };
      const res=await postJson('/casa/api/arm_nodes.php', payload);
      if(res && res.status==='ok'){
        msgBox.className='ja-schedule-message ok';
        msgBox.style.color='#4ade80';
        msgBox.textContent='Alterações salvas com sucesso!';
        setTimeout(()=>{
          close();
          renderNodes();
        }, 800);
      }else{
        throw new Error(res?.mensagem||'Erro ao salvar nó.');
      }
    }catch(err){
      msgBox.className='ja-schedule-message error';
      msgBox.textContent=err.message||'Falha ao salvar.';
      btnSave.disabled=false;
      btnSave.textContent='SALVAR ALTERAÇÕES';
    }
  };
}

function openNodeServicesModal(node, catalog){
  document.getElementById('ja-node-services-modal')?.remove();
  const assignedSet = new Set(node.assigned_services || ['casa-cluster-site', 'casa-node-agent', 'ssh']);
  const svcList = (catalog && catalog.length) ? catalog : [
    {id:'casa-cluster-site', label:'Portal Web do Cluster (:8080)', protected:true, exclusive:false, entrypoint:'/opt/casa-cluster-site/server.py', port:8080, purpose:'Interface web local e API REST de telemetria em tempo real e controle remoto de daemons deste servidor.', impact_when_stopped:'SERVIÇO PROTEGIDO: Não pode ser desativado.'},
    {id:'casa-node-agent', label:'Agente ARM do Control Plane (:8098)', protected:false, exclusive:false, entrypoint:'/opt/casa-node-agent/casa-node-agent.py', port:8098, purpose:'Daemon cliente do Control Plane CASA/1.0: envia heartbeat a cada 20s e executa comandos remotos de GPIO, Relés e Serial/RS485.', impact_when_stopped:'O servidor passará a aparecer como OFFLINE no site principal.'},
    {id:'ssh', label:'Servidor OpenSSH (:22)', protected:false, exclusive:false, entrypoint:'/usr/sbin/sshd', port:22, purpose:'Acesso seguro de terminal remoto (SSH) para administração Linux e deploy.', impact_when_stopped:'Bloqueia conexões de terminal SSH externas neste servidor.'},
    {id:'casa-tts', label:'Síntese Neural de Voz TTS (:8097)', protected:false, exclusive:true, entrypoint:'/home/mmm/servicos/tts/server_tts.py', port:8097, purpose:'Motor de síntese de voz neural que converte textos e respostas do Jarvis em áudio falado.', impact_when_stopped:'A casa e o assistente Jarvis ficam mudos.'},
    {id:'jarvis-web-agent', label:'Agente de Pesquisa Web IA (:8099)', protected:false, exclusive:true, entrypoint:'/opt/jarvis-web-agent/web_agent.py', port:8099, purpose:'Daemon de busca na internet, consulta de notícias, clima e contexto externo para a IA Jarvis.', impact_when_stopped:'O Jarvis perde a capacidade de consultar informações em tempo real na internet.'},
    {id:'espcam_daemon', label:'Visão Computacional & ESP32-CAM (:8088)', protected:false, exclusive:true, entrypoint:'/home/mmm/servicos/espcam/espcam_daemon.py', port:8088, purpose:'Captura quadros das câmeras ESP32-CAM da residência, detecta presença e encaminha imagens para IA.', impact_when_stopped:'Interrompe o monitoramento das câmeras ESP32-CAM e detecção visual.'},
    {id:'casa-ssh-agent', label:'Controlador SSH da Malha (:8095)', protected:false, exclusive:true, entrypoint:'/opt/casa/ssh-agent/casa-ssh-agent.py', port:8095, purpose:'Gateway central da malha SSH para diagnósticos e comandos remotos autenticados entre os nós ARM.', impact_when_stopped:'Desativa a ponte central de gerenciamento SSH entre os servidores.'},
    {id:'casa-scheduler', label:'Agendador Residencial (Scheduler)', protected:false, exclusive:true, entrypoint:'/opt/casa-scheduler/casa-scheduler.py', port:null, purpose:'Motor cronológico da casa: avalia regras agendadas (horários de luzes, relés, cenas e avisos) e dispara as ações.', impact_when_stopped:'Nenhuma rotina agendada por horário ou cena automática será disparada.'},
    {id:'casa-tunnel', label:'Conectividade & Túnel Nuvem', protected:false, exclusive:true, entrypoint:'/opt/casa-tunnel/casa-tunnel.py', port:null, purpose:'Mantém o túnel reverso e a ponte segura entre a rede interna da casa e o servidor em nuvem.', impact_when_stopped:'A nuvem perde acesso direto por túnel aos serviços internos da LAN.'},
    {id:'casa-runpod-agent', label:'Agente RunPod & GPU Remota (:5005)', protected:false, exclusive:true, entrypoint:'/opt/casa/servicos/runpod-agent/casa-runpod-agent.py', port:5005, purpose:'Gerencia sob demanda instâncias de GPU na nuvem (RunPod) para tarefas pesadas de IA.', impact_when_stopped:'Desativa o provisionamento automático de GPUs remotas no RunPod.'},
    {id:'mariadb', label:'Banco MariaDB / MySQL (maurinsoftdb)', protected:false, exclusive:true, entrypoint:'/usr/sbin/mariadbd', port:3306, purpose:'Servidor de banco de dados relacional que hospeda o banco central da casa (maurinsoftdb).', impact_when_stopped:'Se parado no servidor de banco (.15), interrompe as consultas SQL locais.'}
  ];

  const rowsHtml = svcList.map(s => {
    const checked = assignedSet.has(s.id) || s.protected;
    const dis = s.protected ? 'disabled' : '';
    const badge = s.protected
      ? '<span style="background:rgba(56,189,248,0.18);color:#38bdf8;border:1px solid #38bdf8;padding:1px 6px;border-radius:4px;font-size:0.68rem;font-weight:bold;white-space:nowrap;">🔒 PROTEGIDO</span>'
      : (s.exclusive
          ? '<span style="background:rgba(245,158,11,0.15);color:#fbbf24;border:1px solid rgba(245,158,11,0.5);padding:1px 6px;border-radius:4px;font-size:0.68rem;white-space:nowrap;">EXCLUSIVO NO CLUSTER</span>'
          : '<span style="background:rgba(148,163,184,0.15);color:#cbd5e1;padding:1px 6px;border-radius:4px;font-size:0.68rem;white-space:nowrap;">BASE DO NÓ</span>');
    return '<label style="display:flex;flex-direction:column;gap:5px;padding:10px 12px;background:rgba(15,23,42,0.82);border:1px solid #1e293b;border-radius:6px;cursor:'+(s.protected?'not-allowed':'pointer')+';">'+
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">'+
        '<span style="display:flex;align-items:center;gap:8px;font-size:0.86rem;color:#f8fafc;">'+
          '<input type="checkbox" data-svc-check="'+attr(s.id)+'" '+(checked?'checked':'')+' '+dis+' style="width:16px;height:16px;">'+
          '<span><strong>'+esc(s.label)+'</strong> <code style="color:#38bdf8;font-size:0.75rem;">('+esc(s.id)+')</code></span>'+
        '</span>'+
        badge+
      '</div>'+
      (s.purpose ? '<div style="padding-left:24px;font-size:0.76rem;color:#cbd5e1;line-height:1.38;"><b>Finalidade:</b> '+esc(s.purpose)+'</div>' : '')+
      (s.impact_when_stopped ? '<div style="padding-left:24px;font-size:0.72rem;color:#fbbf24;line-height:1.35;"><b>Impacto se desativado:</b> '+esc(s.impact_when_stopped)+'</div>' : '')+
      (s.entrypoint ? '<div style="padding-left:24px;font-size:0.7rem;color:#64748b;font-family:monospace;">Daemon: '+esc(s.entrypoint)+(s.port?' · Porta :'+esc(String(s.port)):'')+'</div>' : '')+
    '</label>';
  }).join('');

  const modal=document.createElement('div');
  modal.id='ja-node-services-modal';
  modal.className='ja-schedule-backdrop';
  modal.innerHTML=
    '<section class="ja-schedule-modal" style="width:min(660px,96vw);" role="dialog" aria-modal="true">'+
      '<header><strong>DEFINIR QUEM EXECUTA O QUÊ · '+esc(node.nome||node.device_id)+' ('+esc(node.ip_address||'—')+')</strong><button type="button" data-close>FECHAR</button></header>'+
      '<div class="ja-schedule-form">'+
        '<label class="wide"><span>Papel / Função Especializada deste Servidor</span><input id="node-svc-papel" value="'+attr(node.papel||'')+'" placeholder="Ex.: Nó de IA, Voz Neural TTS & Visão"></label>'+
        '<div class="wide" style="display:flex;flex-direction:column;gap:6px;max-height:52vh;overflow-y:auto;padding-right:4px;">'+
          '<small style="color:#94a3b8;margin-bottom:4px;">Marque os serviços que este servidor deve executar. Serviços marcados como <b>EXCLUSIVO NO CLUSTER</b> serão automaticamente desativados nos demais nós para evitar redundância. O serviço web (<code>casa-cluster-site</code>) é protegido.</small>'+
          rowsHtml+
        '</div>'+
        '<div id="node-svc-msg" class="ja-schedule-message"></div>'+
      '</div>'+
      '<footer>'+
        '<button type="button" data-save style="background:var(--ja-cyan, #38bdf8);color:#000;font-weight:900;">APLICAR DISTRIBUIÇÃO NESTE NÓ</button>'+
      '</footer>'+
    '</section>';
  document.body.appendChild(modal);

  const close=()=>modal.remove();
  modal.querySelector('[data-close]').onclick=close;
  modal.addEventListener('click',e=>{if(e.target===modal)close();});

  const btnSave=modal.querySelector('[data-save]');
  const msgBox=modal.querySelector('#node-svc-msg');

  btnSave.onclick=async()=>{
    const papel=modal.querySelector('#node-svc-papel').value.trim();
    const selected=[];
    modal.querySelectorAll('[data-svc-check]').forEach(chk=>{
      if(chk.checked) selected.push(chk.getAttribute('data-svc-check'));
    });

    btnSave.disabled=true;
    btnSave.textContent='APLICANDO NO CLUSTER...';
    msgBox.className='ja-schedule-message';
    msgBox.textContent='';

    try{
      const res=await postJson('/casa/api/arm_nodes.php', {
        acao: 'atribuir_servicos',
        device_id: node.device_id||'',
        id: node.id||'',
        ip_address: node.ip_address||'',
        papel: papel,
        assigned_services: selected
      });
      if(res && res.status==='ok'){
        msgBox.className='ja-schedule-message ok';
        msgBox.style.color='#4ade80';
        msgBox.textContent=res.mensagem||'Serviços atribuídos e sincronizados com sucesso!';
        setTimeout(()=>{
          close();
          renderNodes();
        }, 700);
      }else{
        throw new Error(res?.mensagem||'Erro ao atribuir serviços.');
      }
    }catch(err){
      msgBox.className='ja-schedule-message error';
      msgBox.textContent=err.message||'Falha ao salvar distribuição de serviços.';
      btnSave.disabled=false;
      btnSave.textContent='APLICAR DISTRIBUIÇÃO NESTE NÓ';
    }
  };
}

async function renderNodes(){
  loading(typeof uiT==='function'?uiT('Clusters e agentes Linux ARM'):'Clusters e agentes Linux ARM');
  try{
    const j=await getJson('/casa/api/arm_nodes.php');
    const all=j.nodes||[];
    const catalog=j.service_catalog||[];
    const states={
      online:typeof uiT==='function'?uiT('ONLINE'):'ONLINE',
      offline:typeof uiT==='function'?uiT('SEM CONTATO RECENTE'):'SEM CONTATO RECENTE',
      registered:typeof uiT==='function'?uiT('AGUARDANDO CONTATO'):'AGUARDANDO CONTATO',
      revoked:typeof uiT==='function'?uiT('REVOGADO'):'REVOGADO'
    };

    // Se houver parâmetro ?node= na URL e nenhum nó selecionado ainda, seleciona-o
    if(!renderNodes.selectedNodeId && typeof window !== 'undefined' && window.location && typeof URLSearchParams !== 'undefined'){
      try{
        const uParams=new URLSearchParams(window.location.search);
        const pNode=uParams.get('node');
        if(pNode) renderNodes.selectedNodeId = pNode;
      }catch(_e){}
    }

    const selectedId = renderNodes.selectedNodeId || null;
    let selectedNode = null;
    let selectedIdx = -1;
    if(selectedId){
      selectedIdx = all.findIndex(n => (n.device_id && n.device_id === selectedId) || String(n.id) === String(selectedId));
      if(selectedIdx >= 0) selectedNode = all[selectedIdx];
      else renderNodes.selectedNodeId = null;
    }

    // =========================================================================
    // ETAPA 2 DE 2: CLUSTER ABERTO / SERVIÇOS EM EXECUÇÃO NO NÓ SELECIONADO
    // =========================================================================
    if(selectedNode){
      const svcs = selectedNode.services_detail || [];
      const activeCount = svcs.filter(s => s.active).length;

      const navHeader =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;padding:10px 14px;background:rgba(2,12,24,0.88);border:1px solid #24516b;border-radius:8px;">'+
          '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">'+
            '<button type="button" id="nodes-back-btn" class="ja-mini" style="font-weight:bold;background:#1e293b;color:#f8fafc;border:1px solid #475569;cursor:pointer;padding:6px 14px;border-radius:5px;">← '+esc(typeof uiT==='function'?uiT('VOLTAR PARA LISTA DE CLUSTERS'):'VOLTAR PARA LISTA DE CLUSTERS')+'</button>'+
            '<span style="color:#64748b;">|</span>'+
            '<label style="font-size:0.8rem;color:#94a3b8;">'+esc(typeof uiT==='function'?uiT('Alternar cluster:'):'Alternar cluster:')+'</label>'+
            '<select id="cluster-switch-select" style="background:#02070c;color:#f8fafc;border:1px solid #334155;border-radius:4px;padding:4px 8px;font-size:0.8rem;">'+
              all.map(n => {
                const sid = n.device_id || String(n.id);
                const sel = (sid === (selectedNode.device_id||String(selectedNode.id))) ? 'selected' : '';
                return '<option value="'+attr(sid)+'" '+sel+'>'+esc(n.nome)+' ('+esc(n.ip_address||'sem IP')+') ['+(n.online?'ONLINE':'OFFLINE')+']</option>';
              }).join('')+
            '</select>'+
          '</div>'+
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">'+
            '<button type="button" class="ja-node-svcs-btn" data-node-idx="'+attr(String(selectedIdx))+'" style="background:#a855f7;color:#fff;border:none;border-radius:4px;padding:5px 12px;font-size:0.75rem;font-weight:bold;cursor:pointer;" title="Definir quais serviços este nó executa">⚙ '+esc(typeof uiT==='function'?uiT('ESCOLHER SERVIÇOS ATRIBUÍDOS'):'ESCOLHER SERVIÇOS ATRIBUÍDOS')+'</button>'+
            '<button type="button" class="ja-node-edit-btn" data-node-idx="'+attr(String(selectedIdx))+'" style="background:#38bdf8;color:#000;border:none;border-radius:4px;padding:5px 12px;font-size:0.75rem;font-weight:bold;cursor:pointer;" title="Editar informações do nó">'+esc(typeof uiT==='function'?uiT('EDITAR NÓ'):'EDITAR NÓ')+'</button>'+
            (selectedNode.online && (selectedNode.up_to_date === false) ? '<button type="button" class="ja-node-update-btn" data-node-idx="'+attr(String(selectedIdx))+'" style="background:#eab308;color:#000;border:none;border-radius:4px;padding:5px 12px;font-size:0.75rem;font-weight:900;cursor:pointer;" title="Atualizar versão do nó diretamente do Git">⚡ '+esc(typeof uiT==='function'?uiT('ATUALIZAR (GIT)'):'ATUALIZAR (GIT)')+'</button>' : '')+
          '</div>'+
        '</div>';

      const nodeSummaryCard =
        '<article class="ja-native-card" style="margin-bottom:16px;border:1px solid #24516b;background:rgba(15,23,42,0.85);position:relative;">'+
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px;margin-bottom:10px;">'+
            '<div>'+
              '<h3 style="margin:0;font-size:1.15rem;color:#f8fafc;">'+esc(selectedNode.nome)+'</h3>'+
              '<small style="color:#38bdf8;font-family:monospace;font-size:0.8rem;">ID: '+esc(selectedNode.device_id||'—')+' · Hostname: '+esc(selectedNode.hostname||'—')+'</small>'+
            '</div>'+
            '<span class="ja-state '+(selectedNode.online?'ok':'')+'">'+esc(states[selectedNode.status]||selectedNode.status)+'</span>'+
          '</div>'+
          '<dl>'+
            '<dt>'+esc(typeof uiT==='function'?uiT('Programa / função'):'Programa / função')+'</dt><dd><strong style="color:#f8fafc;">'+esc(selectedNode.papel||'—')+'</strong></dd>'+
            '<dt>'+esc(typeof uiT==='function'?uiT('Plataforma'):'Plataforma')+'</dt><dd>'+esc(selectedNode.platform||'—')+'</dd>'+
            '<dt>'+esc(typeof uiT==='function'?uiT('IP'):'IP')+'</dt><dd>'+esc(selectedNode.ip_address||'—')+'</dd>'+
            '<dt>'+esc(typeof uiT==='function'?uiT('CPU'):'CPU')+'</dt><dd>'+esc(selectedNode.cpu||'Não informada')+'</dd>'+
            '<dt>'+esc(typeof uiT==='function'?uiT('RAM'):'RAM')+'</dt><dd>'+esc(selectedNode.ram||'Não informada')+'</dd>'+
            '<dt>'+esc(typeof uiT==='function'?uiT('Versão Git do Cluster'):'Versão Git do Cluster')+'</dt><dd>'+
              (selectedNode.version?'<strong style="color:#00e5ff;font-family:monospace;">'+esc(selectedNode.version)+'</strong>':'Não informada')+
              (selectedNode.online ? (selectedNode.up_to_date ? ' <span style="color:#22c55e;font-size:0.75rem;font-weight:bold;">(✓ Cluster atualizado)</span>' : ' <span style="color:#eab308;font-size:0.75rem;font-weight:bold;">(⚠ Atualização disponível)</span>') : '')+
            '</dd>'+
            '<dt>'+esc(typeof uiT==='function'?uiT('Acesso SSH'):'Acesso SSH')+'</dt><dd><code style="background:#02070c;border:1px solid #24516b;padding:2px 7px;border-radius:4px;color:#00e5ff;font-family:monospace;font-size:0.85rem;user-select:all;">ssh mmm@'+esc(selectedNode.ip_address||'—')+'</code></dd>'+
            '<dt>'+esc(typeof uiT==='function'?uiT('Site do Cluster'):'Site do Cluster')+'</dt><dd>'+(selectedNode.ip_address?'<a href="http://'+esc(selectedNode.ip_address)+':8080/" target="_blank" style="display:inline-block;padding:3px 10px;background:#38bdf8;color:#000;border-radius:4px;text-decoration:none;font-weight:bold;font-size:0.8rem;">'+esc(typeof uiT==='function'?uiT('ABRIR PORTAL (:8080)'):'ABRIR PORTAL (:8080)')+'</a>':'—')+'</dd>'+
          '</dl>'+
        '</article>';

      const servicesSection =
        '<section class="ja-native-card" style="border:1px solid #24516b;background:rgba(2,12,24,0.92);padding:16px;">'+
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px;border-bottom:1px solid #1e293b;padding-bottom:10px;">'+
            '<div>'+
              '<h3 style="margin:0;color:#38bdf8;font-size:1.02rem;">⚡ SERVIÇOS EM EXECUÇÃO NO CLUSTER: '+esc(selectedNode.nome)+'</h3>'+
              '<small style="color:#94a3b8;font-size:0.76rem;">Daemons e serviços atribuídos a este nó ('+esc(selectedNode.ip_address||'sem IP')+'). Controle o ciclo de vida individualmente.</small>'+
            '</div>'+
            '<div style="display:flex;align-items:center;gap:8px;">'+
              '<span style="background:rgba(34,197,94,0.15);border:1px solid #22c55e;color:#22c55e;padding:3px 10px;border-radius:999px;font-size:0.75rem;font-weight:bold;">'+esc(activeCount)+' ATIVO(S) DE '+esc(svcs.length)+' ATRIBUÍDO(S)</span>'+
            '</div>'+
          '</div>'+
          (svcs.length ? (
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:12px;">'+
              svcs.map(s => {
                const isAct = !!s.active;
                const stColor = isAct ? '#22c55e' : '#f87171';
                const stText = isAct ? (typeof uiT==='function'?uiT('ATIVO'):'ATIVO') : (typeof uiT==='function'?uiT('INATIVO'):'INATIVO');
                const ctrlBtns = s.protected
                  ? '<span style="background:rgba(56,189,248,0.16);border:1px solid #38bdf8;color:#38bdf8;padding:3px 8px;border-radius:4px;font-size:0.72rem;font-weight:bold;">🔒 WEB PROTEGIDO (:8080)</span>'
                  : (isAct
                      ? '<button type="button" class="ja-svc-ctrl-btn" data-svc="'+attr(s.id)+'" data-act="stop" data-dev="'+attr(selectedNode.device_id||'')+'" data-ip="'+attr(selectedNode.ip_address||'')+'" style="background:#ef4444;color:#fff;border:none;border-radius:4px;padding:3px 10px;font-size:0.72rem;font-weight:bold;cursor:pointer;">⏹ '+esc(typeof uiT==='function'?uiT('DESATIVAR'):'DESATIVAR')+'</button>'+
                        '<button type="button" class="ja-svc-ctrl-btn" data-svc="'+attr(s.id)+'" data-act="restart" data-dev="'+attr(selectedNode.device_id||'')+'" data-ip="'+attr(selectedNode.ip_address||'')+'" style="background:#334155;color:#f8fafc;border:none;border-radius:4px;padding:3px 9px;font-size:0.72rem;font-weight:bold;cursor:pointer;" title="Reiniciar serviço">↻ '+esc(typeof uiT==='function'?uiT('REINICIAR'):'REINICIAR')+'</button>'
                      : '<button type="button" class="ja-svc-ctrl-btn" data-svc="'+attr(s.id)+'" data-act="start" data-dev="'+attr(selectedNode.device_id||'')+'" data-ip="'+attr(selectedNode.ip_address||'')+'" style="background:#22c55e;color:#000;border:none;border-radius:4px;padding:3px 10px;font-size:0.72rem;font-weight:bold;cursor:pointer;">▶ '+esc(typeof uiT==='function'?uiT('ATIVAR'):'ATIVAR')+'</button>');
                return '<div style="padding:12px;border-radius:8px;background:rgba(15,23,42,0.9);border:1px solid '+(isAct?'#1e3a5f':'#2d1b22')+';display:flex;flex-direction:column;gap:8px;">'+
                  '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">'+
                    '<div>'+
                      '<strong style="color:#f8fafc;font-size:0.88rem;display:block;">'+esc(s.label)+'</strong>'+
                      '<code style="color:#38bdf8;font-size:0.74rem;">'+esc(s.id)+'</code>'+
                      (s.entrypoint ? ' <small style="color:#64748b;font-family:monospace;font-size:0.68rem;">· '+esc(s.entrypoint)+'</small>' : '')+
                    '</div>'+
                    '<span style="background:rgba(0,0,0,0.4);border:1px solid '+stColor+';color:'+stColor+';padding:2px 8px;border-radius:999px;font-size:0.7rem;font-weight:bold;white-space:nowrap;">'+stText+'</span>'+
                  '</div>'+
                  (s.purpose ? '<div style="font-size:0.75rem;color:#cbd5e1;line-height:1.4;background:rgba(2,7,12,0.6);padding:6px 8px;border-radius:5px;border-left:2px solid #38bdf8;">'+esc(s.purpose)+(s.impact_when_stopped ? '<div style="color:#fbbf24;margin-top:3px;font-size:0.71rem;"><b>Se desativado:</b> '+esc(s.impact_when_stopped)+'</div>' : '')+'</div>' : '')+
                  '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:6px;border-top:1px solid rgba(51,65,85,0.4);">'+
                    '<small style="color:#64748b;font-size:0.72rem;">Porta: '+(s.port?esc(s.port):'—')+'</small>'+
                    '<div style="display:flex;gap:6px;">'+ctrlBtns+'</div>'+
                  '</div>'+
                '</div>';
              }).join('')+
            '</div>'
          ) : (
            '<div class="ja-empty" style="padding:20px;">Nenhum serviço atribuído a este nó no momento.<br><br><button type="button" class="ja-node-svcs-btn" data-node-idx="'+attr(String(selectedIdx))+'" style="background:#a855f7;color:#fff;border:none;border-radius:4px;padding:6px 14px;font-weight:bold;cursor:pointer;">Atribuir Serviços a Este Nó</button></div>'
          ))+
        '</section>';

      moduleShell('Cluster ARM — ' + selectedNode.nome + ' (Serviços e Operação)',
        navHeader + nodeSummaryCard + servicesSection,
        '<button id="nodes-back-btn-top" class="ja-mini">← '+esc(typeof uiT==='function'?uiT('Voltar à lista de clusters'):'Voltar à lista de clusters')+'</button> <a class="ja-mini primary" href="/casa/index.php?grupo=SISTEMA&amp;item=orchestration-sys">'+esc(typeof uiT==='function'?uiT('Orquestração de serviços'):'Orquestração de serviços')+'</a> <button id="nodes-refresh" class="ja-mini primary">'+esc(typeof uiT==='function'?uiT('Atualizar serviços'):'Atualizar serviços')+'</button>');

      const bBack = document.getElementById('nodes-back-btn');
      if(bBack) bBack.onclick = () => { renderNodes.selectedNodeId = null; renderNodes(); };
      const bBackTop = document.getElementById('nodes-back-btn-top');
      if(bBackTop) bBackTop.onclick = () => { renderNodes.selectedNodeId = null; renderNodes(); };

      const bSwitch = document.getElementById('cluster-switch-select');
      if(bSwitch) bSwitch.onchange = () => {
        if(bSwitch.value) {
          renderNodes.selectedNodeId = bSwitch.value;
          renderNodes();
        }
      };

      const bRefresh = document.getElementById('nodes-refresh');
      if(bRefresh) bRefresh.onclick = renderNodes;

      document.querySelectorAll('.ja-node-svcs-btn').forEach(btn => {
        btn.onclick = (e) => {
          e.stopPropagation();
          openNodeServicesModal(selectedNode, catalog);
        };
      });

      document.querySelectorAll('.ja-node-edit-btn').forEach(btn => {
        btn.onclick = (e) => {
          e.stopPropagation();
          openNodeEditor(selectedNode);
        };
      });

      document.querySelectorAll('.ja-node-update-btn').forEach(btn => {
        btn.onclick = async (e) => {
          e.stopPropagation();
          if(!selectedNode.online){
            alert('Este nó está offline. A atualização só pode ser realizada com o equipamento online.');
            return;
          }
          const confirmMsg = 'Deseja atualizar o nó "' + (selectedNode.nome||selectedNode.device_id) + '" para a versão mais recente do Git?\n\n' +
            '• Repositório: GitHub (branch ' + (selectedNode.branch||'master') + ')\n' +
            '• Commit remoto: ' + (selectedNode.remote_commit ? selectedNode.remote_commit.substring(0,7) : 'HEAD') + '\n' +
            '• A atualização executará o casa-cluster-update diretamente no nó e reiniciará os serviços.\n\n' +
            'Confirmar atualização agora?';
          if(!confirm(confirmMsg)) return;

          btn.disabled=true;
          const oldText = btn.textContent;
          btn.textContent='ATUALIZANDO (GIT)...';
          try{
            const res = await postJson('/casa/api/arm_nodes.php', {
              acao: 'atualizar',
              device_id: selectedNode.device_id||'',
              id: selectedNode.id||'',
              ip_address: selectedNode.ip_address||''
            });
            alert('✓ ' + (res.mensagem || 'Nó atualizado com sucesso!') + '\n\n' + (res.metodo ? 'Método: ' + res.metodo + '\n' : '') + (res.detalhes ? '\n' + res.detalhes.substring(0, 500) : ''));
            renderNodes();
          }catch(err){
            alert('❌ Falha na atualização: ' + (err.message||String(err)));
            btn.disabled=false;
            btn.textContent=oldText;
          }
        };
      });

      bindServiceControls(renderNodes);
      return;
    }

    // =========================================================================
    // ETAPA 1 DE 2: LISTA E SELEÇÃO DE CLUSTERS (VISÃO GERAL DO INVENTÁRIO)
    // =========================================================================
    const p=paginate('nodes',all,12);
    const summary='<p>'+esc(all.length)+' '+esc(typeof uiT==='function'?uiT('agente(s) registrado(s)'):'agente(s) registrado(s)')+' • '+esc(all.filter(n=>n.online).length)+' '+esc(typeof uiT==='function'?uiT('online'):'online')+'. '+esc(typeof uiT==='function'?uiT('Online: contato nos últimos 40 segundos (heartbeat a cada 20s). Para distribuir ou transferir serviços entre os nós, utilize a tela Orquestração de serviços.'):'Online: contato nos últimos 40 segundos (heartbeat a cada 20s). Para distribuir ou transferir serviços entre os nós, utilize a tela Orquestração de serviços.')+'</p>';

    const clusterSelectBar = all.length ? (
      '<div class="ja-cluster-select-bar" style="display:flex;align-items:center;gap:10px;margin-bottom:14px;background:rgba(2,12,24,0.85);padding:10px 14px;border:1px solid #24516b;border-radius:8px;flex-wrap:wrap;">'+
        '<strong style="color:#38bdf8;font-size:0.84rem;">'+esc(typeof uiT==='function'?uiT('SELECIONAR CLUSTER (ETAPA 1 DE 2):'):'SELECIONAR CLUSTER (ETAPA 1 DE 2):')+'</strong>'+
        '<select id="cluster-quick-select" style="flex:1;min-width:220px;background:#02070c;color:#f8fafc;border:1px solid #334155;border-radius:4px;padding:6px 10px;font-size:0.82rem;">'+
          '<option value="">-- '+esc(typeof uiT==='function'?uiT('Selecione um cluster / nó para abrir e ver serviços'):'Selecione um cluster / nó para abrir e ver serviços')+' --</option>'+
          all.map(n => {
            const sid = n.device_id || String(n.id);
            const svCount = (n.services_detail||[]).length;
            const actCount = (n.services_detail||[]).filter(s=>s.active).length;
            return '<option value="'+attr(sid)+'">'+esc(n.nome)+' ('+esc(n.ip_address||'sem IP')+') — '+actCount+'/'+svCount+' ativos ['+(n.online?'ONLINE':'OFFLINE')+']</option>';
          }).join('')+
        '</select>'+
        '<button type="button" id="cluster-quick-open-btn" class="ja-mini primary" style="font-weight:900;">'+esc(typeof uiT==='function'?uiT('ABRIR CLUSTER →'):'ABRIR CLUSTER →')+'</button>'+
      '</div>'
    ) : '';

    const body=all.length?clusterSelectBar+cards(p.slice,(n,i)=>{
      const svcs = n.services_detail || [];
      const activeCount = svcs.filter(s => s.active).length;
      const sid = n.device_id || String(n.id);

      return '<article class="ja-native-card" style="position:relative;">'+
      '<div style="position:absolute;top:10px;right:10px;display:flex;gap:5px;z-index:2;flex-wrap:wrap;">'+
        (n.online && (n.up_to_date === false) ? '<button type="button" class="ja-node-update-btn" data-node-idx="'+attr(String(i))+'" style="background:#eab308;color:#000;border:none;border-radius:4px;padding:3px 9px;font-size:0.75rem;font-weight:900;letter-spacing:0.5px;cursor:pointer;box-shadow:0 2px 4px rgba(234,179,8,0.5);" title="Atualizar versão do nó diretamente do Git">⚡ '+esc(typeof uiT==='function'?uiT('ATUALIZAR (GIT)'):'ATUALIZAR (GIT)')+'</button>' : '')+
        '<button type="button" class="ja-node-edit-btn" data-node-idx="'+attr(String(i))+'" style="background:#38bdf8;color:#000;border:none;border-radius:4px;padding:3px 9px;font-size:0.75rem;font-weight:900;letter-spacing:0.5px;cursor:pointer;box-shadow:0 2px 4px rgba(0,0,0,0.5);" title="Editar informações do nó">'+esc(typeof uiT==='function'?uiT('EDITAR'):'EDITAR')+'</button>'+
        '<button type="button" class="ja-node-del-btn" data-node-idx="'+attr(String(i))+'" style="background:#ef4444;color:#fff;border:none;border-radius:4px;padding:3px 9px;font-size:0.75rem;font-weight:900;letter-spacing:0.5px;cursor:pointer;box-shadow:0 2px 4px rgba(0,0,0,0.5);" title="Excluir nó do cluster">'+esc(typeof uiT==='function'?uiT('EXCLUIR'):'EXCLUIR')+'</button>'+
      '</div>'+
      '<h3>'+esc(n.nome)+'</h3><dl>'+
      '<dt>'+esc(typeof uiT==='function'?uiT('Identificador'):'Identificador')+'</dt><dd>'+esc(n.device_id||'Legado sem identificador')+'</dd>'+
      '<dt>'+esc(typeof uiT==='function'?uiT('Hostname'):'Hostname')+'</dt><dd>'+esc(n.hostname||'—')+'</dd>'+
      '<dt>'+esc(typeof uiT==='function'?uiT('Programa / função'):'Programa / função')+'</dt><dd><strong style="color:#f8fafc;">'+esc(n.papel||'—')+'</strong></dd>'+
      '<dt>'+esc(typeof uiT==='function'?uiT('Plataforma'):'Plataforma')+'</dt><dd>'+esc(n.platform||'—')+'</dd>'+
      '<dt>'+esc(typeof uiT==='function'?uiT('IP'):'IP')+'</dt><dd>'+esc(n.ip_address||'—')+'</dd>'+
      '<dt>'+esc(typeof uiT==='function'?uiT('Serviços Atribuídos ao Nó (Controle Direto)'):'Serviços Atribuídos ao Nó (Controle Direto)')+'</dt><dd>'+
        '<span style="color:#22c55e;font-weight:bold;">'+esc(activeCount)+' '+esc(typeof uiT==='function'?uiT('ativos'):'ativos')+'</span> '+esc(typeof uiT==='function'?uiT('de'):'de')+' '+esc(svcs.length)+' '+esc(typeof uiT==='function'?uiT('atribuído(s)'):'atribuído(s)')+
      '</dd>'+
      '<dt>'+esc(typeof uiT==='function'?uiT('Versão Git do Cluster'):'Versão Git do Cluster')+'</dt><dd>'+
        (n.version?'<strong style="color:#00e5ff;font-family:monospace;font-size:0.95rem;">'+esc(n.version)+'</strong>':'<span style="opacity:0.6;">'+esc(typeof uiT==='function'?uiT('Não informada'):'Não informada')+'</span>')+
        (n.online ? (
          n.up_to_date === true ?
            '<div style="margin-top:4px;"><span style="display:inline-block;background:rgba(34,197,94,0.15);border:1px solid #22c55e;color:#22c55e;padding:2px 8px;border-radius:4px;font-size:0.75rem;font-weight:bold;">✓ CLUSTER ATUALIZADO</span></div>' :
            (n.up_to_date === false ?
              '<div style="margin-top:5px;padding:6px 8px;background:rgba(234,179,8,0.15);border:1px solid #eab308;border-radius:4px;">'+
                '<strong style="color:#eab308;font-size:0.75rem;display:block;">⚠ '+esc(typeof uiT==='function'?uiT('ATUALIZAÇÃO DISPONÍVEL NO GIT'):'ATUALIZAÇÃO DISPONÍVEL NO GIT')+'</strong>'+
                '<small style="display:block;color:#cbd5e1;font-size:0.72rem;margin-top:2px;">Remoto: <code style="color:#fde047;">#'+esc(n.remote_commit ? n.remote_commit.substring(0,7) : 'master')+'</code> ('+esc(n.branch||'master')+')</small>'+
                '<button type="button" class="ja-node-update-btn" data-node-idx="'+attr(String(i))+'" style="margin-top:6px;background:#eab308;color:#000;border:none;border-radius:4px;padding:4px 10px;font-size:0.75rem;font-weight:900;cursor:pointer;display:inline-block;" title="Atualizar nó diretamente do Git">⚡ '+esc(typeof uiT==='function'?uiT('ATUALIZAR AGORA (GIT)'):'ATUALIZAR AGORA (GIT)')+'</button>'+
              '</div>' :
              '<small style="display:block;opacity:0.6;font-size:0.72rem;margin-top:2px;">Verificação em andamento...</small>')
        ) : '<div style="margin-top:4px;"><span style="color:#94a3b8;font-size:0.75rem;font-style:italic;">Status indisponível (nó offline)</span></div>')+
        (n.deployed_at?'<small style="display:block;opacity:0.8;font-size:0.75rem;margin-top:2px;">Atualizado: '+esc(n.deployed_at)+'</small>':'')+
      '</dd>'+
      '<dt>'+esc(typeof uiT==='function'?uiT('CPU'):'CPU')+'</dt><dd>'+esc(n.cpu||(typeof uiT==='function'?uiT('Não informada'):'Não informada'))+'</dd>'+
      '<dt>'+esc(typeof uiT==='function'?uiT('RAM'):'RAM')+'</dt><dd>'+esc(n.ram||(typeof uiT==='function'?uiT('Não informada'):'Não informada'))+'</dd>'+
      '<dt>'+esc(typeof uiT==='function'?uiT('Capacidades'):'Capacidades')+'</dt><dd>'+esc((n.capabilities||[]).join(', ')||(typeof uiT==='function'?uiT('Não informadas'):'Não informadas'))+'</dd>'+
      '<dt>'+esc(typeof uiT==='function'?uiT('Último contato (servidor)'):'Último contato (servidor)')+'</dt><dd>'+esc(n.last_seen||(typeof uiT==='function'?uiT('Ainda não recebido'):'Ainda não recebido'))+'</dd>'+
      '<dt>'+esc(typeof uiT==='function'?uiT('Acesso SSH'):'Acesso SSH')+'</dt><dd><code style="background:#02070c;border:1px solid #24516b;padding:2px 7px;border-radius:4px;color:#00e5ff;font-family:monospace;font-size:0.85rem;user-select:all;">ssh mmm@'+esc(n.ip_address||'—')+'</code></dd>'+
      '<dt>'+esc(typeof uiT==='function'?uiT('Site do Cluster'):'Site do Cluster')+'</dt><dd>'+(n.ip_address?'<a href="http://'+esc(n.ip_address)+':8080/" target="_blank" style="display:inline-block;padding:3px 10px;background:#38bdf8;color:#000;border-radius:4px;text-decoration:none;font-weight:bold;font-size:0.8rem;">'+esc(typeof uiT==='function'?uiT('ABRIR PORTAL (:8080)'):'ABRIR PORTAL (:8080)')+'</a>':'—')+'</dd>'+
      '</dl>'+
      '<button type="button" class="ja-node-open-btn" data-node-id="'+attr(sid)+'" style="margin-top:12px;width:100%;background:#38bdf8;color:#000;border:none;border-radius:5px;padding:9px 12px;font-weight:900;font-size:0.84rem;cursor:pointer;letter-spacing:0.5px;box-shadow:0 2px 4px rgba(56,189,248,0.3);" title="Abrir cluster e ver os serviços que estão rodando nele">📂 ABRIR CLUSTER &amp; VER SERVIÇOS →</button>'+
      '<span class="ja-state '+(n.online?'ok':'')+'">'+esc(states[n.status]||n.status)+'</span></article>';
    })+pager('nodes',p):
      '<div class="ja-empty">'+esc(typeof uiT==='function'?uiT('Nenhum agente Linux ARM registrado. Clique em <b>+ NOVO NÓ</b> acima ou conecte agentes pela API de dispositivos.'):'Nenhum agente Linux ARM registrado. Clique em <b>+ NOVO NÓ</b> acima ou conecte agentes pela API de dispositivos.')+'</div>';

    moduleShell(typeof uiT==='function'?uiT('Cluster ARM — nós e equipamentos'):'Cluster ARM — nós e equipamentos',summary+body,'<a class="ja-mini primary" href="/casa/index.php?grupo=SISTEMA&amp;item=orchestration-sys">'+esc(typeof uiT==='function'?uiT('Orquestração de serviços'):'Orquestração de serviços')+'</a> <button id="nodes-add" class="ja-mini primary" style="margin-right:8px;">'+esc(typeof uiT==='function'?uiT('+ NOVO NÓ'):'+ NOVO NÓ')+'</button><button id="nodes-refresh" class="ja-mini">'+esc(typeof uiT==='function'?uiT('Atualizar lista'):'Atualizar lista')+'</button>');
    bindPager('nodes',p,renderNodes);

    const elAdd = document.getElementById('nodes-add');
    if(elAdd) elAdd.onclick=openNewNodeModal;
    const elRef = document.getElementById('nodes-refresh');
    if(elRef) elRef.onclick=renderNodes;

    const elQOpen = document.getElementById('cluster-quick-open-btn');
    if(elQOpen){
      elQOpen.onclick=()=>{
        const sel=document.getElementById('cluster-quick-select');
        if(sel && sel.value){
          renderNodes.selectedNodeId = sel.value;
          renderNodes();
        }
      };
    }

    const elQSel = document.getElementById('cluster-quick-select');
    if(elQSel){
      elQSel.onchange=()=>{
        if(elQSel.value){
          renderNodes.selectedNodeId = elQSel.value;
          renderNodes();
        }
      };
    }

    document.querySelectorAll('.ja-node-open-btn').forEach(btn=>{
      btn.onclick=(e)=>{
        e.stopPropagation();
        const sid=btn.getAttribute('data-node-id');
        if(sid){
          renderNodes.selectedNodeId = sid;
          renderNodes();
        }
      };
    });

    document.querySelectorAll('.ja-node-edit-btn').forEach(btn=>{
      btn.onclick=(e)=>{
        e.stopPropagation();
        const idx=parseInt(btn.getAttribute('data-node-idx'),10);
        if(p.slice[idx]) openNodeEditor(p.slice[idx]);
      };
    });

    document.querySelectorAll('.ja-node-update-btn').forEach(btn=>{
      btn.onclick=async(e)=>{
        e.stopPropagation();
        const idx=parseInt(btn.getAttribute('data-node-idx'),10);
        const n=p.slice[idx];
        if(!n) return;
        if(!n.online){
          alert('Este nó está offline. A atualização só pode ser realizada com o equipamento online.');
          return;
        }
        const confirmMsg = 'Deseja atualizar o nó "' + (n.nome||n.device_id) + '" para a versão mais recente do Git?\n\n' +
          '• Repositório: GitHub (branch ' + (n.branch||'master') + ')\n' +
          '• Commit remoto: ' + (n.remote_commit ? n.remote_commit.substring(0,7) : 'HEAD') + '\n' +
          '• A atualização executará o casa-cluster-update diretamente no nó e reiniciará os serviços.\n\n' +
          'Confirmar atualização agora?';
        if(!confirm(confirmMsg)) return;

        btn.disabled=true;
        const oldText = btn.textContent;
        btn.textContent='ATUALIZANDO (GIT)...';
        try{
          const res = await postJson('/casa/api/arm_nodes.php', {
            acao: 'atualizar',
            device_id: n.device_id||'',
            id: n.id||'',
            ip_address: n.ip_address||''
          });
          alert('✓ ' + (res.mensagem || 'Nó atualizado com sucesso!') + '\n\n' + (res.metodo ? 'Método: ' + res.metodo + '\n' : '') + (res.detalhes ? '\n' + res.detalhes.substring(0, 500) : ''));
          renderNodes();
        }catch(err){
          alert('❌ Falha na atualização: ' + (err.message||String(err)));
          btn.disabled=false;
          btn.textContent=oldText;
        }
      };
    });

    document.querySelectorAll('.ja-node-del-btn').forEach(btn=>{
      btn.onclick=async(e)=>{
        e.stopPropagation();
        const idx=parseInt(btn.getAttribute('data-node-idx'),10);
        const n=p.slice[idx];
        if(!n) return;
        if(!confirm('Deseja realmente excluir o nó "'+(n.nome||n.device_id)+'" do cluster?\n\nEsta ação removerá o nó permanentemente do cluster e do banco de dados.')) return;
        btn.disabled=true;
        try{
          await postJson('/casa/api/arm_nodes.php', {
            acao: 'excluir',
            device_id: n.device_id||'',
            id: n.id||''
          });
          renderNodes();
        }catch(err){
          alert('Falha ao excluir nó: ' + (err.message||String(err)));
          btn.disabled=false;
        }
      };
    });
  }catch(e){
    moduleShell(typeof uiT==='function'?uiT('Clusters e agentes Linux ARM'):'Clusters e agentes Linux ARM','<div class="ja-empty">'+esc(e.message||(typeof uiT==='function'?uiT('Falha ao carregar agentes.'):'Falha ao carregar agentes.'))+'</div>','<button id="nodes-retry" class="ja-mini">'+esc(typeof uiT==='function'?uiT("Tentar novamente"):'Tentar novamente')+'</button>');
    const elRetry = document.getElementById('nodes-retry');
    if(elRetry) elRetry.onclick=renderNodes;
  }
}

function orchestrationMarkup(all,orch){
    const orchHtml = orch.length ? (
      '<section class="ja-native-card ja-orch-panel">'+
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">'+
          '<h3 style="margin:0;color:#38bdf8;">⚡ '+esc(uiT("ORQUESTRAÇÃO DE SERVIÇOS DO CLUSTER (QUEM EXECUTA O QUÊ · SEM REDUNDÂNCIA)"))+'</h3>'+
          '<span style="font-size:0.75rem;color:#94a3b8;">'+esc(uiT("Ao transferir ou ativar um serviço em um servidor, ele é desativado automaticamente nos demais"))+'</span>'+
        '</div>'+
        '<div class="ja-orch-grid">'+
          orch.map(item => {
            const isAct = !!item.active;
            const stColor = isAct ? '#22c55e' : '#f87171';
            const stText = uiT(isAct ? 'ATIVO' : 'INATIVO');
            const optionsHtml = all.map(n => {
              const sel = (n.device_id && n.device_id === item.owner_device_id) || (n.ip_address && n.ip_address === item.owner_ip) ? 'selected' : '';
              return '<option value="'+attr(n.device_id||'')+'" data-ip="'+attr(n.ip_address||'')+'" '+sel+'>'+esc(n.nome||'Nó')+' ('+esc(n.ip_address||'sem IP')+')'+(n.online?' [ONLINE]':' [OFFLINE]')+'</option>';
            }).join('');
            return '<div class="ja-orch-service" style="padding:10px 12px;border-radius:8px;background:rgba(15,23,42,0.85);border:1px solid '+(item.redundant?'#eab308':'#1e293b')+';display:flex;flex-direction:column;gap:8px;">'+
              '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">'+
                '<div>'+
                  '<strong style="color:#f8fafc;font-size:0.86rem;display:block;">'+esc(item.label)+'</strong>'+
                  '<code style="color:#38bdf8;font-size:0.73rem;">'+esc(item.id)+'</code>'+
                  (item.entrypoint ? ' <small style="color:#64748b;font-family:monospace;font-size:0.69rem;">· '+esc(item.entrypoint)+'</small>' : '')+
                '</div>'+
                '<span style="background:rgba(0,0,0,0.4);border:1px solid '+stColor+';color:'+stColor+';padding:2px 8px;border-radius:999px;font-size:0.7rem;font-weight:bold;white-space:nowrap;">'+stText+'</span>'+
              '</div>'+
              (item.purpose ? '<div style="font-size:0.75rem;color:#cbd5e1;line-height:1.38;background:rgba(2,7,12,0.55);padding:6px 8px;border-radius:5px;border-left:2px solid #38bdf8;"><b>'+esc(uiT("Propósito do Daemon:"))+'</b> '+esc(item.purpose)+(item.impact_when_stopped ? '<div style="color:#fbbf24;margin-top:3px;font-size:0.71rem;"><b>'+esc(uiT("Se desativado:"))+'</b> '+esc(item.impact_when_stopped)+'</div>' : '')+'</div>' : '')+
              '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">'+
                '<small style="color:#94a3b8;font-size:0.74rem;">'+esc(uiT("Servidor executor:"))+'</small>'+
                '<select class="ja-orch-select" data-svc="'+attr(item.id)+'" style="flex:1;min-width:160px;background:#02070c;color:#e2e8f0;border:1px solid #334155;border-radius:4px;padding:4px 6px;font-size:0.78rem;">'+
                  optionsHtml+
                '</select>'+
                '<button type="button" class="ja-orch-move-btn" data-svc="'+attr(item.id)+'" style="background:#38bdf8;color:#000;border:none;border-radius:4px;padding:4px 9px;font-size:0.73rem;font-weight:900;cursor:pointer;" title="Transferir e ativar este serviço no servidor selecionado">'+esc(uiT("APLICAR NÓ"))+'</button>'+
              '</div>'+
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding-top:4px;border-top:1px solid rgba(51,65,85,0.4);">'+
                '<small style="color:#cbd5e1;font-size:0.72rem;">'+esc(uiT("Atual:"))+' <b>'+esc(item.owner_name||'—')+'</b> ('+esc(item.owner_ip||'—')+')</small>'+
                '<div style="display:flex;gap:4px;">'+
                  (isAct
                    ? '<button type="button" class="ja-svc-ctrl-btn" data-svc="'+attr(item.id)+'" data-act="stop" data-dev="'+attr(item.owner_device_id||'')+'" data-ip="'+attr(item.owner_ip||'')+'" style="background:#ef4444;color:#fff;border:none;border-radius:4px;padding:3px 8px;font-size:0.7rem;font-weight:bold;cursor:pointer;">⏹ '+esc(uiT("PARAR"))+'</button>'+
                      '<button type="button" class="ja-svc-ctrl-btn" data-svc="'+attr(item.id)+'" data-act="restart" data-dev="'+attr(item.owner_device_id||'')+'" data-ip="'+attr(item.owner_ip||'')+'" style="background:#334155;color:#e2e8f0;border:none;border-radius:4px;padding:3px 8px;font-size:0.7rem;font-weight:bold;cursor:pointer;">↻ '+esc(uiT("REINICIAR"))+'</button>'
                    : '<button type="button" class="ja-svc-ctrl-btn" data-svc="'+attr(item.id)+'" data-act="start" data-dev="'+attr(item.owner_device_id||'')+'" data-ip="'+attr(item.owner_ip||'')+'" style="background:#22c55e;color:#000;border:none;border-radius:4px;padding:3px 8px;font-size:0.7rem;font-weight:bold;cursor:pointer;">▶ '+esc(uiT("ATIVAR"))+'</button>')+
                '</div>'+
              '</div>'+
            '</div>';
          }).join('')+
        '</div>'+
      '</section>'
    ) : '';
  return orchHtml || '<div class="ja-empty">'+esc(uiT("Nenhum serviço disponível para orquestração nesta instalação."))+'</div>';
}

/** Orquestração é uma tela própria: sem a grade do inventário abaixo. */
async function renderOrchestration(){
  loading(uiT('Orquestração de serviços do cluster'));
  try{
    const data=await getJson('/casa/api/arm_nodes.php');
    const all=data.nodes||[];
    const orch=data.orchestration||[];
    const active=orch.filter(s=>s.active).length;
    const redundant=orch.filter(s=>s.redundant).length;
    const summary='<div class="ja-orch-summary">'+
      '<strong>'+esc(orch.length)+' '+esc(uiT('serviços catalogados'))+'</strong>'+
      '<span>'+esc(active)+' '+esc(uiT('ativos'))+'</span>'+
      '<span>'+esc(all.filter(n=>n.online).length)+' '+esc(uiT('de'))+' '+esc(all.length)+' '+esc(uiT('nós online'))+'</span>'+
      (redundant?'<span class="warning">'+esc(redundant)+' '+esc(uiT('serviço(s) com redundância'))+'</span>':'')+
      '</div>'+
      '<p class="ja-orch-intro">'+esc(uiT("Defina em qual nó cada serviço deve funcionar. A transferência segue as regras de exclusividade e proteção existentes no servidor; confira o estado do nó antes de aplicar."))+'</p>';
    moduleShell(uiT('Orquestração de serviços do cluster'),
      '<div class="ja-orch-layout">'+summary+orchestrationMarkup(all,orch)+'</div>',
      '<a class="ja-mini" href="/casa/index.php?grupo=SISTEMA&amp;item=nodes-sys">'+esc(uiT("Ver Cluster ARM"))+'</a> '+
      '<button id="orch-refresh" class="ja-mini primary">'+esc(uiT("Atualizar serviços"))+'</button>');
    document.getElementById('orch-refresh').onclick=renderOrchestration;
    bindOrchestrationActions(renderOrchestration);
    bindServiceControls(renderOrchestration);
  }catch(e){
    moduleShell(uiT('Orquestração de serviços do cluster'),
      '<div class="ja-empty">'+esc(e.message||uiT('Falha ao carregar orquestração.'))+'</div>',
      '<a class="ja-mini" href="/casa/index.php?grupo=SISTEMA&amp;item=nodes-sys">'+esc(uiT("Ver Cluster ARM"))+'</a> '+
      '<button id="orch-retry" class="ja-mini">'+esc(uiT("Tentar novamente"))+'</button>');
    document.getElementById('orch-retry').onclick=renderOrchestration;
  }
}

function bindOrchestrationActions(refresh){
    document.querySelectorAll('.ja-orch-move-btn').forEach(btn=>{
      btn.onclick=async(e)=>{
        e.stopPropagation();
        const svc=btn.getAttribute('data-svc');
        const sel=document.querySelector('.ja-orch-select[data-svc="'+svc+'"]');
        if(!sel) return;
        const targetDev=sel.value;
        const opt=sel.options[sel.selectedIndex];
        const targetIp=opt ? opt.getAttribute('data-ip') : '';
        btn.disabled=true;
        const oldTxt=btn.textContent;
        btn.textContent='MOVENDO...';
        try{
          const res=await postJson('/casa/api/arm_nodes.php', {
            acao: 'mover_servico',
            service: svc,
            device_id: targetDev,
            ip_address: targetIp,
            update_assignment: true
          });
          if(res && res.status==='ok'){
            refresh();
          }else{
            throw new Error(res?.mensagem||'Falha ao transferir serviço.');
          }
        }catch(err){
          alert('❌ ' + (err.message||String(err)));
          btn.disabled=false;
          btn.textContent=oldTxt;
        }
      };
    });

}

function bindServiceControls(refresh){
    document.querySelectorAll('.ja-svc-ctrl-btn').forEach(btn=>{
      btn.onclick=async(e)=>{
        e.stopPropagation();
        const svc=btn.getAttribute('data-svc');
        const act=btn.getAttribute('data-act');
        const dev=btn.getAttribute('data-dev');
        const ip=btn.getAttribute('data-ip');
        if(svc==='casa-cluster-site' && act==='stop'){
          alert('O serviço web (casa-cluster-site :8080) é protegido e não pode ser desativado.');
          return;
        }
        btn.disabled=true;
        const oldTxt=btn.textContent;
        btn.textContent='...';
        try{
          const res=await postJson('/casa/api/arm_nodes.php', {
            acao: 'controlar_servico',
            service: svc,
            service_action: act,
            device_id: dev,
            ip_address: ip
          });
          if(res && res.status==='ok'){
            refresh();
          }else{
            throw new Error(res?.mensagem||'Falha ao controlar serviço.');
          }
        }catch(err){
          alert('❌ ' + (err.message||String(err)));
          btn.disabled=false;
          btn.textContent=oldTxt;
        }
      };
    });

}

function scheduleExecutorLabel(t){
  const m={executar_cena:'CENA',dispositivo_rele:'RELÉ',aviso_fala:'FALA',comando_jarvis:'IA',dispositivo_devpar:'EQUIPAMENTO'};
  return m[t.tipo_acao]||String(t.executor_tipo||t.tipo_acao||'IA').toUpperCase();
}
function scheduleTargetLabel(t){
  if(t.tipo_acao==='dispositivo_rele'){const p=new URLSearchParams(t.payload||'');return (p.get('relay_on')==='1'?'LIGAR ':'DESLIGAR ')+(p.get('device_id')||'');}
  if(t.tipo_acao==='executar_cena') return String(t.target_node||'').replace(/^cena:/,'');
  return t.target_node||'local';
}
function scheduleCronLabel(t){
  if(t.cron_expr) return t.cron_expr;
  const h=String(t.horario||'').trim();
  const d=String(t.dias_semana||'*').trim()||'*';
  if(/^\d{1,2}:\d{2}$/.test(h)){
    const [hh,mm]=h.split(':');
    return Number(mm)+' '+Number(hh)+' * * '+d;
  }
  if(/^\/?\*\/\d+$/.test(h)) return h+' * * * '+d;
  return h||'—';
}
function scheduleCronValid(expr){
  const p=String(expr||'').trim().split(/\s+/);
  if(p.length!==5)return false;
  return p.every(x=>/^(\*|\*\/\d+|\d+|\d+-\d+|\d+(,\d+)+)$/.test(x));
}
function openScheduleEditor(){
  document.getElementById('ja-schedule-modal')?.remove();
  const modal=document.createElement('div');
  modal.id='ja-schedule-modal';
  modal.className='ja-schedule-backdrop';
  modal.innerHTML=
    '<section class="ja-schedule-modal" role="dialog" aria-modal="true">'+
      '<header><strong>NOVO AGENDAMENTO</strong><button type="button" data-close>FECHAR</button></header>'+
      '<div class="ja-schedule-form">'+
        '<label><span>Título</span><input id="sch-title" placeholder="Ex.: Acordar às 8"></label>'+
        '<label class="wide"><span>Descrição</span><input id="sch-desc" placeholder="Descrição opcional"></label>'+
        '<label class="wide"><span>Cron</span><input id="sch-cron" value="0 8 * * *" placeholder="min hora dia mês dia-semana"><small>Ex.: 0 8 * * * = todos os dias às 08:00 · 0 10 * * 1-5 = seg-sex às 10:00</small></label>'+
        '<label><span>Executor</span><select id="sch-executor"><option value="cena">EXECUTAR CENA</option><option value="rele">LIGAR/DESLIGAR RELÉ</option><option value="ia" selected>IA / COMPUTER</option><option value="fala">FALA</option><option value="equipamento">EQUIPAMENTO (legado)</option></select></label>'+
        '<label id="sch-target-wrap"><span>Destino</span><input id="sch-target" value="local" placeholder="local ou identificação do equipamento"></label>'+
        '<label class="wide"><span>Comando / mensagem</span><textarea id="sch-payload" rows="4" placeholder="Ex.: Me acorde; Ligue a luz da sala"></textarea></label>'+
        '<div id="sch-scene-fields" class="ja-schedule-device is-hidden"><label class="wide"><span>Cena</span><select id="sch-scene"><option value="">Carregando cenas...</option></select></label></div>'+
        '<div id="sch-relay-fields" class="ja-schedule-device is-hidden"><label><span>Relé</span><select id="sch-relay"><option value="">Carregando relés...</option></select></label><label><span>Ação</span><select id="sch-relay-on"><option value="1">LIGAR</option><option value="0">DESLIGAR</option></select></label></div>'+
        '<div id="sch-device-fields" class="ja-schedule-device is-hidden">'+
          '<label><span>ID equipamento</span><input id="sch-device-id" type="number" min="1" placeholder="1"></label>'+
          '<label><span>Parâmetro</span><input id="sch-device-par" value="dev1"></label>'+
          '<label><span>Valor</span><input id="sch-device-value" value="1"></label>'+
        '</div>'+
        '<div id="sch-msg" class="ja-schedule-message"></div>'+
      '</div>'+
      '<footer><button type="button" data-save>SALVAR AGENDAMENTO</button></footer>'+
    '</section>';
  document.body.appendChild(modal);
  const close=()=>modal.remove();
  modal.querySelector('[data-close]').onclick=close;
  modal.addEventListener('click',e=>{if(e.target===modal)close();});
  const executor=modal.querySelector('#sch-executor');
  const dev=modal.querySelector('#sch-device-fields');
  const sceneBox=modal.querySelector('#sch-scene-fields'), relayBox=modal.querySelector('#sch-relay-fields');
  const payloadWrap=modal.querySelector('#sch-payload').closest('label'), targetWrap=modal.querySelector('#sch-target-wrap');
  executor.onchange=()=>{
    const v=executor.value;
    dev.classList.toggle('is-hidden',v!=='equipamento');
    sceneBox.classList.toggle('is-hidden',v!=='cena');
    relayBox.classList.toggle('is-hidden',v!=='rele');
    payloadWrap.style.display=(v==='ia'||v==='fala')?'':'none';
    targetWrap.style.display=(v==='ia'||v==='fala')?'':'none';
  };
  executor.onchange();
  // Cenas e relés vêm da API de automação (os mesmos de Operações › Cenas e regras).
  getJson('/casa/api/automacao.php?acao=estado').then(st=>{
    const sc=modal.querySelector('#sch-scene'), rl=modal.querySelector('#sch-relay');
    sc.innerHTML=(st.scenes||[]).length?st.scenes.map(x=>'<option value="'+attr(x.id)+'">'+esc(x.nome)+(x.ativo?'':' (pausada)')+'</option>').join(''):'<option value="">Nenhuma cena — crie em Cenas e regras</option>';
    const relays=(st.devices||[]).filter(d=>d.is_relay);
    rl.innerHTML=relays.length?relays.map(d=>'<option value="'+attr(d.device_id)+'">'+esc(d.nome)+(d.localizacao?' · '+esc(d.localizacao):'')+'</option>').join(''):'<option value="">Nenhum relé registrado</option>';
  }).catch(()=>{modal.querySelector('#sch-scene').innerHTML='<option value="">Falha ao carregar</option>';modal.querySelector('#sch-relay').innerHTML='<option value="">Falha ao carregar</option>';});
  modal.querySelector('[data-save]').onclick=async()=>{
    const title=modal.querySelector('#sch-title').value.trim();
    const cron=modal.querySelector('#sch-cron').value.trim();
    const payloadText=modal.querySelector('#sch-payload').value.trim();
    const msg=modal.querySelector('#sch-msg');
    if(!title){msg.textContent='Informe o título.';msg.className='ja-schedule-message error';return;}
    if(!scheduleCronValid(cron)){msg.textContent='Cron inválido. Use 5 campos, por exemplo: 0 8 * * *';msg.className='ja-schedule-message error';return;}
    let body={acao:'criar',titulo:title,descricao:modal.querySelector('#sch-desc').value.trim(),cron_expr:cron,executor:executor.value,target_node:modal.querySelector('#sch-target').value.trim()||'local',payload:payloadText};
    if(executor.value==='cena'){
      body.scene_id=Number(modal.querySelector('#sch-scene').value||0);body.payload='';
      if(!body.scene_id){msg.textContent='Escolha a cena.';msg.className='ja-schedule-message error';return;}
    }else if(executor.value==='rele'){
      body.device_id=modal.querySelector('#sch-relay').value;body.relay_on=modal.querySelector('#sch-relay-on').value==='1';body.payload='';
      if(!body.device_id){msg.textContent='Escolha o relé.';msg.className='ja-schedule-message error';return;}
    }else if(executor.value==='equipamento'){
      body.device_id=Number(modal.querySelector('#sch-device-id').value||0);
      body.devparname=modal.querySelector('#sch-device-par').value.trim()||'dev1';
      body.valor=modal.querySelector('#sch-device-value').value;
      if(!body.device_id){msg.textContent='Informe o ID do equipamento.';msg.className='ja-schedule-message error';return;}
    }else if(!payloadText){msg.textContent='Informe o comando ou mensagem.';msg.className='ja-schedule-message error';return;}
    const save=modal.querySelector('[data-save]');
    save.disabled=true;save.textContent='SALVANDO...';
    try{
      await postJson('/casa/api/agendamentos.php',body);
      close();
      renderSchedules();
    }catch(e){
      msg.textContent=e.message||'Falha ao salvar.';
      msg.className='ja-schedule-message error';
      save.disabled=false;save.textContent='SALVAR AGENDAMENTO';
    }
  };
}
async function renderSchedules(){
  loading('Agendamentos');
  const j=await getJson('/casa/api/agendamentos.php?acao=listar');
  const all=j.dados||[];
  const p=paginate('schedules',all,6);
  const body=cards(p.slice,t=>'<article class="ja-native-card"><h3>'+esc(t.titulo||('Tarefa '+t.id))+'</h3><p>'+esc(t.descricao||'')+'</p><dl><dt>Cron</dt><dd><code>'+esc(scheduleCronLabel(t))+'</code></dd><dt>Executor</dt><dd>'+esc(scheduleExecutorLabel(t))+'</dd><dt>Destino</dt><dd>'+esc(scheduleTargetLabel(t))+'</dd></dl><div class="ja-row-actions">'+actionBtn('RODAR AGORA','run:'+t.id,'primary')+actionBtn(t.ativo?'PAUSAR':'ATIVAR','toggle:'+t.id)+actionBtn('EXCLUIR','delete:'+t.id,'danger')+'</div></article>')+pager('schedules',p);
  moduleShell('Agendamentos',body,actionBtn('NOVO AGENDAMENTO','new','primary'));
  document.querySelector('.ja-native-actions [data-act="new"]')?.addEventListener('click',openScheduleEditor);
  document.querySelectorAll('.ja-native-body [data-act]').forEach(b=>b.onclick=async()=>{
    const [a,id]=b.dataset.act.split(':');
    try{
      if(a==='run') await postJson('/casa/api/agendamentos.php',{acao:'executar',id:Number(id)});
      if(a==='toggle'){
        const t=all.find(x=>String(x.id)===id);
        await postJson('/casa/api/agendamentos.php',{acao:'toggle',id:Number(id),ativo:!Number(t.ativo)});
      }
      if(a==='delete'&&confirm('Excluir agendamento?')) await postJson('/casa/api/agendamentos.php',{acao:'excluir',id:Number(id)});
      renderSchedules();
    }catch(e){alert(e.message||'Falha no agendamento.');}
  });
  bindPager('schedules',p,renderSchedules);
}

// ---------------------------------------------------------------------------
// Cenas e regras (módulo nativo). Cena = conjunto de ações disparadas de uma vez
// (botão EXECUTAR ou um agendamento). Regra = "quando X acontecer, faça Y".
// Comandos LIGAR/DESLIGAR em relés viram estado desejado (api/automation_common.php).
// ---------------------------------------------------------------------------
let automationTab='cenas';
const AUTO_API='/casa/api/automacao.php';
const AUTO_OPS={eq:'=',neq:'≠',gt:'>',gte:'≥',lt:'<',lte:'≤',contains:'contém',exists:'existe'};
function autoCmdLabel(c){
  const k=String(c||'').toLowerCase();
  if(['power_on','on','turn_on','relay_on','switch_on','ligar'].includes(k)) return 'LIGAR';
  if(['power_off','off','turn_off','relay_off','switch_off','desligar'].includes(k)) return 'DESLIGAR';
  if(['toggle','relay_toggle','alternar'].includes(k)) return 'ALTERNAR';
  return String(c||'').toUpperCase();
}
function autoDevName(state,id){const d=(state.devices||[]).find(x=>x.device_id===id);return d?(d.nome||id):id+' (não encontrado)';}
function autoActionsText(state,actions){
  if(!actions||!actions.length) return '<em>Nenhuma ação</em>';
  return '<ul class="ja-auto-steps">'+actions.map(a=>'<li><b>'+esc(autoCmdLabel(a.comando))+'</b> '+esc(autoDevName(state,a.device_id))+'</li>').join('')+'</ul>';
}
function autoCondText(c){
  const f=String(c.field||'').replace(/^data\./,'');
  const v=c.value===true?'ligado/verdadeiro':c.value===false?'desligado/falso':String(c.value??'');
  return esc(f)+' '+esc(AUTO_OPS[c.op]||c.op)+(c.op==='exists'?'':' '+esc(v));
}
function autoRuleWhen(state,r){
  const tc=r.trigger_config||{};
  if(r.trigger_type==='schedule') return 'Horário (formato antigo) — recrie em Operações > Agendamentos';
  const src=tc.device_id?autoDevName(state,tc.device_id):'qualquer dispositivo';
  let t=r.trigger_type==='state'?'O estado de <b>'+esc(src)+'</b> atender':'<b>'+esc(src)+'</b> enviar o evento <b>'+esc(tc.event_type||'(qualquer)')+'</b>';
  if((r.conditions||[]).length) t+=' com '+r.conditions.map(autoCondText).join(' e ');
  return t;
}

async function renderAutomation(){
  loading('Cenas e regras');
  let st;
  try{ st=await getJson(AUTO_API+'?acao=estado'); }
  catch(e){
    moduleShell('Cenas e regras','<div class="ja-empty">'+esc(e.message||'Falha ao carregar.')+'</div>','<button id="auto-retry" class="ja-mini">Tentar novamente</button>');
    document.getElementById('auto-retry').onclick=renderAutomation; return;
  }
  const tabs='<button class="ja-mini '+(automationTab==='cenas'?'primary':'')+'" data-auto-tab="cenas">CENAS ('+st.scenes.length+')</button>'+
    '<button class="ja-mini '+(automationTab==='regras'?'primary':'')+'" data-auto-tab="regras">REGRAS ('+st.rules.length+')</button>'+
    '<button class="ja-mini primary" data-auto-new>'+(automationTab==='cenas'?'+ NOVA CENA':'+ NOVA REGRA')+'</button>';
  let body;
  if(automationTab==='cenas'){
    const intro='<p class="ja-auto-intro"><b>Cena</b> é um conjunto de ações disparadas de uma vez — ex.: "Sair de casa" desliga a bomba e as luzes. Execute pelo botão abaixo, pelo app, ou programe em <b>Operações › Agendamentos</b>.</p>';
    const p=paginate('automation-scenes',st.scenes,6);
    body=intro+(st.scenes.length?cards(p.slice,s=>{
      const lr=s.last_run?('Última execução: '+esc(s.last_run.criado_em)+' · '+esc(s.last_run.status)):'Nunca executada';
      return '<article class="ja-native-card ja-auto-card">'+
        '<header class="ja-auto-head"><h3>'+esc(s.nome)+'</h3><span class="ja-state '+(s.ativo?'ok':'off')+'">'+(s.ativo?'ATIVA':'PAUSADA')+'</span></header>'+
        (s.descricao?'<p>'+esc(s.descricao)+'</p>':'')+autoActionsText(st,s.actions)+'<small class="ja-auto-foot">'+lr+'</small>'+
        '<div class="ja-row-actions">'+actionBtn('EXECUTAR','run:'+s.id,'primary')+actionBtn('EDITAR','edit:'+s.id)+actionBtn(s.ativo?'PAUSAR':'ATIVAR','toggle:'+s.id)+actionBtn('EXCLUIR','delete:'+s.id,'danger')+'</div>'+
      '</article>';
    })+pager('automation-scenes',p):'<div class="ja-empty">Nenhuma cena criada. Use <b>+ NOVA CENA</b> para montar a primeira.</div>');
    moduleShell('Cenas e regras',body,tabs);
    bindPager('automation-scenes',p,renderAutomation);
  }else{
    const intro='<p class="ja-auto-intro"><b>Regra</b> reage sozinha a um dispositivo: "<i>quando</i> o sensor/botão X enviar um evento (ou o estado dele mudar), <i>então</i> ligue/desligue Y". Para horários fixos use <b>Operações › Agendamentos</b>.</p>';
    const p=paginate('automation-rules',st.rules,6);
    body=intro+(st.rules.length?cards(p.slice,r=>'<article class="ja-native-card ja-auto-card">'+
        '<header class="ja-auto-head"><h3>'+esc(r.nome)+'</h3><span class="ja-state '+(r.enabled?'ok':'off')+'">'+(r.enabled?'ATIVA':'PAUSADA')+'</span></header>'+
        '<p><span class="ja-auto-tag">QUANDO</span> '+autoRuleWhen(st,r)+'</p>'+
        '<div><span class="ja-auto-tag">ENTÃO</span>'+autoActionsText(st,r.actions)+'</div>'+
        '<small class="ja-auto-foot">Intervalo mínimo: '+esc(r.cooldown_seconds)+' s · Último disparo: '+esc(r.last_triggered_at||'nunca')+'</small>'+
        '<div class="ja-row-actions">'+(r.trigger_type==='schedule'?'':actionBtn('EDITAR','edit:'+r.id))+actionBtn(r.enabled?'PAUSAR':'ATIVAR','toggle:'+r.id)+actionBtn('EXCLUIR','delete:'+r.id,'danger')+'</div>'+
      '</article>')+pager('automation-rules',p):'<div class="ja-empty">Nenhuma regra criada. Use <b>+ NOVA REGRA</b>.</div>');
    moduleShell('Cenas e regras',body,tabs);
    bindPager('automation-rules',p,renderAutomation);
  }
  document.querySelectorAll('[data-auto-tab]').forEach(b=>b.onclick=()=>{automationTab=b.dataset.autoTab;renderAutomation();});
  document.querySelector('[data-auto-new]').onclick=()=>automationTab==='cenas'?openSceneEditor(st,null):openRuleEditor(st,null);
  document.querySelectorAll('.ja-native-body [data-act]').forEach(b=>b.onclick=async()=>{
    const [a,idS]=b.dataset.act.split(':'); const id=Number(idS);
    const isScene=automationTab==='cenas';
    const item=(isScene?st.scenes:st.rules).find(x=>x.id===id);
    try{
      if(a==='edit') return isScene?openSceneEditor(st,item):openRuleEditor(st,item);
      if(a==='toggle') await postJson(AUTO_API,{acao:isScene?'cena_ativar':'regra_ativar',id,ativo:!(isScene?item.ativo:item.enabled)});
      if(a==='delete'){ if(!confirm('Excluir "'+(item?.nome||'')+'"?')) return; await postJson(AUTO_API,{acao:isScene?'cena_excluir':'regra_excluir',id}); }
      if(a==='run'){
        b.disabled=true;
        let r;
        try{ r=await postJson(AUTO_API,{acao:'cena_executar',id}); }
        catch(e){
          if(/sensível|confirm/i.test(e.message||'') && confirm('Esta cena tem ação sensível. Executar mesmo assim?')) r=await postJson(AUTO_API,{acao:'cena_executar',id,confirmar:true});
          else throw e;
        }
        const errs=(r.errors||[]).length, rel=r.relays_applied||0, other=(r.queued||[]).length-rel;
        alert('Cena "'+(item?.nome||'')+'" executada: '+rel+' relé(s) acionado(s)'+(other>0?', '+other+' comando(s) enviados a outros dispositivos':'')+(errs?', '+errs+' falha(s)':'')+'.');
      }
      renderAutomation();
    }catch(e){ alert(e.message||'Falha na operação.'); b.disabled=false; }
  });
}

function autoDeviceOptions(devices,selected,filter){
  const list=filter?devices.filter(filter):devices;
  const relays=list.filter(d=>d.is_relay), others=list.filter(d=>!d.is_relay);
  const opt=d=>'<option value="'+attr(d.device_id)+'"'+(d.device_id===selected?' selected':'')+'>'+esc(d.nome)+(d.localizacao?' · '+esc(d.localizacao):'')+(String(d.status||'').toLowerCase()==='online'?'':' (offline)')+'</option>';
  let h='<option value="">— escolha —</option>';
  if(relays.length) h+='<optgroup label="Relés">'+relays.map(opt).join('')+'</optgroup>';
  if(others.length) h+='<optgroup label="Outros dispositivos">'+others.map(opt).join('')+'</optgroup>';
  if(selected && !list.some(d=>d.device_id===selected)) h+='<option value="'+attr(selected)+'" selected>'+esc(selected)+' (não encontrado)</option>';
  return h;
}
// Linhas de ação reaproveitadas pelos editores de cena e regra.
function autoActionRow(st,a){
  a=a||{};
  const cmd=a.comando||'power_on';
  const label=autoCmdLabel(cmd);
  const known=['LIGAR','DESLIGAR','ALTERNAR'].includes(label);
  const row=document.createElement('div'); row.className='ja-auto-action';
  row.innerHTML='<select data-f="device">'+autoDeviceOptions(st.devices,a.device_id||'')+'</select>'+
    '<select data-f="cmd"><option value="power_on"'+(label==='LIGAR'?' selected':'')+'>LIGAR</option><option value="power_off"'+(label==='DESLIGAR'?' selected':'')+'>DESLIGAR</option><option value="toggle"'+(label==='ALTERNAR'?' selected':'')+'>ALTERNAR</option><option value="custom"'+(known?'':' selected')+'>OUTRO COMANDO…</option></select>'+
    '<input data-f="custom" placeholder="comando (ex.: volume_up)" value="'+(known?'':attr(cmd))+'">'+
    '<input data-f="payload" placeholder=\'parâmetros JSON (opcional) ex.: {"nivel":50}\' value="'+(known||!a.payload||!Object.keys(a.payload).length?'':attr(JSON.stringify(a.payload)))+'">'+
    '<button type="button" class="ja-mini danger" data-f="del" title="Remover ação">✕</button>';
  const sel=row.querySelector('[data-f=cmd]'), dev=row.querySelector('[data-f=device]');
  const sync=()=>{const c=sel.value==='custom';row.querySelector('[data-f=custom]').style.display=c?'':'none';row.querySelector('[data-f=payload]').style.display=c?'':'none';row.classList.toggle('is-custom',c);};
  dev.onchange=()=>{const d=st.devices.find(x=>x.device_id===dev.value); if(d&&!d.is_relay&&sel.value!=='custom'){sel.value='custom';} sync();};
  sel.onchange=sync; sync();
  row.querySelector('[data-f=del]').onclick=()=>row.remove();
  return row;
}
function autoCollectActions(box){
  const out=[];
  for(const row of box.querySelectorAll('.ja-auto-action')){
    const device_id=row.querySelector('[data-f=device]').value;
    let comando=row.querySelector('[data-f=cmd]').value, payload='';
    if(comando==='custom'){comando=row.querySelector('[data-f=custom]').value.trim();payload=row.querySelector('[data-f=payload]').value.trim();}
    if(!device_id&&!comando) continue;
    if(!device_id) throw new Error('Escolha o dispositivo de cada ação.');
    if(!comando) throw new Error('Informe o comando da ação personalizada.');
    if(payload){try{JSON.parse(payload);}catch(e){throw new Error('Parâmetros JSON inválidos em "'+comando+'".');}}
    out.push({device_id,comando,payload});
  }
  if(!out.length) throw new Error('Adicione pelo menos uma ação.');
  return out;
}
function autoModal(title,inner,onSave){
  document.getElementById('ja-auto-modal')?.remove();
  const m=document.createElement('div'); m.id='ja-auto-modal'; m.className='ja-schedule-backdrop';
  m.innerHTML='<section class="ja-schedule-modal ja-auto-modal" role="dialog" aria-modal="true"><header><strong>'+esc(title)+'</strong><button type="button" data-close>FECHAR</button></header>'+
    '<div class="ja-schedule-form">'+inner+'<div class="ja-schedule-message" data-msg></div></div><footer><button type="button" data-save>SALVAR</button></footer></section>';
  document.body.appendChild(m);
  const close=()=>m.remove();
  m.querySelector('[data-close]').onclick=close;
  m.addEventListener('click',e=>{if(e.target===m)close();});
  const save=m.querySelector('[data-save]'), msg=m.querySelector('[data-msg]');
  save.onclick=async()=>{
    msg.textContent='';msg.className='ja-schedule-message';
    save.disabled=true;save.textContent='SALVANDO...';
    try{ await onSave(m); close(); renderAutomation(); }
    catch(e){ msg.textContent=e.message||'Falha ao salvar.'; msg.className='ja-schedule-message error'; save.disabled=false; save.textContent='SALVAR'; }
  };
  return m;
}
function openSceneEditor(st,s){
  const m=autoModal(s?'EDITAR CENA':'NOVA CENA',
    '<label><span>Nome</span><input data-k="nome" value="'+attr(s?.nome||'')+'" placeholder="Ex.: Sair de casa"></label>'+
    '<label><span>Situação</span><select data-k="ativo"><option value="1">Ativa</option><option value="0"'+(s&&!s.ativo?' selected':'')+'>Pausada</option></select></label>'+
    '<label class="wide"><span>Descrição</span><input data-k="descricao" value="'+attr(s?.descricao||'')+'" placeholder="Opcional"></label>'+
    '<div class="wide ja-auto-block"><span class="ja-auto-label">AÇÕES (executadas em ordem)</span><div data-actions></div><button type="button" class="ja-mini" data-add>+ ADICIONAR AÇÃO</button></div>'+
    '<label class="wide ja-auto-check"><input type="checkbox" data-k="stop"'+(s?.stop_on_error?' checked':'')+'> Parar a cena se uma ação falhar</label>',
    async mm=>{
      const nome=mm.querySelector('[data-k=nome]').value.trim(); if(!nome) throw new Error('Informe o nome da cena.');
      await postJson(AUTO_API,{acao:'cena_salvar',id:s?.id||0,nome,descricao:mm.querySelector('[data-k=descricao]').value.trim(),ativo:mm.querySelector('[data-k=ativo]').value==='1',stop_on_error:mm.querySelector('[data-k=stop]').checked,actions:autoCollectActions(mm.querySelector('[data-actions]'))});
    });
  const box=m.querySelector('[data-actions]');
  (s?.actions?.length?s.actions:[null]).forEach(a=>box.appendChild(autoActionRow(st,a)));
  m.querySelector('[data-add]').onclick=()=>box.appendChild(autoActionRow(st,null));
}
function autoCondRow(fields,c){
  c=c||{};
  const row=document.createElement('div'); row.className='ja-auto-cond';
  const ops=Object.entries(AUTO_OPS).map(([k,v])=>'<option value="'+k+'"'+((c.op||'eq')===k?' selected':'')+'>'+esc(v)+'</option>').join('');
  const val=c.value===true?'true':c.value===false?'false':(c.value??'');
  row.innerHTML='<input data-f="field" list="ja-auto-fields" placeholder="campo (ex.: temperature_c)" value="'+attr(String(c.field||'').replace(/^data\./,''))+'"><select data-f="op">'+ops+'</select><input data-f="value" placeholder="valor (ex.: 30, true)" value="'+attr(val)+'"><button type="button" class="ja-mini danger" data-f="del">✕</button>';
  row.querySelector('[data-f=del]').onclick=()=>row.remove();
  return row;
}
function openRuleEditor(st,r){
  const tc=r?.trigger_config||{};
  const m=autoModal(r?'EDITAR REGRA':'NOVA REGRA',
    '<label><span>Nome</span><input data-k="nome" value="'+attr(r?.nome||'')+'" placeholder="Ex.: Presença acende corredor"></label>'+
    '<label><span>Situação</span><select data-k="ativo"><option value="1">Ativa</option><option value="0"'+(r&&!r.enabled?' selected':'')+'>Pausada</option></select></label>'+
    '<div class="wide ja-auto-block"><span class="ja-auto-label">QUANDO</span><div class="ja-auto-when">'+
      '<select data-k="tipo"><option value="event">o dispositivo enviar um evento</option><option value="state"'+(r?.trigger_type==='state'?' selected':'')+'>o estado do dispositivo atender às condições</option></select>'+
      '<select data-k="src">'+autoDeviceOptions(st.devices,tc.device_id||'')+'</select>'+
      '<input data-k="evt" list="ja-auto-events" placeholder="tipo do evento (ex.: sensor.presence) — vazio = qualquer" value="'+attr(tc.event_type||'')+'">'+
    '</div><datalist id="ja-auto-events"></datalist><datalist id="ja-auto-fields"></datalist>'+
    '<span class="ja-auto-label">E SE (condições — todas precisam ser verdadeiras)</span><div data-conds></div><button type="button" class="ja-mini" data-addc>+ CONDIÇÃO</button></div>'+
    '<div class="wide ja-auto-block"><span class="ja-auto-label">ENTÃO</span><div data-actions></div><button type="button" class="ja-mini" data-add>+ ADICIONAR AÇÃO</button></div>'+
    '<label><span>Intervalo mínimo entre disparos (s)</span><input data-k="cool" type="number" min="0" value="'+attr(r?.cooldown_seconds??60)+'"></label>'+
    '<label><span>Descrição</span><input data-k="descricao" value="'+attr(r?.descricao||'')+'" placeholder="Opcional"></label>',
    async mm=>{
      const nome=mm.querySelector('[data-k=nome]').value.trim(); if(!nome) throw new Error('Informe o nome da regra.');
      const src=mm.querySelector('[data-k=src]').value; if(!src) throw new Error('Escolha o dispositivo que dispara a regra.');
      const conditions=[...mm.querySelectorAll('.ja-auto-cond')].map(x=>({field:x.querySelector('[data-f=field]').value.trim(),op:x.querySelector('[data-f=op]').value,value:x.querySelector('[data-f=value]').value})).filter(c=>c.field);
      await postJson(AUTO_API,{acao:'regra_salvar',id:r?.id||0,nome,descricao:mm.querySelector('[data-k=descricao]').value.trim(),enabled:mm.querySelector('[data-k=ativo]').value==='1',
        trigger_type:mm.querySelector('[data-k=tipo]').value,trigger_device_id:src,trigger_event_type:mm.querySelector('[data-k=evt]').value.trim(),
        conditions,cooldown_seconds:Number(mm.querySelector('[data-k=cool]').value||0),actions:autoCollectActions(mm.querySelector('[data-actions]'))});
    });
  const tipo=m.querySelector('[data-k=tipo]'), srcSel=m.querySelector('[data-k=src]'), evt=m.querySelector('[data-k=evt]');
  const refresh=()=>{
    evt.style.display=tipo.value==='event'?'':'none';
    const d=st.devices.find(x=>x.device_id===srcSel.value);
    m.querySelector('#ja-auto-fields').innerHTML=(d?.data_fields||[]).concat(d?.is_relay?['relay_on']:[]).filter((v,i,a)=>a.indexOf(v)===i).map(f=>'<option value="'+attr(f)+'">').join('');
    m.querySelector('#ja-auto-events').innerHTML=(st.events||[]).filter(e=>e.device_id===srcSel.value).map(e=>'<option value="'+attr(e.tipo)+'">').join('');
  };
  tipo.onchange=refresh; srcSel.onchange=refresh; refresh();
  const conds=m.querySelector('[data-conds]');
  (r?.conditions||[]).forEach(c=>conds.appendChild(autoCondRow([],c)));
  m.querySelector('[data-addc]').onclick=()=>conds.appendChild(autoCondRow([],null));
  const box=m.querySelector('[data-actions]');
  (r?.actions?.length?r.actions:[null]).forEach(a=>box.appendChild(autoActionRow(st,a)));
  m.querySelector('[data-add]').onclick=()=>box.appendChild(autoActionRow(st,null));
}

// Segurança › Atualizações: versões dos clusters (commit instalado x master no
// GitHub) e pedido de atualização forçada. Os nós executam casa-cluster-update,
// que busca os fontes direto do Git a cada ~2 minutos.
// ---------------------------------------------------------------------------
const UPD_API='/casa/api/cluster_updates.php';
const UPD_STATES={atualizado:['ATUALIZADO','ok'],desatualizado:['DESATUALIZADO','warn'],falhou:['FALHOU','off'],sem_contato:['SEM CONTATO','off'],sem_atualizador:['SEM ATUALIZADOR','off'],desconhecido:['DESCONHECIDO','off']};
const UPD_COMP={updated:'atualizado',unchanged:'sem mudança',failed:'FALHOU',not_installed:'não instalado'};
let updTimer=null;
function updSha(s){return s?'<a class="ja-upd-sha" href="https://github.com/marcelomaurin/casa/commit/'+attr(s)+'" target="_blank" rel="noopener">#'+esc(s.slice(0,7))+'</a>':'<span class="ja-upd-none">—</span>';}
function updWhen(v){if(!v)return '—';const d=new Date(String(v).replace(' ','T'));return isNaN(d)?esc(v):esc(d.toLocaleString('pt-BR'));}
async function renderUpdates(refresh){
  clearTimeout(updTimer);
  if(!refresh) loading('Atualizações dos clusters');
  let st;
  try{ st=await getJson(UPD_API+'?acao=estado'+(refresh?'&refresh=1':'')); }
  catch(e){
    moduleShell('Atualizações dos clusters','<div class="ja-empty">'+esc(e.message||'Falha ao carregar.')+'</div>','<button id="upd-retry" class="ja-mini">Tentar novamente</button>');
    document.getElementById('upd-retry').onclick=()=>renderUpdates(true); return;
  }
  const L=st.latest, nodes=st.nodes||[];
  const count=k=>nodes.filter(n=>n.estado===k).length;
  const head='<div class="ja-upd-head"><div><span class="ja-upd-tag">MASTER</span> '+(L?updSha(L.sha)+' '+esc(L.message||'')+'<small>'+(L.date?updWhen(L.date)+(L.author?' · '+esc(L.author):''):'')+(L.source==='nodes'?' (informado pelos nós)':'')+'</small>':'<span class="ja-upd-none">GitHub indisponível agora</span>')+'</div>'+
    '<div class="ja-iot-counts"><span>'+count('atualizado')+' ATUALIZADO(S)</span><span>'+count('desatualizado')+' DESATUALIZADO(S)</span><span>'+(count('falhou')+count('sem_contato')+count('sem_atualizador'))+' ATENÇÃO</span></div></div>'+
    '<p class="ja-upd-intro">Cada cluster consulta a branch <b>'+esc(st.branch)+'</b> no GitHub a cada ~2 minutos e instala os fontes novos sozinho. <b>FORÇAR</b> reinstala todos os arquivos e reinicia os serviços ativos na próxima consulta do nó.</p>';
  const p=paginate('updates',nodes,6);
  const body=nodes.length?cards(p.slice,n=>{
    const [lbl,cls]=UPD_STATES[n.estado]||[String(n.estado||'').toUpperCase(),'off'];
    const comps=Object.entries(n.componentes||{}).filter(([k,c])=>c.status!=='not_installed');
    return '<article class="ja-native-card ja-upd-card">'+
      '<header class="ja-upd-cardhead"><h3>'+esc(n.nome)+'</h3><span class="ja-state '+cls+'">'+lbl+'</span></header>'+
      '<dl><dt>Instalado</dt><dd>'+updSha(n.commit)+(n.branch?' <small>('+esc(n.branch)+')</small>':'')+'</dd>'+
      '<dt>Última verificação</dt><dd>'+updWhen(n.ultima_verificacao)+'</dd>'+
      '<dt>Última atualização</dt><dd>'+updWhen(n.ultima_atualizacao)+'</dd>'+
      '<dt>Atualizador</dt><dd>'+(n.updater_version?'v'+esc(n.updater_version):'<span class="ja-upd-none">não reportou</span>')+(n.ip?' · '+esc(n.ip):'')+'</dd></dl>'+
      (comps.length?'<ul class="ja-upd-comps">'+comps.map(([k,c])=>'<li class="'+(c.status==='failed'?'bad':'')+'"><b>'+esc(k)+'</b> '+esc(UPD_COMP[c.status]||c.status)+(c.files_changed?' ('+esc(c.files_changed)+' arq.)':'')+'</li>').join('')+'</ul>':'')+
      (n.erro?'<p class="ja-upd-err">'+esc(n.erro)+'</p>':'')+
      (n.estado==='sem_atualizador'?'<p class="ja-upd-note">Instale o casa-cluster-update neste nó (clusters/infraestrutura/casa-cluster-update/install.sh).</p>':'')+
      (n.forcar_pendente?'<p class="ja-upd-note">⏳ Atualização forçada pedida '+(n.forcar_pedido_por?'por '+esc(n.forcar_pedido_por)+' ':'')+'em '+updWhen(n.forcar_pedido_em)+' — aguardando o nó.</p>':'')+
      '<div class="ja-row-actions">'+actionBtn(n.forcar_pendente?'AGUARDANDO…':'FORÇAR ATUALIZAÇÃO','force:'+n.device_id,'primary')+'</div>'+
    '</article>';
  })+pager('updates',p):'<div class="ja-empty">Nenhum cluster registrado. Os nós Linux ARM aparecem aqui ao enviar heartbeat ou relatório do atualizador.</div>';
  moduleShell('Atualizações dos clusters','<div class="ja-upd-layout">'+head+body+'</div>','<button class="ja-mini" id="upd-refresh">VERIFICAR AGORA</button><button class="ja-mini primary" id="upd-all"'+(nodes.length?'':' disabled')+'>FORÇAR TODOS</button>');
  bindPager('updates',p,()=>renderUpdates(false));
  document.getElementById('upd-refresh').onclick=()=>renderUpdates(true);
  document.getElementById('upd-all').onclick=async()=>{
    if(!confirm('Forçar a atualização de todos os '+nodes.length+' cluster(s)? Os serviços ativos serão reiniciados.'))return;
    try{await postJson(UPD_API,{acao:'forcar_todos'});renderUpdates(false);}catch(e){alert(e.message);}
  };
  document.querySelectorAll('.ja-upd-card [data-act^="force:"]').forEach(b=>{
    const id=b.dataset.act.slice(6); const n=nodes.find(x=>x.device_id===id);
    if(n&&n.forcar_pendente) b.disabled=true;
    b.onclick=async()=>{
      if(!confirm('Forçar a atualização de "'+(n?.nome||id)+'"? Os serviços ativos serão reiniciados.'))return;
      b.disabled=true;
      try{await postJson(UPD_API,{acao:'forcar',device_id:id});renderUpdates(false);}catch(e){alert(e.message);b.disabled=false;}
    };
  });
  // Enquanto houver pedido pendente, acompanha sozinho (o nó responde em até ~2 min).
  if(nodes.some(n=>n.forcar_pendente)) updTimer=setTimeout(()=>{ if(document.getElementById('upd-refresh')) renderUpdates(false); },15000);
}

async function renderIoT(){
  loading('Dispositivos ESP32 / Arduino / IoT');
  try{
    const j=await crud('dispositivos_cluster');
    const raw=j.dados||[];
    // Strictly filter ONLY ESP32, Arduino, ESP8266 and microcontroller IoT devices.
    // Exclude all cluster machines (Raspberry Pi, Cubieboard, Linux ARM nodes).
    const all=raw.filter(d=>{
      const tipo=String(d.tipo||'').toLowerCase();
      const devId=String(d.device_id||'').toLowerCase();
      const model=String(d.model||'').toLowerCase();
      const caps=Array.isArray(d.capabilities)?d.capabilities.join(' ').toLowerCase():String(d.capabilities||'').toLowerCase();
      if(tipo==='linux-arm'||tipo==='cluster'||tipo==='server'||caps.includes('arm-agent')||
         devId.startsWith('raspberry')||devId.startsWith('cubie')||
         model.includes('raspberry')||model.includes('cubieboard')){
        return false;
      }
      return true;
    });

    const p=paginate('iot',all,8);
    const summary='<p>'+esc(all.length)+' dispositivo(s) ESP32 / Arduino / IoT · '+esc(all.filter(d=>(d.status||'').toLowerCase()==='online').length)+' online. Exclusivo para microcontroladores (câmeras ESP32-CAM, relés, voz e sensores).</p>';

    const body=all.length?cards(p.slice,d=>{
      const tipo=String(d.tipo||'iot').toUpperCase();
      const badgeColor=tipo.includes('ESP32')?'#e06666':(tipo.includes('ARDUINO')?'#00979d':(tipo.includes('ESP8266')?'#f6b26b':'#674ea7'));
      const rssi=Number(d.sinal_rssi||0);
      const rssiLabel=rssi===0?'Cabeada / Ethernet':(rssi+' dBm '+(rssi>-60?'📶 Excelente':(rssi>-75?'📶 Bom':'📶 Fraco')));
      let capsArr=[];
      try{
        capsArr=Array.isArray(d.capabilities)?d.capabilities:(typeof d.capabilities==='string'&&d.capabilities.startsWith('[')?JSON.parse(d.capabilities):[]);
      }catch(e){capsArr=[];}
      const isRelay=capsArr.includes('relay')||capsArr.includes('switch');
      const isCam=capsArr.includes('camera')||capsArr.includes('streaming');

      let actions='';
      if(isRelay){
        actions+='<a href="/casa/dispositivos_iot.php" class="ja-mini" style="margin-right:6px;background:#f59c73;color:#000;font-weight:bold;text-decoration:none;padding:3px 8px;border-radius:4px;">⚡ Relés</a>';
      }
      if(isCam){
        actions+='<a href="/casa/index.php?grupo=SEGURANCA&item=cameras" class="ja-mini" style="margin-right:6px;background:#8eb9ee;color:#000;font-weight:bold;text-decoration:none;padding:3px 8px;border-radius:4px;">📷 Câmera</a>';
      }
      if(d.ip_address){
        actions+='<a href="http://'+esc(d.ip_address)+'/" target="_blank" class="ja-mini" style="background:#444;color:#fff;font-weight:bold;text-decoration:none;padding:3px 8px;border-radius:4px;">🌐 Web IP</a>';
      }

      return '<article class="ja-native-card">'+
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">'+
          '<h3>'+esc(d.nome||d.device_id)+'</h3>'+
          '<span style="background:'+badgeColor+';color:#fff;padding:2px 8px;border-radius:4px;font-size:0.75rem;font-weight:bold;">'+esc(tipo)+'</span>'+
        '</div>'+
        '<p>'+esc(d.localizacao||'Local não definido')+' · <i>'+esc(d.model||'Módulo IoT')+'</i></p>'+
        '<dl>'+
          '<dt>Identificador</dt><dd>'+esc(d.device_id)+'</dd>'+
          '<dt>Endereço IP</dt><dd>'+esc(d.ip_address||'—')+'</dd>'+
          '<dt>MAC Address</dt><dd>'+esc(d.mac_address||'—')+'</dd>'+
          '<dt>Conexão / Sinal</dt><dd>'+esc(rssiLabel)+'</dd>'+
          '<dt>Capacidades</dt><dd>'+esc(capsArr.join(', ')||'Geral')+'</dd>'+
          '<dt>Ações</dt><dd>'+(actions||'—')+'</dd>'+
        '</dl>'+
        '<span class="ja-state '+((d.status||'').toLowerCase()==='online'?'ok':'off')+'">'+esc((d.status||'OFFLINE').toUpperCase())+'</span>'+
      '</article>';
    })+pager('iot',p):
    '<div class="ja-empty">Nenhum módulo ESP32 ou Arduino registrado no momento. Os microcontroladores pareados via Wi-Fi aparecerão aqui automaticamente.</div>';

    moduleShell('Dispositivos ESP32 / Arduino / IoT',summary+body,'<button id="iot-refresh" class="ja-mini">Atualizar lista</button>');
    bindPager('iot',p,renderIoT);
    document.getElementById('iot-refresh').onclick=renderIoT;
  }catch(e){
    moduleShell('Dispositivos ESP32 / Arduino / IoT','<div class="ja-empty">'+esc(e.message||'Falha ao carregar dispositivos.')+'</div>','<button id="iot-retry" class="ja-mini">Tentar novamente</button>');
    document.getElementById('iot-retry').onclick=renderIoT;
  }
}

// ---------------------------------------------------------------------------
// Segurança › Defesa & anti-intrusão. Os contadores abrem janelas flutuantes:
// IPs bloqueados (com data do bloqueio e desbloqueio) e a lista de eventos.
// ---------------------------------------------------------------------------
const SEC_API='/casa/api/seguranca_painel.php';
function secSev(s){const k=String(s||'INFO').toUpperCase();const c={CRITICO:'crit',ALTO:'crit',AVISO:'warn',INFO:'info'}[k]||'info';return '<span class="ja-sec-sev '+c+'">'+esc(k)+'</span>';}
function secWhen(v){if(!v)return '—';const d=new Date(String(v).replace(' ','T'));return isNaN(d)?esc(v):esc(d.toLocaleString('pt-BR'));}
function secModal(title,inner){
  document.getElementById('ja-sec-modal')?.remove();
  const m=document.createElement('div');m.id='ja-sec-modal';m.className='ja-schedule-backdrop';
  m.innerHTML='<section class="ja-schedule-modal ja-sec-modal" role="dialog" aria-modal="true"><header><strong>'+esc(title)+'</strong><button type="button" data-close>FECHAR</button></header><div class="ja-sec-body">'+inner+'</div></section>';
  document.body.appendChild(m);
  const close=()=>{m.remove();document.removeEventListener('keydown',esc_);};
  const esc_=e=>{if(e.key==='Escape')close();};
  document.addEventListener('keydown',esc_);
  m.querySelector('[data-close]').onclick=close;
  m.addEventListener('click',e=>{if(e.target===m)close();});
  return m;
}
async function openBlockedIps(){
  const m=secModal('IPs BLOQUEADOS','<div class="ja-empty">Carregando...</div>');
  const body=m.querySelector('.ja-sec-body');
  try{
    const j=await getJson(SEC_API+'?acao=bloqueados');
    const r=j.regra||{};
    let h='<p class="ja-sec-note">Regra: '+esc(r.falhas)+' falhas em '+esc(r.janela_min)+' min bloqueiam o IP por '+esc(r.bloqueio_min)+' min.</p>';
    const atv=Array.isArray(j?.ativos)?j.ativos:[];
    h+='<h4>Bloqueados agora ('+atv.length+')</h4>';
    h+=atv.length?'<div class="ja-sec-scroll"><table class="ja-sec-table"><thead><tr><th>IP</th><th>Bloqueado em</th><th>Até</th><th>Falhas</th><th>Origem</th><th>Motivo</th><th></th></tr></thead><tbody>'+
      j.ativos.map(a=>'<tr><td class="mono">'+esc(a.ip)+'</td><td>'+secWhen(a.bloqueado_em)+'</td><td>'+secWhen(a.bloqueado_ate)+'<small> ('+esc(a.restante_min)+' min)</small></td><td>'+esc(a.tentativas)+'</td><td>'+esc(a.origem||'—')+'</td><td>'+esc(a.motivo||'')+'</td><td><button class="ja-mini danger" data-unblock="'+attr(a.ip)+'">DESBLOQUEAR</button></td></tr>').join('')+'</tbody></table></div>'
      :'<p class="ja-sec-empty">Nenhum IP bloqueado no momento.</p>';
    const obs=Array.isArray(j?.observacao)?j.observacao:[];
    h+='<h4>Em observação ('+obs.length+')</h4><p class="ja-sec-note">IPs com falhas recentes que ainda não atingiram o limite.</p>';
    h+=obs.length?'<div class="ja-sec-scroll"><table class="ja-sec-table"><thead><tr><th>IP</th><th>Falhas</th><th>Última falha</th><th>Origem</th><th>Motivo</th><th></th></tr></thead><tbody>'+
      obs.map(a=>'<tr><td class="mono">'+esc(a.ip)+'</td><td>'+esc(a.tentativas)+'</td><td>'+secWhen(a.ultima_falha)+'</td><td>'+esc(a.origem||'—')+'</td><td>'+esc(a.motivo||'')+'</td><td><button class="ja-mini" data-unblock="'+attr(a.ip)+'">ZERAR</button></td></tr>').join('')+'</tbody></table></div>'
      :'<p class="ja-sec-empty">Nenhum IP em observação.</p>';
    const hist=Array.isArray(j?.historico)?j.historico:[];
    if(hist.length) h+='<h4>Últimos bloqueios automáticos</h4><div class="ja-sec-scroll"><table class="ja-sec-table"><thead><tr><th>Data</th><th>IP</th><th>Detalhes</th></tr></thead><tbody>'+hist.map(x=>'<tr><td>'+secWhen(x.data_hora)+'</td><td class="mono">'+esc(x.ip)+'</td><td>'+esc(x.detalhes||'')+'</td></tr>').join('')+'</tbody></table></div>';
    body.innerHTML=h;
    body.querySelectorAll('[data-unblock]').forEach(b=>b.onclick=async()=>{
      if(!confirm('Liberar o IP '+b.dataset.unblock+'?'))return;
      b.disabled=true;
      try{await postJson(SEC_API,{acao:'desbloquear',ip:b.dataset.unblock});openBlockedIps();renderSecurity();}catch(e){alert(e.message);b.disabled=false;}
    });
  }catch(e){body.innerHTML='<div class="ja-empty">'+esc(e.message||'Falha ao carregar.')+'</div>';}
}
async function openSecurityEvents(){
  const m=secModal('EVENTOS DE SEGURANÇA',
    '<div class="ja-sec-filters"><select data-f="sev"><option value="">Todas as severidades</option><option>CRITICO</option><option>ALTO</option><option>AVISO</option><option>INFO</option></select>'+
    '<select data-f="fonte"><option value="todos">Painel, hardware e API</option><option value="casa">Painel e hardware</option><option value="api_v1">API v1 (avisos e críticos)</option></select>'+
    '<input data-f="q" placeholder="Buscar IP, evento, usuário ou texto"><button class="ja-mini primary" data-f="go">FILTRAR</button></div>'+
    '<div class="ja-sec-scroll ja-sec-events"><table class="ja-sec-table"><thead><tr><th>Data</th><th>Evento</th><th>IP</th><th>Usuário / cliente</th><th>Severidade</th><th>Origem</th><th>Detalhes</th></tr></thead><tbody></tbody></table></div>'+
    '<div class="ja-sec-more"><span data-f="info"></span><button class="ja-mini" data-f="more" hidden>CARREGAR MAIS</button></div>');
  const tb=m.querySelector('tbody'),info=m.querySelector('[data-f=info]'),more=m.querySelector('[data-f=more]');
  let offset=0,total=0;
  const load=async(reset)=>{
    if(reset){offset=0;total=0;tb.innerHTML='<tr><td colspan="7" class="ja-sec-empty">Carregando...</td></tr>';}
    const q=new URLSearchParams({acao:'eventos',limite:'50',offset:String(offset),sev:m.querySelector('[data-f=sev]').value,fonte:m.querySelector('[data-f=fonte]').value,q:m.querySelector('[data-f=q]').value.trim()});
    try{
      const j=await getJson(SEC_API+'?'+q.toString());
      if(reset)tb.innerHTML='';
      tb.insertAdjacentHTML('beforeend',j.eventos.map(e=>'<tr class="'+(e.bloqueado==1?'blocked':'')+'"><td>'+secWhen(e.data_hora)+'</td><td><b>'+esc(e.evento)+'</b></td><td class="mono">'+esc(e.ip||'—')+'</td><td>'+esc(e.usuario||'—')+'</td><td>'+secSev(e.severidade)+'</td><td>'+esc(e.origem||'—')+'</td><td class="det">'+esc(e.detalhes||'')+'</td></tr>').join(''));
      total+=j.eventos.length;offset+=j.eventos.length;
      if(!total)tb.innerHTML='<tr><td colspan="7" class="ja-sec-empty">Nenhum evento encontrado.</td></tr>';
      info.textContent=total?total+' evento(s) exibido(s)':'';
      more.hidden=!j.mais;
    }catch(e){tb.innerHTML='<tr><td colspan="7" class="ja-sec-empty">'+esc(e.message||'Falha ao carregar.')+'</td></tr>';}
  };
  m.querySelector('[data-f=go]').onclick=()=>load(true);
  m.querySelector('[data-f=q]').addEventListener('keydown',e=>{if(e.key==='Enter')load(true);});
  m.querySelectorAll('select').forEach(s=>s.onchange=()=>load(true));
  more.onclick=()=>load(false);
  load(true);
}
async function renderSecurity(){
  loading('Defesa & anti-intrusão');
  let j;
  try{ j=await getJson(SEC_API+'?acao=resumo'); }
  catch(e){
    moduleShell('Defesa & anti-intrusão','<div class="ja-empty">'+esc(e.message||'Falha ao carregar.')+'</div>','<button id="sec-retry" class="ja-mini">Tentar novamente</button>');
    document.getElementById('sec-retry').onclick=renderSecurity; return;
  }
  const summary='<div class="ja-native-summary ja-sec-summary">'+
    '<button type="button" data-open="ips" title="Ver IPs bloqueados"><b>IPs BLOQUEADOS</b><strong>'+esc(j?.bloqueados_ativos ?? 0)+'</strong><small>'+esc(j?.em_observacao ?? 0)+' em observação · ver lista ›</small></button>'+
    '<button type="button" data-open="eventos" title="Ver lista de eventos"><b>EVENTOS (24 h)</b><strong>'+esc(j?.eventos_24h ?? 0)+'</strong><small>'+esc(j?.criticos_24h ?? 0)+' crítico(s) · ver lista ›</small></button></div>';
  const rec=Array.isArray(j?.recentes)?j.recentes:[];
  const body=rec.length?cards(rec,l=>'<article class="ja-native-card ja-sec-card" data-open="eventos"><h3>'+esc(l.evento||'Evento')+'</h3><p>'+esc(l.detalhes||'')+'</p><dl><dt>IP</dt><dd>'+esc(l.ip||'—')+'</dd><dt>Severidade</dt><dd>'+secSev(l.severidade)+'</dd><dt>Origem</dt><dd>'+esc(l.origem||'—')+(l.usuario?' · '+esc(l.usuario):'')+'</dd><dt>Data</dt><dd>'+secWhen(l.data_hora)+'</dd></dl></article>')
    :'<div class="ja-empty">Nenhum evento de segurança registrado ainda.</div>';
  moduleShell('Defesa & anti-intrusão','<div class="ja-sec-layout">'+summary+body+'</div>','<button class="ja-mini" id="sec-refresh">ATUALIZAR</button>');
  document.getElementById('sec-refresh').onclick=renderSecurity;
  document.querySelectorAll('.ja-native-body [data-open]').forEach(el=>el.onclick=()=>el.dataset.open==='ips'?openBlockedIps():openSecurityEvents());
}

// =============================================================================
// MÓDULO: MORDOMO DA CASA
// O que o mordomo está acompanhando, o que decidiu e os ajustes de autonomia e limites.
// Dados: /casa/api/mordomo_painel.php (sessão do painel). Atualiza sozinho a cada 30 s.
// =============================================================================
const MD_API='/casa/api/mordomo_painel.php';
let mdDados=null, mdCarregadoEm=0, mdAba='casos', mdPagina=0, mdTimer=null, mdOcupado=false;
const MD_AUTONOMIA={
  observar:{rotulo:'OBSERVAR',texto:'Só registra o que vê. Não avisa ninguém nem age.'},
  avisar:{rotulo:'AVISAR',texto:'Registra e avisa a família. Ações viram sugestão no aviso.'},
  agir:{rotulo:'AGIR',texto:'Avisa e também executa ordens diretas seguras: luz, irrigação, relé e cena.'}
};
const MD_TIPOS={assistencia:'Assistência',dispositivo_fora:'Fora do ar',bateria_baixa:'Bateria',temperatura:'Temperatura',
  irrigacao_longa:'Irrigação',luz_madrugada:'Luz',movimento_noite:'Movimento',seguranca:'Segurança'};
function mdData(v){ if(!v) return null; const d=new Date(String(v).replace(' ','T')); return isNaN(d)?null:d; }
// Tempo relativo usando o relógio do servidor (evita diferença de fuso entre servidor e navegador).
function mdHa(v){
  const d=mdData(v), agora=mdData(mdDados?.agora);
  if(!d||!agora) return '—';
  const s=Math.max(0,Math.round((agora-d)/1000+(Date.now()-mdCarregadoEm)/1000));
  if(s<60) return 'há '+s+' s';
  if(s<5400) return 'há '+Math.round(s/60)+' min';
  if(s<172800) return 'há '+Math.round(s/3600)+' h';
  return 'há '+Math.round(s/86400)+' dias';
}
function mdSev(s){ const k=String(s||'').toLowerCase(); return '<span class="md-sev '+attr(k)+'">'+esc({alta:'GRAVE',media:'MÉDIA',baixa:'BAIXA'}[k]||k.toUpperCase())+'</span>'; }
function mdParar(){ if(mdTimer){ clearInterval(mdTimer); mdTimer=null; } }

async function renderButler(){
  mdParar();
  loading('Mordomo da casa');
  await mdCarregar();
  mdTimer=setInterval(()=>{
    if(currentItem!=='mordomo'){ mdParar(); return; }
    if(mdAba!=='ajustes' && !mdOcupado) mdCarregar(true);
  },30000);
}
async function mdCarregar(silencioso=false){
  try{
    mdDados=await getJson(MD_API+'?acao=estado'); mdCarregadoEm=Date.now();
  }catch(e){
    if(silencioso) return;
    moduleShell('Mordomo da casa','<div class="ja-empty">'+esc(e.message||'Falha ao carregar o mordomo.')+'</div>','<button class="ja-mini" id="md-retry">TENTAR NOVAMENTE</button>');
    document.getElementById('md-retry').onclick=renderButler; return;
  }
  mdDesenhar();
}
function mdDesenhar(){
  const d=mdDados, aut=d.ajustes.mordomo_autonomia;
  const abertos=d.casos.filter(c=>c.status==='ABERTA'), graves=abertos.filter(c=>c.severidade==='alta').length;
  const vistos=d.casos.length-abertos.length;
  const seg=d.ciclo.segundos, daemons=d.ciclo.daemons||[];
  let cicloTxt, cicloCls;
  if(seg===null){ cicloTxt='NUNCA RODOU'; cicloCls='off'; }
  else if(seg<=180){ cicloTxt=mdHa(d.ciclo.ultimo).toUpperCase(); cicloCls=daemons.length?'ok':'warn'; }
  else { cicloTxt='PARADO '+mdHa(d.ciclo.ultimo).toUpperCase(); cicloCls='off'; }
  // Sem daemon casa-tarefas ativo o ciclo só roda quando alguém aperta RODAR CICLO.
  const cicloSub=daemons.length?esc(daemons.map(x=>x.nome).join(', '))+' ativo(s)':'ciclo automático parado: nenhum daemon casa-tarefas ativo';
  const c24=d.contagem_24h;
  const resumo='<div class="md-resumo">'+
    '<button type="button" class="md-tile" data-aba="ajustes"><b>AUTONOMIA</b><strong class="md-aut '+attr(aut)+'">'+esc(MD_AUTONOMIA[aut]?.rotulo||aut)+'</strong><small>'+esc(MD_AUTONOMIA[aut]?.texto||'')+'</small></button>'+
    '<button type="button" class="md-tile" data-aba="casos"><b>ACOMPANHANDO</b><strong>'+abertos.length+'</strong><small>'+(graves?graves+' grave(s)':'nenhum grave')+(vistos?' · '+vistos+' já visto(s)':'')+'</small></button>'+
    '<button type="button" class="md-tile" data-aba="decisoes"><b>ÚLTIMAS 24 H</b><strong>'+(c24.avisos+c24.acoes)+'</strong><small>'+c24.avisos+' aviso(s) · '+c24.acoes+' ação(ões) · '+c24.ignorados+' ignorado(s)</small></button>'+
    '<div class="md-tile"><b>CICLO</b><strong class="md-ciclo '+cicloCls+'">'+esc(cicloTxt)+'</strong><small>'+cicloSub+'</small></div>'+
  '</div>';
  const abas='<div class="md-abas" role="tablist">'+
    [['casos','CASOS',abertos.length],['decisoes','DECISÕES',null],['ajustes','AJUSTES',null]].map(([k,r,n])=>
      '<button type="button" role="tab" aria-selected="'+(mdAba===k)+'" class="md-aba'+(mdAba===k?' ativa':'')+'" data-aba="'+k+'">'+r+(n!==null?' <span>'+n+'</span>':'')+'</button>').join('')+
  '</div>';
  moduleShell('Mordomo da casa','<div class="md-layout">'+resumo+abas+'<div class="md-area" id="md-area"></div><div id="md-pager"></div></div>',
    '<button class="ja-mini primary" id="md-ciclo" title="Observar a casa e decidir agora"'+(mdOcupado?' disabled':'')+'>'+(mdOcupado?'RODANDO...':'RODAR CICLO')+'</button><button class="ja-mini" id="md-atualizar">ATUALIZAR</button>');
  document.querySelector('.ja-native-head')?.classList.add('md-head');
  document.getElementById('md-atualizar').onclick=()=>mdCarregar();
  document.getElementById('md-ciclo').onclick=mdRodarCiclo;
  document.querySelectorAll('.md-layout [data-aba]').forEach(b=>b.onclick=()=>{ mdAba=b.dataset.aba; mdPagina=0; mdDesenhar(); });
  if(mdAba==='ajustes') mdAjustes(); else mdLista();
}
// Quantas linhas cabem na área visível (o painel não rola).
let mdAlturaLinha=0; // medida da linha real (0 = ainda não medida)
function mdPorPagina(){
  const area=document.getElementById('md-area');
  const alt=area?area.clientHeight:400, linha=(mdAlturaLinha||(window.innerWidth<=760?96:70))+6;
  return Math.max(2,Math.floor((alt+6)/linha));
}
function mdLista(){
  const d=mdDados, area=document.getElementById('md-area');
  let itens, vazio, linha;
  if(mdAba==='casos'){
    itens=d.casos.concat(d.resolvidos_24h.map(r=>Object.assign({},r,{status:'RESOLVIDA'})));
    vazio='Nada para acompanhar agora. A casa está tranquila.';
    linha=c=>{
      const aberto=c.status==='ABERTA';
      const btn=aberto?'<button class="ja-mini'+(c.tipo==='assistencia'?' danger':'')+'" data-dispensar="'+attr(c.id)+'">'+(c.tipo==='assistencia'?'CONFIRMAR ATENDIMENTO':'JÁ VI')+'</button>':'';
      const situacao=aberto?'':(c.status==='DISPENSADA'?'<span class="md-chip">JÁ VISTO</span>':'<span class="md-chip ok">RESOLVIDO '+esc(mdHa(c.resolvida_em).toUpperCase())+'</span>');
      const meta=[esc(MD_TIPOS[c.tipo]||c.tipo),'desde '+esc(mdHa(c.primeira_vez))];
      if(aberto && Number(c.avisos)>0) meta.push(esc(c.avisos)+' aviso(s), o último '+esc(mdHa(c.ultimo_aviso)));
      return '<article class="md-linha sev-'+attr(c.severidade)+(aberto?'':' apagada')+'"><div class="md-corpo"><div class="md-titulo">'+mdSev(c.severidade)+'<span>'+esc(c.titulo)+'</span></div><div class="md-meta">'+meta.join(' · ')+'</div></div><div class="md-acoes">'+situacao+btn+'</div></article>';
    };
  }else{
    itens=d.decisoes;
    vazio='O mordomo ainda não tomou nenhuma decisão.';
    const ROT={avisar:'AVISOU',agir:'AGIU',ignorar:'IGNOROU'}, ORIG={ia:'decidido pela IA',padrao:'automático (IA indisponível)',lembrete:'lembrete',painel:'pelo painel'};
    linha=x=>{
      const rot=x.origem==='painel'?'JÁ VISTO':x.origem==='lembrete'?'LEMBRETE':(ROT[x.acao]||x.acao.toUpperCase());
      let texto=x.acao==='agir'?('Ordem: '+(x.ordem||'—')):(x.acao==='avisar'?(x.mensagem||x.titulo||''):(x.titulo||''));
      const falhou=x.acao==='agir' && Number(x.executado)!==1;
      const meta=[esc(mdHa(x.criado_em)),esc(ORIG[x.origem]||x.origem)];
      if(x.acao==='avisar' && x.resultado) meta.push(esc(String(x.resultado).replace(/^aviso: /,'canais: ')));
      if(x.motivo) meta.push('motivo: '+esc(x.motivo));
      return '<article class="md-linha dec-'+attr(x.acao)+(falhou?' falhou':'')+'"><div class="md-corpo"><div class="md-titulo"><span class="md-acao '+attr(x.origem==='lembrete'?'lembrete':x.acao)+'">'+esc(rot)+'</span><span>'+esc(texto)+'</span></div>'+
        (x.acao==='agir'&&x.titulo?'<div class="md-meta">Caso: '+esc(x.titulo)+'</div>':'')+'<div class="md-meta">'+meta.join(' · ')+'</div></div>'+
        '<div class="md-acoes">'+(falhou?'<span class="md-chip erro">FALHOU</span>':(x.acao==='agir'?'<span class="md-chip ok">FEITO</span>':''))+'</div></article>';
    };
  }
  if(!itens.length){ area.innerHTML='<div class="ja-empty">'+esc(vazio)+'</div>'; document.getElementById('md-pager').innerHTML=''; return; }
  const por=mdPorPagina(), paginas=Math.ceil(itens.length/por);
  mdPagina=Math.min(Math.max(0,mdPagina),paginas-1);
  area.innerHTML='<div class="md-lista">'+itens.slice(mdPagina*por,mdPagina*por+por).map(linha).join('')+'</div>';
  const pg=document.getElementById('md-pager');
  pg.innerHTML=paginas>1?'<div class="ja-pager"><button data-md-pag="-1" aria-label="Página anterior"'+(mdPagina===0?' disabled':'')+'>‹</button><span>'+(mdPagina+1)+' / '+paginas+'</span><button data-md-pag="1" aria-label="Próxima página"'+(mdPagina>=paginas-1?' disabled':'')+'>›</button></div>':'';
  pg.querySelectorAll('[data-md-pag]').forEach(b=>b.onclick=()=>{ mdPagina+=Number(b.dataset.mdPag); mdLista(); });
  area.querySelectorAll('[data-dispensar]').forEach(b=>b.onclick=()=>mdDispensar(b));
  // Primeira vez: mede a linha mais alta desta página e refaz a paginação se couber mais (ou menos).
  const linhas=[...area.querySelectorAll('.md-linha')];
  const maior=Math.max(0,...linhas.map(l=>l.offsetHeight));
  if(maior && Math.abs(maior-mdAlturaLinha)>4){ mdAlturaLinha=maior; if(mdPorPagina()!==por){ mdLista(); } }
}
window.addEventListener('resize',()=>{ if(currentItem==='mordomo' && mdDados && mdAba!=='ajustes'){ mdAlturaLinha=0; mdLista(); } });
async function mdDispensar(btn){
  btn.disabled=true; const original=btn.textContent; btn.textContent='...';
  try{ await postJson(MD_API,{acao:'dispensar',id:Number(btn.dataset.dispensar)}); await mdCarregar(true); }
  catch(e){ btn.disabled=false; btn.textContent=original; alert(e.message||'Falha ao marcar o caso.'); }
}
async function mdRodarCiclo(){
  if(mdOcupado) return;
  mdOcupado=true; mdDesenhar();
  let msg;
  try{
    const r=await postJson(MD_API,{acao:'ciclo'});
    const dec=(r.decisoes||[]).map(x=>({avisar:'avisou',agir:'agiu',ignorar:'ignorou'}[x.acao]||x.acao)+': '+x.observacao);
    msg=r.novas?(r.novas+' caso(s) novo(s). '+dec.join(' | ')):('Nenhum caso novo'+(r.resolvidas?'; '+r.resolvidas+' resolvido(s)':'')+'.');
    if(r.lembretes) msg+=' '+r.lembretes+' lembrete(s) enviado(s).';
  }catch(e){ msg=e.message||'Falha no ciclo.'; }
  mdOcupado=false;
  await mdCarregar(true);
  const area=document.getElementById('md-area');
  if(area){ const aviso=document.createElement('div'); aviso.className='md-aviso'; aviso.setAttribute('role','status'); aviso.textContent=msg; area.prepend(aviso); setTimeout(()=>aviso.remove(),8000); }
}
function mdAjustes(){
  const d=mdDados, a=d.ajustes, area=document.getElementById('md-area');
  document.getElementById('md-pager').innerHTML='';
  const bloqueado=!d.admin;
  const sil=String(a.mordomo_silencio||'0-0').split('-').map(Number), semSil=sil[0]===sil[1];
  const horas=sel=>Array.from({length:24},(_,h)=>'<option value="'+h+'"'+(h===sel?' selected':'')+'>'+String(h).padStart(2,'0')+':00</option>').join('');
  const campo=(k,rot,un,tipo='number',extra='')=>'<label class="md-campo"><span>'+esc(rot)+'</span><div><input id="md-'+k+'" type="'+tipo+'" value="'+attr(a['mordomo_'+k])+'" '+extra+(bloqueado?' disabled':'')+'>'+(un?'<em>'+esc(un)+'</em>':'')+'</div></label>';
  area.innerHTML='<form class="md-ajustes" id="md-form" novalidate>'+
    '<fieldset class="md-autonomia"'+(bloqueado?' disabled':'')+'><legend>Autonomia</legend>'+
      Object.entries(MD_AUTONOMIA).map(([k,v])=>'<label class="md-opcao'+(a.mordomo_autonomia===k?' marcada':'')+'"><input type="radio" name="md-aut" value="'+k+'"'+(a.mordomo_autonomia===k?' checked':'')+'><strong>'+v.rotulo+'</strong><small>'+esc(v.texto)+'</small></label>').join('')+
    '</fieldset>'+
    '<div class="md-campos">'+
      campo('offline_min','Fora do ar após','min','number','min="2" max="1440" step="1"')+
      campo('bateria_min','Bateria baixa abaixo de','%','number','min="1" max="100" step="1"')+
      campo('temp_min','Temperatura mínima','°C','number','min="-20" max="60" step="0.5"')+
      campo('temp_max','Temperatura máxima','°C','number','min="-10" max="80" step="0.5"')+
      campo('irrigacao_max_min','Irrigação ligada no máximo','min','number','min="5" max="1440" step="1"')+
      campo('lembrete_min','Lembrete de caso grave a cada','min','number','min="5" max="1440" step="1"')+
      '<div class="md-campo md-silencio"><span>Horário de silêncio <small>(só casos graves tocam e chegam no Telegram)</small></span><div>'+
        '<select id="md-sil-ini" aria-label="Início do silêncio"'+(bloqueado||semSil?' disabled':'')+'>'+horas(semSil?22:sil[0])+'</select><em>até</em>'+
        '<select id="md-sil-fim" aria-label="Fim do silêncio"'+(bloqueado||semSil?' disabled':'')+'>'+horas(semSil?7:sil[1])+'</select>'+
        '<label class="md-check"><input type="checkbox" id="md-sem-sil"'+(semSil?' checked':'')+(bloqueado?' disabled':'')+'> sem silêncio</label></div></div>'+
      '<label class="md-campo md-tipos"><span>Podem ficar fora do ar sem aviso <small>(tipos, separados por vírgula)</small></span><div><input id="md-ignorar_tipos" type="text" value="'+attr(a.mordomo_ignorar_tipos)+'"'+(bloqueado?' disabled':'')+'></div></label>'+
    '</div>'+
    '<div class="md-salvar"><span id="md-msg" role="status">'+(bloqueado?'Somente administradores alteram estes ajustes.':'')+'</span>'+
      '<button type="submit" class="ja-mini primary"'+(bloqueado?' disabled':'')+'>SALVAR AJUSTES</button></div>'+
  '</form>';
  if(bloqueado) return;
  const form=document.getElementById('md-form');
  form.querySelectorAll('input[name="md-aut"]').forEach(r=>r.onchange=()=>form.querySelectorAll('.md-opcao').forEach(o=>o.classList.toggle('marcada',o.querySelector('input').checked)));
  const sem=document.getElementById('md-sem-sil');
  sem.onchange=()=>{ document.getElementById('md-sil-ini').disabled=sem.checked; document.getElementById('md-sil-fim').disabled=sem.checked; };
  form.onsubmit=async ev=>{
    ev.preventDefault();
    const msg=document.getElementById('md-msg'), v=id=>document.getElementById('md-'+id).value;
    const aut=form.querySelector('input[name="md-aut"]:checked')?.value;
    const ini=v('sil-ini'), fim=v('sil-fim');
    if(!sem.checked && ini===fim){ msg.className='erro'; msg.textContent='O início e o fim do silêncio precisam ser diferentes.'; return; }
    if(aut==='agir' && a.mordomo_autonomia!=='agir' && !confirm('Com autonomia AGIR, o mordomo liga e desliga luz, irrigação, relés e cenas sozinho quando julgar necessário. Confirmar?')) return;
    const ajustes={mordomo_autonomia:aut,mordomo_silencio:sem.checked?'0-0':ini+'-'+fim,mordomo_ignorar_tipos:v('ignorar_tipos')};
    ['offline_min','bateria_min','temp_min','temp_max','irrigacao_max_min','lembrete_min'].forEach(k=>ajustes['mordomo_'+k]=v(k));
    msg.className=''; msg.textContent='Salvando...';
    form.querySelectorAll('input,select').forEach(i=>i.removeAttribute('aria-invalid'));
    try{
      const r=await postJson(MD_API,{acao:'salvar',ajustes});
      await mdCarregar(true);
      const m=document.getElementById('md-msg');
      if(m){ m.className='ok'; m.textContent=r.alterados?.length?'Salvo: '+r.alterados.join('; '):'Nada mudou.'; }
    }catch(e){
      msg.className='erro'; msg.textContent=e.message||'Falha ao salvar.';
    }
  };
}

async function renderAddGoogleHome(){
  loading('Adicionar Google Home');
  const body='<div class="ja-native-form" style="max-width:760px;margin:0 auto;padding:12px;">'+
    '<p style="margin-bottom:18px;color:var(--lcars-orange,#f90);font-size:1.05rem;">'+
      esc(uiT('Cadastre sua caixa Google Home ou Nest Mini. O CASA realiza a busca, o pareamento e o registro de forma automática.'))+
    '</p>'+

    '<!-- MODO 1: BLUETOOTH AUTOMÁTICO -->'+
    '<div style="background:#0a0e14;border:2px solid #35e66b;border-radius:14px;padding:14px;margin-bottom:16px;">'+
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">'+
        '<h3 style="margin:0;color:#35e66b;font-size:1rem;">1. PAREAMENTO AUTOMÁTICO VIA BLUETOOTH</h3>'+
        '<span class="ja-state ok">RECOMENDADO</span>'+
      '</div>'+
      '<p style="color:#c7d0d8;margin-bottom:12px;font-size:0.9rem;line-height:1.4;">'+
        'Diga para a sua caixinha: <strong style="color:#fff;">"Ok Google, ativar Bluetooth"</strong> (ela dirá que está pronta para conectar). '+
        'Em seguida, clique no botão abaixo. O daemon do CASA no Raspberry Pi localizará o sinal, fará o pareamento de áudio e registrará a caixa automaticamente.'+
      '</p>'+
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">'+
        '<button type="button" class="ja-mini primary" data-act="do-auto-bt" style="font-size:0.95rem;padding:9px 16px;">▶ INICIAR PAREAMENTO AUTOMÁTICO BLUETOOTH</button>'+
        '<button type="button" class="ja-mini" id="btn-scan-bt-form">Ver Dispositivos Detectados</button>'+
      '</div>'+
      '<div id="add-gh-bt-result" class="ja-google-home-result" style="margin-top:10px;display:none;"></div>'+
      '<div id="add-gh-scanned-list" style="margin-top:10px;"></div>'+
    '</div>'+

    '<!-- MODO 2: WI-FI / VARREDURA POR IP AUTOMÁTICA -->'+
    '<div style="background:#0a0e14;border:2px solid #8fc7ef;border-radius:14px;padding:14px;margin-bottom:16px;">'+
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">'+
        '<h3 style="margin:0;color:#8fc7ef;font-size:1rem;">2. VARREDURA AUTOMÁTICA POR IP (WI-FI / GOOGLE CAST)</h3>'+
        '<span class="ja-state" style="background:#8fc7ef;color:#111;">REDE WI-FI</span>'+
      '</div>'+
      '<p style="color:#c7d0d8;margin-bottom:12px;font-size:0.9rem;line-height:1.4;">'+
        'O daemon do CASA varrerá a rede local (portas 8008/8009) em busca de caixas Google Home / Nest Mini conectadas no Wi-Fi, identificará o nome e modelo, e fará o registro.'+
      '</p>'+
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:10px;">'+
        '<label style="display:flex;align-items:center;gap:6px;font-size:0.85rem;color:#8fc7ef;">'+
          'Sub-rede: <input id="add-gh-wifi-sub" class="ja-input" value="192.168.2" style="width:110px;padding:5px 8px;">'+
        '</label>'+
        '<label style="display:flex;align-items:center;gap:6px;font-size:0.85rem;color:#8fc7ef;">'+
          'IP específico (opcional): <input id="add-gh-wifi-ip-opt" class="ja-input" placeholder="Ex: 192.168.2.45" style="width:140px;padding:5px 8px;">'+
        '</label>'+
      '</div>'+
      '<div>'+
        '<button type="button" class="ja-mini primary" data-act="do-auto-wifi" style="font-size:0.95rem;padding:9px 16px;">▶ INICIAR VARREDURA POR IP NA REDE WI-FI</button>'+
      '</div>'+
      '<div id="add-gh-wifi-result" class="ja-google-home-result" style="margin-top:10px;display:none;"></div>'+
    '</div>'+

    '<!-- MODO 3: CADASTRO MANUAL -->'+
    '<details style="background:#0a0e14;border:1px solid #3f82ad;border-radius:14px;padding:12px;">'+
      '<summary style="color:#8fc7ef;font-weight:bold;cursor:pointer;outline:none;">3. CADASTRO MANUAL (AVANÇADO / PERSONALIZADO)</summary>'+
      '<div style="margin-top:14px;">'+
        '<label class="ja-google-home-field" style="display:block;margin-bottom:12px;">'+
          '<span style="display:block;font-weight:bold;margin-bottom:4px;">Nome do Dispositivo *</span>'+
          '<input id="add-gh-nome" class="ja-input" placeholder="Ex.: Google Home Sala, Nest Mini Quarto" style="width:100%;box-sizing:border-box;">'+
        '</label>'+
        '<label class="ja-google-home-field" style="display:block;margin-bottom:12px;">'+
          '<span style="display:block;font-weight:bold;margin-bottom:4px;">Tipo de Conexão</span>'+
          '<select id="add-gh-tipo" class="ja-select" style="width:100%;box-sizing:border-box;">'+
            '<option value="bluetooth">Bluetooth (Pareamento com Raspberry Pi)</option>'+
            '<option value="wifi">Wi-Fi / Google Cast (IP na rede local)</option>'+
            '<option value="virtual">Dispositivo Virtual / Fila de Fala</option>'+
          '</select>'+
        '</label>'+
        '<div id="add-gh-wifi-box" style="display:none;margin-bottom:12px;">'+
          '<label class="ja-google-home-field" style="display:block;">'+
            '<span style="display:block;font-weight:bold;margin-bottom:4px;">Endereço IP</span>'+
            '<input id="add-gh-ip" class="ja-input" placeholder="Ex.: 192.168.2.45" style="width:100%;box-sizing:border-box;">'+
          '</label>'+
        '</div>'+
        '<div id="add-gh-bt-box" style="margin-bottom:12px;">'+
          '<label class="ja-google-home-field" style="display:block;">'+
            '<span style="display:block;font-weight:bold;margin-bottom:4px;">Endereço MAC Bluetooth</span>'+
            '<input id="add-gh-mac" class="ja-input" placeholder="Ex.: 48:D6:D5:12:34:56" style="width:100%;box-sizing:border-box;">'+
          '</label>'+
        '</div>'+
        '<label class="ja-google-home-field" style="display:block;margin-bottom:16px;">'+
          '<span style="display:block;font-weight:bold;margin-bottom:4px;">Cômodo / Localização</span>'+
          '<input id="add-gh-loc" class="ja-input" placeholder="Ex.: Sala de Estar, Cozinha" value="Residência" style="width:100%;box-sizing:border-box;">'+
        '</label>'+
        '<div class="ja-row-actions">'+
          actionBtn('+ SALVAR MANUALMENTE','do-add-gh','primary')+
        '</div>'+
        '<div id="add-gh-feedback" class="ja-google-home-result" style="margin-top:12px;"></div>'+
      '</div>'+
    '</details>'+

    '<div class="ja-row-actions" style="margin-top:16px;">'+
      actionBtn('VOLTAR AOS DISPOSITIVOS','back-to-gh')+
    '</div>'+
  '</div>';

  moduleShell('Adicionar Google Home',body,actionBtn('VOLTAR','back-to-gh'));

  const tipoSelect=document.getElementById('add-gh-tipo');
  const wifiBox=document.getElementById('add-gh-wifi-box');
  const btBox=document.getElementById('add-gh-bt-box');
  if(tipoSelect){
    tipoSelect.onchange=()=>{
      const v=tipoSelect.value;
      if(wifiBox) wifiBox.style.display=(v==='wifi')?'block':'none';
      if(btBox) btBox.style.display=(v==='bluetooth')?'block':'none';
    };
  }

  // 1. AÇÃO: PAREAMENTO BLUETOOTH AUTOMÁTICO
  document.querySelector('[data-act="do-auto-bt"]')?.addEventListener('click', async()=>{
    const fb=document.getElementById('add-gh-bt-result');
    if(fb){
      fb.style.display='block';
      fb.className='ja-google-home-result pending';
      fb.textContent='Buscando caixas de som em modo de pareamento... Diga "Ok Google, ativar Bluetooth" para a caixinha.';
    }
    try{
      const init=await postJson('/casa/api/google_home.php',{acao:'iniciar_busca',tipo:'bluetooth'});
      if(init.status==='concluido' && init.device){
        if(fb){
          fb.className='ja-google-home-result ok';
          fb.textContent='🎉 Sucesso! Caixinha pareada: '+(init.device.nome||'Google Home')+' ('+(init.device.mac_address||'')+'). Equipamento registrado e online!';
        }
        setTimeout(()=>{ openItem({id:'agentes',label:'Google Home & Áudio',module:'agents'}); }, 1800);
        return;
      }

      const idBusca=init.id_busca;
      let tentativas=0;
      const poll=setInterval(async()=>{
        tentativas++;
        if(tentativas>12){
          clearInterval(poll);
          if(fb){
            fb.className='ja-google-home-result error';
            fb.textContent='Tempo esgotado. Nenhuma caixinha em modo de pareamento detectada. Certifique-se de ativar o Bluetooth no Google Home e tente novamente.';
          }
          return;
        }
        try{
          const s=await getJson('/casa/api/google_home.php?acao=status_busca&id_busca='+encodeURIComponent(idBusca));
          if(s.status==='concluido'){
            clearInterval(poll);
            if(s.resultado?.ok){
              if(fb){
                fb.className='ja-google-home-result ok';
                fb.textContent='🎉 Sucesso! Caixinha pareada: '+(s.device?.nome||s.resultado?.nome||'Google Home')+' ('+(s.device?.mac_address||s.resultado?.mac||'')+'). Registrada no sistema!';
              }
              setTimeout(()=>{ openItem({id:'agentes',label:'Google Home & Áudio',module:'agents'}); }, 1800);
            } else {
              if(fb){
                fb.className='ja-google-home-result error';
                fb.textContent=s.resultado?.erro||'Falha ao parear dispositivo Bluetooth.';
              }
            }
          }
        }catch(e){}
      },2500);
    }catch(e){
      if(fb){fb.style.display='block';fb.className='ja-google-home-result error';fb.textContent=e.message||'Erro ao iniciar busca Bluetooth.';}
    }
  });

  // 2. AÇÃO: VARREDURA WI-FI POR IP AUTOMÁTICA
  document.querySelector('[data-act="do-auto-wifi"]')?.addEventListener('click', async()=>{
    const fb=document.getElementById('add-gh-wifi-result');
    const subnet=document.getElementById('add-gh-wifi-sub')?.value.trim()||'192.168.2';
    const ipEsp=document.getElementById('add-gh-wifi-ip-opt')?.value.trim()||'';
    if(fb){
      fb.style.display='block';
      fb.className='ja-google-home-result pending';
      fb.textContent='Realizando varredura por IP na rede local buscando caixas Google Cast (8008/8009)...';
    }
    try{
      const init=await postJson('/casa/api/google_home.php',{acao:'iniciar_busca',tipo:'wifi',subnet,ip_especifico:ipEsp});
      if(init.status==='concluido' && init.device){
        if(fb){
          fb.className='ja-google-home-result ok';
          fb.textContent='🎉 Sucesso! Caixinha detectada no IP '+(init.device.ip_address||'')+': '+(init.device.nome||'Google Home')+'. Equipamento registrado e online!';
        }
        setTimeout(()=>{ openItem({id:'agentes',label:'Google Home & Áudio',module:'agents'}); }, 1800);
        return;
      }

      const idBusca=init.id_busca;
      let tentativas=0;
      const poll=setInterval(async()=>{
        tentativas++;
        if(tentativas>10){
          clearInterval(poll);
          if(fb){
            fb.className='ja-google-home-result error';
            fb.textContent='Tempo esgotado. Nenhuma caixinha Google Cast encontrada na rede Wi-Fi informada.';
          }
          return;
        }
        try{
          const s=await getJson('/casa/api/google_home.php?acao=status_busca&id_busca='+encodeURIComponent(idBusca));
          if(s.status==='concluido'){
            clearInterval(poll);
            if(s.resultado?.ok){
              if(fb){
                fb.className='ja-google-home-result ok';
                fb.textContent='🎉 Sucesso! Caixinha detectada no IP '+(s.device?.ip_address||s.resultado?.ip||'')+': '+(s.device?.nome||s.resultado?.nome||'Google Home')+'. Registrada no sistema!';
              }
              setTimeout(()=>{ openItem({id:'agentes',label:'Google Home & Áudio',module:'agents'}); }, 1800);
            } else {
              if(fb){
                fb.className='ja-google-home-result error';
                fb.textContent=s.resultado?.erro||'Nenhuma caixa Google Cast encontrada no Wi-Fi.';
              }
            }
          }
        }catch(e){}
      },2500);
    }catch(e){
      if(fb){fb.style.display='block';fb.className='ja-google-home-result error';fb.textContent=e.message||'Erro ao iniciar varredura Wi-Fi.';}
    }
  });

  const carregarBtDescobertos=async()=>{
    const box=document.getElementById('add-gh-scanned-list');
    if(!box) return;
    box.innerHTML='<span style="color:#aaa;font-size:0.9rem;">Consultando dispositivos Bluetooth detectados...</span>';
    try{
      const res=await getJson('/casa/api/google_home.php?acao=bluetooth_dispositivos');
      const list=Array.isArray(res.dispositivos)?res.dispositivos:[];
      if(!list.length){
        box.innerHTML='<span style="color:#aaa;font-size:0.9rem;">Nenhum dispositivo Bluetooth detectado no momento. Clique em Iniciar Pareamento acima.</span>';
        return;
      }
      box.innerHTML='<div style="font-weight:bold;color:#8fc7ef;margin-bottom:6px;font-size:0.85rem;">DISPOSITIVOS BLUETOOTH DETECTADOS PELO DAEMON:</div>'+
        '<div style="display:grid;gap:6px;">'+
        list.map(d=>'<div style="background:#111;border:1px solid #3f82ad;border-radius:8px;padding:6px 10px;display:flex;justify-content:space-between;align-items:center;">'+
          '<div><strong style="color:#fff;">'+esc(d.nome||'Dispositivo Bluetooth')+'</strong> <small style="color:#8fc7ef;">('+esc(d.mac)+')</small>'+
          (d.google_home_provavel?' <span class="ja-state ok" style="font-size:9px;">GOOGLE HOME</span>':'')+
          '</div>'+
          '<button type="button" class="ja-mini primary" data-use-bt-mac="'+attr(d.mac)+'" data-use-bt-name="'+attr(d.nome||'Google Home')+'">PAREAR E USAR</button>'+
        '</div>').join('')+
        '</div>';

      box.querySelectorAll('[data-use-bt-mac]').forEach(btn=>{
        btn.onclick=async()=>{
          const m=btn.getAttribute('data-use-bt-mac');
          const n=btn.getAttribute('data-use-bt-name');
          const macInput=document.getElementById('add-gh-mac');
          const nomeInput=document.getElementById('add-gh-nome');
          if(macInput) macInput.value=m;
          if(nomeInput) nomeInput.value=n;
          if(tipoSelect){tipoSelect.value='bluetooth';tipoSelect.onchange();}
          btn.textContent='Pareando...';
          try{
            await postJson('/casa/api/google_home.php',{acao:'cadastrar',nome:n,tipo_conexao:'bluetooth',mac_address:m,localizacao:'Residência'});
            alert('Caixa '+n+' cadastrada e pareada com sucesso!');
            openItem({id:'agentes',label:'Google Home & Áudio',module:'agents'});
          }catch(e){alert(e.message||'Falha ao parear.');btn.textContent='PAREAR E USAR';}
        };
      });
    }catch(e){
      box.innerHTML='<span style="color:#f66;font-size:0.9rem;">Falha ao consultar Bluetooth: '+esc(e.message||'erro')+'</span>';
    }
  };

  document.getElementById('btn-scan-bt-form')?.addEventListener('click',carregarBtDescobertos);

  document.querySelectorAll('[data-act="back-to-gh"]').forEach(b=>b.addEventListener('click',()=>{
    openItem({id:'agentes',label:'Google Home & Áudio',module:'agents'});
  }));

  document.querySelector('[data-act="do-add-gh"]')?.addEventListener('click',async()=>{
    const nome=document.getElementById('add-gh-nome')?.value.trim();
    const tipo=document.getElementById('add-gh-tipo')?.value||'wifi';
    const ip=document.getElementById('add-gh-ip')?.value.trim();
    const mac=document.getElementById('add-gh-mac')?.value.trim();
    const loc=document.getElementById('add-gh-loc')?.value.trim()||'Residência';
    const fb=document.getElementById('add-gh-feedback');

    if(!nome){
      if(fb){fb.textContent='Por favor, digite o nome do dispositivo.';fb.className='ja-google-home-result error';}
      return;
    }
    if(fb){fb.textContent='Cadastrando Google Home no sistema...';fb.className='ja-google-home-result pending';}

    try{
      const res=await postJson('/casa/api/google_home.php',{
        acao:'cadastrar',
        nome,
        tipo_conexao:tipo,
        ip_address:ip,
        mac_address:mac,
        localizacao:loc
      });
      if(fb){
        fb.textContent=res.mensagem||'Dispositivo cadastrado com sucesso!';
        fb.className='ja-google-home-result ok';
      }
      setTimeout(()=>{
        openItem({id:'agentes',label:'Google Home & Áudio',module:'agents'});
      },1000);
    }catch(e){
      if(fb){fb.textContent=e.message||'Falha ao cadastrar dispositivo.';fb.className='ja-google-home-result error';}
    }
  });
}

async function renderAgents(){
  loading('Google Home & Áudio');
  let ag={dados:[]}, clima={}, gh={online:false,devices:[],registered_devices:[]};
  try {
    const [rAg, rClima, rGh] = await Promise.all([
      crud('agentes_externos').catch(()=>({dados:[]})),
      getJson('/casa/api/agente_externo.php?acao=consultar_clima').catch(()=>({})),
      getJson('/casa/api/google_home.php?acao=status').catch(e=>({online:false,mensagem:e.message,devices:[]}))
    ]);
    if(rAg && rAg.dados) ag = rAg;
    if(rClima) clima = rClima;
    if(rGh) gh = rGh;
  } catch(e) {
    console.warn('Erro ao carregar agentes:', e);
  }

  const all=ag.dados||[];
  const devices=Array.isArray(gh.devices)?gh.devices:[];

  const ghCard='<article class="ja-native-card ja-google-home-card">'+
    '<header style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">'+
      '<h3 style="margin:0;">GOOGLE HOME / CONTROLE</h3>'+
      '<span class="ja-state '+(gh.online?'ok':'off')+'">'+(gh.online?'ONLINE':'OFFLINE')+'</span>'+
    '</header>'+
    '<p>'+esc(gh.mensagem||'Central de caixas de som e áudio JARVIS / COMPUTER.')+'</p>'+
    '<dl><dt>Caixas Online</dt><dd>'+esc(devices.length)+'</dd><dt>Hardware</dt><dd>'+esc(gh.hardware_status||'—')+'</dd></dl>'+
    '<label class="ja-google-home-field"><span>Destino da Fala</span><select id="gh-device"><option value="">Automático (Todas)</option>'+
      devices.map(d=>'<option value="'+attr(d.uuid||d.name||'')+'">'+esc(d.name||d.uuid||'Google Home')+(d.location?' ('+esc(d.location)+')':'')+'</option>').join('')+
    '</select></label>'+
    '<label class="ja-google-home-field"><span>Comando / Texto</span><input id="gh-command" placeholder="Ex.: Como está a casa? ou Luz da sala"></label>'+
    '<div class="ja-row-actions" style="margin-top:8px;">'+
      actionBtn('FALAR NA CAIXA','gh-speak','primary')+
      actionBtn('ENVIAR COMANDO','gh-send')+
    '</div>'+
    '<div id="gh-result" class="ja-google-home-result"></div>'+
  '</article>';

  const speakerCards=devices.map(d=>'<article class="ja-native-card">'+
    '<header style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">'+
      '<h3 style="margin:0;">'+esc(d.name||d.uuid||'Google Home')+'</h3>'+
      '<span class="ja-state ok">ONLINE</span>'+
    '</header>'+
    '<p><strong>Conexão:</strong> '+esc(d.host?'IP: '+d.host:(d.mac?'BT: '+d.mac:(d.tipo_conexao||'Wi-Fi')))+'</p>'+
    '<dl>'+
      '<dt>Cômodo</dt><dd>'+esc(d.location||'Residência')+'</dd>'+
      '<dt>Tipo</dt><dd>'+esc(d.tipo_conexao||(d.mac?'Bluetooth':'Wi-Fi'))+'</dd>'+
      '<dt>Visto</dt><dd>'+esc(d.last_seen||'Agora')+'</dd>'+
    '</dl>'+
    '<div class="ja-row-actions">'+
      '<button class="ja-mini primary" data-quick-speak="'+attr(d.uuid||d.name||'')+'">TESTAR FALA</button>'+
      (d.id?'<button class="ja-mini danger" data-del-gh="'+d.id+'">REMOVER</button>':'')+
    '</div>'+
  '</article>');

  const emptySpeakerCard='<article class="ja-native-card ja-empty">'+
    '<h3>STATUS DO ÁUDIO</h3>'+
    '<p>Nenhuma caixa Google Home online no momento. Dispositivos offline são removidos automaticamente.</p>'+
    '<div class="ja-row-actions" style="margin-top:10px;">'+
      actionBtn('+ ADICIONAR GOOGLE HOME','gh-open-add','primary')+
      actionBtn('BUSCAR BLUETOOTH','gh-scan-bt')+
    '</div>'+
  '</article>';

  const agentCards=all.map(a=>'<article class="ja-native-card">'+
    '<header style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">'+
      '<h3 style="margin:0;">'+esc(a.nome||a.tipo||'Agente')+'</h3>'+
      '<span class="ja-state '+(a.ativo?'ok':'off')+'">'+(a.ativo?'ATIVO':'INATIVO')+'</span>'+
    '</header>'+
    '<p>'+esc(a.descricao||'')+'</p>'+
  '</article>');

  const allCards=[
    ghCard,
    ...(devices.length>0?speakerCards:[emptySpeakerCard]),
    ...agentCards
  ];

  const p=paginate('agents',allCards,6);
  const summary='<div class="ja-native-summary">'+
    '<div><b>CAIXAS ONLINE</b><strong>'+devices.length+'</strong></div>'+
    '<div><b>AGENTES</b><strong>'+all.length+'</strong></div>'+
    '<div><b>CLIMA</b><strong>'+esc(clima.clima?.temperatura||'—')+'</strong></div>'+
  '</div>';

  const body=summary+cards(p.slice,c=>c)+pager('agents',p);
  const headerActions=actionBtn('+ ADICIONAR GOOGLE HOME','gh-open-add','primary')+' '+
    actionBtn('BUSCAR BLUETOOTH','gh-scan-bt')+' '+
    actionBtn('LIMPAR OFFLINE','gh-clean-offline','danger')+' '+
    actionBtn('ATUALIZAR','gh-refresh');

  moduleShell('Google Home & Áudio',body,headerActions);
  bindPager('agents',p,renderAgents);

  document.querySelectorAll('[data-act="gh-open-add"]').forEach(b=>b.addEventListener('click',renderAddGoogleHome));
  document.querySelectorAll('[data-act="gh-refresh"]').forEach(b=>b.addEventListener('click',renderAgents));

  document.querySelectorAll('[data-act="gh-clean-offline"]').forEach(b=>b.addEventListener('click',async()=>{
    if(!confirm('Remover todos os dispositivos offline cadastrados?')) return;
    try{
      const res=await postJson('/casa/api/google_home.php',{acao:'limpar_offline'});
      alert(res.mensagem||'Dispositivos offline removidos com sucesso.');
      renderAgents();
    }catch(e){
      alert(e.message||'Falha ao limpar dispositivos offline.');
    }
  }));

  document.querySelectorAll('[data-act="gh-scan-bt"]').forEach(b=>b.addEventListener('click',async()=>{
    const out=document.getElementById('gh-result');
    if(out){out.textContent='Buscando caixas de som e dispositivos Bluetooth próximos...';out.className='ja-google-home-result pending';}
    try{
      const res=await getJson('/casa/api/google_home.php?acao=bluetooth_dispositivos&auto_add=1');
      const total=res.total||(res.dispositivos?res.dispositivos.length:0);
      const auto=Array.isArray(res.auto_adicionados)?res.auto_adicionados.length:0;
      let msg='Varredura Bluetooth finalizada: '+total+' dispositivo(s) detectado(s).';
      if(auto>0) msg+=' '+auto+' caixa(s) Google Home adicionada(s) automaticamente!';
      if(out){out.textContent=msg;out.className='ja-google-home-result ok';}
      setTimeout(renderAgents, 1500);
    }catch(e){
      if(out){out.textContent=e.message||'Falha ao escanear Bluetooth.';out.className='ja-google-home-result error';}
    }
  }));

  document.querySelectorAll('[data-del-gh]').forEach(btn=>{
    btn.addEventListener('click',async()=>{
      const id=btn.getAttribute('data-del-gh');
      if(!id||!confirm('Remover este dispositivo Google Home?')) return;
      try{
        await postJson('/casa/api/google_home.php',{acao:'excluir',id});
        renderAgents();
      }catch(e){alert(e.message||'Falha ao remover dispositivo.');}
    });
  });

  document.querySelectorAll('[data-quick-speak]').forEach(btn=>{
    btn.addEventListener('click',async()=>{
      const target=btn.getAttribute('data-quick-speak');
      const texto=prompt('Digite a mensagem para falar nesta caixa:','Olá! Jarvis conectado com sucesso.');
      if(!texto) return;
      const devSelect=document.getElementById('gh-device');
      const cmdInput=document.getElementById('gh-command');
      if(devSelect) devSelect.value=target;
      if(cmdInput) cmdInput.value=texto;
      ghSend('falar');
    });
  });

  const ghSend=async(acao)=>{
    const cmd=document.getElementById('gh-command')?.value.trim()||'';
    const device=document.getElementById('gh-device')?.value||'';
    const out=document.getElementById('gh-result');
    if(!cmd){if(out)out.textContent='Digite um comando ou texto para falar.';return;}
    if(out){out.textContent='Enviando para a caixa de som...';out.className='ja-google-home-result pending';}
    try{
      const r=await postJson('/casa/api/google_home.php',{acao,comando:cmd,texto:cmd,device});
      if(out){out.textContent=(r.resposta?r.resposta+' — ':'')+(r.mensagem||'Comando transmitido com sucesso.');out.className='ja-google-home-result ok';}
      if(r.fala_enfileirada && r.id_tarefa){
        for(let i=0;i<40 && out?.isConnected;i++){
          await new Promise(resolve=>setTimeout(resolve,3000));
          const s=await getJson('/casa/api/google_home.php?acao=resultado&id_tarefa='+encodeURIComponent(r.id_tarefa));
          if(s.tarefa?.status==='CONCLUIDA'){out.textContent='O Google Home confirmou a reprodução do áudio.';out.className='ja-google-home-result ok';break;}
          if(['ERRO','CANCELADA'].includes(s.tarefa?.status)){out.textContent=s.tarefa.erro||'A fala não foi concluída.';out.className='ja-google-home-result error';break;}
        }
      }
    }catch(e){if(out){out.textContent=e.message||'Falha no agente.';out.className='ja-google-home-result error';}}
  };

  document.querySelector('[data-act="gh-send"]')?.addEventListener('click',()=>ghSend('comando'));
  document.querySelector('[data-act="gh-speak"]')?.addEventListener('click',()=>ghSend('falar'));
}

async function renderPhrases(){
  loading('Frases & avisos');
  const j=await crud('frases'); const all=j.dados||[]; const p=paginate('phrases',all,6);
  moduleShell('Frases & avisos',cards(p.slice,f=>'<article class="ja-native-card"><h3>'+esc(f.autor||'COMPUTER')+'</h3><p>“'+esc(f.texto||'')+'”</p><div class="ja-row-actions">'+actionBtn('FALAR','speak:'+f.id,'primary')+actionBtn('EXCLUIR','delete:'+f.id,'danger')+'</div></article>')+pager('phrases',p),actionBtn('NOVA','new','primary'));
  document.querySelector('.ja-native-actions [data-act]')?.addEventListener('click',async()=>{
    const texto=prompt('Texto da frase:');
    if(!texto)return;
    const autor=prompt('Autor/origem:','COMPUTER')||'COMPUTER';
    await postJson('/casa/api/crud.php?tabela=frases&acao=criar',{texto,autor});
    renderPhrases();
  });
  document.querySelectorAll('.ja-native-body [data-act]').forEach(b=>b.onclick=async()=>{
    const [a,id]=b.dataset.act.split(':');
    const f=all.find(x=>String(x.id)===id);
    if(a==='speak'&&f){
      if(!speakComputer(f.texto)){
        alert('Não foi encontrada uma voz pt-BR disponível neste navegador.');
      }
      return;
    }
    if(a==='delete'&&confirm('Excluir frase?')){
      await postJson('/casa/api/crud.php?tabela=frases&acao=excluir&id='+id,{});
      renderPhrases();
    }
  });
  bindPager('phrases',p,renderPhrases);
}

async function renderUsers(){
  loading('Usuários & senhas');
  const j=await crud('usuarios'); const all=j.dados||[]; const p=paginate('users',all,6);
  moduleShell('Usuários & senhas',cards(p.slice,u=>'<article class="ja-native-card"><h3>'+esc(u.nome||u.login)+'</h3><dl><dt>Login</dt><dd>'+esc(u.login||'—')+'</dd><dt>E-mail</dt><dd>'+esc(u.email||'—')+'</dd><dt>Perfil</dt><dd>'+esc(u.perfil||'—')+'</dd></dl><span class="ja-state '+(u.ativo?'ok':'off')+'">'+(u.ativo?'ATIVO':'INATIVO')+'</span></article>')+pager('users',p));
  bindPager('users',p,renderUsers);
}

const IA_REMOTE_PROVIDERS={
  runpod:{label:'RunPod',models:['Qwen/Qwen2.5-7B-Instruct','meta-llama/Meta-Llama-3-8B-Instruct','meta-llama/Llama-3.1-8B-Instruct'],endpoint:'',needsEndpoint:true},
  openai:{label:'OpenAI',models:['gpt-4o','gpt-4o-mini','o3-mini','gpt-4.1','gpt-4.1-mini'],endpoint:'https://api.openai.com/v1'},
  gemini:{label:'Google Gemini',models:['gemini-2.5-flash','gemini-2.5-pro','gemini-2.0-flash'],endpoint:'https://generativelanguage.googleapis.com/v1beta'},
  anthropic:{label:'Anthropic Claude',models:['claude-3-5-sonnet-20241022','claude-3-5-haiku-20241022','claude-3-opus-20240229'],endpoint:'https://api.anthropic.com/v1'},
  openrouter:{label:'OpenRouter',models:['meta-llama/llama-3-8b-instruct:free','google/gemma-2-9b-it:free','deepseek/deepseek-r1:free'],endpoint:'https://openrouter.ai/api/v1'},
  cerebras:{label:'Cerebras',models:['qwen-3-235b-a22b-instruct-2507'],endpoint:'https://api.cerebras.ai/v1'},
  deepseek:{label:'DeepSeek',models:['deepseek-chat','deepseek-reasoner'],endpoint:'https://api.deepseek.com/v1'},
  custom:{label:'OpenAI-compatible',models:[],endpoint:''}
};

function cfgSelect(id,label,options,value){
  return '<label><span>'+esc(label)+'</span><select id="'+attr(id)+'">'+options.map(o=>'<option value="'+attr(o.value)+'" '+(String(o.value)===String(value)?'selected':'')+'>'+esc(o.label)+'</option>').join('')+'</select></label>';
}
function cfgInput(id,label,value,type='text',placeholder=''){
  return '<label><span>'+esc(label)+'</span><input id="'+attr(id)+'" type="'+attr(type)+'" value="'+attr(value||'')+'" placeholder="'+attr(placeholder)+'"></label>';
}
function cfgModelField(provider,value){
  const def=IA_REMOTE_PROVIDERS[provider]||IA_REMOTE_PROVIDERS.custom;
  const listId='ja-model-list';
  return '<label><span>Modelo</span><input id="ja-ia-model" list="'+listId+'" value="'+attr(value||'')+'" placeholder="Selecione ou digite o modelo"><datalist id="'+listId+'">'+def.models.map(m=>'<option value="'+attr(m)+'"></option>').join('')+'</datalist></label>';
}

async function renderConfig(){
  loading('Configurações RunPod / IA');
  const [cfg,models]=await Promise.all([
    crud('configuracoes_sistema'),
    getJson('/casa/api/ia_modelos.php?acao=listar').catch(()=>({dados:[]}))
  ]);
  const map={};(cfg.dados||[]).forEach(x=>map[x.chave]=x.valor);

  let mode=(map.ia_provider||'local').toLowerCase();
  let remote=(map.ia_remote_provider||'').toLowerCase();
  if(!['local','remote'].includes(mode)){
    remote=mode==='runpod'?'runpod':(mode==='openai_compatible'?'custom':mode);
    mode=mode==='local'?'local':'remote';
  }
  if(!IA_REMOTE_PROVIDERS[remote]) remote='runpod';

  const localModel=map.local_model||'llama3.2:3b';
  const remoteModel=map.ia_remote_model||
    (remote==='runpod'?map.runpod_model:'')||
    ((remote==='openai'||remote==='custom')?map.openai_model:'')||
    ((IA_REMOTE_PROVIDERS[remote].models||[])[0]||'');
  const remoteKey=map.ia_remote_api_key||
    (remote==='runpod'?map.runpod_api_key:'')||
    ((remote==='openai'||remote==='custom')?map.openai_api_key:'');
  const remoteUrl=map.ia_remote_base_url||
    ((remote==='openai'||remote==='custom')?map.openai_base_url:'')||
    IA_REMOTE_PROVIDERS[remote].endpoint||'';

  const providers=Object.entries(IA_REMOTE_PROVIDERS).map(([value,p])=>({value,label:p.label}));
  let form=
    '<div class="ja-config-grid ja-ai-config">'+
      cfgSelect('ja-ia-mode','Execução',[{value:'local',label:'Local'},{value:'remote',label:'Remoto'}],mode)+
      cfgSelect('ja-routing','Roteamento',[{value:'auto',label:'Automático'},{value:'local_only',label:'Somente local'},{value:'cloud_only',label:'Somente remoto'}],map.ia_routing_mode||'auto')+
      '<div id="ja-local-fields" class="ja-config-subgrid '+(mode==='local'?'':'is-hidden')+'">'+
        cfgInput('ja-local-url','Servidor local',map.local_ollama_url||'http://127.0.0.1:11434','text','http://127.0.0.1:11434')+
        cfgInput('ja-local-model','Modelo local',localModel,'text','llama3.2:3b')+
      '</div>'+
      '<div id="ja-remote-fields" class="ja-config-subgrid '+(mode==='remote'?'':'is-hidden')+'">'+
        cfgSelect('ja-remote-provider','Provedor remoto',providers,remote)+
        '<div id="ja-remote-model-wrap">'+cfgModelField(remote,remoteModel)+'</div>'+
        cfgInput('ja-remote-key','Chave API / Token',remoteKey,'password','Token do provedor')+
        '<div id="ja-remote-url-wrap">'+cfgInput('ja-remote-url','URL / Endpoint',remoteUrl,'text','Endpoint do provedor')+'</div>'+
        '<div id="ja-runpod-endpoint-wrap" class="'+(remote==='runpod'?'':'is-hidden')+'">'+
          cfgSelect('ja-runpod-protocol','Protocolo RunPod',[
            {value:'native',label:'RunPod nativo'},
            {value:'openai',label:'OpenAI-compatible'}
          ],map.runpod_protocol||'openai')+
          cfgInput('ja-runpod-endpoint','RunPod Endpoint ID',map.runpod_endpoint_id||'','text','xxxxxxxxxxxxxxxxxxxxxxxx')+
        '</div>'+
      '</div>'+
    '</div>'+
    '<div class="ja-native-summary"><div><b>MODELOS CADASTRADOS</b><strong>'+esc((models.dados||[]).length)+'</strong></div><div><b>MODO</b><strong id="ja-ai-mode-summary">'+esc(mode==='local'?'LOCAL':IA_REMOTE_PROVIDERS[remote].label.toUpperCase())+'</strong></div></div>';

  moduleShell('Configurações RunPod / IA',form,actionBtn('TESTAR CONEXÃO','test')+actionBtn('SALVAR','save','primary'));

  const modeEl=document.getElementById('ja-ia-mode');
  const providerEl=document.getElementById('ja-remote-provider');

  function updateMode(){
    const isRemote=modeEl.value==='remote';
    document.getElementById('ja-local-fields')?.classList.toggle('is-hidden',isRemote);
    document.getElementById('ja-remote-fields')?.classList.toggle('is-hidden',!isRemote);
    const s=document.getElementById('ja-ai-mode-summary');
    if(s) s.textContent=isRemote?(IA_REMOTE_PROVIDERS[providerEl.value]?.label||'REMOTO').toUpperCase():'LOCAL';
  }
  function updateProvider(){
    const p=providerEl.value;
    const def=IA_REMOTE_PROVIDERS[p]||IA_REMOTE_PROVIDERS.custom;
    const current=document.getElementById('ja-ia-model')?.value||'';
    const modelValue=(def.models.includes(current)||!current)?(current||def.models[0]||''):current;
    document.getElementById('ja-remote-model-wrap').innerHTML=cfgModelField(p,modelValue);
    document.getElementById('ja-runpod-endpoint-wrap')?.classList.toggle('is-hidden',p!=='runpod');
    document.getElementById('ja-remote-url-wrap')?.classList.toggle('is-hidden',p==='runpod');
    const url=document.getElementById('ja-remote-url');
    if(url && (!url.value || Object.values(IA_REMOTE_PROVIDERS).some(x=>x.endpoint===url.value))) url.value=def.endpoint||'';
    updateMode();
  }
  modeEl.onchange=updateMode;
  providerEl.onchange=updateProvider;
  updateProvider();

  document.querySelector('[data-act="test"]')?.addEventListener('click',async()=>{
    const btn=document.querySelector('[data-act="test"]');
    const payload={
      mode:modeEl.value,
      local_url:document.getElementById('ja-local-url')?.value.trim()||'',
      local_model:document.getElementById('ja-local-model')?.value.trim()||'',
      provider:providerEl.value,
      model:document.getElementById('ja-ia-model')?.value.trim()||'',
      api_key:document.getElementById('ja-remote-key')?.value||'',
      base_url:document.getElementById('ja-remote-url')?.value.trim()||'',
      runpod_endpoint_id:document.getElementById('ja-runpod-endpoint')?.value.trim()||'',
      runpod_protocol:document.getElementById('ja-runpod-protocol')?.value||'openai'
    };

    function testUrl(p){
      if(p.mode==='local') return (p.local_url||'').replace(/\/+$/,'')+'/api/generate';
      if(p.provider==='runpod'){
        if(p.runpod_protocol==='native') return 'https://api.runpod.ai/v2/'+encodeURIComponent(p.runpod_endpoint_id)+'/runsync';
        return 'https://api.runpod.ai/v2/'+encodeURIComponent(p.runpod_endpoint_id)+'/openai/v1/chat/completions';
      }
      if(p.provider==='gemini'){
        const b=(p.base_url||'https://generativelanguage.googleapis.com/v1beta').replace(/\/+$/,'');
        return b+'/models/'+encodeURIComponent(p.model)+':generateContent?key=***';
      }
      if(p.provider==='anthropic') return (p.base_url||'https://api.anthropic.com/v1').replace(/\/+$/,'')+'/messages';
      const defs={
        openai:'https://api.openai.com/v1',
        openrouter:'https://openrouter.ai/api/v1',
        cerebras:'https://api.cerebras.ai/v1',
        deepseek:'https://api.deepseek.com/v1'
      };
      const b=(p.base_url||defs[p.provider]||'').replace(/\/+$/,'');
      return /\/chat\/completions$/i.test(b)?b:b+'/chat/completions';
    }

    document.getElementById('ja-ai-test-modal')?.remove();
    const modal=document.createElement('div');
    modal.id='ja-ai-test-modal';
    modal.className='ja-test-modal-backdrop';
    modal.innerHTML=
      '<section class="ja-test-modal" role="dialog" aria-modal="true" aria-labelledby="ja-test-title">'+
        '<header><div><b id="ja-test-title">TESTE DE CONEXÃO IA</b><small id="ja-test-status">INICIANDO</small></div>'+
        '<button type="button" id="ja-test-close">FECHAR</button></header>'+
        '<div class="ja-test-meta"><span>URL</span><code id="ja-test-url"></code></div>'+
        '<div class="ja-test-meta"><span>MODELO</span><code>'+esc(payload.mode==='local'?payload.local_model:payload.model)+'</code></div>'+
        '<div id="ja-test-result-banner" class="ja-test-result-banner running">TESTE EM ANDAMENTO</div>'+
        '<div class="ja-test-log" id="ja-test-log" aria-live="polite"></div>'+
      '</section>';
    document.body.appendChild(modal);

    const close=()=>modal.remove();
    document.getElementById('ja-test-close').onclick=close;
    modal.addEventListener('click',e=>{if(e.target===modal)close();});
    const log=document.getElementById('ja-test-log');
    const status=document.getElementById('ja-test-status');
    const resultBanner=document.getElementById('ja-test-result-banner');
    const url=testUrl(payload);
    document.getElementById('ja-test-url').textContent=url;

    const add=(type,msg)=>{
      const row=document.createElement('div');
      row.className='ja-test-log-line '+type;
      const now=new Date().toLocaleTimeString('pt-BR',{hour12:false});
      row.innerHTML='<time>'+esc(now)+'</time><span>'+esc(msg)+'</span>';
      log.appendChild(row);
      log.scrollTop=log.scrollHeight;
    };

    add('info','Configuração carregada da tela.');
    add('info','Protocolo: '+(payload.mode==='local'?'LOCAL':(payload.provider==='runpod'?'RUNPOD '+payload.runpod_protocol.toUpperCase():payload.provider.toUpperCase())));
    add('info','URL criada: '+url);

    function requestPayloadForLog(p){
      const prompt='Responda somente: OK CASA';
      if(p.mode==='local'){
        return {
          model:p.local_model,
          prompt,
          stream:false,
          options:{num_predict:16,temperature:0}
        };
      }
      if(p.provider==='runpod' && p.runpod_protocol==='native'){
        return {input:{prompt}};
      }
      if(p.provider==='gemini'){
        return {
          contents:[{role:'user',parts:[{text:prompt}]}],
          generationConfig:{maxOutputTokens:16,temperature:0}
        };
      }
      if(p.provider==='anthropic'){
        return {
          model:p.model,
          max_tokens:16,
          temperature:0,
          messages:[{role:'user',content:prompt}]
        };
      }
      return {
        model:p.model,
        messages:[{role:'user',content:prompt}],
        max_tokens:16,
        temperature:0,
        stream:false
      };
    }

    const requestBody=requestPayloadForLog(payload);
    add('info','Payload enviado: '+JSON.stringify(requestBody));
    add('info','Authorization: Bearer ***');
    add('info','Preparando requisição de teste...');
    if(btn){btn.disabled=true;btn.textContent='TESTANDO...';}

    const ini=performance.now();
    await new Promise(r=>setTimeout(r,120));
    add('send','Enviando requisição...');
    status.textContent='AGUARDANDO RESPOSTA';

    async function requestTest(data,label){
      const started=performance.now();
      const resp=await fetch('/casa/api/testar_ia.php',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify(data)
      });
      const elapsed=Math.round(performance.now()-started);
      let raw='';
      let j={};
      try{raw=await resp.text();j=raw?JSON.parse(raw):{};}catch(_){j={};}
      add(resp.ok?'recv':'error',label+' retornou em '+elapsed+' ms — HTTP '+resp.status+'.');
      if(j.tempo_ms!==undefined) add('info','Tempo medido no servidor: '+j.tempo_ms+' ms.');
      if(j.url) add('info','URL executada: '+j.url);
      if(j.body_preview) add(resp.ok?'recv':'error','Resposta HTTP: '+j.body_preview);
      if(!resp.ok){
        const reported=j.erro_reportado||j.mensagem||j.error||raw||('HTTP '+resp.status);
        add('error','Erro reportado: '+reported);
        const e=new Error(reported);
        e.http=resp.status;
        e.dados=j;
        e.elapsed=elapsed;
        throw e;
      }
      return j;
    }

    try{
      let r;
      if(payload.provider==='runpod' && payload.runpod_protocol==='openai'){
        add('send','Pré-teste: consultando /models para verificar worker e autenticação...');
        status.textContent='TESTANDO /MODELS';
        const pre=await requestTest({...payload,stage:'models'},'GET /models');
        if(pre.url) add('info','URL /models: '+pre.url);
        if(pre.modelos_encontrados!==undefined) add('info','Modelos retornados: '+pre.modelos_encontrados+'.');
        if(pre.modelo_presente===false) add('error','O modelo configurado não apareceu em /models.');
        if(pre.modelo_presente===true) add('ok','Modelo configurado encontrado em /models.');
        add('send','Pré-teste concluído. Enviando /chat/completions...');
        status.textContent='TESTANDO CHAT COMPLETIONS';
        r=await requestTest({...payload,stage:'completion'},'POST /chat/completions');
      }else{
        r=await requestTest(payload,'Requisição');
      }
      const ms=Math.round(performance.now()-ini);
      if(r.url) add('info','URL confirmada pelo servidor: '+r.url);
      if(r.resposta) add('recv','Resposta do modelo: '+r.resposta);
      else if(r.mensagem) add('recv',r.mensagem);
      if(r.body_preview) add('recv','Body: '+r.body_preview);
      add('ok','Teste finalizado com sucesso em '+ms+' ms.');
      status.textContent='SUCESSO';
      if(resultBanner){
        resultBanner.className='ja-test-result-banner success';
        resultBanner.textContent='SUCESSO — CONEXÃO REALIZADA';
      }
      modal.querySelector('.ja-test-modal').classList.add('ok');
    }catch(e){
      const ms=Math.round(performance.now()-ini);
      add('error','Falha: '+(e.message||String(e)));
      add('error','Teste encerrado após '+ms+' ms.');
      status.textContent='FALHA';
      if(resultBanner){
        resultBanner.className='ja-test-result-banner failure';
        resultBanner.textContent='FALHA — TESTE NÃO CONCLUÍDO';
      }
      modal.querySelector('.ja-test-modal').classList.add('error');
    }finally{
      if(btn){btn.disabled=false;btn.textContent='TESTAR CONEXÃO';}
    }
  });

    document.querySelector('[data-act="save"]')?.addEventListener('click',async()=>{
    const mode=modeEl.value;
    const provider=providerEl.value;
    const model=document.getElementById('ja-ia-model')?.value.trim()||'';
    const writes={
      ia_provider:mode,
      ia_routing_mode:document.getElementById('ja-routing').value,
      local_ollama_url:document.getElementById('ja-local-url').value.trim(),
      local_model:document.getElementById('ja-local-model').value.trim(),
      ia_remote_provider:provider,
      ia_remote_model:model,
      ia_remote_api_key:document.getElementById('ja-remote-key')?.value||'',
      ia_remote_base_url:document.getElementById('ja-remote-url')?.value.trim()||'',
      runpod_endpoint_id:document.getElementById('ja-runpod-endpoint')?.value.trim()||'',
      runpod_protocol:document.getElementById('ja-runpod-protocol')?.value||'openai'
    };
    // Compatibilidade com as chaves já usadas pelo JARVIS.
    if(provider==='runpod'){
      writes.runpod_model=model;
      writes.runpod_api_key=writes.ia_remote_api_key;
    }
    if(provider==='openai'||provider==='custom'){
      writes.openai_model=model;
      writes.openai_api_key=writes.ia_remote_api_key;
      writes.openai_base_url=writes.ia_remote_base_url;
    }
    for(const [chave,valor] of Object.entries(writes)){
      await postJson('/casa/api/crud.php?tabela=configuracoes_sistema&acao=atualizar',{chave,valor});
    }
    renderConfig();
  });
}

async function copyToClipboard(text, btnElement, successMsg = 'COPIADO!'){
  let success = false;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      success = true;
    } catch(e) {}
  }
  if (!success) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      success = true;
    } catch(e) {}
  }
  if (btnElement) {
    const orig = btnElement.textContent;
    btnElement.textContent = success ? successMsg : 'FALHA AO COPIAR';
    setTimeout(() => { btnElement.textContent = orig; }, 2200);
  }
}

function generateQrCodeToElement(targetEl, textToEncode, size = 240){
  targetEl.innerHTML = '';
  if (typeof QRCode !== 'undefined') {
    try {
      new QRCode(targetEl, {
        text: textToEncode,
        width: size,
        height: size,
        colorDark: '#000000',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.M
      });
      return;
    } catch(e) {}
  }
  const encoded = encodeURIComponent(textToEncode);
  targetEl.innerHTML = '<img src="https://api.qrserver.com/v1/create-qr-code/?size=' + size + 'x' + size + '&data=' + encoded + '" width="' + size + '" height="' + size + '" alt="QR Code">';
}

function openQrCodeModal(tokenData, baseUrl = ''){
  document.getElementById('ja-qr-modal')?.remove();
  const modal = document.createElement('div');
  modal.id = 'ja-qr-modal';
  modal.className = 'ja-schedule-backdrop';

  const token = tokenData.chave_completa || tokenData.token || tokenData.api_key || '';
  const nome = tokenData.nome || tokenData.token?.nome || 'Dispositivo / Integracao';
  const resolvedBaseUrl = baseUrl || (location.origin + '/casa');

  const fullPayloadObj = {
    url: resolvedBaseUrl,
    token: token,
    name: nome
  };
  const jsonText = JSON.stringify(fullPayloadObj, null, 2);
  const rawTokenText = token;

  modal.innerHTML = 
    '<section class="ja-schedule-modal" style="width:min(600px,96vw);" role="dialog" aria-modal="true">' +
      '<header style="background:var(--ja-orange);color:#111;">' +
        '<strong>QR CODE - PAREAMENTO RELOGIO & CELULAR</strong>' +
        '<button type="button" data-close>FECHAR</button>' +
      '</header>' +
      '<div class="ja-qr-modal-body">' +
        '<div style="font-size:12px;color:#8fc7ef;font-weight:700;">' +
          'Aponte a camera do relogio ou celular para o reticulo abaixo.' +
        '</div>' +
        '<div class="ja-qr-types-tabs">' +
          '<button type="button" id="ja-qr-tab-token" class="active">MODO RELOGIO (SOMENTE TOKEN)</button>' +
          '<button type="button" id="ja-qr-tab-json">MODO CELULAR (JSON COMPLETO)</button>' +
        '</div>' +
        '<div class="ja-qr-viewfinder">' +
          '<div class="ja-qr-canvas-box" id="ja-qr-canvas-target"></div>' +
        '</div>' +
        '<pre class="ja-qr-payload-box" id="ja-qr-payload-text"></pre>' +
        '<div class="ja-row-actions" style="margin-top:6px;">' +
          '<button type="button" class="ja-mini primary" id="ja-btn-qr-copy-token">COPIAR TOKEN</button>' +
          '<button type="button" class="ja-mini" id="ja-btn-qr-copy-json">COPIAR JSON</button>' +
        '</div>' +
      '</div>' +
      '<footer>' +
        '<button type="button" data-close style="background:var(--ja-orange);color:#111;">CONCLUIR E FECHAR</button>' +
      '</footer>' +
    '</section>';

  document.body.appendChild(modal);

  const close = () => modal.remove();
  modal.querySelectorAll('[data-close]').forEach(b => b.onclick = close);
  modal.addEventListener('click', e => { if (e.target === modal) close(); });

  const canvasBox = document.getElementById('ja-qr-canvas-target');
  const payloadBox = document.getElementById('ja-qr-payload-text');
  const tabJson = document.getElementById('ja-qr-tab-json');
  const tabToken = document.getElementById('ja-qr-tab-token');
  const btnCopyTok = document.getElementById('ja-btn-qr-copy-token');
  const btnCopyJs = document.getElementById('ja-btn-qr-copy-json');

  let currentMode = 'token'; // Padrão 'token' para relógios

  function renderModalPayload(){
    if (currentMode === 'token') {
      tabToken.classList.add('active');
      tabJson.classList.remove('active');
      payloadBox.textContent = rawTokenText;
      generateQrCodeToElement(canvasBox, rawTokenText, 260);
    } else {
      tabJson.classList.add('active');
      tabToken.classList.remove('active');
      payloadBox.textContent = jsonText;
      generateQrCodeToElement(canvasBox, JSON.stringify(fullPayloadObj), 260);
    }
  }

  tabJson.onclick = () => { currentMode = 'json'; renderModalPayload(); };
  tabToken.onclick = () => { currentMode = 'token'; renderModalPayload(); };

  btnCopyTok.onclick = () => copyToClipboard(rawTokenText, btnCopyTok, 'TOKEN COPIADO!');
  btnCopyJs.onclick = () => copyToClipboard(jsonText, btnCopyJs, 'JSON COPIADO!');

  renderModalPayload();
}

function openNewApiKeyModal(baseUrl, onCreatedCallback){
  document.getElementById('ja-apikey-modal')?.remove();
  const modal = document.createElement('div');
  modal.id = 'ja-apikey-modal';
  modal.className = 'ja-schedule-backdrop';

  modal.innerHTML = 
    '<section class="ja-schedule-modal" style="width:min(620px,96vw);" role="dialog" aria-modal="true">' +
      '<header>' +
        '<strong>CADASTRAR NOVA CHAVE DE API</strong>' +
        '<button type="button" data-close>FECHAR</button>' +
      '</header>' +
      '<form id="ja-form-new-key">' +
        '<div class="ja-config-grid" style="grid-template-columns:1fr;">' +
          '<label>' +
            '<span>NOME / IDENTIFICACAO DO DISPOSITIVO *</span>' +
            '<input type="text" name="nome" placeholder="Ex: Smartwatch LILYGO, Celular Android, Tablet Sala" required autofocus>' +
          '</label>' +
          '<label>' +
            '<span>TIPO DE DEFINICAO DE CHAVE</span>' +
            '<select name="tipo_geracao" id="ja-key-gen-type">' +
              '<option value="auto">Gerar Chave Criptografica Segura Automaticamente (Recomendado)</option>' +
              '<option value="custom">Informar Chave Personalizada Manualmente</option>' +
            '</select>' +
          '</label>' +
          '<div id="ja-custom-token-box" style="display:none;">' +
            '<label>' +
              '<span>DIGITE A CHAVE PERSONALIZADA (Minimo 16 caracteres)</span>' +
              '<input type="text" name="custom_token" placeholder="Insira seu token personalizado seguro">' +
            '</label>' +
          '</div>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">' +
            '<label>' +
              '<span>DISPOSITIVO VINCULADO (OPCIONAL)</span>' +
              '<input type="text" name="device_id" placeholder="Ex: watch-twatch-01, phone-pixel">' +
            '</label>' +
            '<label>' +
              '<span>VALIDADE (DIAS)</span>' +
              '<input type="number" name="validade_dias" placeholder="Vazio = Permanente" min="1" max="3650">' +
            '</label>' +
          '</div>' +
          '<label>' +
            '<span>ESCOPOS DE ACESSO</span>' +
            '<div class="ja-scopes-checkboxes">' +
              '<label><input type="checkbox" name="scopes" value="*" checked> Acesso Total Irrestrito (*)</label>' +
              '<label><input type="checkbox" name="scopes" value="read"> Apenas Leitura (Status / Sensores)</label>' +
              '<label><input type="checkbox" name="scopes" value="devices"> Controle de Dispositivos & Reles</label>' +
              '<label><input type="checkbox" name="scopes" value="audio"> Intercomunicador & Voz</label>' +
              '<label><input type="checkbox" name="scopes" value="tasks.worker"> Daemon / agente de tarefas (fila do planejador)</label>' +
              '<label><input type="checkbox" name="scopes" value="jarvis.command"> Atendimento por IA e comandos ao JARVIS</label>' +
            '</div>' +
          '</label>' +
        '</div>' +
        '<footer>' +
          '<button type="button" data-close>CANCELAR</button>' +
          '<button type="submit" class="primary">GERAR & SALVAR CHAVE</button>' +
        '</footer>' +
      '</form>' +
    '</section>';

  document.body.appendChild(modal);

  const form = modal.querySelector('form');
  const genType = document.getElementById('ja-key-gen-type');
  const customBox = document.getElementById('ja-custom-token-box');

  genType.onchange = () => {
    customBox.style.display = genType.value === 'custom' ? 'block' : 'none';
  };

  const close = () => modal.remove();
  modal.querySelectorAll('[data-close]').forEach(b => b.onclick = close);

  form.onsubmit = async (e) => {
    e.preventDefault();
    const btnSubmit = form.querySelector('button[type="submit"]');
    btnSubmit.disabled = true;
    btnSubmit.textContent = 'CRIANDO...';

    const scopesChecked = Array.from(form.querySelectorAll('input[name="scopes"]:checked')).map(i => i.value);

    const payload = {
      nome: form.nome.value.trim(),
      device_id: form.device_id.value.trim() || null,
      validade_dias: form.validade_dias.value ? Number(form.validade_dias.value) : null,
      scopes: scopesChecked.length ? scopesChecked : ['*']
    };

    if (genType.value === 'custom') {
      const ct = form.custom_token.value.trim();
      if (ct.length < 16) {
        alert('A chave personalizada deve ter pelo menos 16 caracteres para seguranca.');
        btnSubmit.disabled = false;
        btnSubmit.textContent = 'GERAR & SALVAR CHAVE';
        return;
      }
      payload.custom_token = ct;
    }

    try {
      const res = await postJson('/casa/api/crud.php?acao=criar_api_key', payload);
      close();
      if (onCreatedCallback) onCreatedCallback(res);
    } catch(err) {
      alert('Falha ao cadastrar chave: ' + (err.message || String(err)));
      btnSubmit.disabled = false;
      btnSubmit.textContent = 'GERAR & SALVAR CHAVE';
    }
  };
}

async function renderExternal(){
  loading('Acesso Web & API');
  try {
    const [tun, keysRes, masterRes] = await Promise.all([
      crud('devices','status_tunnel').catch(()=>({})),
      crud('api_client_tokens','listar_api_keys').catch(()=>({dados:[]})),
      crud('devices','obter_external_api_key').catch(()=>({}))
    ]);

    const t = tun.tunnel || {};
    const allKeys = Array.isArray(keysRes.dados) ? keysRes.dados : [];
    const activeCount = allKeys.filter(k => k.status_formatado === 'ativo').length;
    const masterKey = masterRes.api_key || '';
    const baseUrl = t.url || (location.origin + '/casa');

    // Desativa restricao rigida de grid do LCARS no elemento pai para nunca estourar a tela
    const bodyNode = document.querySelector('.ja-native-body');
    if (bodyNode) {
      bodyNode.style.display = 'block';
      bodyNode.style.height = '100%';
      bodyNode.style.overflow = 'hidden';
    }

    const topBar = 
      '<div class="ja-api-topbar">' +
        '<div class="ja-api-stat"><b>TUNEL</b><strong>' + esc((t.status||'indisponivel').toUpperCase()) + '</strong></div>' +
        '<div class="ja-api-stat"><b>URL PUBLICA</b><strong title="' + attr(baseUrl) + '">' + esc(baseUrl) + '</strong></div>' +
        '<div class="ja-api-stat"><b>CHAVES ATIVAS</b><strong>' + esc(activeCount) + ' de ' + esc(allKeys.length) + '</strong></div>' +
        '<div class="ja-api-stat"><b>ENDPOINT V1</b><strong>/api/v1/status</strong></div>' +
      '</div>';

    const p = paginate('api_keys', allKeys, 6);

    const cardsHtml = allKeys.length ? 
      '<div class="ja-api-cards-grid">' +
        p.slice.map(k => {
          const isRevoked = k.status_formatado === 'revogado';
          const isExpired = k.status_formatado === 'expirado';
          const stateClass = isRevoked ? 'off ja-state-revoked' : (isExpired ? 'off ja-state-expired' : 'ok');
          const stateLabel = isRevoked ? 'REVOGADO' : (isExpired ? 'EXPIRADO' : 'ATIVO');

          let scopesLabel = 'Acesso Total (*)';
          if (Array.isArray(k.scopes) && k.scopes.length) {
            if (!k.scopes.includes('*')) scopesLabel = k.scopes.join(', ');
          }

          const hasToken = Boolean(k.token);
          const actions = 
            '<div class="ja-row-actions">' +
              (hasToken ? actionBtn('QR CODE', 'qrcode:' + k.id, 'primary') : '') +
              (hasToken ? actionBtn('COPIAR', 'copy:' + k.id) : '') +
              (!isRevoked ? actionBtn('REVOGAR', 'revoke:' + k.id, 'danger') : '') +
              actionBtn('EXCLUIR', 'delete:' + k.id, 'danger') +
            '</div>';

          return '<article class="ja-apikey-card">' +
            '<div class="ja-apikey-head">' +
              '<h3>' + esc(k.nome || ('Chave #' + k.id)) + '</h3>' +
              '<span class="ja-state ' + stateClass + '">' + stateLabel + '</span>' +
            '</div>' +
            '<div class="ja-apikey-meta">' +
              '<div><b>Prefixo:</b> <code>' + esc(k.token_prefix || '-') + '</code></div>' +
              '<div><b>Permissoes:</b> <span title="' + attr(scopesLabel) + '">' + esc(scopesLabel) + '</span></div>' +
              '<div><b>Criado:</b> ' + esc(k.criado_em || '-') + '</div>' +
              '<div><b>Ultimo uso:</b> ' + esc(k.ultimo_uso ? (k.ultimo_uso + (k.ultimo_ip ? ' (' + k.ultimo_ip + ')' : '')) : 'Nunca') + '</div>' +
              '<div><b>Validade:</b> ' + esc(k.expira_em || 'Permanente') + '</div>' +
              (k.revogado_em ? '<div class="ja-txt-danger"><b>Revogado em:</b> ' + esc(k.revogado_em) + '</div>' : '') +
              (k.device_id ? '<div><b>Dispositivo:</b> ' + esc(k.device_id) + '</div>' : '') +
            '</div>' +
            '<div class="ja-card-footer">' +
              actions +
            '</div>' +
          '</article>';
        }).join('') +
      '</div>' + pager('api_keys', p) : 
      '<div class="ja-empty">Nenhuma chave de API registrada. Clique em <b>+ INCLUIR CHAVE</b> acima para cadastrar credenciais para Celular, Relogio ou Home Assistant.</div>';

    const masterSection = 
      '<div class="ja-master-key-box">' +
        '<div class="ja-master-key-head">' +
          '<div>' +
            '<strong>CHAVE MESTRE DO SISTEMA (ACESSO TOTAL IRRESTRITO)</strong>' +
            '<p>Credencial administrativa central. Pode ser utilizada para pareamento de contingencia via QR Code.</p>' +
          '</div>' +
          '<div class="ja-master-key-actions">' +
            '<button type="button" class="ja-mini primary" id="ja-btn-qr-master">QR CODE</button>' +
            '<button type="button" class="ja-mini" id="ja-btn-toggle-master">MOSTRAR</button>' +
            '<button type="button" class="ja-mini" id="ja-btn-copy-master">COPIAR</button>' +
            '<button type="button" class="ja-mini danger" id="ja-btn-rotate-master">ROTACIONAR</button>' +
          '</div>' +
        '</div>' +
        '<div class="ja-config-grid" style="margin-top:8px;">' +
          '<label><span>CHAVE MESTRE</span><input type="password" id="ja-master-key-input" value="' + attr(masterKey) + '" readonly></label>' +
          '<label><span>ENDPOINT OFICIAL</span><input value="/api/v1/status" readonly></label>' +
        '</div>' +
      '</div>';

    // Construcao das opcoes de chaves para o seletor da estacao de QR Code
    let keyOptions = '<option value="master">Chave Mestre (Acesso Total)</option>';
    allKeys.forEach(k => {
      if (k.token) {
        keyOptions += '<option value="' + esc(k.id) + '">Chave: ' + esc(k.nome || ('#' + k.id)) + '</option>';
      }
    });

    // ESTACAO FINAL DE LEITURA DE QR CODE (ULTIMA OPERACAO ROLANDO PARA CIMA)
    const qrStationHtml = 
      '<section class="ja-qr-station" id="ja-qr-station-section">' +
        '<div class="ja-qr-station-badge">CAMERA LEITOR QR CODE (ULTIMA OPERACAO NA ROLAGEM)</div>' +
        '<div class="ja-qr-station-head">' +
          '<h3>ESTACAO DE TRANSMISSAO QR CODE PARA RELOGIO & CELULAR</h3>' +
          '<p>Esta operacao fica posicionada ao final da tela (role para cima). Aponte a camera do seu <b>LILYGO Watch</b> ou smartphone para o reticulo optico abaixo para capturar as credenciais instantaneamente.</p>' +
        '</div>' +
        '<div class="ja-qr-camera-guide">' +
          '<span>&#128247;</span> <span>Dica de Foco: Aproxime a camera do relogio a 10-20 cm da tela. No relogio, utilize o MODO RELOGIO (somente token) para leitura ultra-rapida.</span>' +
        '</div>' +
        '<div class="ja-qr-controls-row">' +
          '<label><span>Chave Selecionada:</span> <select id="ja-qr-station-select">' + keyOptions + '</select></label>' +
          '<div class="ja-qr-types-tabs">' +
            '<button type="button" id="ja-qr-station-btn-token" class="active">MODO RELOGIO (SOMENTE TOKEN)</button>' +
            '<button type="button" id="ja-qr-station-btn-json">MODO CELULAR (JSON COMPLETO)</button>' +
          '</div>' +
        '</div>' +
        '<div class="ja-qr-viewfinder">' +
          '<div class="ja-qr-canvas-box" id="ja-qr-station-canvas"></div>' +
        '</div>' +
        '<pre class="ja-qr-payload-box" id="ja-qr-station-payload"></pre>' +
        '<div class="ja-row-actions">' +
          '<button type="button" class="ja-mini primary" id="ja-qr-station-copy-token">COPIAR TOKEN</button>' +
          '<button type="button" class="ja-mini" id="ja-qr-station-copy-json">COPIAR JSON</button>' +
          '<button type="button" class="ja-mini" id="ja-qr-station-fullscreen">TELA CHEIA / ZOOM</button>' +
          '<a href="/casa/mobile.php" target="_blank" class="ja-mini primary" style="text-decoration:none;display:inline-flex;align-items:center;">APP MOBILE (PWA)</a>' +
          '<a href="/casa/bin/" target="_blank" class="ja-mini" style="text-decoration:none;display:inline-flex;align-items:center;">PASTA /BIN/</a>' +
          '<button type="button" class="ja-mini" id="ja-qr-station-top">ROLAR AO TOPO</button>' +
        '</div>' +
      '</section>';

    const aiAttendanceSection =
      '<section class="ja-master-key-box">' +
        '<div class="ja-master-key-head"><div>' +
          '<strong>ATENDIMENTO POR IA</strong>' +
          '<p>Recebe mensagens e responde com os modelos configurados em Conexões &amp; Modelos de IA. Use uma chave com permissão jarvis.command.</p>' +
        '</div></div>' +
        '<div class="ja-config-grid">' +
          '<label><span>MENSAGENS — POST</span><input value="' + attr(baseUrl.replace(/\/+$/, '') + '/api/v1/ia/atender') + '" readonly></label>' +
          '<label><span>TELEFONIA SIP — POST</span><input value="' + attr(baseUrl.replace(/\/+$/, '') + '/api/v1/sip/atender') + '" readonly></label>' +
        '</div>' +
        '<p>Envie mensagem, session_id e historico_mensagens em JSON. A resposta inclui o texto, a versão para voz e a identificação do modelo utilizado.</p>' +
      '</section>';

    const fullContainer = 
      '<div class="ja-api-container" id="ja-api-scroll-container">' +
        topBar +
        cardsHtml +
        masterSection +
        aiAttendanceSection +
        qrStationHtml +
      '</div>';

    moduleShell(
      'Acesso Web & API',
      fullContainer,
      actionBtn('+ INCLUIR CHAVE', 'new_key', 'primary') +
      ' <a href="/casa/bin/" target="_blank" class="ja-mini" style="margin-left:8px;text-decoration:none;display:inline-flex;align-items:center;background:#ff9900;color:#000;font-weight:bold;padding:6px 12px;border-radius:12px;">DOWNLOADS /BIN/</a>'
    );

    bindPager('api_keys', p, renderExternal);

    // Controles da estacao de QR Code no final da tela
    const qrCanvas = document.getElementById('ja-qr-station-canvas');
    const qrPayloadEl = document.getElementById('ja-qr-station-payload');
    const qrSelect = document.getElementById('ja-qr-station-select');
    const btnModeJson = document.getElementById('ja-qr-station-btn-json');
    const btnModeToken = document.getElementById('ja-qr-station-btn-token');
    const btnCopyStationTok = document.getElementById('ja-qr-station-copy-token');
    const btnCopyStationJson = document.getElementById('ja-qr-station-copy-json');
    const btnFullscreen = document.getElementById('ja-qr-station-fullscreen');
    const btnScrollTop = document.getElementById('ja-qr-station-top');
    const stationSection = document.getElementById('ja-qr-station-section');

    let stationMode = 'token'; // Padrão 'token' para facilitar leitura por câmeras de relógios

    function getSelectedKeyData(){
      const val = qrSelect ? qrSelect.value : 'master';
      if (val === 'master') {
        return {
          token: masterKey,
          nome: 'Chave Mestre CASA / JARVIS'
        };
      }
      const found = allKeys.find(k => String(k.id) === String(val));
      if (found && found.token) {
        return {
          token: found.token,
          nome: found.nome || ('Chave #' + found.id)
        };
      }
      return {
        token: masterKey,
        nome: 'Chave Mestre CASA / JARVIS'
      };
    }

    function updateStationQr(){
      if (!qrCanvas || !qrPayloadEl) return;
      const kData = getSelectedKeyData();
      const payloadObj = {
        url: baseUrl,
        token: kData.token,
        name: kData.nome
      };
      const jsonStr = JSON.stringify(payloadObj, null, 2);
      const textToEncode = (stationMode === 'json') ? JSON.stringify(payloadObj) : kData.token;

      qrPayloadEl.textContent = (stationMode === 'json') ? jsonStr : kData.token;
      generateQrCodeToElement(qrCanvas, textToEncode, 240);
    }

    if (qrSelect) {
      qrSelect.onchange = updateStationQr;
    }

    if (btnModeJson && btnModeToken) {
      btnModeJson.onclick = () => {
        stationMode = 'json';
        btnModeJson.classList.add('active');
        btnModeToken.classList.remove('active');
        updateStationQr();
      };
      btnModeToken.onclick = () => {
        stationMode = 'token';
        btnModeToken.classList.add('active');
        btnModeJson.classList.remove('active');
        updateStationQr();
      };
    }

    if (btnCopyStationTok) {
      btnCopyStationTok.onclick = () => {
        const kData = getSelectedKeyData();
        copyToClipboard(kData.token, btnCopyStationTok, 'TOKEN COPIADO!');
      };
    }

    if (btnCopyStationJson) {
      btnCopyStationJson.onclick = () => {
        const kData = getSelectedKeyData();
        const payloadObj = { url: baseUrl, token: kData.token, name: kData.nome };
        copyToClipboard(JSON.stringify(payloadObj, null, 2), btnCopyStationJson, 'JSON COPIADO!');
      };
    }

    if (btnFullscreen) {
      btnFullscreen.onclick = () => {
        const kData = getSelectedKeyData();
        openQrCodeModal(kData, baseUrl);
      };
    }

    if (btnScrollTop) {
      btnScrollTop.onclick = () => {
        const cont = document.getElementById('ja-api-scroll-container');
        if (cont) cont.scrollTo({ top: 0, behavior: 'smooth' });
      };
    }

    // Rolar suavemente ate a estacao de QR Code no final da tela
    function scrollToQrStation(keyId = null){
      if (keyId && qrSelect) {
        qrSelect.value = String(keyId);
        updateStationQr();
      }
      if (stationSection) {
        stationSection.scrollIntoView({ behavior: 'smooth', block: 'end' });
        stationSection.classList.remove('ja-station-highlight');
        void stationSection.offsetWidth; // Força reflow para reiniciar animação
        stationSection.classList.add('ja-station-highlight');
      }
    }

    // Inicializa a estacao de QR Code
    updateStationQr();

    // Header action: Incluir chave
    document.querySelector('.ja-native-actions [data-act="new_key"]')?.addEventListener('click', () => {
      openNewApiKeyModal(baseUrl, (createdRes) => {
        renderExternal().then(() => {
          setTimeout(() => {
            const newId = createdRes.token?.id || createdRes.id;
            if (newId) scrollToQrStation(newId);
          }, 200);
        });
      });
    });

    // Card actions (QR Code / Copy / Revoke / Delete)
    document.querySelectorAll('.ja-native-body [data-act]').forEach(b => {
      b.onclick = async () => {
        const [act, idStr] = (b.dataset.act || '').split(':');
        const id = Number(idStr);
        if (!id) return;
        const target = allKeys.find(x => Number(x.id) === id);
        const nome = target ? target.nome : ('#' + id);

        if (act === 'qrcode') {
          if (target && target.token) {
            scrollToQrStation(target.id);
          } else {
            alert('Esta chave antiga foi gravada apenas em formato de hash criptografico e nao pode ser reexibida em QR Code. Crie uma nova chave para gerar o QR Code correspondente.');
          }
        }

        if (act === 'copy') {
          if (target && target.token) {
            copyToClipboard(target.token, b, 'COPIADO!');
          }
        }

        if (act === 'revoke') {
          if (!confirm('Atencao: Deseja realmente REVOGAR o acesso da chave "' + nome + '"?\n\nO celular, relogio ou aplicativo que estiver utilizando esta chave perdera a conexao imediatamente.')) return;
          b.disabled = true;
          try {
            await postJson('/casa/api/crud.php?acao=revogar_api_key', { id });
            renderExternal();
          } catch(e) {
            alert('Falha ao revogar chave: ' + (e.message || String(e)));
            b.disabled = false;
          }
        }

        if (act === 'delete') {
          if (!confirm('Deseja EXCLUIR permanentemente a chave "' + nome + '"?\n\nEsta exclusao e definitiva.')) return;
          b.disabled = true;
          try {
            await postJson('/casa/api/crud.php?acao=excluir_api_key', { id });
            renderExternal();
          } catch(e) {
            alert('Falha ao excluir chave: ' + (e.message || String(e)));
            b.disabled = false;
          }
        }
      };
    });

    // Master key QR Code, toggle, copy & rotate
    const masterInput = document.getElementById('ja-master-key-input');
    const btnQrMaster = document.getElementById('ja-btn-qr-master');
    const btnToggleMaster = document.getElementById('ja-btn-toggle-master');
    const btnCopyMaster = document.getElementById('ja-btn-copy-master');
    const btnRotateMaster = document.getElementById('ja-btn-rotate-master');

    if (btnQrMaster) {
      btnQrMaster.onclick = () => {
        scrollToQrStation('master');
      };
    }

    if (btnToggleMaster && masterInput) {
      btnToggleMaster.onclick = () => {
        if (masterInput.type === 'password') {
          masterInput.type = 'text';
          btnToggleMaster.textContent = 'OCULTAR';
        } else {
          masterInput.type = 'password';
          btnToggleMaster.textContent = 'MOSTRAR';
        }
      };
    }

    if (btnCopyMaster && masterInput) {
      btnCopyMaster.onclick = () => copyToClipboard(masterKey, btnCopyMaster, 'COPIADO!');
    }

    if (btnRotateMaster) {
      btnRotateMaster.onclick = async () => {
        if (!confirm('Atencao: Rotacionar a chave mestre INVALIDA a chave anterior imediatamente. Deseja continuar?')) return;
        btnRotateMaster.disabled = true;
        try {
          await crud('devices', 'rotacionar_external_api_key');
          renderExternal();
        } catch(e) {
          alert('Falha ao rotacionar chave: ' + (e.message || String(e)));
          btnRotateMaster.disabled = false;
        }
      };
    }

  } catch(e) {
    showModuleError('Falha ao carregar Acesso Web & API: ' + (e.message || String(e)));
  }
}

function computerVoice(){
  if(!('speechSynthesis' in window)) return null;
  const voices=window.speechSynthesis.getVoices()||[];
  const br=voices.filter(v=>String(v.lang||'').toLowerCase()==='pt-br');
  if(!br.length) return null;
  const femaleHints=['francisca','maria','luciana','fernanda','vitoria','vitória','camila','leticia','letícia','female','feminina','woman'];
  return br.find(v=>femaleHints.some(h=>(String(v.name||'')+' '+String(v.voiceURI||'')).toLowerCase().includes(h))) || br[0];
}
let computerSpeechGeneration=0;
let computerBargeIn=null;
let computerRequestInFlight=false;
let lastComputerSubmission={text:'',at:0};
const COMPUTER_HISTORY_MAX=20; // mensagens (usuário + COMPUTER) enviadas como contexto
function trimComputerHistory(list){ return list.length>COMPUTER_HISTORY_MAX ? list.slice(-COMPUTER_HISTORY_MAX) : list; }
async function startComputerBargeIn(generation){
  stopComputerBargeIn();
  // No celular a fala sai pelo alto-falante do próprio aparelho e o cancelamento de eco
  // não cobre o speechSynthesis: o COMPUTER se interrompia sozinho. Lá usa-se o botão STOP.
  if(isMobileDevice())return;
  if(!navigator.mediaDevices?.getUserMedia)return;
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
    const Ctx=window.AudioContext||window.webkitAudioContext;
    if(!Ctx){stream.getTracks().forEach(t=>t.stop());return;}
    const ctx=new Ctx(),src=ctx.createMediaStreamSource(stream),analyser=ctx.createAnalyser();
    analyser.fftSize=1024; analyser.smoothingTimeConstant=.35; src.connect(analyser);
    const data=new Uint8Array(analyser.fftSize);
    let loudFrames=0;
    const graceUntil=performance.now()+700;
    const state={stream,ctx,raf:0}; computerBargeIn=state;
    const tick=()=>{
      if(computerBargeIn!==state||generation!==computerSpeechGeneration){stopComputerBargeIn();return;}
      analyser.getByteTimeDomainData(data);
      let sum=0;
      for(let i=0;i<data.length;i++){const v=(data[i]-128)/128;sum+=v*v;}
      const rms=Math.sqrt(sum/data.length);
      if(performance.now()<graceUntil){state.raf=requestAnimationFrame(tick);return;}
      loudFrames=rms>.09?loudFrames+1:Math.max(0,loudFrames-1);
      if(loudFrames>=10){
        stopComputerSpeech();
        vozUltimaFalaFim=0; // a pessoa interrompeu: o que ela está dizendo vale
        setTimeout(()=>window.CASAComputerActions?.listen?.(),120);
        return;
      }
      state.raf=requestAnimationFrame(tick);
    };
    state.raf=requestAnimationFrame(tick);
  }catch(e){}
}
function stopComputerBargeIn(){
  const state=computerBargeIn; computerBargeIn=null;
  if(!state)return;
  if(state.raf)cancelAnimationFrame(state.raf);
  state.stream?.getTracks().forEach(t=>t.stop());
  state.ctx?.close?.().catch?.(()=>{});
}
function prepareComputerSpeech(text) {
  let raw=String(text||'').replace(/\r\n?/g,'\n').trim();
  if(!raw)return '';
  raw=raw.replace(/```[^\n]*\n[\s\S]*?```/g,'\nHá um trecho de código na resposta escrita.\n')
    .replace(/^[ \t]*[-*_]{3,}[ \t]*$/gm,'')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g,'$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g,'$1')
    .replace(/^[ \t]{0,3}#{1,6}[ \t]+/gm,'')
    .replace(/^[ \t]{0,3}>[ \t]?/gm,'')
    .replace(/^[ \t]*[-*+][ \t]+/gm,'')
    .replace(/^[ \t]*(\d{1,3})[.)][ \t]+/gm,'Item $1: ')
    .replace(/(?<![\p{L}\p{N}])#[ \t]*(\d+)\b/gu,'número $1')
    .replace(/\*\*([^\n]*?)\*\*/g,'$1')
    .replace(/__([^\n]*?)__/g,'$1')
    .replace(/~~([^\n]*?)~~/g,'$1')
    .replace(/(?<!\w)\*([^*\n]+)\*(?!\w)/g,'$1')
    .replace(/(?<!\w)_([^_\n]+)_(?!\w)/g,'$1')
    .replace(/`([^`\n]+)`/g,'$1')
    .replace(/[ \t]*\|[ \t]*/g,', ')
    .replace(/[ \t]+/g,' ');
  return raw.split(/\n+/).map(line=>{
    line=line.trim().replace(/^,+|,+$/g,'').trim();
    return line ? /[.!?;:]$/.test(line)?line:line+'.' : '';
  }).filter(Boolean).join(' ');
}
function splitComputerSpeech(text,maxChars=140){
  const clean=String(text||'').replace(/\s+/g,' ').trim();
  if(!clean)return [];
  const sentences=clean.match(/[^.!?;:]+[.!?;:]*/g)||[clean];
  const chunks=[];
  for(const raw of sentences){
    let part=raw.trim();
    if(!part)continue;
    while(part.length>maxChars){
      let cut=part.lastIndexOf(' ',maxChars);
      if(cut<Math.floor(maxChars*.55))cut=maxChars;
      chunks.push(part.slice(0,cut).trim());
      part=part.slice(cut).trim();
    }
    if(part)chunks.push(part);
  }
  return chunks;
}
function stopComputerSpeech(){
  computerSpeechGeneration++;
  stopComputerBargeIn();
  if('speechSynthesis' in window)window.speechSynthesis.cancel();
  const btn=document.getElementById('ja-command-stop');
  if(btn){btn.hidden=true;btn.disabled=true;btn.textContent='STOP';}
}
function setComputerSpeaking(active){
  const btn=document.getElementById('ja-command-stop');
  if(btn){btn.hidden=!active;btn.disabled=!active;}
  if(active) vozDescartarEco();
  else vozUltimaFalaFim=Date.now();
  isComputerSpeaking = active;
  updateMobileVoiceBarUI(false);
}
function speakComputer(text){
  const speech=prepareComputerSpeech(text);
  if(!speech || !('speechSynthesis' in window)) return false;
  const synth=window.speechSynthesis;
  const chunks=splitComputerSpeech(speech);
  if(!chunks.length)return false;
  const generation=++computerSpeechGeneration;
  synth.cancel();
  setComputerSpeaking(true);
  startComputerBargeIn(generation);
  let index=0;
  const voice=computerVoice();
  const speakNext=()=>{
    if(generation!==computerSpeechGeneration)return;
    if(index>=chunks.length){setComputerSpeaking(false);stopComputerBargeIn();return;}
    const u=new SpeechSynthesisUtterance(chunks[index++]);
    u.lang='pt-BR';
    u.rate=1;
    u.pitch=1;
    u.volume=1;
    if(voice)u.voice=voice;
    u.onend=()=>{if(generation===computerSpeechGeneration)setTimeout(speakNext,90);};
    u.onerror=(event)=>{
      if(generation!==computerSpeechGeneration)return;
      const err=String(event?.error||'');
      if(err==='canceled'||err==='interrupted'){setComputerSpeaking(false);return;}
      if(index>=chunks.length){setComputerSpeaking(false);return;}
      setTimeout(speakNext,120);
    };
    synth.speak(u);
  };
  speakNext();
  return true;
}
async function loadComputerHistory(memorySpace='real',strict=false){
  try{
    const j=await getJson('/casa/api/computer_historico.php?limite=25&memoria_escopo='+encodeURIComponent(memorySpace));
    return Array.isArray(j.dados)?j.dados:[];
  }catch(e){
    if(strict)throw e;
    return [];
  }
}
async function renderJarvis(){
  const isMobile = isMobileDevice();
  mobileVoiceEnabled = isMobile;

  moduleShell('Núcleo COMPUTER',
    '<div class="ja-jarvis">' +
      '<div id="ja-mobile-voice-bar" class="ja-mobile-voice-bar" style="' + (isMobile ? 'display:flex' : 'display:none') + '">' +
        '<div class="ja-mobile-voice-state">' +
          '<span class="ja-voice-pulse ' + (isMobile ? 'active' : '') + '"></span>' +
          '<span id="ja-mobile-voice-label">' + (isMobile ? 'VOZ ATIVA (PADRÃO) · OUVINDO' : 'VOZ INATIVA') + '</span>' +
        '</div>' +
        '<button id="ja-mobile-voice-toggle" type="button" class="ja-mini ' + (isMobile ? 'danger' : 'primary') + '">' +
          (isMobile ? 'PAUSAR VOZ' : 'ATIVAR VOZ') +
        '</button>' +
      '</div>' +
      '<div id="ja-chat-log" class="ja-chat-log">' +
        '<div class="ja-chat-line ai">Carregando histórico...</div>' +
      '</div>' +
      '<div class="ja-memory-controls">' +
        '<label><input id="ja-memory-enabled" type="checkbox" checked> Usar lembranças</label>' +
        '<label>Contexto <select id="ja-memory-space"><option value="real">Pessoal</option><option value="simulacao">Simulação</option></select></label>' +
        '<span id="ja-memory-status" role="status" aria-live="polite"></span>' +
      '</div>' +
      '<div class="ja-command">' +
        '<button id="ja-command-voice" type="button" class="ja-voice-inline-btn" title="Ouvir continuamente" aria-label="Ouvir continuamente" aria-pressed="false">🎤</button>' +
        '<input id="ja-command-input" placeholder="Digite um comando ou fale com o COMPUTER" autocomplete="off">' +
        '<button id="ja-command-send">ENVIAR</button>' +
        '<button id="ja-command-stop" class="danger" hidden>STOP</button>' +
      '</div>' +
    '</div>'
  );
  const input=document.getElementById('ja-command-input');
  const log=document.getElementById('ja-chat-log');
  await diagnoseVoiceCore();

  const history=await loadComputerHistory();
  let conversationHistory=[];
  let memorySpace='real';
  if(log){
    log.innerHTML='';
    if(!history.length){
      appendChat('COMPUTER','Pronto.','ai');
    }else{
            history.forEach(h=>{
        const userMsg=String(h.user_msg||'').trim(), botMsg=String(h.bot_msg||'').trim();
        const dt = h.data_hora || null;
        if(userMsg) appendChat('Você',userMsg,'user',false,dt);
        if(botMsg) appendChat('COMPUTER',botMsg,'ai',false,dt);
        if(userMsg) conversationHistory.push({role:'user',content:userMsg});
        if(botMsg) conversationHistory.push({role:'assistant',content:botMsg});
      });
      log.scrollTop=log.scrollHeight;
    }
  }
  conversationHistory=trimComputerHistory(conversationHistory);
  const memoryEnabled=document.getElementById('ja-memory-enabled');
  const memorySelect=document.getElementById('ja-memory-space');
  const memoryStatus=document.getElementById('ja-memory-status');
  if(memorySelect) memorySelect.onchange=async()=>{
    if(computerRequestInFlight){memorySelect.value=memorySpace;return;}
    const requestedSpace=memorySelect.value;
    memorySelect.disabled=true;
    computerRequestInFlight=true;
    vozFila=[];
    try{
      const rows=await loadComputerHistory(requestedSpace,true);
      memorySpace=requestedSpace;
      conversationHistory=[];
      if(log)log.innerHTML='';
      for(const h of rows){
        const u=String(h.user_msg||''), a=String(h.bot_msg||'');
        if(u){appendChat('Você',u,'user',false,h.data_hora);conversationHistory.push({role:'user',content:u});}
        if(a){appendChat('COMPUTER',a,'ai',false,h.data_hora);conversationHistory.push({role:'assistant',content:a});}
      }
      conversationHistory=trimComputerHistory(conversationHistory);
      if(!rows.length)appendChat('COMPUTER',memorySpace==='simulacao'?'Contexto de simulação. As lembranças ficam separadas das conversas pessoais.':'Pronto.','ai');
      if(memoryStatus)memoryStatus.textContent='';
    }catch(e){
      memorySelect.value=memorySpace;
      appendChat('Sistema','Não foi possível trocar o contexto: '+e.message,'error');
    }finally{
      computerRequestInFlight=false;
      memorySelect.disabled=false;
      setTimeout(vozProcessarFila,0);
    }
  };

  // textoVoz: trecho vindo do reconhecimento contínuo; sem ele, envia o que foi digitado.
  const send=async(textoVoz)=>{
    const daVoz=typeof textoVoz==='string';
    const cmd=(daVoz?textoVoz:input.value).trim();
    if(!cmd)return;

    const now=Date.now();
    if(computerRequestInFlight)return;
    if(lastComputerSubmission.text===cmd && (now-lastComputerSubmission.at)<1500)return;
    computerRequestInFlight=true;
    if(memorySelect)memorySelect.disabled=true;
    if(memoryEnabled)memoryEnabled.disabled=true;
    lastComputerSubmission={text:cmd,at:now};

    if(!daVoz || document.activeElement!==input) input.value='';
    const userTime = new Date();
    appendChat('Você',cmd,'user',true,userTime);
    const sendBtn=document.getElementById('ja-command-send');
    if(sendBtn)sendBtn.disabled=true;
    try{
      const r=await postJson('/casa/api/jarvis.php',{comando:cmd,ia_mode:'auto',historico_mensagens:conversationHistory,
        memoria_ativa:memoryEnabled?.checked!==false,memoria_escopo:memorySpace});
      if(memoryStatus){
        const ms=r.memoria?.status;
        memoryStatus.textContent=ms==='indisponivel'?'Lembranças indisponíveis nesta resposta.':
          ms==='falha_registro'?'Não foi possível guardar esta lembrança.':
          ms==='sem_identidade'?'Entre novamente para ativar as lembranças.':
          ms==='desativada'?'Lembranças desativadas.':ms==='ativa'?'Lembranças ativas.':'';
      }
      const resposta=r.resposta||r.mensagem||'Sem resposta.';
      const botTime = r.data_hora || new Date();
      appendChat('COMPUTER',resposta,'ai',true,botTime);
      conversationHistory.push({role:'user',content:cmd},{role:'assistant',content:String(resposta)});
      conversationHistory=trimComputerHistory(conversationHistory);
      if(!speakComputer(r.resposta_fala || resposta)){
        appendChat('Sistema','Voz pt-BR não disponível neste navegador.','error');
      }
    }catch(e){
      appendChat('Sistema',e.message,'error');
    }finally{
      computerRequestInFlight=false;
      if(memorySelect)memorySelect.disabled=false;
      if(memoryEnabled)memoryEnabled.disabled=false;
      if(sendBtn)sendBtn.disabled=false;
      setTimeout(vozProcessarFila,0); // próximo trecho falado, se houver
    }
  };
  document.getElementById('ja-command-send').onclick=()=>send();
  input.onkeydown=e=>{if(e.key==='Enter')send();};
  vozInput=input; vozEnviar=send; vozFila=[];
  const stopBtn=document.getElementById('ja-command-stop');
  if(stopBtn)stopBtn.onclick=stopComputerSpeech;

  const voiceInlineBtn=document.getElementById('ja-command-voice');
  if(voiceInlineBtn) voiceInlineBtn.onclick=()=>alternarVoz(input,send);
  const voiceToggleBtn=document.getElementById('ja-mobile-voice-toggle');
  if(voiceToggleBtn) voiceToggleBtn.onclick=()=>alternarVoz(input,send);

  window.CASAComputerActions={
    voice:()=>alternarVoz(input,send),
    listen:()=>ligarVoz(input,send),
    clear:async()=>{
      if(computerRequestInFlight)return;
      if(!confirm('Deseja apagar todo o histórico e as lembranças do COMPUTER, incluindo simulações? Esta ação não pode ser desfeita.')) return;
      computerRequestInFlight=true;
      if(memorySelect)memorySelect.disabled=true;
      if(memoryEnabled)memoryEnabled.disabled=true;
      const clearBtn=document.getElementById('ja-left-clear');
      if(clearBtn){clearBtn.disabled=true;clearBtn.textContent='LIMPANDO...';}
      try{
        const r=await postJson('/casa/api/computer_historico.php',{acao:'limpar'});
        if(log){
          log.innerHTML='';
          appendChat('COMPUTER',r.mensagem||'Histórico limpo.','ai');
          conversationHistory=[];
          vozFila=[];
          if(memoryStatus)memoryStatus.textContent='';
        }
      }catch(e){
        appendChat('Sistema',e.message||'Falha ao limpar histórico.','error');
      }finally{
        computerRequestInFlight=false;
        if(memorySelect)memorySelect.disabled=false;
        if(memoryEnabled)memoryEnabled.disabled=false;
        if(clearBtn){clearBtn.disabled=false;clearBtn.textContent='LIMPAR HISTÓRICO';}
      }
    }
  };

  // Celular: escuta contínua ligada por padrão. Alguns navegadores só liberam o microfone
  // depois de um toque, então tenta de novo no primeiro toque/clique.
  if(isMobileDevice()){
    setTimeout(()=>{
      if(currentGroup==='IA & VOZ' && currentItem==='jarvis' && mobileVoiceEnabled) ligarVoz(input,send);
    }, 350);
    const onUserTouch=()=>{
      if(mobileVoiceEnabled && !activeRecognition && currentGroup==='IA & VOZ' && currentItem==='jarvis') ligarVoz(input,send);
    };
    window.addEventListener('touchstart', onUserTouch, {once:true, passive:true});
    window.addEventListener('click', onUserTouch, {once:true, passive:true});
  }
  updateMobileVoiceBarUI(false);

  scheduleAdminMount();
}
function formatChatTimestamp(dt){
  if(!dt) dt = new Date();
  if(typeof dt === 'string'){
    const match = dt.match(/^(\d{4})-(\d{2})-(\d{2})[T\s](\d{2}):(\d{2})(?::(\d{2}))?/);
    if(match){
      const [, y, m, d, hr, min, sec] = match;
      return `${d}/${m}/${y} ${hr}:${min}${sec ? ':' + sec : ''}`;
    }
    const parsed = new Date(dt);
    if(!isNaN(parsed.getTime())) dt = parsed;
    else return dt;
  }
  if(dt instanceof Date){
    const pad = n => String(n).padStart(2, '0');
    return `${pad(dt.getDate())}/${pad(dt.getMonth()+1)}/${dt.getFullYear()} ${pad(dt.getHours())}:${pad(dt.getMinutes())}:${pad(dt.getSeconds())}`;
  }
  return String(dt);
}

function appendChat(who,text,cls,scroll=true,timestamp=null){
  const l=document.getElementById('ja-chat-log');
  if(!l)return;
  const d=document.createElement('div');
  d.className='ja-chat-line '+cls;

  const timeStr = formatChatTimestamp(timestamp || new Date());
  const timeEl = document.createElement('div');
  timeEl.className = 'ja-chat-timestamp';
  timeEl.textContent = timeStr;

  const contentEl = document.createElement('div');
  contentEl.className = 'ja-chat-content';

  const name=document.createElement('strong');
  name.className='ja-chat-who';
  name.textContent=who+': ';

  const body=document.createElement('span');
  body.className='ja-chat-text';
  body.textContent=String(text??'');

  contentEl.appendChild(name);
  contentEl.appendChild(body);

  d.appendChild(timeEl);
  d.appendChild(contentEl);
  l.appendChild(d);

  // Mantém o DOM limitado sem perder o histórico persistido no banco.
  while(l.children.length>100) l.removeChild(l.firstChild);
  if(scroll) l.scrollTop=l.scrollHeight;
}
// ---------------------------------------------------------------------------
// Reconhecimento de voz CONTÍNUO.
// A escuta fica ligada; o texto parcial aparece no campo e cada pausa (VOZ_PAUSA_MS
// sem fala) fecha um trecho, que vira um pedido. Trechos ditos enquanto o COMPUTER
// processa entram em fila e são enviados em ordem. O que for ouvido enquanto o
// COMPUTER fala é descartado (é a própria voz dele).
// ---------------------------------------------------------------------------
let activeRecognition=null;
let mobileVoiceEnabled=false;   // escuta contínua ligada (computador ou celular)
let isComputerSpeaking=false;
const VOZ_PAUSA_MS=900;         // silêncio que fecha um trecho
const VOZ_ECO_MS=700;           // descarta o que chegar logo depois do COMPUTER falar
const VOZ_ANDROID=/Android/i.test(navigator.userAgent||'');
let vozSessao=null;             // {texto, consumido, timer}
let vozFila=[];
let vozEnviar=null;             // envia um trecho (definido pelo módulo)
let vozInput=null;
let vozUltimaFalaFim=0;
let vozErroRede=false;
let vozAvisouErro=false;

function isMobileDevice(){
  const ua = navigator.userAgent || '';
  const mobileRegex = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;
  const isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  const isSmallScreen = window.innerWidth <= 768 || (window.matchMedia && window.matchMedia('(max-width: 768px)').matches);
  return mobileRegex.test(ua) || (isTouch && isSmallScreen);
}

function updateMobileVoiceBarUI(listening, customText=null){
  const ouvindo = !!(mobileVoiceEnabled && activeRecognition);
  const bar = document.getElementById('ja-mobile-voice-bar');
  const label = document.getElementById('ja-mobile-voice-label');
  const dot = bar?.querySelector('.ja-voice-pulse');
  const toggle = document.getElementById('ja-mobile-voice-toggle');
  const inlineBtn = document.getElementById('ja-command-voice');
  const leftBtn = document.getElementById('ja-left-voice');

  if(inlineBtn){
    inlineBtn.classList.toggle('listening', ouvindo);
    inlineBtn.classList.toggle('ligada', !!mobileVoiceEnabled);
    inlineBtn.textContent = mobileVoiceEnabled ? '🎙️' : '🎤';
    const dica = mobileVoiceEnabled ? 'Escuta contínua ligada — clique para parar' : 'Ouvir continuamente';
    inlineBtn.title = dica;
    inlineBtn.setAttribute('aria-label', dica);
    inlineBtn.setAttribute('aria-pressed', mobileVoiceEnabled ? 'true' : 'false');
  }
  if(leftBtn){
    leftBtn.textContent = mobileVoiceEnabled ? 'PARAR VOZ' : 'VOZ';
    leftBtn.disabled = false;
  }

  if(!bar) return;
  if(!isMobileDevice()){ bar.style.display = 'none'; return; }
  bar.style.display = 'flex';

  if(!mobileVoiceEnabled){
    if(label) label.textContent = customText || 'VOZ PAUSADA';
    if(dot) dot.className = 'ja-voice-pulse';
    if(toggle){ toggle.textContent = 'ATIVAR VOZ'; toggle.className = 'ja-mini primary'; }
    return;
  }
  if(toggle){ toggle.textContent = 'PAUSAR VOZ'; toggle.className = 'ja-mini danger'; }
  let texto, classe = 'ja-voice-pulse active';
  if(isComputerSpeaking){ texto = 'COMPUTER FALANDO...'; classe = 'ja-voice-pulse speaking'; }
  else if(computerRequestInFlight){ texto = vozFila.length ? ('PROCESSANDO · ' + vozFila.length + ' NA FILA') : 'PROCESSANDO...'; classe = 'ja-voice-pulse'; }
  else if(ouvindo){ texto = 'OUVINDO'; }
  else { texto = 'RECONECTANDO...'; classe = 'ja-voice-pulse'; }
  if(label) label.textContent = customText || texto;
  if(dot) dot.className = classe;
}

function voiceStatus(state,text,ok=false){
  const el=document.getElementById('ja-mic-state');
  if(el){el.textContent=text;el.className='ja-state '+(ok?'ok':state==='listening'?'warn':'off');}
  window.CASAVoiceStatus=Object.assign({},window.CASAVoiceStatus||{},{mic:{text,kind:ok?'ok':state==='listening'?'warn':'off'}});
  refreshLeftVoiceStatus();
}
let voiceCoreOk=null; // null = ainda não verificado nesta página
async function diagnoseVoiceCore(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  const stt=document.getElementById('ja-stt-state'),tts=document.getElementById('ja-tts-state'),dev=document.getElementById('ja-mic-devices');
  const sttText='STT: '+(SR?'disponível':'não suportado');
  const ttsText='TTS: '+(('speechSynthesis' in window)?'disponível':'não suportado');
  if(stt)stt.textContent=sttText;
  if(tts)tts.textContent=ttsText;
  window.CASAVoiceStatus=Object.assign({},window.CASAVoiceStatus||{},{stt:{text:sttText,kind:SR?'ok':'off'},tts:{text:ttsText,kind:('speechSynthesis' in window)?'ok':'off'}});
  refreshLeftVoiceStatus();
  if(!navigator.mediaDevices?.getUserMedia){voiceStatus('error','MIC NÃO SUPORTADO');return false;}
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:true});
    stream.getTracks().forEach(t=>t.stop());
    const devices=await navigator.mediaDevices.enumerateDevices();
    const inputs=devices.filter(d=>d.kind==='audioinput');
    const deviceText='Entradas: '+inputs.length+(inputs.length?' · '+inputs.map((d,i)=>d.label||('Microfone '+(i+1))).join(' / '):'');
    if(dev)dev.textContent=deviceText;
    window.CASAVoiceStatus=Object.assign({},window.CASAVoiceStatus||{},{devices:{text:'ENTRADAS: '+inputs.length,detail:deviceText,kind:inputs.length?'ok':'off'}});
    refreshLeftVoiceStatus();
    if(!inputs.length){voiceStatus('error','SEM MICROFONE');voiceCoreOk=false;return false;}
    voiceStatus('ready','MIC OK',true);voiceCoreOk=true;return true;
  }catch(e){
    const denied=e?.name==='NotAllowedError'||e?.name==='SecurityError';
    voiceStatus('error',denied?'MIC SEM PERMISSÃO':'MIC INDISPONÍVEL');
    if(dev)dev.textContent='Entradas: não acessíveis';
    window.CASAVoiceStatus=Object.assign({},window.CASAVoiceStatus||{},{devices:{text:'ENTRADAS: INDISP.',detail:'Entradas: não acessíveis',kind:'off'}});
    refreshLeftVoiceStatus();
    return false;
  }
}
// Junta os resultados da sessão. No Android, cada resultado final costuma repetir o texto
// anterior inteiro ("ligar" / "ligar a luz" / "ligar a luz da sala"): lá o mais longo substitui.
function vozMontarTexto(results){
  const partes=[];
  for(let i=0;i<results.length;i++){
    const t=String(results[i][0]?.transcript||'').trim();
    if(!t) continue;
    const ant=partes.length?partes[partes.length-1]:null;
    if(VOZ_ANDROID && ant && t.toLowerCase().startsWith(ant.toLowerCase())) partes[partes.length-1]=t;
    else partes.push(t);
  }
  return partes.join(' ').replace(/\s+/g,' ').trim();
}
// O que foi dito depois do último trecho enviado.
function vozRestante(sessao){
  if(!sessao) return '';
  if(sessao.texto.startsWith(sessao.consumido)) return sessao.texto.slice(sessao.consumido.length).trim();
  // O navegador revisou palavras já enviadas: pula pela contagem de palavras.
  const w=sessao.texto.split(/\s+/).filter(Boolean);
  const c=sessao.consumido.split(/\s+/).filter(Boolean).length;
  return w.slice(c).join(' ');
}
function vozMostrarParcial(texto){
  if(vozInput && document.activeElement!==vozInput) vozInput.value=texto;
}
// Fecha o trecho atual (pausa detectada) e coloca na fila de envio.
function vozFecharTrecho(){
  const sessao=vozSessao;
  if(!sessao) return;
  clearTimeout(sessao.timer); sessao.timer=null;
  const trecho=vozRestante(sessao);
  sessao.consumido=sessao.texto;
  vozMostrarParcial('');
  if(trecho.replace(/[^\p{L}\p{N}]/gu,'').length<2) return;
  vozFila.push(trecho);
  vozProcessarFila();
}
function vozProcessarFila(){
  updateMobileVoiceBarUI(false);
  if(computerRequestInFlight || !vozFila.length || typeof vozEnviar!=='function') return;
  vozEnviar(vozFila.shift());
}
// Chamado quando o COMPUTER começa a falar: tudo o que está no buffer deixa de contar.
function vozDescartarEco(){
  if(vozSessao){ clearTimeout(vozSessao.timer); vozSessao.timer=null; vozSessao.consumido=vozSessao.texto; vozMostrarParcial(''); }
}

async function vozIniciarReconhecimento(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){
    mobileVoiceEnabled=false;
    voiceStatus('error','STT NÃO SUPORTADO');
    updateMobileVoiceBarUI(false,'STT NÃO SUPORTADO');
    appendChat('Sistema','Este navegador não oferece reconhecimento de voz. Use o Chrome ou o Edge, ou digite.','error');
    return;
  }
  if(activeRecognition || !mobileVoiceEnabled) return;
  if(voiceCoreOk!==true && !(await diagnoseVoiceCore())){
    mobileVoiceEnabled=false;
    updateMobileVoiceBarUI(false,'MIC INDISPONÍVEL');
    appendChat('Sistema','Não foi possível acessar o microfone. Verifique a permissão no navegador.','error');
    return;
  }
  if(activeRecognition || !mobileVoiceEnabled) return; // mudou durante a verificação

  const r=new SR(); activeRecognition=r;
  r.lang='pt-BR'; r.continuous=true; r.interimResults=true; r.maxAlternatives=1;
  vozSessao={texto:'',consumido:'',timer:null};

  r.onresult=e=>{
    const sessao=vozSessao;
    if(!sessao || activeRecognition!==r) return;
    sessao.texto=vozMontarTexto(e.results);
    vozErroRede=false; vozAvisouErro=false;
    if(isComputerSpeaking || (Date.now()-vozUltimaFalaFim)<VOZ_ECO_MS){ vozDescartarEco(); return; }
    const novo=vozRestante(sessao);
    vozMostrarParcial(novo);
    clearTimeout(sessao.timer);
    sessao.timer=novo ? setTimeout(vozFecharTrecho,VOZ_PAUSA_MS) : null;
  };
  r.onerror=e=>{
    const err=String(e?.error||'');
    if(err==='no-speech'||err==='aborted') return; // silêncio: a sessão reinicia sozinha
    if(err==='not-allowed'||err==='service-not-allowed'){
      mobileVoiceEnabled=false; voiceCoreOk=null;
      voiceStatus('error','MIC SEM PERMISSÃO');
      updateMobileVoiceBarUI(false,'MIC SEM PERMISSÃO');
      appendChat('Sistema',err==='not-allowed'?'Permissão de microfone negada.':'Serviço de reconhecimento bloqueado pelo navegador.','error');
      return;
    }
    if(err==='audio-capture') voiceCoreOk=null;
    vozErroRede = err==='network';
    voiceStatus('error','ERRO DE VOZ');
    if(!vozAvisouErro){
      vozAvisouErro=true;
      const map={'audio-capture':'Nenhum áudio pôde ser capturado.','network':'O serviço de reconhecimento de voz não respondeu pela rede; tentando de novo.'};
      appendChat('Sistema',map[err]||('Erro no reconhecimento de voz: '+err),'error');
    }
  };
  r.onend=()=>{
    if(activeRecognition!==r) return;
    if(vozSessao && vozRestante(vozSessao)) vozFecharTrecho(); // não perde o fim da frase
    activeRecognition=null; vozSessao=null;
    updateMobileVoiceBarUI(false);
    // O navegador encerra a escuta de tempos em tempos: reabre enquanto a voz estiver ligada.
    if(mobileVoiceEnabled && currentGroup==='IA & VOZ' && currentItem==='jarvis'){
      setTimeout(()=>{ if(mobileVoiceEnabled && !activeRecognition) vozIniciarReconhecimento(); }, vozErroRede?2500:250);
    }
  };
  try{
    r.start();
    voiceStatus('listening','OUVINDO');
    updateMobileVoiceBarUI(true);
  }catch(e){
    activeRecognition=null; vozSessao=null;
    voiceStatus('error','FALHA AO INICIAR');
    updateMobileVoiceBarUI(false,'FALHA AO INICIAR');
  }
}
// Liga a escuta contínua (idempotente).
function ligarVoz(input,enviar){
  if(input) vozInput=input;
  if(enviar) vozEnviar=enviar;
  mobileVoiceEnabled=true;
  updateMobileVoiceBarUI(false);
  vozIniciarReconhecimento();
}
// Desliga; o que já tinha sido dito e não foi enviado segue para a fila.
function desligarVoz(){
  mobileVoiceEnabled=false;
  if(vozSessao && vozRestante(vozSessao)) vozFecharTrecho();
  const r=activeRecognition; activeRecognition=null; vozSessao=null;
  if(r){ try{ r.stop(); }catch(_){} }
  voiceStatus('ready','MIC OK',true);
  updateMobileVoiceBarUI(false,'VOZ PAUSADA');
}
function alternarVoz(input,enviar){
  if(mobileVoiceEnabled) desligarVoz(); else ligarVoz(input,enviar);
}
// Compatibilidade com chamadas antigas.
function startVoice(input,done){ ligarVoz(input,done); }

// Carrega a lista de vozes assim que o navegador disponibilizá-la.
if('speechSynthesis' in window){
  window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged',()=>window.speechSynthesis.getVoices());
}

// =============================================================================
// MODULO: CAMERAS & VISAO (ESP32-CAM, CAMERAS IP, CFTV/DVR/NVR) + WIZARD
// =============================================================================

let camFilter = 'all';
let cachedCameras = [];

async function renderCameras(){
  loading('Câmeras & visão');
  try{
    let raw = [];
    try {
      const resp = await getJson('/casa/api/camera_discovery.php?acao=listar');
      if(resp && resp.ok && Array.isArray(resp.cameras)) {
        raw = resp.cameras;
      }
    } catch(e) { /* fallback para crud */ }

    if(!raw.length) {
      try {
        const j = await crud('dispositivos_cluster');
        raw = j.dados || [];
      } catch(e) {}
    }

    // Normaliza cameras e classifica tipos
    cachedCameras = raw.filter(d => {
      const t = String(d.tipo||'').toLowerCase();
      const m = String(d.model||d.modelo||'').toLowerCase();
      const caps = Array.isArray(d.capabilities)?d.capabilities.join(' ').toLowerCase():String(d.capabilities||'').toLowerCase();
      return t==='camera'||t==='espcam'||t==='esp32_cam'||t==='ip_camera'||t==='camera_ip'||t==='cftv'||t==='dvr'||t==='nvr'||
             caps.includes('camera')||caps.includes('streaming')||caps.includes('rtsp')||caps.includes('cftv')||caps.includes('onvif')||
             m.includes('cam')||m.includes('dvr')||m.includes('cftv')||m.includes('nvr');
    }).map(c => {
      const t = String(c.tipo||'').toLowerCase();
      const caps = Array.isArray(c.capabilities)?c.capabilities.join(' ').toLowerCase():String(c.capabilities||'').toLowerCase();
      const m = String(c.model||c.modelo||'').toLowerCase();
      let norm = 'espcam';
      let normLabel = 'ESP32-CAM';
      let normBadge = 'background:#f59e0b;color:#111;';

      if (t==='cftv'||t==='dvr'||t==='nvr'||caps.includes('cftv')||m.includes('dvr')||m.includes('cftv')||m.includes('nvr')) {
        norm = 'cftv';
        normLabel = 'CFTV / DVR';
        normBadge = 'background:#c084fc;color:#111;';
      } else if (t==='ip_camera'||t==='camera_ip'||caps.includes('rtsp')||caps.includes('onvif')||caps.includes('ip_camera')) {
        norm = 'ip_camera';
        normLabel = 'CÂMERA IP';
        normBadge = 'background:#38bdf8;color:#111;';
      } else {
        norm = 'espcam';
        normLabel = 'ESP32-CAM';
        normBadge = 'background:#f59e0b;color:#111;';
      }

      let meta = {};
      if (typeof c.metadata === 'object' && c.metadata !== null) {
        meta = c.metadata;
      } else if (typeof c.metadata === 'string' && c.metadata.trim()) {
        try { meta = JSON.parse(c.metadata); } catch(e) {}
      }

      return {
        ...c,
        tipo_norm: norm,
        tipo_label: normLabel,
        tipo_badge: normBadge,
        meta: meta
      };
    });

    const totalAll = cachedCameras.length;
    const totalEsp = cachedCameras.filter(c => c.tipo_norm === 'espcam').length;
    const totalIp = cachedCameras.filter(c => c.tipo_norm === 'ip_camera').length;
    const totalCftv = cachedCameras.filter(c => c.tipo_norm === 'cftv').length;

    // Filtra por categoria selecionada
    const visibleCams = cachedCameras.filter(c => {
      if (camFilter === 'espcam') return c.tipo_norm === 'espcam';
      if (camFilter === 'ip_camera') return c.tipo_norm === 'ip_camera';
      if (camFilter === 'cftv') return c.tipo_norm === 'cftv';
      return true;
    });

    // Toolbar de Acoes & Abas de Filtro
    const filterTabsHtml =
      '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid #1e293b;">'+
        '<button class="ja-mini '+(camFilter==='all'?'primary':'')+'" onclick="setCamFilter(\'all\')">TODAS ('+totalAll+')</button>'+
        '<button class="ja-mini '+(camFilter==='espcam'?'primary':'')+'" onclick="setCamFilter(\'espcam\')">📷 ESP32-CAM ('+totalEsp+')</button>'+
        '<button class="ja-mini '+(camFilter==='ip_camera'?'primary':'')+'" onclick="setCamFilter(\'ip_camera\')">🌐 CÂMERAS IP ('+totalIp+')</button>'+
        '<button class="ja-mini '+(camFilter==='cftv'?'primary':'')+'" onclick="setCamFilter(\'cftv\')">📼 CFTV / DVR ('+totalCftv+')</button>'+
      '</div>';

    let bodyHtml = '';

    if (!visibleCams.length) {
      bodyHtml = filterTabsHtml +
        '<div class="ja-empty" style="padding:28px 16px;text-align:center;">'+
          '<p style="font-size:1.1rem;margin-bottom:12px;color:#cbd5e1;">Nenhuma câmera encontrada na categoria selecionada.</p>'+
          '<div style="display:flex;gap:10px;justify-content:center;margin-top:14px;">'+
            '<button class="ja-btn primary" onclick="openCameraDiscoveryWizard()">🔍 BUSCAR CÂMERAS NA REDE</button>'+
            '<button class="ja-btn" onclick="openCameraEditorModal()">+ ADICIONAR MANUAL</button>'+
          '</div>'+
        '</div>';
    } else {
      const cardsHtml = visibleCams.map(cam => {
        const ip = cam.ip_address || cam.local_ip || '';
        const name = esc(cam.nome || cam.device_id || 'Câmera');
        const loc = esc(cam.localizacao || 'Ambiente monitorado');
        const canal = cam.meta?.canal || 1;
        const modelo = esc(cam.meta?.modelo || cam.model || cam.modelo || cam.tipo_label);
        const webPort = cam.meta?.web_port || 80;
        const camId = cam.id || cam.device_id;
        const status = String(cam.status || 'OFFLINE').toUpperCase();
        const isOnline = status === 'ONLINE';
        const statusBoxId = 'cam-status-box-' + String(camId).replace(/[^a-zA-Z0-9_-]/g, '_');
        const badgeId = 'cam-badge-' + String(camId).replace(/[^a-zA-Z0-9_-]/g, '_');
        const lastSeenText = cam.visto_por_ultimo || (cam.ultimo_heartbeat ? 'Último sinal: ' + esc(cam.ultimo_heartbeat) : 'Sem sinal');

        // Badges do Header
        let badges = '<span class="ja-state" style="'+cam.tipo_badge+'font-weight:bold;">'+cam.tipo_label+'</span>';
        if (cam.tipo_norm === 'cftv') {
          badges += '<span class="ja-state" style="background:#818cf8;color:#111;margin-left:4px;font-weight:bold;">CH '+canal+'</span>';
        }

        // Acoes por tipo de camera
        let actions = '';
        if (ip) {
          if (cam.tipo_norm === 'espcam') {
            actions =
              '<div class="ja-row-actions" style="margin-top:10px;flex-wrap:wrap;gap:5px;">'+
                '<button class="ja-btn primary" style="font-size:0.75rem;padding:5px 9px;" onclick="openCameraSnapshotModal(\''+attr(camId)+'\')">📸 FOTO</button>'+
                '<button class="ja-btn" style="font-size:0.75rem;padding:5px 9px;" onclick="openCameraStreamModal(\''+attr(camId)+'\')">▶ STREAM</button>'+
                '<button class="ja-btn" style="font-size:0.75rem;padding:5px 9px;background:#0369a1;color:#fff;" onclick="openCameraPropertiesModal(\''+attr(camId)+'\')">ℹ PROPRIEDADES</button>'+
                '<button class="ja-btn" style="font-size:0.75rem;padding:5px 9px;" onclick="fetch(\'http://'+esc(ip)+'/flash/on\').catch(()=>{})">💡 FLASH</button>'+
                '<button class="ja-btn" style="font-size:0.75rem;padding:5px 9px;" onclick="postJson(\'/casa/api/jarvis.php\',{comando:\'/cloud Analise a imagem recente da câmera '+name+'\'}).catch(()=>{})">🤖 IA VISÃO</button>'+
                '<button class="ja-mini" style="font-size:0.75rem;padding:5px 8px;" onclick="openCameraEditorModal(\''+attr(camId)+'\')">⚙</button>'+
                '<button class="ja-mini danger" style="font-size:0.75rem;padding:5px 8px;" onclick="deleteCamera(\''+attr(camId)+'\')">🗑</button>'+
              '</div>';
          } else if (cam.tipo_norm === 'ip_camera') {
            actions =
              '<div class="ja-row-actions" style="margin-top:10px;flex-wrap:wrap;gap:5px;">'+
                '<button class="ja-btn primary" style="font-size:0.75rem;padding:5px 9px;" onclick="openCameraStreamModal(\''+attr(camId)+'\')">▶ VER STREAM</button>'+
                '<button class="ja-btn" style="font-size:0.75rem;padding:5px 9px;background:#0369a1;color:#fff;" onclick="openCameraPropertiesModal(\''+attr(camId)+'\')">ℹ PROPRIEDADES</button>'+
                '<button class="ja-btn" style="font-size:0.75rem;padding:5px 9px;" onclick="openCameraSnapshotModal(\''+attr(camId)+'\')">📸 SNAPSHOT</button>'+
                '<button class="ja-btn" style="font-size:0.75rem;padding:5px 9px;" onclick="window.open(\'http://'+esc(ip)+':'+webPort+'/\',\'_blank\')">🌐 PAINEL</button>'+
                '<button class="ja-btn" style="font-size:0.75rem;padding:5px 9px;" onclick="postJson(\'/casa/api/jarvis.php\',{comando:\'/cloud Analise a imagem da câmera '+name+'\'}).catch(()=>{})">🤖 IA VISÃO</button>'+
                '<button class="ja-mini" style="font-size:0.75rem;padding:5px 8px;" onclick="openCameraEditorModal(\''+attr(camId)+'\')">⚙</button>'+
                '<button class="ja-mini danger" style="font-size:0.75rem;padding:5px 8px;" onclick="deleteCamera(\''+attr(camId)+'\')">🗑</button>'+
              '</div>';
          } else { // cftv
            actions =
              '<div class="ja-row-actions" style="margin-top:10px;flex-wrap:wrap;gap:5px;">'+
                '<button class="ja-btn primary" style="font-size:0.75rem;padding:5px 9px;" onclick="openCameraStreamModal(\''+attr(camId)+'\')">▶ RTSP CANAL '+canal+'</button>'+
                '<button class="ja-btn" style="font-size:0.75rem;padding:5px 9px;background:#0369a1;color:#fff;" onclick="openCameraPropertiesModal(\''+attr(camId)+'\')">ℹ PROPRIEDADES</button>'+
                '<button class="ja-btn" style="font-size:0.75rem;padding:5px 9px;" onclick="openCameraSnapshotModal(\''+attr(camId)+'\')">📸 SNAPSHOT</button>'+
                '<button class="ja-btn" style="font-size:0.75rem;padding:5px 9px;" onclick="window.open(\'http://'+esc(ip)+':'+webPort+'/\',\'_blank\')">📼 PAINEL DVR</button>'+
                '<button class="ja-btn" style="font-size:0.75rem;padding:5px 9px;" onclick="postJson(\'/casa/api/jarvis.php\',{comando:\'/cloud Analise a imagem do canal '+canal+' do DVR '+name+'\'}).catch(()=>{})">🤖 IA VISÃO</button>'+
                '<button class="ja-mini" style="font-size:0.75rem;padding:5px 8px;" onclick="openCameraEditorModal(\''+attr(camId)+'\')">⚙</button>'+
                '<button class="ja-mini danger" style="font-size:0.75rem;padding:5px 8px;" onclick="deleteCamera(\''+attr(camId)+'\')">🗑</button>'+
              '</div>';
          }
        } else {
          actions = '<div style="opacity:0.6;font-size:0.85rem;margin-top:8px;">Aguardando IP / Offline</div>';
        }

        // Telemetria de Wi-Fi da Casa e Medicao
        const wifiSsid = cam.meta?.wifi_ssid || cam.meta?.wifi || '';
        const wifiRssi = (typeof cam.sinal_rssi === 'number' && cam.sinal_rssi !== 0) ? cam.sinal_rssi : (cam.meta?.wifi_rssi || null);
        const wifiSurvey = Array.isArray(cam.meta?.wifi_survey) ? cam.meta.wifi_survey : [];

        let wifiMeterHtml = '';
        if (wifiSsid || wifiSurvey.length > 0 || cam.tipo_norm === 'espcam') {
          let surveyItems = wifiSurvey.map(ws => {
            const sName = esc(ws.ssid || 'Wi-Fi');
            const sRssi = parseInt(ws.rssi, 10);
            const isConn = Boolean(ws.connected || (wifiSsid && ws.ssid === wifiSsid));
            let color = '#22c55e';
            if (sRssi <= -80 || isNaN(sRssi) || sRssi <= -900) {
              color = '#ef4444';
            } else if (sRssi <= -70) {
              color = '#f59e0b';
            } else if (sRssi <= -60) {
              color = '#38bdf8';
            }
            const rssiDisp = (sRssi > -200 && sRssi < 0) ? sRssi + ' dBm' : 'Sem sinal';
            return '<div style="display:flex;justify-content:space-between;align-items:center;background:#050811;border:1px solid '+(isConn?'#38bdf8':'#1e293b')+';padding:4px 8px;border-radius:6px;font-size:0.75rem;margin-bottom:3px;">'+
              '<span style="color:'+(isConn?'#38bdf8':'#cbd5e1')+';font-weight:'+(isConn?'bold':'normal')+';">📶 '+sName+(isConn?' <span style="color:#22c55e;font-size:0.68rem;">(Conectado)</span>':'')+'</span>'+
              '<span style="color:'+color+';font-weight:bold;">'+rssiDisp+'</span>'+
            '</div>';
          }).join('');

          wifiMeterHtml =
            '<div style="margin-top:8px;padding-top:6px;border-top:1px dashed #1e293b;">'+
              '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">'+
                '<strong style="font-size:0.78rem;color:#f59e0b;">SINAL WI-FI DA CASA (GRAVAÇÃO)</strong>'+
                '<button type="button" class="ja-mini" style="font-size:0.65rem;padding:1px 5px;" onclick="openWifiSurveyHistoryModal(\''+attr(camId)+'\')">Histórico</button>'+
              '</div>'+
              (surveyItems || '<div style="font-size:0.75rem;color:#94a3b8;">Aguardando telemetria de sinal da câmera...</div>')+
            '</div>';
        }

        return '<article class="ja-native-card" style="display:flex;flex-direction:column;justify-content:space-between;">'+
          '<div>'+
            '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:6px;">'+
              '<h3 style="margin:0;font-size:1.05rem;">'+name+'</h3>'+
              '<div>'+badges+'</div>'+
            '</div>'+
            '<p style="margin:2px 0 6px;color:#94a3b8;font-size:0.85rem;">'+loc+' · <i>'+modelo+'</i></p>'+
            '<dl>'+
              '<dt>Dispositivo</dt><dd>'+esc(cam.device_id)+'</dd>'+
              '<dt>Endereço IP</dt><dd>'+(ip?'<a href="http://'+esc(ip)+':'+webPort+'/" target="_blank" style="color:#38bdf8;text-decoration:none;font-weight:bold;">'+esc(ip)+'</a>':'—')+'</dd>'+
              '<dt>Protocolo</dt><dd>'+(cam.tipo_norm==='espcam'?'HTTP / MJPEG':(cam.tipo_norm==='cftv'?'RTSP Multi-Canal (Porta 554)':'RTSP / ONVIF (Porta 554)'))+'</dd>'+
              '<dt>Status</dt><dd id="'+statusBoxId+'" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;"><span id="'+badgeId+'" class="ja-state '+(isOnline?'ok':'off')+'">'+esc(status)+'</span><span style="font-size:0.75rem;color:#94a3b8;">('+esc(lastSeenText)+')</span>'+(ip?'<button type="button" class="ja-mini" style="font-size:0.68rem;padding:2px 6px;" onclick="testCameraDirect(\''+attr(camId)+'\')">Testar</button>':'')+'</dd>'+
            '</dl>'+
            wifiMeterHtml+
          '</div>'+
          actions+
        '</article>';
      }).join('');

      bodyHtml = filterTabsHtml + '<div class="ja-camera-grid">'+cardsHtml+'</div>';
    }

    const headActions =
      '<button id="cam-wifi-btn" class="ja-mini" style="background:#0284c7;color:#fff;font-weight:bold;margin-right:4px;" onclick="openHouseWifiModal()">📶 WI-FI DA CASA</button>'+
      '<button id="cam-discover" class="ja-mini primary" style="font-weight:900;" onclick="openCameraDiscoveryWizard()">🔍 BUSCAR CÂMERAS</button>'+
      '<button id="cam-add-btn" class="ja-mini" onclick="openCameraEditorModal()">+ NOVA CÂMERA</button>'+
      '<button id="cam-refresh" class="ja-mini" onclick="renderCameras()">ATUALIZAR</button>';

    moduleShell('Câmeras & visão', bodyHtml, headActions);

    // Dispara teste de conectividade nao-bloqueante para cameras com IP
    visibleCams.forEach(cam => {
      const cid = cam.id || cam.device_id;
      if (cam.ip_address) {
        setTimeout(() => testCameraDirect(cid), 150);
      }
    });
  }catch(e){
    moduleShell('Câmeras & visão','<div class="ja-empty">Falha ao carregar câmeras: '+esc(e.message||'Erro')+'</div>');
  }
}

async function testCameraDirect(camId) {
  const cam = findCamById(camId);
  if (!cam) return;
  const ip = cam.ip_address || cam.local_ip || '';
  if (!ip) return;

  const badgeId = 'cam-badge-' + String(camId).replace(/[^a-zA-Z0-9_-]/g, '_');
  const badgeEl = document.getElementById(badgeId);
  if (badgeEl) {
    badgeEl.className = 'ja-state';
    badgeEl.style.background = '#64748b';
    badgeEl.style.color = '#fff';
    badgeEl.textContent = 'TESTANDO...';
  }

  let online = false;
  // 1. Tenta teste direto na LAN com timeout curto de 2s
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 2000);
    await fetch('http://' + ip + (cam.tipo_norm === 'espcam' ? '/status' : '/'), {
      mode: 'no-cors',
      cache: 'no-store',
      signal: ctrl.signal
    });
    clearTimeout(t);
    online = true;
  } catch(e) {
    online = false;
  }

  // 2. Se falhou na LAN (ou acessando da nuvem externa), consulta probe da API
  if (!online) {
    try {
      const resp = await getJson('/casa/api/camera_discovery.php?acao=probe_ip&ip=' + encodeURIComponent(ip));
      if (resp && resp.ok && resp.camera && resp.camera.portas_abertas && resp.camera.portas_abertas.length > 0) {
        online = true;
      }
    } catch(e) {}
  }

  if (badgeEl) {
    if (online) {
      badgeEl.className = 'ja-state ok';
      badgeEl.removeAttribute('style');
      badgeEl.textContent = 'ONLINE';
      // Registra heartbeat na nuvem
      postJson('/casa/api/camera_discovery.php?acao=heartbeat', {
        device_id: cam.device_id || camId,
        ip: ip
      }).catch(() => {});
    } else {
      badgeEl.className = 'ja-state off';
      badgeEl.removeAttribute('style');
      badgeEl.textContent = 'OFFLINE';
    }
  }
}
window.testCameraDirect = testCameraDirect;


// -------------------------------------------------------------
// GESTAO DAS REDES WI-FI DA CASA (LCARS)
// -------------------------------------------------------------
async function openHouseWifiModal() {
  document.getElementById('ja-house-wifi-modal')?.remove();

  const modal = document.createElement('div');
  modal.id = 'ja-house-wifi-modal';
  modal.className = 'ja-schedule-backdrop';
  modal.innerHTML =
    '<section class="ja-schedule-modal" style="width:min(680px,96vw);" role="dialog">'+
      '<header style="background:var(--ja-blue,#0284c7);color:#fff;display:flex;justify-content:space-between;align-items:center;padding:12px 16px;">'+
        '<strong style="font-size:1.05rem;">📶 REDES WI-FI DA CASA (DISTRIBUIÇÃO AUTOMÁTICA)</strong>'+
        '<button type="button" onclick="document.getElementById(\'ja-house-wifi-modal\').remove()" style="background:#111;color:#fff;border:0;border-radius:10px;padding:6px 12px;font-weight:bold;cursor:pointer;">FECHAR</button>'+
      '</header>'+
      '<div style="padding:16px;">'+
        '<div style="background:#0b1120;border:1px solid #1e293b;border-radius:10px;padding:12px;margin-bottom:14px;font-size:0.85rem;color:#cbd5e1;line-height:1.4;">'+
          'ℹ <b>Como funciona:</b> Todas as redes Wi-Fi cadastradas aqui são consultadas pelo Daemon da Casa e repassadas automaticamente para cada ESP32-CAM. '+
          'Antes de se conectar, a câmera escaneia o ambiente e seleciona automaticamente a rede com o <b>melhor sinal RSSI</b> para garantir transmissão fluida sem congelamentos.'+
        '</div>'+
        '<div id="ja-house-wifi-list" style="margin-bottom:16px;">Carregando redes da casa...</div>'+
        '<div style="background:#0f172a;border:1px solid #334155;border-radius:10px;padding:14px;">'+
          '<h4 style="margin:0 0 10px;color:#38bdf8;font-size:0.95rem;">+ Adicionar Nova Rede Wi-Fi</h4>'+
          '<form id="ja-form-add-wifi" onsubmit="saveHouseWifi(event)" style="display:flex;flex-direction:column;gap:10px;">'+
            '<div style="display:flex;gap:10px;flex-wrap:wrap;">'+
              '<input type="text" id="wifi-new-ssid" placeholder="Nome da Rede (SSID)" required style="flex:1;min-width:180px;background:#050811;border:1px solid #38bdf8;color:#fff;padding:8px 12px;border-radius:8px;">'+
              '<input type="text" id="wifi-new-pass" placeholder="Senha do Wi-Fi" required style="flex:1;min-width:180px;background:#050811;border:1px solid #38bdf8;color:#fff;padding:8px 12px;border-radius:8px;">'+
              '<button type="submit" class="ja-btn primary" style="padding:8px 16px;">SALVAR REDE</button>'+
            '</div>'+
          '</form>'+
        '</div>'+
      '</div>'+
    '</section>';

  document.body.appendChild(modal);
  await loadHouseWifiList();
}

async function loadHouseWifiList() {
  const container = document.getElementById('ja-house-wifi-list');
  if (!container) return;
  try {
    const resp = await getJson('/casa/api/camera_discovery.php?acao=get_house_wifis');
    const wifis = resp?.wifis || [];
    if (!wifis.length) {
      container.innerHTML = '<div style="color:#94a3b8;font-size:0.9rem;">Nenhuma rede Wi-Fi cadastrada. Adicione uma rede abaixo.</div>';
      return;
    }
    const html = wifis.map(w => {
      return '<div style="display:flex;justify-content:space-between;align-items:center;background:#050811;border:1px solid #1e293b;padding:10px 14px;border-radius:8px;margin-bottom:8px;">'+
        '<div>'+
          '<strong style="color:#38bdf8;font-size:0.95rem;">📶 '+esc(w.ssid)+'</strong>'+
          '<div style="font-size:0.75rem;color:#94a3b8;margin-top:2px;">Senha: <span style="font-family:monospace;color:#cbd5e1;">'+esc(w.senha || '••••••••')+'</span> · Prioridade: '+esc(w.prioridade)+'</div>'+
        '</div>'+
        '<button type="button" class="ja-mini danger" onclick="deleteHouseWifi('+w.id+',\''+esc(w.ssid)+'\')">EXCLUIR</button>'+
      '</div>';
    }).join('');
    container.innerHTML = html;
  } catch(e) {
    container.innerHTML = '<div style="color:#ef4444;">Erro ao carregar redes: '+esc(e.message||'Falha')+'</div>';
  }
}

async function saveHouseWifi(e) {
  e.preventDefault();
  const ssid = document.getElementById('wifi-new-ssid')?.value?.trim();
  const senha = document.getElementById('wifi-new-pass')?.value?.trim();
  if (!ssid) return;
  try {
    await postJson('/casa/api/camera_discovery.php?acao=save_house_wifi', { ssid, senha, prioridade: 1 });
    document.getElementById('wifi-new-ssid').value = '';
    document.getElementById('wifi-new-pass').value = '';
    await loadHouseWifiList();
    alert('Rede Wi-Fi "' + ssid + '" salva com sucesso! O Daemon da casa irá distribuí-la para as câmeras.');
  } catch(err) {
    alert('Erro ao salvar rede Wi-Fi: ' + (err.message || 'Falha'));
  }
}

async function deleteHouseWifi(id, ssid) {
  if (!confirm('Deseja realmente remover a rede Wi-Fi "' + ssid + '" da casa?')) return;
  try {
    await postJson('/casa/api/camera_discovery.php?acao=delete_house_wifi', { id, ssid });
    await loadHouseWifiList();
  } catch(err) {
    alert('Erro ao remover rede: ' + (err.message || 'Falha'));
  }
}

async function openWifiSurveyHistoryModal(camId) {
  document.getElementById('ja-wifi-survey-modal')?.remove();
  const modal = document.createElement('div');
  modal.id = 'ja-wifi-survey-modal';
  modal.className = 'ja-schedule-backdrop';
  modal.innerHTML =
    '<section class="ja-schedule-modal" style="width:min(720px,96vw);" role="dialog">'+
      '<header style="background:var(--ja-orange,#f59e0b);color:#111;display:flex;justify-content:space-between;align-items:center;padding:12px 16px;">'+
        '<strong style="font-size:1.05rem;">📊 HISTÓRICO DE SINAL WI-FI (COLETA A CADA 1 MINUTO)</strong>'+
        '<button type="button" onclick="document.getElementById(\'ja-wifi-survey-modal\').remove()" style="background:#111;color:#fff;border:0;border-radius:10px;padding:6px 12px;font-weight:bold;cursor:pointer;">FECHAR</button>'+
      '</header>'+
      '<div id="ja-wifi-survey-body" style="padding:16px;max-height:65vh;overflow-y:auto;">'+
        'Carregando histórico gravado...'+
      '</div>'+
    '</section>';
  document.body.appendChild(modal);

  try {
    const resp = await getJson('/casa/api/camera_discovery.php?acao=get_wifi_survey&device_id=' + encodeURIComponent(camId));
    const list = resp?.surveys || [];
    const body = document.getElementById('ja-wifi-survey-body');
    if (!list.length) {
      body.innerHTML = '<div style="color:#94a3b8;padding:20px;text-align:center;">Nenhuma medição registrada ainda para este dispositivo pelo daemon.</div>';
      return;
    }
    const rows = list.map(s => {
      const redesHtml = (s.redes_detectadas || []).map(r => {
        return '<span style="background:#1e293b;padding:2px 6px;border-radius:4px;font-size:0.75rem;margin-right:4px;">'+esc(r.ssid)+': <b>'+esc(r.rssi)+' dBm</b></span>';
      }).join(' ');
      return '<tr style="border-bottom:1px solid #1e293b;">'+
        '<td style="padding:8px;font-size:0.8rem;color:#cbd5e1;">'+esc(s.coletado_em)+'</td>'+
        '<td style="padding:8px;font-size:0.8rem;color:#38bdf8;font-weight:bold;">'+esc(s.wifi_conectado || '—')+' ('+esc(s.rssi_conectado)+' dBm)</td>'+
        '<td style="padding:8px;">'+redesHtml+'</td>'+
      '</tr>';
    }).join('');
    body.innerHTML =
      '<table style="width:100%;border-collapse:collapse;font-size:0.85rem;">'+
        '<thead><tr style="border-bottom:2px solid #334155;text-align:left;color:#94a3b8;">'+
          '<th style="padding:8px;">Data/Hora</th><th style="padding:8px;">Conectado</th><th style="padding:8px;">Força das Redes da Casa</th>'+
        '</tr></thead>'+
        '<tbody>'+rows+'</tbody>'+
      '</table>';
  } catch(e) {
    document.getElementById('ja-wifi-survey-body').innerHTML = '<div style="color:#ef4444;">Erro ao carregar telemetria: '+esc(e.message||'Falha')+'</div>';
  }
}

window.openHouseWifiModal = openHouseWifiModal;
window.saveHouseWifi = saveHouseWifi;
window.deleteHouseWifi = deleteHouseWifi;
window.openWifiSurveyHistoryModal = openWifiSurveyHistoryModal;


// -------------------------------------------------------------
// VISAO DE PROPRIEDADES DA CAMERA & SINAL WI-FI (LCARS)
// -------------------------------------------------------------
async function openCameraPropertiesModal(camId) {
  const cam = findCamById(camId);
  if (!cam) return;

  document.getElementById('ja-cam-props-modal')?.remove();

  const name = esc(cam.nome || cam.device_id || 'Câmera');
  const did = esc(cam.device_id || cam.id);
  const ip = cam.ip_address || cam.local_ip || '';
  const mac = esc(cam.mac_address || cam.meta?.mac || '—');
  const loc = esc(cam.localizacao || 'Residência');
  const modelo = esc(cam.meta?.modelo || cam.model || cam.tipo_label || 'ESP32-CAM');
  const webPort = cam.meta?.web_port || 80;
  const isOnline = Boolean(cam.is_online || String(cam.status||'').toUpperCase() === 'ONLINE');
  const statusText = isOnline ? 'ONLINE' : 'OFFLINE';
  const statusColor = isOnline ? '#22c55e' : '#ef4444';
  const lastSeen = esc(cam.visto_por_ultimo || (cam.ultimo_heartbeat ? 'Último sinal: ' + cam.ultimo_heartbeat : 'Nunca comunicou'));
  const token = cam.meta?.token || '';
  const maskedToken = token ? token.substring(0, 6) + '••••••••••••••••' + token.substring(token.length - 4) : 'Não registrado';

  const wifiSsid = cam.meta?.wifi_ssid || cam.meta?.wifi || 'Não detectado';
  const wifiRssi = (typeof cam.sinal_rssi === 'number' && cam.sinal_rssi !== 0) ? cam.sinal_rssi : (cam.meta?.wifi_rssi || null);
  const wifiSurvey = Array.isArray(cam.meta?.wifi_survey) ? cam.meta.wifi_survey : [];
  const wifiUpdatedAt = cam.meta?.wifi_updated_at || cam.ultimo_heartbeat || 'Aguardando telemetria';

  // Renderiza tabela visual das redes da casa detectadas pela camera
  let wifiTableHtml = '';
  if (wifiSurvey.length > 0) {
    wifiTableHtml = wifiSurvey.map(ws => {
      const sSsid = esc(ws.ssid || 'Wi-Fi');
      const sRssi = parseInt(ws.rssi, 10);
      const isConn = Boolean(ws.connected || (wifiSsid && ws.ssid === wifiSsid));

      let qualLabel = 'Excelente';
      let qualColor = '#22c55e';
      let pct = 95;

      if (sRssi <= -85 || isNaN(sRssi) || sRssi <= -900) {
        qualLabel = 'Fraco / Fora de alcance';
        qualColor = '#ef4444';
        pct = 15;
      } else if (sRssi <= -75) {
        qualLabel = 'Regular';
        qualColor = '#f59e0b';
        pct = 45;
      } else if (sRssi <= -65) {
        qualLabel = 'Bom';
        qualColor = '#38bdf8';
        pct = 75;
      }

      const rssiStr = (sRssi > -200 && sRssi < 0) ? sRssi + ' dBm' : 'Sem sinal';

      return '<div style="background:#0b1120;border:1px solid '+(isConn?'#38bdf8':'#1e293b')+';border-radius:10px;padding:10px 14px;margin-bottom:8px;">'+
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">'+
          '<div style="display:flex;align-items:center;gap:8px;">'+
            '<strong style="font-size:0.95rem;color:'+(isConn?'#38bdf8':'#cbd5e1')+';">📶 '+sSsid+'</strong>'+
            (isConn ? '<span class="ja-state ok" style="font-size:0.7rem;padding:2px 8px;">CONECTADA (ATIVA)</span>' : '<span style="font-size:0.75rem;color:#94a3b8;">No alcance</span>')+
          '</div>'+
          '<div style="text-align:right;">'+
            '<span style="font-weight:bold;font-size:0.95rem;color:'+qualColor+';">'+rssiStr+'</span>'+
            '<small style="margin-left:6px;color:#94a3b8;font-size:0.75rem;">('+qualLabel+')</small>'+
          '</div>'+
        '</div>'+
        '<div style="background:#1e293b;border-radius:6px;height:6px;overflow:hidden;">'+
          '<div style="background:'+qualColor+';width:'+pct+'%;height:100%;transition:width 0.4s;"></div>'+
        '</div>'+
      '</div>';
    }).join('');
  } else {
    wifiTableHtml =
      '<div style="background:#0b1120;border:1px dashed #334155;border-radius:10px;padding:18px;text-align:center;color:#94a3b8;font-size:0.9rem;">'+
        'Nenhum relatório de sinal recebido ainda para esta câmera.<br>'+
        '<small style="color:#64748b;margin-top:4px;display:block;">O Daemon da Casa coleta as forças de Wi-Fi a cada 1 minuto e grava automaticamente na nuvem.</small>'+
      '</div>';
  }

  const modal = document.createElement('div');
  modal.id = 'ja-cam-props-modal';
  modal.className = 'ja-schedule-backdrop';
  modal.innerHTML =
    '<section class="ja-schedule-modal" style="width:min(780px,96vw);max-height:90vh;display:flex;flex-direction:column;" role="dialog">'+
      '<header style="background:var(--ja-blue,#0284c7);color:#fff;display:flex;justify-content:space-between;align-items:center;padding:12px 18px;flex-shrink:0;">'+
        '<div style="display:flex;align-items:center;gap:10px;">'+
          '<strong style="font-size:1.1rem;">ℹ PROPRIEDADES DA CÂMERA: '+name+'</strong>'+
          '<span class="ja-state" style="background:'+statusColor+';color:#111;font-weight:bold;font-size:0.75rem;padding:3px 8px;">'+statusText+'</span>'+
        '</div>'+
        '<button type="button" onclick="document.getElementById(\'ja-cam-props-modal\').remove()" style="background:#111;color:#fff;border:0;border-radius:10px;padding:6px 12px;font-weight:bold;cursor:pointer;">FECHAR</button>'+
      '</header>'+
      '<div style="padding:18px;overflow-y:auto;display:flex;flex-direction:column;gap:16px;">'+

        '<!-- SEÇÃO 1: REDES WI-FI DA CASA & INTENSIDADE DE SINAL -->'+
        '<div style="background:#050811;border:1px solid #38bdf8;border-radius:14px;padding:16px;">'+
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">'+
            '<div>'+
              '<h3 style="margin:0;color:#38bdf8;font-size:1.05rem;display:flex;align-items:center;gap:8px;">📶 REDES WI-FI DA CASA & FORÇA DO SINAL</h3>'+
              '<small style="color:#94a3b8;font-size:0.8rem;">Coleta automática do Daemon da Casa (1x por minuto) para gravação contínua</small>'+
            '</div>'+
            '<div style="display:flex;gap:6px;">'+
              '<button type="button" class="ja-btn primary" style="font-size:0.75rem;padding:5px 10px;" onclick="refreshCameraWifiLive(\''+attr(camId)+'\')">🔄 MEDIR SINAL AGORA</button>'+
              '<button type="button" class="ja-btn" style="font-size:0.75rem;padding:5px 10px;" onclick="openWifiSurveyHistoryModal(\''+attr(camId)+'\')">📊 HISTÓRICO</button>'+
              '<button type="button" class="ja-btn" style="font-size:0.75rem;padding:5px 10px;" onclick="openHouseWifiModal()">⚙ WI-FI DA CASA</button>'+
            '</div>'+
          '</div>'+

          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px;">'+
            '<div style="background:#0b1120;border:1px solid #1e293b;border-radius:10px;padding:10px;">'+
              '<small style="color:#94a3b8;display:block;">Wi-Fi Atualmente Conectado</small>'+
              '<strong style="font-size:1.1rem;color:#38bdf8;">'+esc(wifiSsid)+'</strong>'+
            '</div>'+
            '<div style="background:#0b1120;border:1px solid #1e293b;border-radius:10px;padding:10px;">'+
              '<small style="color:#94a3b8;display:block;">Intensidade da Conexão Ativa</small>'+
              '<strong style="font-size:1.1rem;color:'+(wifiRssi&&wifiRssi>-75?'#22c55e':'#f59e0b')+';">'+(wifiRssi?wifiRssi+' dBm':'—')+'</strong>'+
            '</div>'+
          '</div>'+

          '<div>'+
            '<div style="margin-bottom:8px;font-size:0.85rem;color:#cbd5e1;font-weight:bold;">Força Detectada em Cada Rede Wi-Fi da Residência:</div>'+
            '<div id="ja-cam-props-wifilist">'+wifiTableHtml+'</div>'+
            '<div style="margin-top:8px;text-align:right;font-size:0.75rem;color:#64748b;">Última telemetria: '+esc(wifiUpdatedAt)+'</div>'+
          '</div>'+
        '</div>'+

        '<!-- SEÇÃO 2: IDENTIFICAÇÃO E HARDWARE -->'+
        '<div style="background:#050811;border:1px solid #1e293b;border-radius:14px;padding:16px;">'+
          '<h3 style="margin:0 0 12px;color:#f59e0b;font-size:1rem;">📋 DADOS TÉCNICOS & REDE</h3>'+
          '<dl style="display:grid;grid-template-columns:140px 1fr;row-gap:8px;column-gap:12px;margin:0;font-size:0.88rem;">'+
            '<dt style="color:#94a3b8;">Dispositivo ID:</dt><dd style="margin:0;font-family:monospace;color:#fff;">'+did+'</dd>'+
            '<dt style="color:#94a3b8;">Endereço IP:</dt><dd style="margin:0;font-family:monospace;">'+(ip?'<a href="http://'+esc(ip)+':'+webPort+'/" target="_blank" style="color:#38bdf8;text-decoration:none;font-weight:bold;">'+esc(ip)+'</a> (Porta: '+webPort+')':'—')+'</dd>'+
            '<dt style="color:#94a3b8;">Endereço MAC:</dt><dd style="margin:0;font-family:monospace;color:#cbd5e1;">'+mac+'</dd>'+
            '<dt style="color:#94a3b8;">Modelo / Tipo:</dt><dd style="margin:0;color:#cbd5e1;">'+modelo+'</dd>'+
            '<dt style="color:#94a3b8;">Localização:</dt><dd style="margin:0;color:#cbd5e1;">'+loc+'</dd>'+
            '<dt style="color:#94a3b8;">Status Online:</dt><dd style="margin:0;"><span class="ja-state" style="background:'+statusColor+';color:#111;font-weight:bold;padding:2px 6px;">'+statusText+'</span> ('+lastSeen+')</dd>'+
            '<dt style="color:#94a3b8;">Token Serial (Cofre):</dt><dd style="margin:0;font-family:monospace;color:#e2e8f0;"><span id="token-mask-'+did+'">'+esc(maskedToken)+'</span> '+(token?'<button type="button" class="ja-mini" style="margin-left:8px;padding:1px 6px;" onclick="toggleTokenView(\''+did+'\',\''+esc(token)+'\')">Ver</button>':'')+'</dd>'+
          '</dl>'+
        '</div>'+

        '<!-- SEÇÃO 3: TRANSMISSÃO & STREAMING -->'+
        '<div style="background:#050811;border:1px solid #1e293b;border-radius:14px;padding:16px;">'+
          '<h3 style="margin:0 0 12px;color:#c084fc;font-size:1rem;">🎥 FLUXOS & CAPTURA</h3>'+
          '<dl style="display:grid;grid-template-columns:140px 1fr;row-gap:8px;column-gap:12px;margin:0;font-size:0.88rem;">'+
            '<dt style="color:#94a3b8;">Stream de Vídeo:</dt><dd style="margin:0;font-family:monospace;word-break:break-all;color:#38bdf8;">'+esc(cam.meta?.stream_url || (cam.tipo_norm==='espcam'?'http://'+ip+':81/stream':'rtsp://'+ip+':554/stream1'))+'</dd>'+
            '<dt style="color:#94a3b8;">Snapshot (Foto):</dt><dd style="margin:0;font-family:monospace;word-break:break-all;color:#cbd5e1;">'+esc(cam.meta?.snapshot_url || '/casa/api/camera_discovery.php?acao=get_snapshot&device_id='+encodeURIComponent(did))+'</dd>'+
          '</dl>'+
          '<div style="display:flex;gap:8px;margin-top:14px;justify-content:flex-end;">'+
            '<button type="button" class="ja-btn" onclick="openCameraEditorModal(\''+attr(camId)+'\');document.getElementById(\'ja-cam-props-modal\').remove();">⚙ EDITAR CONFIGURAÇÕES</button>'+
            '<button type="button" class="ja-btn primary" onclick="openCameraStreamModal(\''+attr(camId)+'\')">▶ ABRIR STREAM AO VIVO</button>'+
          '</div>'+
        '</div>'+

      '</div>'+
    '</section>';

  document.body.appendChild(modal);
}

function toggleTokenView(did, fullToken) {
  const el = document.getElementById('token-mask-' + did);
  if (!el) return;
  if (el.textContent.includes('••')) {
    el.textContent = fullToken;
  } else {
    el.textContent = fullToken.substring(0, 6) + '••••••••••••••••' + fullToken.substring(fullToken.length - 4);
  }
}

async function refreshCameraWifiLive(camId) {
  const cam = findCamById(camId);
  if (!cam) return;
  const ip = cam.ip_address || cam.local_ip || '';
  const did = cam.device_id || camId;
  const listEl = document.getElementById('ja-cam-props-wifilist');
  if (listEl) {
    listEl.innerHTML = '<div style="color:#38bdf8;padding:12px;text-align:center;">🔄 Solicitando escaneamento de sinal de Wi-Fi da câmera em tempo real...</div>';
  }

  // Tenta requisitar da camera diretamente via LAN ou via API
  let data = null;
  if (ip) {
    try {
      const tok = cam.meta?.token || '';
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 3500);
      const res = await fetch('http://' + ip + '/wifi_survey?refresh=1' + (tok ? '&token=' + encodeURIComponent(tok) : ''), {
        headers: tok ? {'X-Camera-Token': tok} : {},
        signal: ctrl.signal
      });
      clearTimeout(t);
      if (res.ok) {
        data = await res.json();
      }
    } catch(e) {}
  }

  if (data && Array.isArray(data.wifis)) {
    // Atualiza cache em memoria
    if (!cam.meta) cam.meta = {};
    cam.meta.wifi_survey = data.wifis;
    cam.meta.wifi_ssid = data.connected_ssid || cam.meta.wifi_ssid;
    cam.meta.wifi_rssi = data.connected_rssi || cam.meta.wifi_rssi;
    cam.meta.wifi_updated_at = new Date().toLocaleTimeString();

    // Notifica backend
    postJson('/casa/api/camera_discovery.php?acao=report_wifi_scan', {
      device_id: did,
      ip: ip,
      wifi_conectado: data.connected_ssid,
      rssi_conectado: data.connected_rssi,
      redes_detectadas: data.wifis
    }).catch(() => {});

    openCameraPropertiesModal(camId);
  } else {
    // Se falhou medicao direta na LAN, consulta o historico mais recente da API
    try {
      const resp = await getJson('/casa/api/camera_discovery.php?acao=get_wifi_survey&device_id=' + encodeURIComponent(did) + '&limit=1');
      if (resp && resp.surveys && resp.surveys.length > 0) {
        const last = resp.surveys[0];
        if (!cam.meta) cam.meta = {};
        cam.meta.wifi_survey = last.redes_detectadas || [];
        cam.meta.wifi_ssid = last.wifi_conectado;
        cam.meta.wifi_rssi = last.rssi_conectado;
        cam.meta.wifi_updated_at = last.coletado_em;
        openCameraPropertiesModal(camId);
        return;
      }
    } catch(e) {}
    alert('Não foi possível obter resposta em tempo real da câmera em ' + (ip || 'IP indefinido') + '. Verifique se a câmera está conectada à rede local.');
    openCameraPropertiesModal(camId);
  }
}

window.openCameraPropertiesModal = openCameraPropertiesModal;
window.refreshCameraWifiLive = refreshCameraWifiLive;
window.toggleTokenView = toggleTokenView;

function setCamFilter(filter) {
  camFilter = filter;
  renderCameras();
}

function findCamById(idOrDeviceId) {
  return cachedCameras.find(c => String(c.id) === String(idOrDeviceId) || String(c.device_id) === String(idOrDeviceId)) || null;
}

// -------------------------------------------------------------
// WIZARD DE BUSCA E DETECCAO DE CAMERAS (LCARS)
// -------------------------------------------------------------
let wizardState = {
  step: 1,
  mode: 'range', // 'range' ou 'single'
  subnet: '192.168.2.',
  start: 1,
  end: 30,
  singleIp: '192.168.2.9',
  user: 'admin',
  pass: '',
  foundCameras: []
};

function openCameraDiscoveryWizard() {
  document.getElementById('ja-cam-wizard-modal')?.remove();
  wizardState.step = 1;
  wizardState.foundCameras = [];

  const modal = document.createElement('div');
  modal.id = 'ja-cam-wizard-modal';
  modal.className = 'ja-schedule-backdrop';
  modal.innerHTML =
    '<section class="ja-schedule-modal" style="width:min(820px,96vw);" role="dialog" aria-modal="true">'+
      '<header style="background:var(--ja-orange);color:#111;display:flex;justify-content:space-between;align-items:center;padding:12px 16px;">'+
        '<strong style="font-size:1.1rem;letter-spacing:1px;">🔍 ASSISTENTE DE BUSCA DE CÂMERAS (WIZARD)</strong>'+
        '<button type="button" onclick="document.getElementById(\'ja-cam-wizard-modal\').remove()" style="background:#111;color:#fff;border:0;border-radius:10px;padding:6px 12px;font-weight:bold;cursor:pointer;">FECHAR</button>'+
      '</header>'+
      '<div id="ja-wizard-content" class="ja-schedule-form" style="padding:16px;">'+
        renderWizardStep1()+
      '</div>'+
    '</section>';

  document.body.appendChild(modal);
}

function renderWizardStepper(step) {
  return '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:16px;text-align:center;font-size:0.8rem;font-weight:bold;">'+
    '<div style="padding:8px;border-radius:10px;background:'+(step===1?'var(--ja-orange);color:#111':'#1e293b;color:#94a3b8')+';">1. PARÂMETROS</div>'+
    '<div style="padding:8px;border-radius:10px;background:'+(step===2?'var(--ja-orange);color:#111':'#1e293b;color:#94a3b8')+';">2. VARREDURA</div>'+
    '<div style="padding:8px;border-radius:10px;background:'+(step===3?'var(--ja-orange);color:#111':'#1e293b;color:#94a3b8')+';">3. REVISÃO & TIPO</div>'+
    '<div style="padding:8px;border-radius:10px;background:'+(step===4?'var(--ja-orange);color:#111':'#1e293b;color:#94a3b8')+';">4. CONCLUÍDO</div>'+
  '</div>';
}

function renderWizardStep1() {
  return renderWizardStepper(1) +
    '<div style="background:#111;border:1px solid #334155;border-radius:14px;padding:16px;margin-bottom:16px;">'+
      '<h4 style="margin:0 0 10px;color:#38bdf8;text-transform:uppercase;">Identificação de Câmeras na Rede Local</h4>'+
      '<p style="margin:0 0 14px;color:#cbd5e1;font-size:0.9rem;line-height:1.4;">'+
        'Este assistente faz a varredura automática da rede para identificar dispositivos de vídeo e classificar seus tipos: '+
        '<strong>ESP32-CAM</strong> (MJPEG), <strong>Câmeras IP</strong> (RTSP/ONVIF) e <strong>Gravadores CFTV / DVR</strong> (Intelbras, Hikvision, Dahua).'+
      '</p>'+
      '<div style="display:flex;gap:16px;margin-bottom:14px;">'+
        '<label style="display:flex;align-items:center;gap:6px;cursor:pointer;">'+
          '<input type="radio" name="wiz-mode" value="range" '+(wizardState.mode==='range'?'checked':'')+' onchange="wizardState.mode=\'range\';document.getElementById(\'wiz-range-box\').style.display=\'block\';document.getElementById(\'wiz-single-box\').style.display=\'none\';">'+
          '<span>Varredura por Faixa de IP</span>'+
        '</label>'+
        '<label style="display:flex;align-items:center;gap:6px;cursor:pointer;">'+
          '<input type="radio" name="wiz-mode" value="single" '+(wizardState.mode==='single'?'checked':'')+' onchange="wizardState.mode=\'single\';document.getElementById(\'wiz-range-box\').style.display=\'none\';document.getElementById(\'wiz-single-box\').style.display=\'block\';">'+
          '<span>Sondar IP Específico</span>'+
        '</label>'+
      '</div>'+
      '<div id="wiz-range-box" style="display:'+(wizardState.mode==='range'?'block':'none')+';">'+
        '<div style="display:grid;grid-template-columns:2fr 1fr 1fr;gap:10px;margin-bottom:12px;">'+
          '<label><span>Sub-rede</span><input id="wiz-subnet" type="text" value="'+esc(wizardState.subnet)+'" placeholder="192.168.2."></label>'+
          '<label><span>IP Inicial</span><input id="wiz-start" type="number" min="1" max="254" value="'+wizardState.start+'"></label>'+
          '<label><span>IP Final</span><input id="wiz-end" type="number" min="1" max="254" value="'+wizardState.end+'"></label>'+
        '</div>'+
        '<div style="display:flex;gap:6px;margin-bottom:12px;">'+
          '<button type="button" class="ja-mini" onclick="document.getElementById(\'wiz-start\').value=1;document.getElementById(\'wiz-end\').value=30;">Faixa Rápida (1-30)</button>'+
          '<button type="button" class="ja-mini" onclick="document.getElementById(\'wiz-start\').value=1;document.getElementById(\'wiz-end\').value=100;">Faixa Ampla (1-100)</button>'+
          '<button type="button" class="ja-mini" onclick="document.getElementById(\'wiz-start\').value=1;document.getElementById(\'wiz-end\').value=254;">Rede Completa (1-254)</button>'+
        '</div>'+
      '</div>'+
      '<div id="wiz-single-box" style="display:'+(wizardState.mode==='single'?'block':'none')+';margin-bottom:12px;">'+
        '<label><span>Endereço IP do Dispositivo / Câmera</span><input id="wiz-single-ip" type="text" value="'+esc(wizardState.singleIp)+'" placeholder="Ex: 192.168.2.9"></label>'+
      '</div>'+
      '<div style="background:#0a0f1d;border:1px solid #1e293b;border-radius:10px;padding:12px;margin-bottom:12px;">'+
        '<strong style="font-size:0.85rem;color:#94a3b8;display:block;margin-bottom:8px;">Protocolos e Portas Verificados:</strong>'+
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;font-size:0.85rem;color:#cbd5e1;">'+
          '<div>✔ <strong>ESP32-CAM:</strong> Portas 80, 81</div>'+
          '<div>✔ <strong>Câmeras IP:</strong> RTSP (554), ONVIF (8899)</div>'+
          '<div>✔ <strong>CFTV / DVR:</strong> 554, 8000 (Hik), 37777 (Intelbras)</div>'+
        '</div>'+
      '</div>'+
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">'+
        '<label><span>Usuário padrão para teste</span><input id="wiz-user" type="text" value="'+esc(wizardState.user)+'" placeholder="admin"></label>'+
        '<label><span>Senha padrão (opcional)</span><input id="wiz-pass" type="password" value="'+esc(wizardState.pass)+'" placeholder="Senha do stream"></label>'+
      '</div>'+
    '</div>'+
    '<div style="display:flex;justify-content:flex-end;gap:10px;">'+
      '<button type="button" class="ja-btn" onclick="document.getElementById(\'ja-cam-wizard-modal\').remove()">CANCELAR</button>'+
      '<button type="button" class="ja-btn primary" onclick="startCameraWizardScan()">🔍 INICIAR VARREDURA</button>'+
    '</div>';
}

async function startCameraWizardScan() {
  wizardState.mode = document.querySelector('input[name="wiz-mode"]:checked')?.value || 'range';
  if (wizardState.mode === 'range') {
    wizardState.subnet = document.getElementById('wiz-subnet')?.value || '192.168.2.';
    wizardState.start = parseInt(document.getElementById('wiz-start')?.value || '1', 10);
    wizardState.end = parseInt(document.getElementById('wiz-end')?.value || '30', 10);
  } else {
    wizardState.singleIp = document.getElementById('wiz-single-ip')?.value?.trim() || '';
  }
  wizardState.user = document.getElementById('wiz-user')?.value || 'admin';
  wizardState.pass = document.getElementById('wiz-pass')?.value || '';

  const content = document.getElementById('ja-wizard-content');
  if (!content) return;

  wizardState.step = 2;
  content.innerHTML = renderWizardStepper(2) +
    '<div style="background:#111;border:1px solid #334155;border-radius:14px;padding:32px 16px;text-align:center;">'+
      '<div style="font-size:2.8rem;margin-bottom:12px;animation:ja-pulse 1.5s infinite;">📡</div>'+
      '<h3 style="margin:0 0 8px;color:#38bdf8;">VARREDURA DE REDE EM EXECUÇÃO...</h3>'+
      '<p id="wiz-scan-status" style="margin:0 0 16px;color:#cbd5e1;font-size:0.95rem;">Sondando portas de vídeo (80, 81, 554, 8000, 37777, 8899)...</p>'+
      '<div style="width:100%;height:10px;background:#1e293b;border-radius:6px;overflow:hidden;margin:0 auto 16px;max-width:500px;">'+
        '<div id="wiz-progress-bar" style="width:15%;height:100%;background:var(--ja-orange);transition:width 0.3s;"></div>'+
      '</div>'+
      '<small style="color:#64748b;">Aguarde alguns instantes enquanto os dispositivos respondem...</small>'+
    '</div>';

  const pBar = document.getElementById('wiz-progress-bar');
  const pStatus = document.getElementById('wiz-scan-status');

  try {
    let cameras = [];
    if (wizardState.mode === 'single') {
      if (pBar) pBar.style.width = '60%';
      const resp = await postJson('/casa/api/camera_discovery.php?acao=probe_ip', {
        ip: wizardState.singleIp,
        user: wizardState.user,
        pass: wizardState.pass
      });
      if (resp && resp.ok && resp.is_camera && resp.camera) {
        cameras.push(resp.camera);
      }
    } else {
      if (pBar) pBar.style.width = '45%';
      // Chama backend scan
      try {
        const resp = await postJson('/casa/api/camera_discovery.php?acao=scan', {
          subnet: wizardState.subnet,
          start: wizardState.start,
          end: wizardState.end,
          user: wizardState.user,
          pass: wizardState.pass
        });
        if (resp && resp.ok && Array.isArray(resp.cameras)) {
          cameras = resp.cameras;
        }
      } catch(errScan) {
        console.warn('Scan backend falhou, tentando fallback:', errScan);
      }

      // Probing client-side fallback caso scan backend tenha retornado vazio
      if (!cameras.length && wizardState.subnet.startsWith('192.168.2.')) {
        if (pStatus) pStatus.textContent = 'Verificando nós do cluster e dispositivos ativos conhecidos...';
        // Checa especificamente IPs conhecidos da sub-rede local
        const knownTestIps = ['192.168.2.9', '192.168.2.13', '192.168.2.14', '192.168.2.16'];
        for (const testIp of knownTestIps) {
          try {
            const probe = await postJson('/casa/api/camera_discovery.php?acao=probe_ip', {
              ip: testIp,
              user: wizardState.user,
              pass: wizardState.pass
            });
            if (probe && probe.ok && probe.is_camera && probe.camera) {
              cameras.push(probe.camera);
            }
          } catch(e) {}
        }
      }
    }

    if (pBar) pBar.style.width = '100%';
    wizardState.foundCameras = cameras;

    setTimeout(() => {
      renderWizardStep3();
    }, 600);

  } catch(e) {
    if (content) {
      content.innerHTML = renderWizardStepper(2) +
        '<div class="ja-empty" style="padding:24px;text-align:center;">'+
          '<p style="color:#ef4444;font-size:1.1rem;margin-bottom:12px;">Falha na execução da varredura: '+esc(e.message||'Erro de rede')+'</p>'+
          '<button class="ja-btn" onclick="openCameraDiscoveryWizard()">VOLTAR E TENTAR NOVAMENTE</button>'+
        '</div>';
    }
  }
}

function renderWizardStep3() {
  const content = document.getElementById('ja-wizard-content');
  if (!content) return;
  wizardState.step = 3;

  if (!wizardState.foundCameras.length) {
    content.innerHTML = renderWizardStepper(3) +
      '<div style="background:#111;border:1px solid #334155;border-radius:14px;padding:24px;text-align:center;">'+
        '<h3 style="color:#f59e0b;margin:0 0 10px;">NENHUMA NOVA CÂMERA DETECTADA NA FAIXA</h3>'+
        '<p style="color:#cbd5e1;font-size:0.95rem;margin:0 0 16px;">'+
          'Não encontramos portas ativas de vídeo na faixa pesquisada ('+wizardState.subnet+wizardState.start+' - '+wizardState.end+').'+
        '</p>'+
        '<div style="display:flex;justify-content:center;gap:10px;">'+
          '<button class="ja-btn" onclick="openCameraDiscoveryWizard()">RECONFIGURAR BUSCA</button>'+
          '<button class="ja-btn primary" onclick="openCameraEditorModal()">+ ADICIONAR MANUALMENTE</button>'+
        '</div>'+
      '</div>';
    return;
  }

  const itemsHtml = wizardState.foundCameras.map((cam, idx) => {
    const ip = esc(cam.ip);
    const ports = esc((cam.portas_abertas||[]).join(', '));
    const suggestedName = esc(cam.tipo_label + ' (' + ip + ')');
    const stream = esc(cam.stream_url||'');
    const snapshot = esc(cam.snapshot_url||'');
    const canal = cam.canal || 1;

    return '<div class="ja-wizard-cam-item" style="background:#0b1120;border:1px solid #1e293b;border-radius:12px;padding:14px;margin-bottom:12px;">'+
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">'+
        '<label style="display:flex;align-items:center;gap:8px;font-size:1rem;font-weight:bold;cursor:pointer;">'+
          '<input type="checkbox" id="wiz-chk-'+idx+'" checked>'+
          '<span style="color:#38bdf8;">'+ip+'</span>'+
          '<span style="font-size:0.8rem;background:#1e293b;padding:3px 8px;border-radius:6px;color:#94a3b8;">Portas: '+ports+'</span>'+
        '</label>'+
        '<div style="font-size:0.85rem;color:#cbd5e1;">Fabricante provável: <strong>'+esc(cam.fabricante||'Genérico')+'</strong></div>'+
      '</div>'+
      '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-bottom:10px;">'+
        '<label><span>Nome da Câmera</span><input type="text" id="wiz-name-'+idx+'" value="'+suggestedName+'"></label>'+
        '<label><span>Tipo de Câmera</span>'+
          '<select id="wiz-type-'+idx+'">'+
            '<option value="espcam" '+(cam.tipo==='espcam'?'selected':'')+'>📷 ESP32-CAM (MJPEG)</option>'+
            '<option value="ip_camera" '+(cam.tipo==='ip_camera'?'selected':'')+'>🌐 Câmera IP (RTSP/ONVIF)</option>'+
            '<option value="cftv" '+(cam.tipo==='cftv'?'selected':'')+'>📼 CFTV / DVR / NVR</option>'+
          '</select>'+
        '</label>'+
        '<label><span>Localização</span>'+
          '<input type="text" id="wiz-loc-'+idx+'" value="Residência" placeholder="Ex: Entrada, Garagem, Sala">'+
        '</label>'+
      '</div>'+
      '<div style="display:grid;grid-template-columns:1fr 3fr;gap:10px;">'+
        '<label><span>Canal (CFTV)</span><input type="number" id="wiz-channel-'+idx+'" min="1" max="64" value="'+canal+'"></label>'+
        '<label><span>URL de Stream (RTSP / HTTP)</span><input type="text" id="wiz-stream-'+idx+'" value="'+stream+'"></label>'+
      '</div>'+
    '</div>';
  }).join('');

  content.innerHTML = renderWizardStepper(3) +
    '<div style="background:#111;border:1px solid #334155;border-radius:14px;padding:16px;margin-bottom:16px;">'+
      '<h4 style="margin:0 0 8px;color:#38bdf8;text-transform:uppercase;">Câmeras Detectadas ('+wizardState.foundCameras.length+')</h4>'+
      '<p style="margin:0 0 14px;color:#cbd5e1;font-size:0.9rem;">'+
        'Selecione as câmeras que deseja cadastrar no CASA. Você pode ajustar o nome, tipo, canal e URLs de stream sugeridas antes de salvar.'+
      '</p>'+
      itemsHtml+
    '</div>'+
    '<div style="display:flex;justify-content:space-between;align-items:center;">'+
      '<button type="button" class="ja-btn" onclick="openCameraDiscoveryWizard()">VOLTAR</button>'+
      '<button type="button" class="ja-btn primary" onclick="saveWizardCameras()">✔ ADICIONAR CÂMERAS AO CASA</button>'+
    '</div>';
}

async function saveWizardCameras() {
  const content = document.getElementById('ja-wizard-content');
  if (!content) return;

  const toSave = [];
  wizardState.foundCameras.forEach((cam, idx) => {
    const chk = document.getElementById('wiz-chk-' + idx);
    if (chk && chk.checked) {
      const name = document.getElementById('wiz-name-' + idx)?.value?.trim() || cam.nome || ('Câmera ' + cam.ip);
      const tipo = document.getElementById('wiz-type-' + idx)?.value || cam.tipo;
      const loc = document.getElementById('wiz-loc-' + idx)?.value?.trim() || 'Residência';
      const canal = parseInt(document.getElementById('wiz-channel-' + idx)?.value || '1', 10);
      const stream = document.getElementById('wiz-stream-' + idx)?.value?.trim() || cam.stream_url;

      toSave.push({
        ip_address: cam.ip,
        nome: name,
        tipo: tipo,
        localizacao: loc,
        canal: canal,
        stream_url: stream,
        snapshot_url: cam.snapshot_url || '',
        modelo: cam.modelo || '',
        fabricante: cam.fabricante || '',
        user: wizardState.user,
        pass: wizardState.pass,
        web_port: cam.web_port || 80
      });
    }
  });

  if (!toSave.length) {
    alert('Selecione pelo menos uma câmera para salvar.');
    return;
  }

  content.innerHTML = renderWizardStepper(4) +
    '<div style="background:#111;border:1px solid #334155;border-radius:14px;padding:32px 16px;text-align:center;">'+
      '<div style="font-size:2.8rem;margin-bottom:12px;">💾</div>'+
      '<h3 style="margin:0 0 8px;color:#38bdf8;">SALVANDO CÂMERAS NO CLUSTER...</h3>'+
      '<p style="margin:0;color:#cbd5e1;">Gravando registros e atualizando catálogo de vídeo do JARVIS...</p>'+
    '</div>';

  try {
    const resp = await postJson('/casa/api/camera_discovery.php?acao=salvar_cameras', { cameras: toSave });
    content.innerHTML = renderWizardStepper(4) +
      '<div style="background:#111;border:1px solid #334155;border-radius:14px;padding:32px 16px;text-align:center;">'+
        '<div style="font-size:2.8rem;margin-bottom:12px;">🎉</div>'+
        '<h3 style="margin:0 0 8px;color:#34d399;">CÂMERAS CADASTRADAS COM SUCESSO!</h3>'+
        '<p style="margin:0 0 16px;color:#cbd5e1;font-size:0.95rem;">'+
          esc(resp.mensagem || (toSave.length + ' câmera(s) foram adicionadas ao sistema.'))+
        '</p>'+
        '<button class="ja-btn primary" onclick="document.getElementById(\'ja-cam-wizard-modal\').remove();renderCameras();">VER CÂMERAS NO PAINEL</button>'+
      '</div>';
  } catch(e) {
    content.innerHTML = renderWizardStepper(4) +
      '<div class="ja-empty" style="padding:24px;text-align:center;">'+
        '<p style="color:#ef4444;font-size:1.1rem;margin-bottom:12px;">Falha ao salvar câmeras: '+esc(e.message||'Erro')+'</p>'+
        '<button class="ja-btn" onclick="renderWizardStep3()">VOLTAR E TENTAR NOVAMENTE</button>'+
      '</div>';
  }
}

// -------------------------------------------------------------
// MODAL DE STREAM / VISUALIZACAO (MJPEG ou RTSP)
// -------------------------------------------------------------
function openCameraStreamModal(camId) {
  const cam = findCamById(camId);
  if (!cam) return;

  document.getElementById('ja-cam-stream-modal')?.remove();
  const ip = cam.ip_address || cam.local_ip || '';
  const name = esc(cam.nome || cam.device_id);
  const streamUrl = cam.meta?.stream_url || (cam.tipo_norm==='espcam' ? 'http://'+ip+':81/stream' : 'rtsp://'+ip+':554/stream1');
  const webPort = cam.meta?.web_port || 80;

  const isMjpeg = cam.tipo_norm === 'espcam' || streamUrl.startsWith('http');

  let playerHtml = '';
  if (isMjpeg) {
    playerHtml =
      '<div style="background:#000;border-radius:12px;overflow:hidden;text-align:center;margin-bottom:14px;min-height:260px;display:flex;align-items:center;justify-content:center;">'+
        '<img src="'+esc(streamUrl)+'" alt="'+name+'" style="max-width:100%;max-height:480px;object-fit:contain;" onerror="this.onerror=null;this.src=\'http://'+esc(ip)+'/stream\';">'+
      '</div>'+
      '<div style="display:flex;justify-content:space-between;align-items:center;">'+
        '<small style="color:#94a3b8;">Stream HTTP MJPEG ao vivo</small>'+
        '<button class="ja-mini" onclick="window.open(\''+esc(streamUrl)+'\',\'_blank\')">ABRIR EM NOVA ABA</button>'+
      '</div>';
  } else {
    // RTSP Stream (Camera IP / CFTV)
    playerHtml =
      '<div style="background:#0b1120;border:1px solid #1e293b;border-radius:14px;padding:16px;margin-bottom:14px;">'+
        '<h4 style="margin:0 0 10px;color:#38bdf8;">Fluxo de Vídeo RTSP (H.264 / H.265)</h4>'+
        '<p style="margin:0 0 12px;color:#cbd5e1;font-size:0.9rem;line-height:1.4;">'+
          'Navegadores web modernos requerem um cliente ou reprodutor compatível (como VLC, OBS Studio, aplicativo mobile ou proxy WebRTC/HLS) para decodificar fluxos diretos RTSP.'+
        '</p>'+
        '<div style="background:#050811;border:1px solid #38bdf8;border-radius:10px;padding:12px;margin-bottom:12px;word-break:break-all;font-family:monospace;font-size:0.9rem;color:#38bdf8;">'+
          esc(streamUrl)+
        '</div>'+
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">'+
          '<button class="ja-btn primary" onclick="navigator.clipboard.writeText(\''+esc(streamUrl)+'\').then(()=>alert(\'URL RTSP copiada para a área de transferência!\'))">📋 COPIAR LINK RTSP</button>'+
          '<button class="ja-btn" onclick="window.open(\'http://'+esc(ip)+':'+webPort+'/\',\'_blank\')">🌐 ABRIR PAINEL WEB DA CÂMERA</button>'+
          '<button class="ja-btn" onclick="openCameraSnapshotModal(\''+attr(camId)+'\')">📸 VER FOTO SNAPSHOT</button>'+
        '</div>'+
      '</div>';
  }

  const modal = document.createElement('div');
  modal.id = 'ja-cam-stream-modal';
  modal.className = 'ja-schedule-backdrop';
  modal.innerHTML =
    '<section class="ja-schedule-modal" style="width:min(780px,96vw);" role="dialog">'+
      '<header style="background:var(--ja-orange);color:#111;display:flex;justify-content:space-between;align-items:center;padding:12px 16px;">'+
        '<strong style="font-size:1.05rem;">▶ STREAM: '+name+'</strong>'+
        '<button type="button" onclick="document.getElementById(\'ja-cam-stream-modal\').remove()" style="background:#111;color:#fff;border:0;border-radius:10px;padding:6px 12px;font-weight:bold;cursor:pointer;">FECHAR</button>'+
      '</header>'+
      '<div style="padding:16px;">'+
        playerHtml+
      '</div>'+
    '</section>';

  document.body.appendChild(modal);
}

// -------------------------------------------------------------
// MODAL DE SNAPSHOT / FOTO COM IA
// -------------------------------------------------------------
function openCameraSnapshotModal(camId) {
  const cam = findCamById(camId);
  if (!cam) return;

  document.getElementById('ja-cam-snapshot-modal')?.remove();
  const ip = cam.ip_address || cam.local_ip || '';
  const name = esc(cam.nome || cam.device_id);
  const did = cam.device_id || camId;
  const cloudSnapUrl = '/casa/api/camera_discovery.php?acao=get_snapshot&device_id=' + encodeURIComponent(did);
  const localSnapUrl = cam.meta?.snapshot_url || (cam.tipo_norm==='espcam' ? 'http://'+ip+'/capture' : 'http://'+ip+'/snapshot.jpg');
  const snapUrl = cloudSnapUrl;
  const cacheBustUrl = snapUrl + (snapUrl.includes('?') ? '&' : '?') + 't=' + Date.now();

  const modal = document.createElement('div');
  modal.id = 'ja-cam-snapshot-modal';
  modal.className = 'ja-schedule-backdrop';
  modal.innerHTML =
    '<section class="ja-schedule-modal" style="width:min(720px,96vw);" role="dialog">'+
      '<header style="background:var(--ja-orange);color:#111;display:flex;justify-content:space-between;align-items:center;padding:12px 16px;">'+
        '<strong style="font-size:1.05rem;">📸 SNAPSHOT: '+name+'</strong>'+
        '<button type="button" onclick="document.getElementById(\'ja-cam-snapshot-modal\').remove()" style="background:#111;color:#fff;border:0;border-radius:10px;padding:6px 12px;font-weight:bold;cursor:pointer;">FECHAR</button>'+
      '</header>'+
      '<div style="padding:16px;text-align:center;">'+
        '<div style="background:#000;border-radius:12px;overflow:hidden;margin-bottom:14px;min-height:240px;display:flex;align-items:center;justify-content:center;">'+
          '<img id="ja-snap-img" src="'+esc(cacheBustUrl)+'" alt="'+name+'" style="max-width:100%;max-height:450px;object-fit:contain;" onerror="this.onerror=null;this.parentElement.innerHTML=\'<p style=padding:20px;color:#ef4444;>Não foi possível carregar o snapshot direto. Verifique se a câmera permite requisições HTTP locais na porta.</p>\';">'+
        '</div>'+
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">'+
          '<button class="ja-btn primary" onclick="const img=document.getElementById(\'ja-snap-img\');if(img)img.src=\''+esc(snapUrl)+'\'+\'?t=\'+Date.now();">🔄 RECARREGAR FOTO</button>'+
          '<button class="ja-btn" onclick="window.open(\''+esc(snapUrl)+'\',\'_blank\')">💾 ABRIR ORIGINAL</button>'+
          '<button class="ja-btn" onclick="postJson(\'/casa/api/jarvis.php\',{comando:\'/cloud Analise a imagem da câmera '+name+'\'}).then(()=>alert(\'Análise solicitada ao Jarvis!\'))">🤖 ANALISAR COM IA</button>'+
        '</div>'+
      '</div>'+
    '</section>';

  document.body.appendChild(modal);
}

// -------------------------------------------------------------
// MODAL DE CADASTRO / EDICAO MANUAL DE CAMERA
// -------------------------------------------------------------
function openCameraEditorModal(camId = null) {
  document.getElementById('ja-cam-edit-modal')?.remove();
  const cam = camId ? findCamById(camId) : null;
  const isEdit = !!cam;

  const id = cam?.id || '';
  const did = cam?.device_id || ('cam-' + Date.now().toString(36));
  const nome = cam?.nome || '';
  const tipo = cam?.tipo_norm || 'ip_camera';
  const ip = cam?.ip_address || cam?.local_ip || '';
  const loc = cam?.localizacao || 'Residência';
  const canal = cam?.meta?.canal || 1;
  const stream = cam?.meta?.stream_url || '';
  const snap = cam?.meta?.snapshot_url || '';
  const user = cam?.meta?.user || 'admin';
  const pass = cam?.meta?.pass || '';

  const modal = document.createElement('div');
  modal.id = 'ja-cam-edit-modal';
  modal.className = 'ja-schedule-backdrop';
  modal.innerHTML =
    '<section class="ja-schedule-modal" style="width:min(680px,96vw);" role="dialog">'+
      '<header style="background:var(--ja-orange);color:#111;display:flex;justify-content:space-between;align-items:center;padding:12px 16px;">'+
        '<strong style="font-size:1.05rem;">'+(isEdit?'⚙ EDITAR CÂMERA':'➕ ADICIONAR NOVA CÂMERA')+'</strong>'+
        '<button type="button" onclick="document.getElementById(\'ja-cam-edit-modal\').remove()" style="background:#111;color:#fff;border:0;border-radius:10px;padding:6px 12px;font-weight:bold;cursor:pointer;">FECHAR</button>'+
      '</header>'+
      '<div class="ja-schedule-form" style="padding:16px;">'+
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px;">'+
          '<label><span>Nome da Câmera</span><input id="ce-nome" type="text" value="'+esc(nome)+'" placeholder="Ex: Câmera Portão"></label>'+
          '<label><span>Tipo de Câmera</span>'+
            '<select id="ce-tipo">'+
              '<option value="espcam" '+(tipo==='espcam'?'selected':'')+'>📷 ESP32-CAM (MJPEG Stream)</option>'+
              '<option value="ip_camera" '+(tipo==='ip_camera'?'selected':'')+'>🌐 Câmera IP (RTSP/ONVIF)</option>'+
              '<option value="cftv" '+(tipo==='cftv'?'selected':'')+'>📼 CFTV / DVR / NVR Multi-Canal</option>'+
            '</select>'+
          '</label>'+
        '</div>'+
        '<div style="display:grid;grid-template-columns:2fr 1fr;gap:12px;margin-bottom:12px;">'+
          '<label><span>Endereço IP / Host</span><input id="ce-ip" type="text" value="'+esc(ip)+'" placeholder="192.168.2.X"></label>'+
          '<label><span>Localização</span><input id="ce-loc" type="text" value="'+esc(loc)+'" placeholder="Garagem, Entrada..."></label>'+
        '</div>'+
        '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-bottom:12px;">'+
          '<label><span>Canal (CFTV)</span><input id="ce-canal" type="number" min="1" max="64" value="'+canal+'"></label>'+
          '<label><span>Usuário Stream</span><input id="ce-user" type="text" value="'+esc(user)+'"></label>'+
          '<label><span>Senha Stream</span><input id="ce-pass" type="password" value="'+esc(pass)+'"></label>'+
        '</div>'+
        '<div style="margin-bottom:12px;">'+
          '<label><span>URL de Stream (RTSP ou HTTP)</span><input id="ce-stream" type="text" value="'+esc(stream)+'" placeholder="rtsp://admin:senha@192.168.2.X:554/..."></label>'+
        '</div>'+
        '<div style="margin-bottom:16px;">'+
          '<label><span>URL de Snapshot (Foto)</span><input id="ce-snap" type="text" value="'+esc(snap)+'" placeholder="http://192.168.2.X/capture"></label>'+
        '</div>'+
        '<div style="display:flex;justify-content:space-between;align-items:center;">'+
          '<div>'+
            (isEdit ? '<button type="button" class="ja-btn danger" onclick="deleteCamera(\''+attr(camId)+'\');document.getElementById(\'ja-cam-edit-modal\').remove();">EXCLUIR</button>' : '')+
          '</div>'+
          '<div style="display:flex;gap:10px;">'+
            '<button type="button" class="ja-btn" onclick="document.getElementById(\'ja-cam-edit-modal\').remove()">CANCELAR</button>'+
            '<button type="button" class="ja-btn primary" onclick="saveCameraEditor(\''+attr(id)+'\',\''+attr(did)+'\')">SALVAR CÂMERA</button>'+
          '</div>'+
        '</div>'+
      '</div>'+
    '</section>';

  document.body.appendChild(modal);
}

async function saveCameraEditor(id, deviceId) {
  const nome = document.getElementById('ce-nome')?.value?.trim();
  const tipo = document.getElementById('ce-tipo')?.value;
  const ip = document.getElementById('ce-ip')?.value?.trim();
  const loc = document.getElementById('ce-loc')?.value?.trim() || 'Residência';
  const canal = parseInt(document.getElementById('ce-canal')?.value || '1', 10);
  const user = document.getElementById('ce-user')?.value || '';
  const pass = document.getElementById('ce-pass')?.value || '';
  let stream = document.getElementById('ce-stream')?.value?.trim();
  let snap = document.getElementById('ce-snap')?.value?.trim();

  if (!ip) {
    alert('O endereço IP da câmera é obrigatório.');
    return;
  }

  // Gera stream padrao se vazio
  if (!stream) {
    if (tipo === 'espcam') stream = 'http://' + ip + ':81/stream';
    else if (tipo === 'cftv') stream = 'rtsp://' + (user ? user + (pass ? ':' + pass : '') + '@' : '') + ip + ':554/cam/realmonitor?channel=' + canal + '&subtype=0';
    else stream = 'rtsp://' + (user ? user + (pass ? ':' + pass : '') + '@' : '') + ip + ':554/stream1';
  }
  if (!snap && tipo === 'espcam') {
    snap = 'http://' + ip + '/capture';
  }

  const payload = {
    id: id ? parseInt(id, 10) : undefined,
    device_id: deviceId || ('cam-' + ip.replace(/\./g, '-')),
    nome: nome || ('Câmera ' + ip),
    tipo: tipo,
    ip_address: ip,
    localizacao: loc,
    canal: canal,
    stream_url: stream,
    snapshot_url: snap,
    user: user,
    pass: pass
  };

  try {
    const resp = await postJson('/casa/api/camera_discovery.php?acao=salvar', payload);
    document.getElementById('ja-cam-edit-modal')?.remove();
    renderCameras();
  } catch(e) {
    alert('Erro ao salvar câmera: ' + (e.message || 'Falha de rede'));
  }
}

async function deleteCamera(camId) {
  const cam = findCamById(camId);
  const name = cam?.nome || camId;
  if (!confirm('Deseja realmente excluir a câmera "' + name + '" do CASA?')) {
    return;
  }
  try {
    await postJson('/casa/api/camera_discovery.php?acao=excluir', {
      id: cam?.id || undefined,
      device_id: cam?.device_id || camId
    });
    renderCameras();
  } catch(e) {
    alert('Erro ao excluir câmera: ' + (e.message || 'Falha'));
  }
}

async function renderHealth(){
  loading('Saúde do sistema');
  const j=await getJson('/casa/api/v1/system_health.php').catch(()=>getJson('/casa/api/v1/health.php'));
  const entries=Object.entries(j||{}).filter(([k])=>k!=='ok').slice(0,8);
  moduleShell('Saúde do sistema',cards(entries,([k,v])=>'<article class="ja-native-card metric"><h3>'+esc(k)+'</h3><strong>'+esc(typeof v==='object'?JSON.stringify(v):v)+'</strong></article>'));
}

function mountPageModule(item){
  const c=contentNode(); if(!c) return;
  c.innerHTML='<div class="ja-module-wrap"><div class="ja-module-title"><strong>'+esc(item.label)+'</strong><small>CASA / módulo atual</small></div><iframe class="ja-module-frame" title="'+attr(item.label)+'" src="'+attr(item.url)+'" scrolling="no"></iframe></div>';
  const frame=c.querySelector('iframe');
  frame.addEventListener('load',()=>fitFrame(frame));
}
function fitFrame(frame){
  try{
    const doc=frame.contentDocument;if(!doc)return;
    const st=doc.createElement('style');
    st.textContent='html{margin:0!important;width:100%!important;max-width:100%!important;height:100%!important;overflow:hidden!important}body{margin:0!important;width:100%!important;max-width:100%!important;min-width:0!important;height:100%!important;box-sizing:border-box!important;overflow-x:hidden!important;overflow-y:auto!important}*,*:before,*:after{box-sizing:border-box;max-width:100%}';
    doc.head.appendChild(st);
    const body=doc.body;
    body.style.transform='none';
    body.style.transformOrigin='';
    body.style.width='100%';
    body.style.height='100%';
  }catch(e){console.warn('CASA módulo:',e);}
}


function changePassword(){
  document.getElementById('ja-password-modal')?.remove();
  const modal=document.createElement('div');
  modal.id='ja-password-modal';
  modal.className='ja-password-backdrop';
  modal.innerHTML=
    '<section class="ja-password-modal" role="dialog" aria-modal="true" aria-labelledby="ja-password-title">'+
      '<header><strong id="ja-password-title">ALTERAR SENHA</strong><button type="button" data-pass-close>FECHAR</button></header>'+
      '<div class="ja-password-body">'+
        '<label><span>Senha atual</span><input id="ja-pass-current" type="password" autocomplete="current-password"></label>'+
        '<label><span>Nova senha</span><input id="ja-pass-new" type="password" autocomplete="new-password" minlength="8"></label>'+
        '<label><span>Confirmar nova senha</span><input id="ja-pass-confirm" type="password" autocomplete="new-password" minlength="8"></label>'+
        '<div id="ja-pass-message" class="ja-password-message" aria-live="polite"></div>'+
      '</div>'+
      '<footer><button type="button" data-pass-save>ALTERAR SENHA</button></footer>'+
    '</section>';
  document.body.appendChild(modal);

  const close=()=>modal.remove();
  modal.querySelector('[data-pass-close]').onclick=close;
  modal.addEventListener('click',e=>{if(e.target===modal)close();});

  const current=modal.querySelector('#ja-pass-current');
  const next=modal.querySelector('#ja-pass-new');
  const confirm=modal.querySelector('#ja-pass-confirm');
  const msg=modal.querySelector('#ja-pass-message');
  const save=modal.querySelector('[data-pass-save]');
  current.focus();

  const show=(text,type='')=>{
    msg.className='ja-password-message '+type;
    msg.textContent=text;
  };

  save.onclick=async()=>{
    const senhaAtual=current.value;
    const novaSenha=next.value;
    const confirmar=confirm.value;

    if(!senhaAtual || !novaSenha || !confirmar){
      show('Preencha os três campos.','error');
      return;
    }
    if(novaSenha.length<8){
      show('A nova senha deve ter pelo menos 8 caracteres.','error');
      return;
    }
    if(novaSenha!==confirmar){
      show('A confirmação da nova senha não confere.','error');
      return;
    }
    if(senhaAtual===novaSenha){
      show('A nova senha deve ser diferente da senha atual.','error');
      return;
    }

    save.disabled=true;
    save.textContent='ALTERANDO...';
    show('Validando senha atual...','info');
    try{
      const r=await postJson('/casa/api/alterar_senha.php',{
        senha_atual:senhaAtual,
        nova_senha:novaSenha,
        confirmar_senha:confirmar
      });
      current.value='';
      next.value='';
      confirm.value='';
      show(r.mensagem||'Senha alterada com sucesso.','success');
      save.textContent='SENHA ALTERADA';
      setTimeout(close,1400);
    }catch(e){
      show(e.message||'Não foi possível alterar a senha.','error');
      save.disabled=false;
      save.textContent='ALTERAR SENHA';
    }
  };
}

function handleAction(detail){
  const action=detail.action||'';
  if(action==='home' || action==='back' || action==='dashboard') return home();
  if(action==='open-groups-overview') return renderGroupsMenu();
  if(action==='open-current-group' && currentGroup) return openGroup(currentGroup);
  if(action.startsWith('open-direct:')){
    const parts = action.split(':');
    const grp = parts[1], itId = parts[2];
    if(GROUPS[grp]){
      openGroup(grp, false);
      const it = findItem(grp, itId);
      if(it) openItem(it);
    }
    return;
  }
  if(action==='open-item'){const it=findItem(currentGroup,detail.id);if(it)openItem(it);return;}
  if(action.startsWith('open-group:')) return openGroup(action.substring(11));
  if(action==='select' || action==='navigate'){const it=findItem(currentGroup,detail.id);if(it)openItem(it);}
}

function refreshLeftVoiceStatus(){
  const host=document.getElementById('ja-left-voice-status');
  if(!host)return;
  const st=window.CASAVoiceStatus||{};
  const items=[
    st.mic||{text:'MIC: verificando',kind:'off'},
    st.devices||{text:'ENTRADAS: —',detail:'Entradas de áudio ainda não verificadas',kind:'off'},
    st.stt||{text:'STT: verificando',kind:'off'},
    st.tts||{text:'TTS: verificando',kind:'off'}
  ];
  host.innerHTML=items.map(x=>'<button type="button" class="ja-left-status '+attr(x.kind||'off')+'" title="'+attr(x.detail||x.text||'')+'" disabled>'+esc(x.text||'—')+'</button>').join('');
}

// O seletor de idiomas pertence ao painel da direita. Guardar o nó DOM evita
// perder a preferência e os eventos registrados quando o LCARS redesenha a tela.
const casaLanguagePicker=document.getElementById('casa-language-picker');

function placeLanguagePicker(adminBox){
  if(!casaLanguagePicker) return;
  const narrow=window.matchMedia && window.matchMedia('(max-width: 760px)').matches;
  if(narrow || !adminBox){
    if(casaLanguagePicker.parentElement!==document.body) document.body.appendChild(casaLanguagePicker);
    casaLanguagePicker.classList.remove('in-admin-panel');
    return;
  }
  const logout=adminBox.querySelector('.logout');
  if(casaLanguagePicker.parentElement!==adminBox ||
     (logout && casaLanguagePicker.nextElementSibling!==logout)){
    adminBox.insertBefore(casaLanguagePicker,logout || null);
  }
  casaLanguagePicker.classList.add('in-admin-panel');
}

function mountAdminTools(){
  const status=document.querySelector('#app .ja-status');
  const template=document.getElementById('ja-admin-template');
  if(!status || !template){ placeLanguagePicker(null); return; }

  let box=status.querySelector('.ja-admin-tools');
  if(box){ placeLanguagePicker(box); return; }

  box=document.createElement('section');
  box.className='ja-admin-tools';
  box.setAttribute('aria-label','Funções administrativas');
  box.innerHTML='<div class="ja-admin-title">ADMINISTRAÇÃO</div>';

  const homeBtn=template.querySelector('.home')?.cloneNode(true);
  const passBtn=template.querySelector('.password')?.cloneNode(true);
  const logout=template.querySelector('.logout')?.cloneNode(true);

  if(homeBtn){
    homeBtn.onclick=()=>home();
    box.appendChild(homeBtn);
  }
  if(passBtn){
    passBtn.onclick=()=>changePassword();
    box.appendChild(passBtn);
  }

  if(currentGroup==='IA & VOZ' && currentItem==='jarvis'){
    const voiceStatusBox=document.createElement('div');
    voiceStatusBox.id='ja-left-voice-status';
    voiceStatusBox.className='ja-left-voice-status';
    box.appendChild(voiceStatusBox);
    refreshLeftVoiceStatus();

    const voiceBtn=document.createElement('button');
    voiceBtn.id='ja-left-voice';
    voiceBtn.type='button';
    voiceBtn.className='voice';
    voiceBtn.textContent='VOZ';
    voiceBtn.onclick=()=>window.CASAComputerActions?.voice?.();
    box.appendChild(voiceBtn);

    const clearBtn=document.createElement('button');
    clearBtn.id='ja-left-clear';
    clearBtn.type='button';
    clearBtn.className='clear-history';
    clearBtn.textContent='LIMPAR HISTÓRICO';
    clearBtn.onclick=()=>window.CASAComputerActions?.clear?.();
    box.appendChild(clearBtn);
  }

  if(logout) box.appendChild(logout);

  status.appendChild(box);
  placeLanguagePicker(box);
}

function scheduleAdminMount(){
  requestAnimationFrame(()=>mountAdminTools());
}

function findItemAnyGroup(itemId){
  if(!itemId) return null;
  for(const grp of Object.keys(GROUPS)){
    const it=findItem(grp,itemId);
    if(it) return {group:grp,item:it};
  }
  return null;
}

function normalizeGroupName(raw){
  if(!raw) return null;
  let g='';
  try{ g=decodeURIComponent(raw).replace(/\+/g,' ').trim(); }catch(_){ g=String(raw).replace(/\+/g,' ').trim(); }
  if(GROUPS[g]) return g;
  const upper=g.toUpperCase();
  if(upper==='IA & VOZ'||upper==='IA &AMP; VOZ'||upper==='IA AND VOZ'||upper==='IA'||upper==='VOZ'||upper==='IA_VOZ') return 'IA & VOZ';
  if(upper==='DISPOSITIVOS'||upper==='DEVICES'||upper==='EQUIPAMENTOS') return 'DISPOSITIVOS';
  if(upper==='AUTOMAÇÃO'||upper==='AUTOMACAO'||upper==='AUTOMATION') return 'AUTOMAÇÃO';
  if(upper==='OPERAÇÕES'||upper==='OPERACOES'||upper==='OPERATIONS') return 'OPERAÇÕES';
  if(upper==='SEGURANÇA'||upper==='SEGURANCA'||upper==='SECURITY') return 'SEGURANÇA';
  if(upper==='FAMÍLIA'||upper==='FAMILIA'||upper==='FAMILY') return 'FAMÍLIA';
  if(upper==='SISTEMA'||upper==='SYSTEM') return 'SISTEMA';
  return null;
}

function restoreRoute(){
  const params=new URLSearchParams(location.search);
  const rawG=params.get('grupo');
  let itemId=params.get('item');
  const g=normalizeGroupName(rawG);
  suppressHistory=true;

  if(itemId==='dashboard' || rawG==='dashboard' || rawG==='DASHBOARD' || (!rawG && !itemId)){
    home(false);
  } else if(itemId){
    // Mapeamento de compatibilidade para aliases de Google Home
    if(itemId==='agentes'||itemId==='gh'||itemId==='google-home') itemId='agentes';
    if(itemId==='add-gh'||itemId==='cadastrar-gh') itemId='add-google-home';

    let targetGroup=g;
    let targetItem=g?findItem(g,itemId):null;
    if(!targetItem){
      const any=findItemAnyGroup(itemId);
      if(any){ targetGroup=any.group; targetItem=any.item; }
    }
    if(targetGroup && targetItem){
      currentGroup=targetGroup;
      openGroup(targetGroup,false);
      openItem(targetItem,false);
    } else if(g && GROUPS[g]){
      openGroup(g,false);
    } else {
      home(false);
    }
  } else if(g && GROUPS[g]){
    openGroup(g,false);
  } else {
    home(false);
  }
  suppressHistory=false;
}

function bootLCARS(){
  const app=document.getElementById('app');
  if(!app) return;
  app.addEventListener('ja:action',e=>{handleAction(e.detail||{});scheduleAdminMount();});
  const observer=new MutationObserver(()=>scheduleAdminMount());
  observer.observe(app,{childList:true,subtree:true});
  restoreRoute();
  scheduleAdminMount();
}

if(document.readyState==='loading'){
  document.addEventListener('DOMContentLoaded',bootLCARS);
} else {
  bootLCARS();
}
window.addEventListener('popstate',restoreRoute);
window.addEventListener('resize',()=>{const f=document.querySelector('.ja-module-frame');if(f)fitFrame(f);scheduleAdminMount();});
// Expor funcoes globais para acoes de eventos onclick nos templates HTML do LCARS
window.renderCameras = renderCameras;
window.setCamFilter = setCamFilter;
window.openCameraStreamModal = openCameraStreamModal;
window.openCameraSnapshotModal = openCameraSnapshotModal;
window.openCameraEditorModal = openCameraEditorModal;
window.saveCameraEditor = saveCameraEditor;
window.deleteCamera = deleteCamera;
window.openCameraDiscoveryWizard = openCameraDiscoveryWizard;
window.startCameraWizardScan = startCameraWizardScan;
window.saveWizardCameras = saveWizardCameras;
window.renderWizardStep1 = renderWizardStep1;
window.renderWizardStep3 = renderWizardStep3;
window.postJson = postJson;
window.getJson = getJson;
window.findCamById = findCamById;

window.CASASite={home,openGroup,openItem,changePassword,groups:GROUPS,openCameraSnapshotModal,openCameraStreamModal,openCameraEditorModal,renderCameras};
})();
