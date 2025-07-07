-- ==================================================
-- ESTRUTURA COMPLETA DO BANCO DE DADOS CNH - MySQL
-- ==================================================

-- Criar banco de dados
CREATE DATABASE IF NOT EXISTS `cnh` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `cnh`;

-- ==================================================
-- TABELA: usuarios (CNH registrations)
-- ==================================================
CREATE TABLE IF NOT EXISTS `usuarios` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cpf` varchar(14) NOT NULL UNIQUE,
  `nome` varchar(255) NOT NULL,
  `uf` varchar(2) NOT NULL,
  `sexo` varchar(1) NOT NULL,
  `senha` varchar(255) NOT NULL,
  `categoria` varchar(10) NOT NULL,
  `data_validade` date NOT NULL,
  `data_emissao` date NOT NULL,
  `numero_habilitacao` varchar(20) DEFAULT NULL,
  `numero_registro` varchar(20) DEFAULT NULL,
  `nome_pai` varchar(255) DEFAULT NULL,
  `nome_mae` varchar(255) DEFAULT NULL,
  `data_nascimento` date NOT NULL,
  `doc_identidade` varchar(50) DEFAULT NULL,
  `pai` varchar(255) DEFAULT NULL,
  `mae` varchar(255) DEFAULT NULL,
  `obs` text DEFAULT NULL,
  `hab` date DEFAULT NULL,
  `foto` varchar(500) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `foto1` varchar(500) DEFAULT NULL,
  `foto2` varchar(500) DEFAULT NULL,
  `foto3` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_cpf` (`cpf`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==================================================
-- TABELA: admins
-- ==================================================
CREATE TABLE IF NOT EXISTS `admins` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nome` varchar(255) NOT NULL,
  `key` varchar(100) NOT NULL UNIQUE,
  `creditos` int(11) NOT NULL DEFAULT 0,
  `rank` int(11) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_key` (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==================================================
-- TABELA: noticias
-- ==================================================
CREATE TABLE IF NOT EXISTS `noticias` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `titulo` varchar(255) NOT NULL,
  `informacao` text NOT NULL,
  `data_post` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_data_post` (`data_post`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==================================================
-- DADOS INICIAIS
-- ==================================================

-- Inserir admin padrão
INSERT INTO `admins` (`nome`, `key`, `creditos`, `rank`) VALUES
('Ventura', 'ventura123', 100, 1),
('Admin', 'admin123', 50, 2),
('Teste', 'teste123', 25, 3)
ON DUPLICATE KEY UPDATE `nome` = VALUES(`nome`);

-- Inserir notícias de exemplo
INSERT INTO `noticias` (`titulo`, `informacao`, `data_post`) VALUES
('Sistema Atualizado', 'Nova versão do sistema CNH com melhorias na interface e performance.', '2025-07-07 10:00:00'),
('Novas Funcionalidades', 'Adicionamos editor visual para posicionamento de fotos e assinaturas.', '2025-07-07 09:30:00'),
('Manutenção Programada', 'Sistema passará por manutenção no próximo domingo das 2h às 6h.', '2025-07-06 14:00:00'),
('Suporte Técnico', 'Equipe de suporte técnico disponível 24/7 para auxiliar usuários.', '2025-07-05 16:30:00'),
('Backup Automático', 'Sistema de backup automático implementado para maior segurança dos dados.', '2025-07-04 11:15:00')
ON DUPLICATE KEY UPDATE `titulo` = VALUES(`titulo`);

-- ==================================================
-- VERIFICAR ESTRUTURA
-- ==================================================
SHOW TABLES;
DESCRIBE usuarios;
DESCRIBE admins;
DESCRIBE noticias;

-- ==================================================
-- VERIFICAR DADOS
-- ==================================================
SELECT COUNT(*) as total_usuarios FROM usuarios;
SELECT COUNT(*) as total_admins FROM admins;
SELECT COUNT(*) as total_noticias FROM noticias;

-- Mostrar admins
SELECT * FROM admins ORDER BY creditos DESC;

-- Mostrar últimas notícias
SELECT * FROM noticias ORDER BY data_post DESC LIMIT 5;