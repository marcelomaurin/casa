const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../../site/var/www/html/lcars-site.js'),'utf8');
const snippet=source.slice(source.indexOf('async function loadComputerHistory('),source.indexOf('function formatChatTimestamp('));
const nodes=new Map();
function element(id){
  if(!nodes.has(id))nodes.set(id,{value:id==='ja-memory-space'?'real':'',checked:true,disabled:false,hidden:false,textContent:'',innerHTML:'',scrollTop:0,scrollHeight:0});
  return nodes.get(id);
}
let requests=[], lines=[], failHistory=false, pending=null;
const context={
  document:{getElementById:element,activeElement:null}, window:{},
  isMobileDevice:()=>false, moduleShell(){}, diagnoseVoiceCore:async()=>{},
  getJson:async url=>{
    if(failHistory)throw new Error('Sessão expirada');
    return {dados:[{user_msg:url.includes('memoria_escopo=simulacao')?'historia ficticia':'historia pessoal',bot_msg:'resposta anterior',data_hora:'2026-01-01'}]};
  },
  postJson:async(url,body)=>{
    requests.push({url,body:JSON.parse(JSON.stringify(body))});
    if(pending)return await pending;
    return {resposta:'resposta nova',memoria:{status:body.memoria_ativa===false?'desativada':'ativa'}};
  },
  appendChat:(who,text)=>lines.push({who,text}), trimComputerHistory:history=>history,
  speakComputer:()=>true, scheduleAdminMount(){}, updateMobileVoiceBarUI(){},
  alternarVoz(){}, ligarVoz(){}, stopComputerSpeech(){}, vozProcessarFila(){},
  setTimeout(){}, confirm:()=>true,
  computerRequestInFlight:false,lastComputerSubmission:{text:'',at:0},
  mobileVoiceEnabled:false,vozFila:[],console,
};
vm.createContext(context);
vm.runInContext(snippet,context);
async function send(text){element('ja-command-input').value=text;await element('ja-command-send').onclick();}
(async()=>{
  await context.renderJarvis();
  await send('pergunta pessoal');
  let last=requests.at(-1).body;
  assert.equal(last.memoria_escopo,'real');
  assert.equal(last.memoria_ativa,true);
  assert.ok(last.historico_mensagens.some(m=>m.content==='historia pessoal'));
  assert.equal(element('ja-memory-status').textContent,'Lembranças ativas.');

  element('ja-memory-space').value='simulacao';
  await element('ja-memory-space').onchange();
  await send('pergunta ficticia');
  last=requests.at(-1).body;
  assert.equal(last.memoria_escopo,'simulacao');
  assert.ok(last.historico_mensagens.some(m=>m.content==='historia ficticia'));
  assert.ok(!last.historico_mensagens.some(m=>m.content==='historia pessoal'));

  element('ja-memory-enabled').checked=false;
  await send('sem memoria');
  assert.equal(requests.at(-1).body.memoria_ativa,false);
  assert.equal(element('ja-memory-status').textContent,'Lembranças desativadas.');

  failHistory=true;
  element('ja-memory-space').value='real';
  await element('ja-memory-space').onchange();
  assert.equal(element('ja-memory-space').value,'simulacao');
  assert.ok(lines.some(line=>line.text.includes('Não foi possível trocar o contexto')));
  failHistory=false;
  await send('apos falha');
  assert.equal(requests.at(-1).body.memoria_escopo,'simulacao');
  assert.ok(requests.at(-1).body.historico_mensagens.some(m=>m.content==='historia ficticia'));

  let resolve;
  pending=new Promise(r=>{resolve=r;});
  const sending=send('requisicao em andamento');
  assert.equal(element('ja-memory-space').disabled,true);
  element('ja-memory-space').value='real';
  await element('ja-memory-space').onchange();
  assert.equal(element('ja-memory-space').value,'simulacao');
  resolve({resposta:'concluida',memoria:{status:'ativa'}});
  await sending;
  pending=null;
  assert.equal(element('ja-memory-space').disabled,false);

  await context.window.CASAComputerActions.clear();
  assert.equal(requests.at(-1).body.acao,'limpar');
  await send('conversa apos limpeza');
  assert.equal(requests.at(-1).body.historico_mensagens.length,0);
  console.log('PASS: memoria UI — escopos, opt-out, troca com falha, concorrencia e limpeza');
})().catch(error=>{console.error(error);process.exitCode=1;});
