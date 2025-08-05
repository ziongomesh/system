SET FOREIGN_KEY_CHECKS=0;

DROP TABLE IF EXISTS `admins`;
CREATE TABLE `admins` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nome` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `key` varchar(255) NOT NULL,
  `password` text DEFAULT '123456',
  `creditos` int(11) NOT NULL DEFAULT 0,
  `rank` text DEFAULT 'revendedor',
  `session_token` text,
  `last_active` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `ip_address` text,
  `profile_photo` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_key` (`key`),
  UNIQUE KEY `unique_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `usuarios`;
CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cpf` varchar(14) NOT NULL,
  `nome` varchar(255) NOT NULL,
  `uf` varchar(2) NOT NULL,
  `sexo` char(1) NOT NULL,
  `senha` varchar(255) NOT NULL,
  `categoria` varchar(10) NOT NULL,
  `data_validade` date NOT NULL,
  `data_emissao` date NOT NULL,
  `numero_habilitacao` varchar(20),
  `numero_registro` varchar(20),
  `nome_pai` varchar(255),
  `nome_mae` varchar(255),
  `data_nascimento` date,
  `doc_identidade` varchar(100),
  `foto` text,
  `pai` text,
  `mae` text,
  `obs` text,
  `hab` date,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `foto1` text,
  `foto2` text,
  `foto3` text,
  `codigo_seguranca` varchar(50),
  `renach` varchar(50),
  `qrcode` text,
  `data_expiracao` date,
  `admin_id` int(11),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_cpf` (`cpf`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `noticias`;
CREATE TABLE `noticias` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `titulo` text NOT NULL,
  `informacao` text NOT NULL,
  `data_post` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `pix_payments`;
CREATE TABLE `pix_payments` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `admin_id` int(11) NOT NULL,
  `admin_name` text NOT NULL,
  `transaction_id` text NOT NULL UNIQUE,
  `amount` decimal(10,2) NOT NULL,
  `credits` int(11) NOT NULL,
  `status` text NOT NULL DEFAULT 'PENDING',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `paid_at` timestamp NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_transaction_id` (`transaction_id`(255))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `service_usage`;
CREATE TABLE `service_usage` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `endpoint` varchar(255) NOT NULL,
  `ip_address` varchar(45) NOT NULL,
  `user_agent` text,
  `timestamp` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `admin_id` int(11),
  `response_time` int(11),
  `status_code` int(11),
  PRIMARY KEY (`id`),
  KEY `idx_endpoint` (`endpoint`),
  KEY `idx_timestamp` (`timestamp`),
  KEY `idx_admin_id` (`admin_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP VIEW IF EXISTS `v_cnh_criadas`;
CREATE VIEW `v_cnh_criadas` AS 
SELECT 
  u.id,
  u.cpf,
  u.nome,
  u.uf,
  u.sexo,
  u.categoria,
  u.data_emissao,
  u.data_validade,
  u.created_at,
  u.admin_id,
  a.nome as admin_nome
FROM usuarios u
LEFT JOIN admins a ON u.admin_id = a.id
ORDER BY u.created_at DESC;

SET FOREIGN_KEY_CHECKS=1;