-- =====================================================
-- BACKUP COMPLETO DO SISTEMA CNH - MySQL
-- Data: 2025-08-05
-- Sistema: CNH Registration System
-- Baseado no schema Drizzle atual
-- =====================================================

-- Criar banco de dados
CREATE DATABASE IF NOT EXISTS `cnh` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `cnh`;

-- =====================================================
-- TABELA: admins
-- Gerenciamento de usuários do sistema
-- =====================================================
CREATE TABLE `admins` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nome` text NOT NULL,
  `email` text NOT NULL,
  `key` text NOT NULL,
  `password` text DEFAULT '123456',
  `pin` text NOT NULL,
  `creditos` int(11) NOT NULL DEFAULT 0,
  `rank` text NOT NULL DEFAULT 'usuario',
  `session_token` text DEFAULT NULL,
  `last_active` timestamp DEFAULT CURRENT_TIMESTAMP,
  `ip_address` text DEFAULT NULL,
  `profile_photo` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_email` (`email`(255)),
  UNIQUE KEY `unique_key` (`key`(255)),
  KEY `idx_session_token` (`session_token`(255)),
  KEY `idx_rank` (`rank`(50))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABELA: usuarios (CNH Registrations)
-- Registros completos das CNHs geradas
-- =====================================================
CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cpf` text NOT NULL,
  `nome` text NOT NULL,
  `uf` text NOT NULL,
  `sexo` text NOT NULL,
  `senha` text NOT NULL,
  `categoria` text NOT NULL,
  `data_validade` date NOT NULL,
  `data_emissao` date NOT NULL,
  `numero_habilitacao` text DEFAULT NULL,
  `numero_registro` text DEFAULT NULL,
  `nome_pai` text DEFAULT NULL,
  `nome_mae` text DEFAULT NULL,
  `data_nascimento` date DEFAULT NULL,
  `doc_identidade` text DEFAULT NULL,
  `pai` text DEFAULT NULL,
  `mae` text DEFAULT NULL,
  `obs` text DEFAULT NULL,
  `hab` date DEFAULT NULL,
  `codigo_seguranca` text DEFAULT NULL,
  `renach` text DEFAULT NULL,
  `foto` text DEFAULT NULL,
  `qrcode` text DEFAULT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `foto1` text DEFAULT NULL,
  `foto2` text DEFAULT NULL,
  `foto3` text DEFAULT NULL,
  `admin_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_cpf` (`cpf`(14)),
  KEY `idx_admin_id` (`admin_id`),
  KEY `idx_nome` (`nome`(255)),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_usuarios_admin` FOREIGN KEY (`admin_id`) REFERENCES `admins` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABELA: noticias
