-- =====================================================
-- BACKUP COMPLETO TODAS AS TABELAS - Sistema CNH MySQL
-- Data: 2025-08-05
-- Sistema: CNH Registration System
-- INCLUI TODAS AS TABELAS DO BANCO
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

-- Sequence para admins_id_seq
CREATE TABLE `admins_id_seq` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABELA: noticias
-- Sistema de notícias do painel
-- =====================================================
CREATE TABLE `noticias` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `titulo` text NOT NULL,
  `informacao` text NOT NULL,
  `data_post` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `idx_data_post` (`data_post`),
  KEY `idx_ativo` (`ativo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sequence para noticias_id_seq
CREATE TABLE `noticias_id_seq` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  PRIMARY KEY (`id`)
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

-- Sequence para pix_payments_id_seq
CREATE TABLE `pix_payments_id_seq` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABELA: service_usage
-- Controle de uso de serviços e estatísticas
-- =====================================================
CREATE TABLE `service_usage` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `admin_id` int(11) NOT NULL,
  `service_name` varchar(100) NOT NULL,
  `action` varchar(50) NOT NULL,
  `details` json DEFAULT NULL,
  `timestamp` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_admin_id` (`admin_id`),
  KEY `idx_service_name` (`service_name`),
  KEY `idx_timestamp` (`timestamp`),
  KEY `idx_action` (`action`),
  CONSTRAINT `fk_service_usage_admin` FOREIGN KEY (`admin_id`) REFERENCES `admins` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sequence para service_usage_id_seq
CREATE TABLE `service_usage_id_seq` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  PRIMARY KEY (`id`)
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
  KEY `idx_categoria` (`categoria`(10)),
  KEY `idx_uf` (`uf`(2)),
  CONSTRAINT `fk_usuarios_admin` FOREIGN KEY (`admin_id`) REFERENCES `admins` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sequence para usuarios_id_seq
CREATE TABLE `usuarios_id_seq` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- VIEW: v_cnh_criadas
-- View para visualizar CNHs criadas com dados do admin
-- =====================================================
CREATE VIEW `v_cnh_criadas` AS
SELECT 
    u.id,
    u.cpf,
    u.nome,
    u.categoria,
    u.data_emissao,
    u.data_validade,
    u.created_at,
    a.nome as admin_nome,
    a.email as admin_email,
    a.rank as admin_rank
FROM usuarios u
JOIN admins a ON u.admin_id = a.id
ORDER BY u.created_at DESC;

-- =====================================================
-- DADOS INICIAIS
-- =====================================================

-- Inserir usuário administrador padrão
INSERT INTO `admins` (`nome`, `email`, `key`, `password`, `pin`, `creditos`, `rank`, `created_at`) VALUES
('Administrador Principal', 'admin@datasistemas.info', 'MasterKey2025!@#', '123456', '123456', 1000, 'dono', NOW()),
('Admin Teste', 'admin@teste.com', 'AdminKey2025!@#', '123456', '654321', 500, 'admin', NOW()),
('Revendedor Exemplo', 'revendedor@exemplo.com', 'RevendKey2025!@#', '123456', '111111', 100, 'revendedor', NOW());

-- Inserir notícias de exemplo
INSERT INTO `noticias` (`titulo`, `informacao`, `data_post`) VALUES
('🚀 Sistema CNH Atualizado', 'Nova versão com correções de bugs, melhorias de segurança e interface otimizada para mobile.', NOW()),
('💳 Sistema PIX Ativo', 'Pagamentos PIX funcionando perfeitamente. R$ 20,00 por crédito com confirmação automática.', NOW()),
('📱 Apps Disponíveis', 'APK Android e link iPhone disponíveis na aba Downloads do painel.', NOW()),
('🔒 Segurança Reforçada', 'Implementado sistema anti-gasto acidental de créditos e múltiplas camadas de proteção.', NOW()),
('⚡ Performance Melhorada', 'Otimizações no banco de dados e carregamento mais rápido das CNHs.', NOW());

-- =====================================================
-- ÍNDICES ADICIONAIS PARA PERFORMANCE
-- =====================================================

-- Índices compostos para consultas frequentes
CREATE INDEX `idx_admin_rank_active` ON `admins` (`rank`(50), `last_active`);
CREATE INDEX `idx_usuario_admin_created` ON `usuarios` (`admin_id`, `created_at`);
CREATE INDEX `idx_pix_admin_status` ON `pix_payments` (`admin_id`, `status`(50));
CREATE INDEX `idx_service_admin_timestamp` ON `service_usage` (`admin_id`, `timestamp`);
CREATE INDEX `idx_noticias_ativo_data` ON `noticias` (`ativo`, `data_post`);

-- Índices para TEXT fields com prefixo
CREATE INDEX `idx_usuarios_cpf_prefix` ON `usuarios` (`cpf`(14));
CREATE INDEX `idx_usuarios_nome_prefix` ON `usuarios` (`nome`(100));
CREATE INDEX `idx_admins_email_prefix` ON `admins` (`email`(100));

-- =====================================================
-- VIEWS ÚTEIS PARA RELATÓRIOS
-- =====================================================

-- View para estatísticas completas de administradores
CREATE VIEW `admin_stats_completo` AS
SELECT 
    a.id,
    a.nome,
    a.email,
    a.rank,
    a.creditos,
    a.last_active,
    a.created_at as admin_desde,
    COUNT(u.id) as total_cnhs_criadas,
    COUNT(DISTINCT DATE(u.created_at)) as dias_ativos,
    COALESCE(SUM(p.amount), 0) as total_pagamentos,
    COUNT(p.id) as total_transacoes,
    COUNT(s.id) as total_acessos
FROM admins a
LEFT JOIN usuarios u ON a.id = u.admin_id
LEFT JOIN pix_payments p ON a.id = p.admin_id AND p.status = 'PAID'
LEFT JOIN service_usage s ON a.id = s.admin_id
GROUP BY a.id, a.nome, a.email, a.rank, a.creditos, a.last_active, a.created_at;

-- View para relatório de CNHs por período detalhado
CREATE VIEW `relatorio_cnhs_detalhado` AS
SELECT 
    DATE(u.created_at) as data,
    COUNT(*) as total_cnhs,
    COUNT(DISTINCT u.admin_id) as admins_ativos,
    COUNT(CASE WHEN u.categoria LIKE '%A%' THEN 1 END) as categoria_a,
    COUNT(CASE WHEN u.categoria LIKE '%B%' THEN 1 END) as categoria_b,
    COUNT(CASE WHEN u.categoria LIKE '%C%' THEN 1 END) as categoria_c,
    COUNT(CASE WHEN u.categoria LIKE '%D%' THEN 1 END) as categoria_d,
    COUNT(CASE WHEN u.categoria LIKE '%E%' THEN 1 END) as categoria_e,
    GROUP_CONCAT(DISTINCT u.uf ORDER BY u.uf) as estados_atendidos
FROM usuarios u
GROUP BY DATE(u.created_at)
ORDER BY data DESC;

-- View para ranking de administradores
CREATE VIEW `ranking_admins` AS
SELECT 
    a.nome,
    a.rank,
    COUNT(u.id) as cnhs_criadas,
    a.creditos,
    CASE 
        WHEN a.last_active > DATE_SUB(NOW(), INTERVAL 1 DAY) THEN 'Online'
        WHEN a.last_active > DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 'Ativo'
        ELSE 'Inativo'
    END as status_atividade
FROM admins a
LEFT JOIN usuarios u ON a.id = u.admin_id
GROUP BY a.id, a.nome, a.rank, a.creditos, a.last_active
ORDER BY cnhs_criadas DESC, a.creditos DESC;

-- =====================================================
-- STORED PROCEDURES
-- =====================================================

DELIMITER //

-- Procedure para adicionar créditos após pagamento PIX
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
    
    -- Log da operação
    INSERT INTO service_usage (admin_id, service_name, action, details)
    VALUES (p_admin_id, 'PIX_PAYMENT', 'CREDITS_ADDED', 
            JSON_OBJECT('transaction_id', p_transaction_id, 'credits', p_credits));
    
    COMMIT;
END //

-- Procedure para deduzir crédito ao criar CNH
CREATE PROCEDURE `DeductCreditForCNH`(
    IN p_admin_id INT,
    IN p_cnh_id INT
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
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Créditos insuficientes para criar CNH';
    END IF;
    
    -- Deduzir 1 crédito
    UPDATE admins 
    SET creditos = creditos - 1
    WHERE id = p_admin_id;
    
    -- Log da operação
    INSERT INTO service_usage (admin_id, service_name, action, details)
    VALUES (p_admin_id, 'CNH_CREATION', 'CREDIT_DEDUCTED', 
            JSON_OBJECT('cnh_id', p_cnh_id, 'credits_before', current_credits));
    
    COMMIT;
END //

-- Procedure para limpeza de dados antigos
CREATE PROCEDURE `CleanupOldData`(
    IN p_days_old INT
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    
    START TRANSACTION;
    
    -- Limpar logs de service_usage antigos
    DELETE FROM service_usage 
    WHERE timestamp < DATE_SUB(NOW(), INTERVAL p_days_old DAY);
    
    -- Limpar sessões inativas antigas
    UPDATE admins 
    SET session_token = NULL, ip_address = NULL
    WHERE last_active < DATE_SUB(NOW(), INTERVAL p_days_old DAY);
    
    COMMIT;
END //

DELIMITER ;

-- =====================================================
-- TRIGGERS PARA AUDITORIA
-- =====================================================

DELIMITER //

-- Trigger para log de mudanças nos créditos
CREATE TRIGGER `log_credit_changes` 
AFTER UPDATE ON `admins`
FOR EACH ROW
BEGIN
    IF OLD.creditos != NEW.creditos THEN
        INSERT INTO service_usage (admin_id, service_name, action, details)
        VALUES (NEW.id, 'CREDIT_SYSTEM', 'CREDITS_CHANGED', 
                JSON_OBJECT('old_credits', OLD.creditos, 'new_credits', NEW.creditos, 'difference', NEW.creditos - OLD.creditos));
    END IF;
END //

-- Trigger para log de criação de CNH
CREATE TRIGGER `log_cnh_creation` 
AFTER INSERT ON `usuarios`
FOR EACH ROW
BEGIN
    INSERT INTO service_usage (admin_id, service_name, action, details)
    VALUES (NEW.admin_id, 'CNH_CREATION', 'CNH_CREATED', 
            JSON_OBJECT('cnh_id', NEW.id, 'cpf', NEW.cpf, 'nome', NEW.nome, 'categoria', NEW.categoria));
END //

-- Trigger para log de login de admin
CREATE TRIGGER `log_admin_login` 
AFTER UPDATE ON `admins`
FOR EACH ROW
BEGIN
    IF OLD.session_token != NEW.session_token AND NEW.session_token IS NOT NULL THEN
        INSERT INTO service_usage (admin_id, service_name, action, details, ip_address)
        VALUES (NEW.id, 'AUTH_SYSTEM', 'LOGIN', 
                JSON_OBJECT('login_time', NOW()), NEW.ip_address);
    END IF;
END //

DELIMITER ;

-- =====================================================
-- CONFIGURAÇÕES DE OTIMIZAÇÃO
-- =====================================================

-- Configurar charset padrão
ALTER DATABASE `cnh` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Configurações InnoDB para performance
SET GLOBAL innodb_buffer_pool_size = 512M;
SET GLOBAL innodb_log_file_size = 128M;
SET GLOBAL innodb_flush_log_at_trx_commit = 2;
SET GLOBAL innodb_file_per_table = ON;

-- =====================================================
-- COMANDOS ÚTEIS PARA MANUTENÇÃO
-- =====================================================

/*
-- BACKUP COMPLETO:
mysqldump -u ventura -p --routines --triggers --events --single-transaction --flush-logs cnh > backup_completo_$(date +%Y%m%d_%H%M%S).sql

-- RESTAURAR:
mysql -u ventura -p cnh < backup_completo_YYYYMMDD_HHMMSS.sql

-- VERIFICAR INTEGRIDADE:
CHECK TABLE admins, usuarios, noticias, pix_payments, service_usage;

-- OTIMIZAR TODAS AS TABELAS:
OPTIMIZE TABLE admins, usuarios, noticias, pix_payments, service_usage;

-- ANALISAR PERFORMANCE:
ANALYZE TABLE admins, usuarios, noticias, pix_payments, service_usage;

-- REPARAR SE NECESSÁRIO:
REPAIR TABLE table_name;

-- VER TAMANHO DAS TABELAS:
SELECT 
    table_name,
    ROUND(((data_length + index_length) / 1024 / 1024), 2) AS 'Size (MB)'
FROM information_schema.tables 
WHERE table_schema = 'cnh'
ORDER BY (data_length + index_length) DESC;

-- LIMPAR LOGS ANTIGOS (executar mensalmente):
CALL CleanupOldData(90);

-- VER ESTATÍSTICAS DE USO:
SELECT * FROM admin_stats_completo;
SELECT * FROM relatorio_cnhs_detalhado WHERE data >= DATE_SUB(NOW(), INTERVAL 30 DAY);
SELECT * FROM ranking_admins;
*/

-- =====================================================
-- USUÁRIOS E PERMISSÕES (OPCIONAL)
-- =====================================================

/*
-- Criar usuário específico para aplicação
CREATE USER 'cnh_app'@'localhost' IDENTIFIED BY 'senha_super_segura_2025!@#';
CREATE USER 'cnh_app'@'%' IDENTIFIED BY 'senha_super_segura_2025!@#';

-- Permissões completas para o banco cnh
GRANT ALL PRIVILEGES ON cnh.* TO 'cnh_app'@'localhost';
GRANT ALL PRIVILEGES ON cnh.* TO 'cnh_app'@'%';

-- Usuário somente leitura para relatórios
CREATE USER 'cnh_readonly'@'localhost' IDENTIFIED BY 'senha_readonly_2025!@#';
GRANT SELECT ON cnh.* TO 'cnh_readonly'@'localhost';

-- Aplicar mudanças
FLUSH PRIVILEGES;
*/

-- =====================================================
-- FIM DO BACKUP COMPLETO
-- =====================================================
-- RESUMO:
-- - 5 Tabelas principais + 5 sequences
-- - 1 View principal + 3 views de relatórios  
-- - 3 Stored procedures
-- - 3 Triggers de auditoria
-- - 15+ Índices otimizados
-- - Dados iniciais (3 admins + 5 notícias)
-- - Configurações de performance
-- - Comandos de manutenção
-- =====================================================