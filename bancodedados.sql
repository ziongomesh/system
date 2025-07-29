-- ===================================================
-- BACKUP COMPLETO DO BANCO DE DADOS CNH SYSTEM
-- Data: 29/07/2025
-- Versão: MySQL 8.0+
-- ===================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ===================================================
-- TABELA: cnh_registrations
-- Descrição: Registros de CNH com todos os dados necessários
-- ===================================================

DROP TABLE IF EXISTS `cnh_registrations`;
CREATE TABLE `cnh_registrations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `cpf` varchar(14) NOT NULL,
  `nome` varchar(255) NOT NULL,
  `uf` varchar(2) NOT NULL,
  `sexo` varchar(1) NOT NULL,
  `senha` varchar(255) DEFAULT NULL,
  `categoria` varchar(10) NOT NULL,
  `data_validade` datetime NOT NULL,
  `data_emissao` datetime NOT NULL,
  `numero_habilitacao` varchar(20) DEFAULT NULL,
  `numero_registro` varchar(20) DEFAULT NULL,
  `nome_pai` varchar(255) DEFAULT NULL,
  `nome_mae` varchar(255) DEFAULT NULL,
  `data_nascimento` datetime DEFAULT NULL,
  `doc_identidade` varchar(50) DEFAULT NULL,
  `pai` varchar(255) DEFAULT NULL COMMENT 'Nome do pai',
  `mae` varchar(255) DEFAULT NULL COMMENT 'Nome da mãe',
  `obs` text COMMENT 'Observações',
  `hab` datetime DEFAULT NULL COMMENT 'Data da primeira habilitação',
  `codigo_seguranca` varchar(20) DEFAULT NULL COMMENT 'Código de segurança',
  `renach` varchar(20) DEFAULT NULL COMMENT 'RENACH',
  `foto` varchar(255) DEFAULT NULL COMMENT 'Diretório da foto principal (CPFimg4.png)',
  `qrcode` varchar(255) DEFAULT NULL COMMENT 'Diretório do QR Code (CPFqrimg5.png)',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `foto1` varchar(255) DEFAULT NULL COMMENT 'Diretório da matriz final (CPFimg1.png)',
  `foto2` varchar(255) DEFAULT NULL COMMENT 'Diretório da matriz 2 (CPFimg2.png)',
  `foto3` varchar(255) DEFAULT NULL COMMENT 'Diretório da matriz 3 (CPFimg3.png)',
  `cidade_estado` varchar(100) DEFAULT NULL COMMENT 'Campo cidade/estado da CNH - posição x=185, y=580 na limpa2',
  PRIMARY KEY (`id`),
  UNIQUE KEY `cpf` (`cpf`),
  KEY `idx_cpf` (`cpf`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabela principal de registros CNH';

-- ===================================================
-- TABELA: admins
-- Descrição: Administradores do sistema com controle de créditos e planos
-- ===================================================

DROP TABLE IF EXISTS `admins`;
CREATE TABLE `admins` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nome` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `senha` varchar(255) NOT NULL,
  `key` varchar(255) DEFAULT NULL COMMENT 'Chave de acesso para compatibilidade',
  `creditos` int NOT NULL DEFAULT '0' COMMENT 'Créditos disponíveis para gerar CNHs',
  `rank` varchar(50) DEFAULT 'usuario' COMMENT 'Nível de acesso do usuário',
  `session_token` varchar(255) DEFAULT NULL COMMENT 'Token de sessão ativa',
  `last_active` timestamp NULL DEFAULT NULL COMMENT 'Último acesso do usuário',
  `ip_address` varchar(45) DEFAULT NULL COMMENT 'Endereço IP criptografado',
  `profile_photo` varchar(255) DEFAULT NULL COMMENT 'Foto do perfil do usuário',
  `plano_ativo` varchar(50) DEFAULT NULL COMMENT 'Nome do plano ativo (mensal, anual)',
  `plano_vencimento` timestamp NULL DEFAULT NULL COMMENT 'Data de vencimento do plano',
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `idx_email` (`email`),
  KEY `idx_session_token` (`session_token`),
  KEY `idx_last_active` (`last_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabela de administradores e usuários do sistema';

-- ===================================================
-- INSERIR DADOS INICIAIS
-- ===================================================

-- Admin padrão do sistema
INSERT INTO `admins` (`nome`, `email`, `senha`, `creditos`, `rank`, `key`) VALUES
('Administrador', 'admin@system.com', 'admin123', 1000, 'admin', 'admin123'),
('Garcia Original', 'garcia@system.com', 'garcia123', 500, 'usuario', 'garcia123');

-- ===================================================
-- ÍNDICES ADICIONAIS PARA PERFORMANCE
-- ===================================================

-- Índices para busca rápida na tabela cnh_registrations
ALTER TABLE `cnh_registrations` ADD INDEX `idx_nome` (`nome`);
ALTER TABLE `cnh_registrations` ADD INDEX `idx_uf` (`uf`);
ALTER TABLE `cnh_registrations` ADD INDEX `idx_categoria` (`categoria`);
ALTER TABLE `cnh_registrations` ADD INDEX `idx_data_emissao` (`data_emissao`);
ALTER TABLE `cnh_registrations` ADD INDEX `idx_numero_registro` (`numero_registro`);

-- Índices para busca rápida na tabela admins
ALTER TABLE `admins` ADD INDEX `idx_creditos` (`creditos`);
ALTER TABLE `admins` ADD INDEX `idx_plano_ativo` (`plano_ativo`);
ALTER TABLE `admins` ADD INDEX `idx_plano_vencimento` (`plano_vencimento`);

-- ===================================================
-- TRIGGERS PARA AUDITORIA E CONTROLE
-- ===================================================

DELIMITER $$

-- Trigger para atualizar timestamp automaticamente
CREATE TRIGGER `update_cnh_timestamp` 
BEFORE UPDATE ON `cnh_registrations` 
FOR EACH ROW 
BEGIN 
    SET NEW.created_at = CURRENT_TIMESTAMP;
END$$

-- Trigger para log de atividade de admin
CREATE TRIGGER `update_admin_activity` 
BEFORE UPDATE ON `admins` 
FOR EACH ROW 
BEGIN 
    IF NEW.session_token != OLD.session_token THEN
        SET NEW.last_active = CURRENT_TIMESTAMP;
    END IF;
END$$

DELIMITER ;

-- ===================================================
-- CONFIGURAÇÕES FINAIS
-- ===================================================

SET FOREIGN_KEY_CHECKS = 1;

-- ===================================================
-- INFORMAÇÕES DO BACKUP
-- ===================================================
-- Tabelas criadas: 2
-- - cnh_registrations: Registros de CNH completos
-- - admins: Usuários e administradores
-- 
-- Funcionalidades implementadas:
-- - Sistema de créditos para geração de CNH
-- - Controle de planos (mensal/anual)
-- - Armazenamento de matrizes (img1, img2, img3)
-- - Campo cidade_estado posicionado em x=185, y=580 na limpa2
-- - Sistema de QR codes únicos
-- - Auditoria automática com triggers
-- 
-- Última atualização: 29/07/2025
-- Sistema: CNH Registration System v2.0 MySQL
-- ===================================================