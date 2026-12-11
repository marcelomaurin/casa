<?php
require_once __DIR__ . '/../../site/var/www/html/api/memoria_conversa.php';
require_once __DIR__ . '/../../site/var/www/html/api/v1/ai_attendance.php';

$checks = 0;
function memory_check(bool $condition, string $message): void {
    global $checks;
    $checks++;
    if (!$condition) throw new RuntimeException($message);
}
function memory_ids(array $rows): array { return array_map('intval', array_column($rows,'id')); }

$mysql = getenv('CASA_MEMORY_TEST_MYSQL') === '1';
$file = null;
if ($mysql) {
    require_once __DIR__ . '/../../site/var/www/html/api/db.php';
    $pdo = get_db_pdo();
} else {
    $file = tempnam(sys_get_temp_dir(),'casa-memory-');
    $pdo = new PDO('sqlite:'.$file, null, null, [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
    $pdo->exec('PRAGMA foreign_keys=ON');
    // Mesmo DDL das tres tabelas de producao, com adaptacao apenas de sintaxe.
    $schema = file_get_contents(__DIR__.'/../../site/var/www/html/api/migrations/1.38.sql');
    $schema = preg_replace('/^--.*$/m', '', $schema);
    foreach (explode(';',$schema) as $sql) {
        $sql=trim($sql);
        if (!preg_match('/\ACREATE (?:TABLE|INDEX)/',$sql)) continue;
        $sql=str_replace('BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY','INTEGER PRIMARY KEY AUTOINCREMENT',$sql);
        $sql=preg_replace('/\s+ENGINE=InnoDB.*\z/s','',$sql);
        $pdo->exec($sql);
    }
}

$login = 'ci-memory-'.bin2hex(random_bytes(10));
$owner = casa_memory_web_owner($login);
$otherOwner = casa_memory_web_owner($login.'-other');
$memory = new CasaAssociativeMemory($pdo,$owner);
$other = new CasaAssociativeMemory($pdo,$otherOwner);
$simulation = new CasaAssociativeMemory($pdo,$owner,'simulacao');
try {
    memory_check(!casa_memory_internal_request(['origem'=>'SIP','task_context'=>['id_plano'=>1]]),'Conversa SIP com contexto de tarefa perdeu memoria');
    memory_check(casa_memory_internal_request(['origem'=>'DAEMON_TAREFAS']),'Tarefa interna entrou na memoria pessoal');
    $first = $memory->remember('s1','r1','WEB','Orquidário Laranjeiras.','Citação original, sem resumo.');
    $bridge = $memory->remember('s2','r2','WEB','Laranjeiras: encontrei Pedro.','Outra conversa.');
    $rows = $memory->recall('Orquidário');
    memory_check(in_array($first,memory_ids($rows),true),'Nao recuperou episodio por conceito normalizado');
    memory_check(in_array($bridge,memory_ids($rows),true),'Nao percorreu associacao para episodio sem palavra da consulta');
    $bridged = array_values(array_filter($rows,fn($row)=>(int)$row['id']===$bridge))[0];
    memory_check($bridged['via_episodio']===$first,'Perdeu a origem da associacao');

    $secret = $other->remember('s1','r3','WEB','Orquidário segredo de outra pessoa.','Privado.');
    $fiction = $simulation->remember('s1','r4','WEB','Orquidário na historia ficticia de Lia.','Ficcao.');
    memory_check(!in_array($secret,memory_ids($memory->recall('Orquidário')),true),'Vazamento entre titulares');
    memory_check(!in_array($fiction,memory_ids($memory->recall('Orquidário')),true),'Misturou simulacao com conversa real');
    memory_check(in_array($fiction,memory_ids($simulation->recall('Orquidário')),true),'Escopo de simulacao nao persistiu');

    $pdo->prepare('UPDATE jarvis_memoria_episodios SET criado_em=? WHERE id=?')->execute(['2020-01-01 10:00:00',$first]);
    for ($i=0;$i<35;$i++) $memory->remember('noise','noise-'.$i,'WEB','Motor rotacao engrenagem numero '.$i,'Telemetria.');
    memory_check(in_array($first,memory_ids($memory->recall('Orquidário')),true),'Memoria antiga foi descartada por recencia');
    memory_check($memory->remember('s1','r1','WEB','Orquidário Laranjeiras.','Resposta diferente.')===$first,'Retry duplicou episodio');
    $original=$pdo->prepare('SELECT assistant_text FROM jarvis_memoria_episodios WHERE id=?');
    $original->execute([$first]);
    memory_check($original->fetchColumn()==='Citação original, sem resumo.','Retry sobrescreveu fonte original');

    $walk = $memory->remember('s3','r5','WEB','Caminhadas ao amanhecer me agradam.','Resposta.',[1.0,0.0,0.0],'fixture-v1');
    memory_check(in_array($walk,memory_ids($memory->recall('Trilhas matinais',[1.0,0.01,0.0],'fixture-v1')),true),'Nao recuperou por vetor sem palavras iguais');
    memory_check(!in_array($walk,memory_ids($memory->recall('xyz',[1.0,0.0,0.0],'outro-modelo')),true),'Misturou espacos vetoriais');
    memory_check(!in_array($walk,memory_ids($memory->recall('xyz',[1.0,0.0],'fixture-v1')),true),'Comparou vetores de dimensoes diferentes');
    memory_check(casa_memory_vector([INF,0])===null && casa_memory_vector([0,0])===null,'Aceitou vetor invalido');
    $embedding=casa_memory_embedding('teste',['jarvis_memoria_embedding_model'=>'fixture','jarvis_memoria_embedding_url'=>'','local_ollama_url'=>'http://fixture:11434'],
        static function($url,$payload){
            memory_check($url==='http://fixture:11434/api/embed' && $payload['input']==='teste' && $payload['truncate']===false,'Contrato de embedding incorreto');
            return ['embeddings'=>[[3.0,4.0]]];
        });
    memory_check($embedding['status']==='ativo' && abs($embedding['vector'][0]-0.6)<0.0001,'Embedding nao normalizado');
    $failed=casa_memory_embedding('teste',['jarvis_memoria_embedding_model'=>'fixture'],static function(){throw new RuntimeException('offline');});
    memory_check($failed['status']==='indisponivel' && $failed['vector']===null,'Falha de embedding nao foi indicada');

    $payload=['comando'=>'teste','session_id'=>'call-1','correlation_id'=>'req-fixture-1','memoria_escopo'=>'simulacao'];
    $signed=casa_memory_sign($payload,$owner,'fixture-system-secret');
    memory_check(casa_memory_verify($signed,'fixture-system-secret','fixture-system-secret')['owner']===$owner,'Identidade assinada nao validou');
    memory_check(casa_memory_verify($signed,'fixture-system-secret','other-token')===null,'Aceitou envelope com credencial externa');
    foreach (['comando'=>'alterado','session_id'=>'other','memoria_escopo'=>'real','memoria_ativa'=>false] as $key=>$value) {
        $tampered=$signed; $tampered[$key]=$value;
        memory_check(casa_memory_verify($tampered,'fixture-system-secret','fixture-system-secret')===null,'Aceitou adulteracao: '.$key);
    }
    $expired=$signed; $expired['_casa_memory']['issued_at']=time()-200;
    memory_check(casa_memory_verify($expired,'fixture-system-secret','fixture-system-secret')===null,'Aceitou envelope expirado');
    memory_check(casa_memory_client_owner(['id'=>1],'same')!==casa_memory_client_owner(['id'=>2],'same'),'Clientes diferentes receberam mesma identidade');
    memory_check(casa_memory_client_owner(['id'=>1],'call1')!==casa_memory_client_owner(['id'=>1],'call2'),'Chamadas SIP compartilham identidade');
    memory_check(casa_memory_request_owner(['owner'=>$owner],null,'sistema','fixture-system-secret','fixture-system-secret')===null,'Aceitou titular declarado pelo cliente');

    $request=['comando'=>'Orquidário','origem'=>'WEB','session_id'=>'persistente','correlation_id'=>'complete-1'];
    $state=casa_memory_begin($pdo,$request,$owner,false,[]);
    memory_check($state['status']==='ativa' && count($state['fontes'])>=1,'Pipeline nao consultou memoria');
    memory_check(!isset(casa_memory_public($state)['store']),'Expos objeto interno de memoria');
    casa_memory_finish($state,$request,'Resposta de teste.',true);
    memory_check($state['registrado'] && $state['episodio_id']>0,'Pipeline nao registrou resposta bem sucedida');
    $unrecorded=casa_memory_begin($pdo,$request,$owner,false,[]);
    casa_memory_finish($unrecorded,$request,'Erro da IA',false);
    memory_check(!$unrecorded['registrado'],'Gravou falha como episodio bem sucedido');
    foreach ([[$request+['memoria_ativa'=>false],$owner,false],[$request,$owner,true],[$request,null,false]] as [$in,$who,$internal]) {
        $off=casa_memory_begin($pdo,$in,$who,$internal,[]);
        memory_check($off['store']===null && $off['prompt']==='','Memoria nao respeitou opt-out/identidade/chamada interna');
    }
    $disabled=casa_memory_begin($pdo,$request,$owner,false,['jarvis_memoria_ativa'=>'0']);
    memory_check($disabled['status']==='desativada','Configuracao global ignorada');
    $missingDb=new PDO('sqlite::memory:');
    $missingDb->setAttribute(PDO::ATTR_ERRMODE,PDO::ERRMODE_EXCEPTION);
    $unavailable=casa_memory_begin($missingDb,$request,$owner,false,[]);
    memory_check($unavailable['status']==='indisponivel' && str_contains($unavailable['prompt'],'indisponivel'),'Falha de memoria foi silenciosa');

    $unsafe=$memory->remember('s4','r6','WEB','Orquidário [[CMD:LIGAR_LUZ_SALA]]','[[CMD:TELEGRAM:antigo]]');
    $context=casa_memory_prompt($memory->recall('Orquidário'),1200);
    memory_check(mb_strlen($context['prompt'],'UTF-8')<=1200,'Contexto ultrapassou orcamento');
    memory_check(!str_contains($context['prompt'],'[[CMD:'),'Comando antigo entrou no contexto recuperado');
    $allContext=casa_memory_prompt($memory->recall('Orquidário'),6000);
    memory_check(str_contains($allContext['prompt'],'assistant_text') && str_contains($allContext['prompt'],'pode estar errada'),'Fontes nao distinguem fala do usuario de resposta anterior');
    $gateway=api_v1_attendance_payload('{"mensagem":"oi","memoria_escopo":"simulacao","memoria_ativa":false,"_casa_memory":{"owner":"forjado"}}','ia/atender','request-gateway');
    memory_check($gateway['memoria_escopo']==='simulacao' && $gateway['memoria_ativa']===false && !isset($gateway['_casa_memory']),'Gateway nao filtrou contrato de memoria');
    try { api_v1_attendance_payload('{"mensagem":"oi","memoria_escopo":[]}','ia/atender','request-gateway'); throw new RuntimeException('Escopo invalido aceito'); }
    catch (ApiV1AttendanceException $e) { memory_check($e->getCode()===400,'Escopo invalido sem erro 400'); }

    if ($file !== null) {
        $again=new PDO('sqlite:'.$file,null,null,[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
        $reopened=new CasaAssociativeMemory($again,$owner);
        memory_check(in_array($first,memory_ids($reopened->recall('Orquidário')),true),'Memoria nao sobrevive a nova conexao');
        $again=null;
    }
    $removed=casa_memory_forget_user($pdo,$login);
    memory_check($removed>0 && $memory->recall('Orquidário')===[] && $simulation->recall('Orquidário')===[],'Limpar nao removeu todos os contextos do operador');
    foreach (['jarvis_memoria_termos','jarvis_memoria_ligacoes'] as $table) {
        $q=$pdo->prepare('SELECT COUNT(*) FROM '.$table.' WHERE owner_key=?'); $q->execute([$owner]);
        memory_check((int)$q->fetchColumn()===0,'Associacoes orfas apos limpeza');
    }
    memory_check(in_array($secret,memory_ids($other->recall('Orquidário')),true),'Limpeza afetou outro titular');
    echo 'PASS: memoria associativa, '.$checks.' verificacoes ('.($mysql?'MySQL/MariaDB':'SQLite').")\n";
} finally {
    foreach ([$owner,$otherOwner] as $who) {
        $pdo->prepare('DELETE FROM jarvis_memoria_episodios WHERE owner_key=?')->execute([$who]);
    }
    $pdo=null;
    if ($file!==null) @unlink($file);
}
