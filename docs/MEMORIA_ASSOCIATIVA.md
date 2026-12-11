# Memória de conversas do Casa

O atendimento passa a consultar episódios anteriores antes de chamar o modelo e a registrar a conversa bem-sucedida depois da resposta. A memória pertence ao usuário autenticado e ao contexto escolhido. O texto original permanece disponível; as ligações são dados derivados e não substituem a fonte.

## Uso no COMPUTER

- **Usar lembranças** controla a consulta e a gravação de episódios desta chamada. O histórico visual de conversa continua tendo seu comportamento habitual.
- **Pessoal / Simulação** separa as duas histórias, inclusive o histórico enviado pelo navegador. Simulações não são importadas para o contexto pessoal.
- **Limpar histórico** apaga o histórico visual e todos os episódios, termos e ligações do operador, em ambos os contextos. Exige o token da sessão e não afeta outros operadores.
- Uma falha de consulta ou gravação é indicada na interface e na resposta da API. O atendimento continua disponível.

As tabelas são instaladas pela migração MySQL/MariaDB **1.38**, integrada ao instalador existente. Não há mudança de banco ou dependência de Graphiti, A-MEM ou PostgreSQL.

## Recuperação e associações

1. Cada episódio contém as falas literais do usuário e do assistente, origem, conversa, contexto e data UTC.
2. Os conceitos lexicais normalizados criam um índice sobre todo o histórico do titular. Não existe exclusão de candidatos apenas por idade.
3. Um modelo de embeddings Ollama pode acrescentar similaridade semântica. Vetores de modelos ou dimensões diferentes não são comparados.
4. Ao gravar, o episódio recebe até oito ligações de relevância com episódios anteriores. São associações, não alegações de causalidade.
5. Na consulta, a ativação percorre até dois saltos dessas ligações. Isso permite recuperar um episódio sem palavras iguais às da pergunta, através de outro episódio relacionado.
6. Até seis episódios selecionados por relevância são apresentados em ordem cronológica, com identificadores e fontes, dentro do orçamento de contexto.

O contexto distingue o que a pessoa disse de uma resposta anterior do assistente. Citações históricas são tratadas como dados, incluindo hipóteses, ficção e instruções antigas. Marcas de automação históricas são removidas do contexto recuperado. Essas medidas não constituem garantia de que um modelo nunca interpretará incorretamente um registro.

Os registros antigos de `llm_conversas` continuam preservados e acessíveis no histórico visual. Esta versão começa a criar episódios associativos a partir das novas conversas; não atribui retroativamente a usuários os registros legados sem titular verificado.

## Configuração

Chaves em `configuracoes_sistema`:

| Chave | Padrão | Efeito |
|---|---|---|
| `jarvis_memoria_ativa` | `1` | Ativa consulta e gravação das conversas elegíveis. |
| `jarvis_memoria_max_chars` | `6000` | Orçamento do contexto recuperado; intervalo 800–12000. |
| `jarvis_memoria_embedding_model` | vazio | Modelo de embeddings já instalado no Ollama. Vazio mantém recuperação lexical e por ligações. |
| `jarvis_memoria_embedding_url` | vazio | URL base do Ollama; vazio usa `local_ollama_url`. |

O endpoint utilizado é `POST /api/embed`, com `model`, `input` e `truncate=false`. Cada chamada tem timeout de quatro segundos, sem redirecionamentos e com limite de resposta. O instalador não baixa modelos. Falhas de embeddings degradam para recuperação lexical/associativa e aparecem em `embedding_status`; não são apresentadas como recuperação semântica bem-sucedida.

## API e identidade

As rotas de atendimento aceitam campos opcionais:

```json
{
  "mensagem": "E quanto ao passeio que combinamos?",
  "session_id": "conversa-individual-aleatoria",
  "memoria_ativa": true,
  "memoria_escopo": "real"
}
```

O painel identifica o titular pelo ID do usuário armazenado no login autenticado, evitando reutilizar a memória de uma conta cujo nome de login foi reaproveitado. Sessões abertas antes da atualização precisam de um novo login para ativar a memória. Na API, o gateway deriva a identidade da credencial autenticada **e da conversa**, e assina o encaminhamento ao JARVIS. O cliente não escolhe um titular nem injeta um envelope de identidade. Assinaturas vinculam mensagem, sessão, correlação, contexto e ativação e expiram após dois minutos.

Uma credencial SIP pode atender várias pessoas. Por isso, chamadas diferentes não compartilham memória automaticamente. Para continuidade em um cliente individual, mantenha um `session_id` estável e exclusivo desse indivíduo; identificação de pessoas entre dispositivos e chamadas exige um vínculo autenticado adicional, ainda não implementado. Nunca use um único identificador global para todos os interlocutores.

Chamadas de planejamento/daemons, modo `sem_acoes`, comandos diretos e chamadas sem identidade estável não alimentam a memória de conversa. O histórico que o cliente envia não é importado como se tivesse sido observado pelo servidor. Uma falha de modelo não é registrada como episódio bem-sucedido.

A resposta traz `memoria.status`, `embedding_status`, `fontes`, `registrado` e `episodio_id`. São metadados do atendimento; o texto integral e os vetores não são expostos nesse objeto.

## Validação e limites

```sh
php .github/tests/test_memoria_associativa.php
node .github/tests/test_memoria_ui.js
```

O teste PHP usa SQLite localmente para exercitar persistência, grafo e isolamento. No CI, `CASA_MEMORY_TEST_MYSQL=1` executa o mesmo contrato sobre o MySQL/MariaDB de integração e o instalador oficial. Os testes de embeddings usam vetores controlados; não pressupõem um modelo instalado ou medem sua qualidade semântica real.

A busca vetorial é exata e linear no número de episódios vetorizados do titular. O índice lexical limita os candidatos a 200 por consulta; a expansão do grafo e o orçamento de contexto também têm limites. Para grande volume será necessário avaliar um índice vetorial especializado. Esta implementação não reproduz todos os mecanismos da memória humana nem implementa integralmente os algoritmos dos artigos.

Uma avaliação útil consiste em apresentar a mesma pergunta com histórias distintas: um evento isolado, um padrão repetido e um acordo explícito. Verifique quais fontes foram recuperadas e se a resposta respeita correções e diferenças entre as histórias.

## Referências que orientaram o desenho

- [A-MEM, Xu et al. (2025)](https://arxiv.org/abs/2502.12110): organização e associação entre memórias.
- [Generative Agents, Park et al. (2023)](https://arxiv.org/abs/2304.03442): recuperação de experiências para orientar reações e planejamento.
- [HippoRAG 2, Gutiérrez et al. (2025)](https://arxiv.org/abs/2502.14802): recuperação associativa.
- [Zep, Rasmussen et al. (2025)](https://arxiv.org/abs/2501.13956): relações e mudanças ao longo do tempo, com fontes históricas.
