CREATE DATABASE IF NOT EXISTS achados_perdidos
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE achados_perdidos;

CREATE TABLE IF NOT EXISTS usuarios (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome_usuario   VARCHAR(50)  NOT NULL,
  nome           VARCHAR(50)  NULL,
  sobrenome      VARCHAR(50)  NULL,
  telefone       VARCHAR(20)  NULL,
  email          VARCHAR(255) NOT NULL,
  senha_hash     VARCHAR(255) NOT NULL, 
  avatar_url     VARCHAR(255) NULL,
  perfil         ENUM('comum', 'admin')      NOT NULL DEFAULT 'comum',
  status         ENUM('ativo', 'bloqueado')  NOT NULL DEFAULT 'ativo',
  criado_em      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_usuarios_nome_usuario (nome_usuario),
  UNIQUE KEY uq_usuarios_email (email)
) ENGINE=InnoDB;


-- Relatos de problemas enviados pelos usuários (RF004)
CREATE TABLE IF NOT EXISTS relatos (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  usuario_id     INT UNSIGNED NULL,
  tipo           ENUM('bug', 'dificuldade', 'sugestao', 'outro') NOT NULL,
  titulo         VARCHAR(100) NOT NULL,
  descricao      TEXT         NOT NULL,
  pagina         VARCHAR(100) NULL,
  status         ENUM('aberto', 'em_andamento', 'resolvido') NOT NULL DEFAULT 'aberto',
  resposta       TEXT         NULL,
  resolvido_por  INT UNSIGNED NULL,
  resolvido_em   DATETIME     NULL DEFAULT NULL,
  criado_em      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_relatos_status (status),
  KEY idx_relatos_usuario (usuario_id),
  -- Se o usuário for excluído, o relato continua existindo (histórico) sem autor
  CONSTRAINT fk_relatos_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios (id) ON DELETE SET NULL,
  CONSTRAINT fk_relatos_resolvido_por
    FOREIGN KEY (resolvido_por) REFERENCES usuarios (id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Imagens anexadas a um relato (até 3 por relato)
CREATE TABLE IF NOT EXISTS relato_anexos (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  relato_id    INT UNSIGNED NOT NULL,
  arquivo_url  VARCHAR(255) NOT NULL,
  criado_em    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_relato_anexos_relato (relato_id),
  CONSTRAINT fk_relato_anexos_relato
    FOREIGN KEY (relato_id) REFERENCES relatos (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Anúncios de objetos perdidos e encontrados
CREATE TABLE IF NOT EXISTS anuncios (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  usuario_id      INT UNSIGNED NOT NULL,
  tipo            ENUM('perdido', 'encontrado') NOT NULL,
  titulo          VARCHAR(100) NOT NULL,
  categoria       ENUM('documentos', 'eletronicos', 'acessorios', 'roupas', 'chaves', 'outros') NOT NULL,
  descricao       TEXT         NOT NULL,
  local           VARCHAR(150) NOT NULL,
  data_ocorrencia DATE         NOT NULL,
  status          ENUM('ativo', 'resolvido') NOT NULL DEFAULT 'ativo',
  criado_em       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_anuncios_listagem (status, criado_em),
  KEY idx_anuncios_usuario (usuario_id),
  -- Se a conta for excluída, os anúncios dela são excluídos junto
  CONSTRAINT fk_anuncios_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Fotos de cada anúncio (até 3)
CREATE TABLE IF NOT EXISTS anuncio_imagens (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  anuncio_id   INT UNSIGNED NOT NULL,
  arquivo_url  VARCHAR(255) NOT NULL,
  criado_em    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_anuncio_imagens_anuncio (anuncio_id),
  CONSTRAINT fk_anuncio_imagens_anuncio
    FOREIGN KEY (anuncio_id) REFERENCES anuncios (id) ON DELETE CASCADE
) ENGINE=InnoDB;