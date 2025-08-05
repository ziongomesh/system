SET FOREIGN_KEY_CHECKS=0;

DROP TABLE IF EXISTS `admins`;
CREATE TABLE `admins` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nome` varchar(255) NOT NULL,
  `key` varchar(255) NOT NULL UNIQUE,
  `creditos` int(11) NOT NULL DEFAULT 0,
  `rank` text DEFAULT 'usuario',
  `password` text DEFAULT '123456',
  `email` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `session_token` text,
  `last_active` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `ip_address` text,
  `profile_photo` text,
  `senha` text,
  `plano_ativo` text,
  `plano_vencimento` timestamp NULL,
  `cargo` varchar(255),
  `total_recargas` int(11) DEFAULT 0,
  `recargas_mes` int(11) DEFAULT 0,
  `ultima_promocao` timestamp NULL,
  `meta_diaria` int(11) DEFAULT 0,
  `metas_cumpridas` int(11) DEFAULT 0,
  `bonus_proximo` int(11) DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `key` (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `admins` VALUES 
(1,'Ventura Garcia','813955',998,'revendedor','$2b$10$US3scuFv2nGNz91ZUYzgzOZumIFclTa0J/F2HnbHv/iPDQYMTtgCq','admin@gmail.com','2025-07-08 05:12:05.737689',NULL,'2025-08-05 00:52:05.751','3333afeca5c405ab32f57d62d5f9952f:6d7e974c018519c8e2765544001b5595','admin_1_1751955461787.jpeg','020202',NULL,NULL,'revenda',0,0,NULL,0,0,0),
(2,'Garcia Original','102030',1,'revendedor','$2b$10$hCwswau78/oiedMJv4TkOuvuj5jFYqG214Gri1vI4zdaqWbF.wYZK','admin2@datasystem.com','2025-07-08 05:12:05.737689','e148b1dba5831f171b899cd377e065a3d3e116f3947f7446baff84fa5fc1757c','2025-07-08 05:38:52.588','127.0.0.1',NULL,NULL,NULL,NULL,'revenda',0,0,NULL,0,0,0),
(3,'Felipe','404040',0,'revendedor','$2b$10$LgKPHSBEES24FJeG4pHSrO0wj3HilDOyYfLgqrjrn6b43c8aVG37C','felipelima@gmail.com','2025-07-08 05:21:16.429436',NULL,'2025-07-08 06:23:45.516','172.31.128.56','admin_3_1751954832451.jpeg',NULL,NULL,NULL,'revenda',0,0,NULL,0,0,0),
(4,'Bonzão Original','232323',0,'revendedor','$2b$10$LgKPHSBEES24FJeG4pHSrO0wj3HilDOyYfLgqrjrn6b43c8aVG37C','bonzao@gmail.com','2025-07-08 06:24:11.656118',NULL,'2025-07-08 06:26:49.457','172.31.128.56',NULL,NULL,NULL,NULL,'revenda',0,0,NULL,0,0,0),
(6,'gomesh','273285',0,'revendedor','$2b$10$LgKPHSBEES24FJeG4pHSrO0wj3HilDOyYfLgqrjrn6b43c8aVG37C','dsadsa@gmail.com','2025-07-09 17:55:32.798822',NULL,'2025-07-09 17:58:18.122','afa3e99aff1d6f964e1d8147608355a4:bea41a500fbc2775b5c341b09e2f950a',NULL,NULL,NULL,NULL,'revenda',0,0,NULL,0,0,0),
(8,'Ventura Teste','691031119',0,'revendedor','$2b$10$xyrcDJgP52s0EvTwUM4qbed9fnVuFpWM5Qv6OYs5JYteWYCTI6Ei6','ventura@teste.com','2025-08-01 23:34:18.69655','76e44b68a8beeb56c504f641e5c57e4c8197956cebcd66e8f089aa85a27d3b87','2025-08-01 23:34:27.781','172.31.100.226',NULL,NULL,NULL,NULL,'revenda',0,0,NULL,0,0,0),
(10,'MARTINS GARCIA','99363602GaGa@',10,'usuario','123456','asdasr@gmail.com','2025-08-04 19:32:50.566813','2ebc4508b6cd15f58fa8806f6356210d2e9371b31182a9e1454df35370584f93','2025-08-04 19:33:00.816','b96c492b25dcb90766ca88316becc74a:8431ea4495f91a8d5c314c28048cd7de',NULL,NULL,NULL,NULL,'revenda',0,0,NULL,0,0,0),
(11,'Teste','Al061176aa!@',19,'usuario','123456','fulnaohaha@gmail.com','2025-08-04 23:36:34.069613','ff60b9698f549a4d347408bd15a58e4f3d3c904917d271ffcd6e52edf6f40ab4','2025-08-05 19:21:07.863','739a078e1062c12fd63cbb8d4d56a5f1:e953be4ee4aafc101d4dcf75a67930b9',NULL,NULL,NULL,NULL,'revenda',0,0,NULL,0,0,0),
(12,'teste','Al061176aa!@',1,'revendedor','123456','franchagasxavier64@gmail.com','2025-08-05 02:25:38.826036',NULL,'2025-08-05 19:18:28.168','9a59d845ad46b4c174b8201d3c792d9a:8686b6ebb915ca45c96823371b1ace41',NULL,NULL,NULL,NULL,'revenda',0,0,NULL,0,0,0),
(23,'Usuario Teste Final','MinhaSenh@123',0,'revendedor','MinhaSenh@123','teste5@exemplo.com','2025-08-05 20:45:11.090762',NULL,'2025-08-05 20:45:11.090762',NULL,NULL,NULL,NULL,NULL,'revenda',0,0,NULL,0,0,0),
(24,'teste aadsa','Al061176aa!@@',9,'revendedor','Al061176aa!@@','sadsadsad32@gmail.com','2025-08-05 20:45:39.627253','4497fc906cc038d9784cc5a89e55fe3beb2e471bfdc5c135f1dc13ee184e7f14','2025-08-05 20:48:40.656','6f875e1a8506968fc124ee55e8bf1504:a2eceb771c86f24330a6ff1892a8d1af',NULL,NULL,NULL,NULL,'revenda',0,0,NULL,0,0,0);

DROP TABLE IF EXISTS `usuarios`;
CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cpf` varchar(14) NOT NULL UNIQUE,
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
  `email` varchar(255),
  `session_token` text,
  `last_active` timestamp NULL,
  `ip_address` text,
  `profile_photo` text,
  `estadoporextenso` varchar(255),
  `matrizfinal` text,
  `created_by` int(11),
  `data_expiracao` date,
  `senha_cnh` varchar(255),
  `admin_id` int(11),
  PRIMARY KEY (`id`),
  UNIQUE KEY `cpf` (`cpf`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `usuarios` VALUES 
(136,'31231244123','PEDRO DA SILVA','MT','F','76809421','A','1999-12-30','1999-12-30','04174731852','04174731852','928251432','SALVADOR, BA','2000-01-29','90315418 SSP/MT','uploads/31231244123img4.png','ADAILTON GUAUDENCIO DE SOUSA',NULL,'99','1999-12-30','2025-08-04 22:22:49.49761','uploads/31231244123img1.png','uploads/31231244123img2.png','uploads/31231244123img3.png','37859134467','MT661395141','uploads/31231244123qrimg5.png',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1),
(137,'12345678901','TESTE USUARIO','SP','M','12345678','B','2030-12-31','2024-01-01',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2025-08-04 23:59:03.673963',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,11),
(138,'31212332131','JOAO VITOR LOLLI','PA','M','86940327','A','2000-02-02','2000-02-02','02782388914','02782388914','839256790','BELÉM, PA','2000-02-02','3669715 SSP/PA','uploads/31212332131img4.png','JORGE DOS SANTOS BARBOSA',NULL,'EAR','2000-02-02','2025-08-05 01:16:47.030439','uploads/31212332131img1.png','uploads/31212332131img2.png','uploads/31212332131img3.png','74078151029','PA832595795','uploads/31212332131qrimg5.png',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1),
(139,'23123132313','FELIPE DA SILVA','AL','M','38590612','A','2000-01-30','2000-01-30','00424575444','00424575444','546440809','SÃO PAULO, SP','2005-07-25','2769740 SSP/AL','uploads/23123132313img4.png','A',NULL,'A','2000-01-30','2025-08-05 01:18:50.982609','uploads/23123132313img1.png','uploads/23123132313img2.png','uploads/23123132313img3.png','63011705319','AL696719290','uploads/23123132313qrimg5.png',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,11),
(140,'35249658879','FELIPE DA SILVA','AL','M','47893521','A','2000-02-02','2000-02-02','08177397805','08177397805','979170229','MACEIÓ, AL','2005-07-28','4014176 SSP/AL','uploads/35249658879img4.png','A',NULL,'99','2000-02-02','2025-08-05 01:47:17.014714','uploads/35249658879img1.png','uploads/35249658879img2.png','uploads/35249658879img3.png','31454523899','AL588523207','uploads/35249658879qrimg5.png',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,11),
(141,'31231232321','PEDRO DA SILVA MELO','AL','M','30984652','D','2000-02-02','2000-02-02','02751519564','02751519564','536200328','MACEIÓ, AL','2000-02-02','2820491 SSP/AL','uploads/31231232321img4.png','ANTONIO DOS SANTOS LISBOA',NULL,'99','2000-02-02','2025-08-05 19:27:02.419628','uploads/31231232321img1.png','uploads/31231232321img2.png','uploads/31231232321img3.png','79856657884','AL542288782','uploads/31231232321qrimg5.png',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2025-09-19',NULL,11),
(142,'21334421332','FELIPE DA SILVA MELO','AL','M','30984652','D','2000-02-02','2000-02-02','02751519564','02751519564','536200328','MACEIÓ, AL','2000-02-02','2820491 SSP/AL','uploads/21334421332img4.png','ANTONIO DOS SANTOS LISBOA',NULL,'99','2000-02-02','2025-08-05 20:46:36.413473','uploads/21334421332img1.png','uploads/21334421332img2.png','uploads/21334421332img3.png','79856657884','AL542288782','uploads/21334421332qrimg5.png',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2025-09-19',NULL,24),
(143,'12312332321','FELIPE DA SILVA MELO','AL','M','30984652','D','2000-02-02','2000-02-02','02751519564','02751519564','536200328','MACEIÓ, AL','2000-02-02','2820491 SSP/AL','uploads/12312332321img4.png','ANTONIO DOS SANTOS LISBOA',NULL,'99','2000-02-02','2025-08-05 20:49:36.483766','uploads/12312332321img1.png','uploads/12312332321img2.png','uploads/12312332321img3.png','79856657884','AL542288782','uploads/12312332321qrimg5.png',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2025-09-19',NULL,24);

DROP TABLE IF EXISTS `noticias`;
CREATE TABLE `noticias` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `titulo` text NOT NULL,
  `informacao` text NOT NULL,
  `data_post` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `noticias` VALUES 
(10,'Sistema de Repositórios Implementado','Agora você pode baixar os aplicativos Android e iOS diretamente da plataforma','2025-07-28 22:35:02.538607'),
(11,'Dashboard Modernizado','Interface atualizada com nova organização visual e melhor experiência do usuário','2025-07-28 22:35:02.538607');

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
  UNIQUE KEY `transaction_id` (`transaction_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `pix_payments` VALUES 
(3,1,'Ventura Garcia','pix_09072025_1152',18.00,1,'PAID','2025-07-09 11:52:00','2025-07-09 11:52:30'),
(4,1,'Ventura Garcia','pix_09072025_1146',18.00,1,'PAID','2025-07-09 11:46:00','2025-07-09 11:46:30'),
(6,1,'Ventura Garcia','pix_09072025_1051',18.00,1,'PAID','2025-07-09 10:51:00','2025-07-09 10:51:30'),
(10,1,'Ventura Garcia','cmcwmv6v606368mlbpja7wq6y',18.00,1,'PENDING','2025-07-10 00:12:03.35396',NULL),
(11,1,'Ventura Garcia','cmdqbip2r1b1med1yuf1g1ztf',18.00,1,'PENDING','2025-07-30 18:47:29.955843',NULL),
(12,1,'Ventura Garcia','cmdxhehia0hc510z1yxfc43ab',18.00,1,'PENDING','2025-08-04 19:06:34.374126',NULL),
(13,11,'Teste','cmdxswbvm00i7megtlargz1qe',40.00,1,'PENDING','2025-08-05 00:28:22.845961',NULL),
(14,1,'Admin Teste','MOCK_1754354211320_pqdullb37y',18.00,1,'PENDING','2025-08-05 00:36:51.345634',NULL),
(15,1,'Admin Teste','MOCK_1754354271812_j8cm94fml4',18.00,1,'PENDING','2025-08-05 00:37:51.838663',NULL),
(16,1,'Teste Completo','MOCK_1754354343731_rysnkmr03kb',36.00,2,'PENDING','2025-08-05 00:39:03.754148',NULL),
(17,1,'Teste PIX','MOCK_1754354385978_2gzl7rhutbx',18.00,1,'PAID','2025-08-05 00:39:46.00826','2025-08-05 00:39:59.671'),
(18,11,'Teste','MOCK_1754357031619_grfyv191814',18.00,1,'PAID','2025-08-05 01:23:51.658414','2025-08-05 01:23:59.094');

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