-- Sistema de notícias do painel
-- =====================================================
CREATE TABLE `noticias` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `titulo` varchar(255) NOT NULL,
  `informacao` text NOT NULL,
  `dataPost` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `idx_dataPost` (`dataPost`),
  KEY `idx_ativo` (`ativo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABELA: pix_payments
-- Controle de pagamentos PIX
-- =====================================================
CREATE TABLE `pix_payments` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `admin_id` int(11) NOT NULL,
  `admin_name` text NOT NULL,
  `transaction_id` text NOT NULL,
  `amount` int(11) NOT NULL,
  `credits` int(11) NOT NULL,
  `status` text NOT NULL DEFAULT 'PENDING',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `paid_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_transaction_id` (`transaction_id`(255)),
  KEY `idx_admin_id` (`admin_id`),
  KEY `idx_status` (`status`(50)),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_pix_admin` FOREIGN KEY (`admin_id`) REFERENCES `admins` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- DADOS INICIAIS
-- =====================================================

-- Inserir usuário administrador padrão
INSERT INTO `admins` (`nome`, `email`, `key`, `password`, `pin`, `creditos`, `rank`, `createdAt`) VALUES
('Administrador', 'admin@sistema.com', 'chave123!@', '123456', '123456', 100, 'dono', NOW());

-- Inserir notícias de exemplo
INSERT INTO `noticias` (`titulo`, `informacao`, `dataPost`) VALUES
('Sistema Atualizado', 'Nova versão do sistema com melhorias de segurança e interface.', NOW()),
('Manutenção Programada', 'Manutenção do sistema será realizada no domingo às 02:00.', NOW()),
('Novos Recursos', 'Adicionado sistema de pagamento PIX e controle de créditos.', NOW());

-- =====================================================
-- ÍNDICES ADICIONAIS PARA PERFORMANCE
-- =====================================================

-- Índices compostos para consultas frequentes
CREATE INDEX `idx_admin_rank_active` ON `admins` (`rank`(50), `last_active`);
CREATE INDEX `idx_usuario_admin_created` ON `usuarios` (`admin_id`, `created_at`);
CREATE INDEX `idx_pix_admin_status` ON `pix_payments` (`admin_id`, `status`(50));

-- =====================================================
-- VIEWS ÚTEIS
-- =====================================================

-- View para estatísticas de administradores
CREATE VIEW `admin_stats` AS
SELECT 
    a.id,
    a.nome,
    a.email,
    a.rank,
    a.creditos,
    a.last_active,
    COUNT(u.id) as total_cnhs,
    COALESCE(SUM(p.amount), 0) as total_pagamentos
FROM admins a
LEFT JOIN usuarios u ON a.id = u.admin_id
LEFT JOIN pix_payments p ON a.id = p.admin_id AND p.status = 'PAID'
GROUP BY a.id, a.nome, a.email, a.rank, a.creditos, a.last_active;

-- View para relatório de CNHs por período
CREATE VIEW `cnhs_por_periodo` AS
SELECT 
    DATE(created_at) as data,
    COUNT(*) as total_cnhs,
    COUNT(DISTINCT admin_id) as admins_ativos
FROM usuarios
GROUP BY DATE(created_at)
ORDER BY data DESC;

-- =====================================================
-- STORED PROCEDURES
-- =====================================================

DELIMITER //

-- Procedure para adicionar créditos após pagamento
CREATE PROCEDURE `AddCreditsAfterPayment`(
    IN p_admin_id INT,
    IN p_transaction_id TEXT,
    IN p_credits INT
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    
    START TRANSACTION;
    
    -- Atualizar status do pagamento
    UPDATE pix_payments 
    SET status = 'PAID', paid_at = NOW()
    WHERE transaction_id = p_transaction_id AND admin_id = p_admin_id;
    
    -- Adicionar créditos ao admin
    UPDATE admins 
    SET creditos = creditos + p_credits
    WHERE id = p_admin_id;
    
    COMMIT;
END //

-- Procedure para deduzir crédito ao criar CNH
CREATE PROCEDURE `DeductCreditForCNH`(
    IN p_admin_id INT
)
BEGIN
    DECLARE current_credits INT DEFAULT 0;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    
    START TRANSACTION;
    
    -- Verificar créditos atuais
    SELECT creditos INTO current_credits 
    FROM admins 
    WHERE id = p_admin_id;
    
    -- Verificar se tem créditos suficientes
    IF current_credits <= 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Créditos insuficientes';
    END IF;
    
    -- Deduzir 1 crédito
    UPDATE admins 
    SET creditos = creditos - 1
    WHERE id = p_admin_id;
    
    COMMIT;
END //

DELIMITER ;

-- =====================================================
-- TRIGGERS
-- =====================================================

DELIMITER //

-- Trigger para log de mudanças nos créditos
CREATE TRIGGER `log_credit_changes` 
AFTER UPDATE ON `admins`
FOR EACH ROW
BEGIN
    IF OLD.creditos != NEW.creditos THEN
        INSERT INTO `credit_log` (`admin_id`, `old_credits`, `new_credits`, `change_date`)
        VALUES (NEW.id, OLD.creditos, NEW.creditos, NOW());
    END IF;
END //

DELIMITER ;

-- Tabela de log de créditos (criada pelo trigger)
CREATE TABLE IF NOT EXISTS `credit_log` (
    `id` int(11) NOT NULL AUTO_INCREMENT,
    `admin_id` int(11) NOT NULL,
    `old_credits` int(11) NOT NULL,
    `new_credits` int(11) NOT NULL,
    `change_date` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_admin_id` (`admin_id`),
    KEY `idx_change_date` (`change_date`),
    CONSTRAINT `fk_credit_log_admin` FOREIGN KEY (`admin_id`) REFERENCES `admins` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- CONFIGURAÇÕES DE SEGURANÇA
-- =====================================================

-- Criar usuário específico para a aplicação (opcional)
-- CREATE USER 'cnh_app'@'localhost' IDENTIFIED BY 'senha_segura_aqui';
-- GRANT SELECT, INSERT, UPDATE, DELETE ON cnh.* TO 'cnh_app'@'localhost';
-- FLUSH PRIVILEGES;

-- =====================================================
-- OTIMIZAÇÕES
-- =====================================================

-- Configurar charset padrão para novas tabelas
ALTER DATABASE `cnh` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Configurar InnoDB para melhor performance
SET GLOBAL innodb_buffer_pool_size = 256M;
SET GLOBAL innodb_log_file_size = 64M;

-- =====================================================
-- BACKUP E RESTORE COMMANDS
-- =====================================================

/*
Para fazer backup:
mysqldump -u ventura -p --routines --triggers --single-transaction cnh > backup_cnh_$(date +%Y%m%d_%H%M%S).sql

Para restaurar:
mysql -u ventura -p cnh < backup_cnh_YYYYMMDD_HHMMSS.sql

Para verificar integridade:
CHECK TABLE admins, cnh_registrations, noticias, pixPayments;

Para otimizar tabelas:
OPTIMIZE TABLE admins, cnh_registrations, noticias, pixPayments;
*/

-- =====================================================
-- FIM DO BACKUP
-- =====================================================
-- Total de tabelas: 4 principais + 1 log
-- Total de índices: 15+
-- Total de procedures: 2
-- Total de triggers: 1
-- Total de views: 2
-- =====================================================