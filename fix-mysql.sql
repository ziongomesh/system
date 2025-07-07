-- Criar banco CNH se não existir
CREATE DATABASE IF NOT EXISTS cnh CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE cnh;

-- Criar tabela usuarios (CNH registrations)
CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(255),
  sexo VARCHAR(10),
  nascimento DATE,
  cpf VARCHAR(14) UNIQUE,
  rg VARCHAR(20),
  registro VARCHAR(50),
  categoria VARCHAR(10),
  emissao DATE,
  validade DATE,
  pai VARCHAR(255),
  mae VARCHAR(255),
  obs TEXT,
  hab DATE,
  foto VARCHAR(255),
  foto1 VARCHAR(255),
  foto2 VARCHAR(255),
  foto3 VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Criar tabela admins
CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  `key` VARCHAR(255) NOT NULL UNIQUE,
  creditos INT NOT NULL DEFAULT 0,
  `rank` INT DEFAULT 0
);

-- Criar tabela noticias
CREATE TABLE IF NOT EXISTS noticias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(255) NOT NULL,
  informacao TEXT,
  data_post TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Inserir admin padrão se não existir
INSERT IGNORE INTO admins (nome, `key`, creditos, `rank`) 
VALUES ('Admin', '020202', 1000, 1);

-- Inserir notícia de exemplo se não existir
INSERT IGNORE INTO noticias (titulo, informacao) 
VALUES ('Sistema Iniciado', 'Sistema CNH configurado com sucesso no MySQL!');

SHOW TABLES;