-- Memoria associativa: episodios literais, indice de conceitos e ligacoes derivadas.
-- Titular e espaco fazem parte de todas as consultas; chamadas SIP ficam isoladas.
ALTER TABLE llm_conversas ADD COLUMN IF NOT EXISTS memoria_escopo VARCHAR(64) NOT NULL DEFAULT 'real';

CREATE TABLE IF NOT EXISTS jarvis_memoria_episodios (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    owner_key CHAR(64) NOT NULL,
    espaco VARCHAR(64) NOT NULL DEFAULT 'real',
    session_key VARCHAR(128) NOT NULL,
    request_key CHAR(64) NOT NULL,
    origem VARCHAR(48) NOT NULL,
    user_text TEXT NOT NULL,
    assistant_text MEDIUMTEXT NOT NULL,
    embedding MEDIUMTEXT NULL,
    embedding_model CHAR(64) NULL,
    criado_em DATETIME NOT NULL,
    UNIQUE (owner_key, espaco, request_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE INDEX IF NOT EXISTS idx_memoria_owner ON jarvis_memoria_episodios(owner_key, espaco, id);
CREATE INDEX IF NOT EXISTS idx_memoria_model ON jarvis_memoria_episodios(owner_key, espaco, embedding_model);

CREATE TABLE IF NOT EXISTS jarvis_memoria_termos (
    owner_key CHAR(64) NOT NULL,
    espaco VARCHAR(64) NOT NULL,
    termo VARCHAR(80) NOT NULL,
    episodio_id BIGINT UNSIGNED NOT NULL,
    PRIMARY KEY (owner_key, espaco, termo, episodio_id),
    CONSTRAINT fk_memoria_termo FOREIGN KEY (episodio_id) REFERENCES jarvis_memoria_episodios(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS jarvis_memoria_ligacoes (
    owner_key CHAR(64) NOT NULL,
    espaco VARCHAR(64) NOT NULL,
    episodio_a BIGINT UNSIGNED NOT NULL,
    episodio_b BIGINT UNSIGNED NOT NULL,
    peso DECIMAL(8,6) NOT NULL,
    PRIMARY KEY (episodio_a, episodio_b),
    CONSTRAINT fk_memoria_a FOREIGN KEY (episodio_a) REFERENCES jarvis_memoria_episodios(id) ON DELETE CASCADE,
    CONSTRAINT fk_memoria_b FOREIGN KEY (episodio_b) REFERENCES jarvis_memoria_episodios(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE INDEX IF NOT EXISTS idx_memoria_ligacao ON jarvis_memoria_ligacoes(owner_key, espaco, episodio_b);

INSERT INTO configuracoes_sistema(chave,valor,descricao) VALUES
('jarvis_memoria_ativa','1','Memoria associativa das conversas autenticadas'),
('jarvis_memoria_max_chars','6000','Limite do contexto recuperado de memoria'),
('jarvis_memoria_embedding_model','','Modelo de embeddings Ollama; vazio usa associacoes lexicais'),
('jarvis_memoria_embedding_url','','URL do Ollama para embeddings; vazio usa local_ollama_url')
ON DUPLICATE KEY UPDATE chave=VALUES(chave);
