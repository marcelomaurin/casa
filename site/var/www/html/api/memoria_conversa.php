<?php
require_once __DIR__ . '/memoria_associativa.php';

function casa_memory_internal_request(array $input, bool $readOnly=false, bool $direct=false): bool {
    // Uma conversa SIP pode carregar task_context sem ser uma tarefa de daemon.
    return $readOnly || $direct || in_array(strtoupper((string)($input['origem'] ?? '')),
        ['PLANEJADOR','PLANEJADOR_EXECUTOR','DAEMON_TAREFAS','MORDOMO'], true);
}

function casa_memory_request_owner(array $input, ?string $webUser, string $authType, string $token, string $systemToken): ?string {
    if ($webUser !== null && $webUser !== '') return casa_memory_web_owner($webUser);
    $identity = casa_memory_verify($input, $systemToken, $token);
    if ($identity !== null) return $identity['owner'];
    // Chamadas diretas legadas com credencial de cliente continuam isoladas por conversa.
    $session = $input['session_id'] ?? '';
    if ($authType === 'cliente' && $token !== '' && is_string($session) && preg_match('/\A[A-Za-z0-9_.:-]{1,128}\z/', $session)) {
        return hash('sha256', 'legacy-api:' . hash('sha256',$token) . ':' . $session);
    }
    return null;
}

function casa_memory_begin(PDO $pdo, array $input, ?string $owner, bool $internal, array $configs): array {
    $state = ['store'=>null, 'prompt'=>'', 'fontes'=>[], 'status'=>'desativada', 'embedding_status'=>'nao_configurado',
        'vector'=>null, 'model'=>'', 'registrado'=>false, 'episodio_id'=>null];
    if ($internal || ($input['memoria_ativa'] ?? true) === false ||
        in_array(strtolower((string)($configs['jarvis_memoria_ativa'] ?? '1')), ['0','false','off','no'], true)) return $state;
    if ($owner === null) { $state['status'] = 'sem_identidade'; return $state; }
    try {
        $space = casa_memory_space($input['memoria_escopo'] ?? 'real');
        $memory = new CasaAssociativeMemory($pdo, $owner, $space);
        $command = (string)($input['comando'] ?? '');
        $embedding = casa_memory_embedding($command, $configs);
        $state['embedding_status'] = $embedding['status'];
        $state['vector'] = $embedding['vector'];
        $state['model'] = $embedding['model'];
        // Ultima fala do usuario auxilia referencias como "e quanto a isso?".
        // Historico enviado pelo cliente nunca e importado como episodio verificado.
        $query = $command;
        foreach (array_reverse(array_slice($input['historico_mensagens'] ?? [], -4)) as $turn) {
            if (is_array($turn) && ($turn['role'] ?? '') === 'user' && is_string($turn['content'] ?? null)) {
                $query .= ' ' . mb_substr($turn['content'],0,600,'UTF-8');
                break;
            }
        }
        $episodes = $memory->recall($query, $embedding['vector'], $embedding['model']);
        $context = casa_memory_prompt($episodes, (int)($configs['jarvis_memoria_max_chars'] ?? 6000));
        $state['prompt'] = $context['prompt'];
        $state['fontes'] = $context['fontes'];
        $state['store'] = $memory;
        $state['status'] = 'ativa';
    } catch (Throwable $e) {
        $state['status'] = 'indisponivel';
        $state['prompt'] = "\nA memoria de conversas anteriores esta indisponivel nesta chamada. Nao afirme lembrar de fatos que nao estejam no contexto recebido.\n";
        error_log('Memoria CASA: falha ao recuperar episodios.');
    }
    return $state;
}

function casa_memory_finish(array &$state, array $input, string $reply, bool $success): void {
    if (!$success || !($state['store'] instanceof CasaAssociativeMemory)) return;
    try {
        $state['episodio_id'] = $state['store']->remember(
            substr((string)($input['session_id'] ?? 'web'),0,128),
            (string)($input['correlation_id'] ?? bin2hex(random_bytes(16))),
            substr((string)($input['origem'] ?? 'WEB'),0,48),
            (string)$input['comando'], $reply, $state['vector'], $state['model']);
        $state['registrado'] = true;
    } catch (Throwable $e) {
        $state['status'] = 'falha_registro';
        error_log('Memoria CASA: falha ao registrar episodio.');
    }
}

function casa_memory_public(array $state): array {
    return array_intersect_key($state, array_flip(['status','embedding_status','fontes','registrado','episodio_id']));
}

function casa_memory_forget_user(PDO $pdo, string $login): int {
    $q = $pdo->prepare('DELETE FROM jarvis_memoria_episodios WHERE owner_key=?');
    $q->execute([casa_memory_web_owner($login)]);
    return $q->rowCount();
}
