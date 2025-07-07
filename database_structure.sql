-- ========================================
-- ESTRUTURA COMPLETA DO BANCO DATA SYSTEM
-- VERSÃO MYSQL/XAMPP
-- ========================================

-- Criar banco de dados (se necessário)
-- CREATE DATABASE data_system;

-- ====================
-- TABELA USUARIOS (CNH)
-- ====================
CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cpf TEXT NOT NULL,
    nome TEXT NOT NULL,
    uf TEXT NOT NULL,
    sexo TEXT NOT NULL,
    senha TEXT NOT NULL,
    categoria TEXT NOT NULL,
    data_validade DATE NOT NULL,
    data_emissao DATE NOT NULL,
    numero_habilitacao TEXT,
    numero_registro TEXT,
    nome_pai TEXT,
    nome_mae TEXT,
    data_nascimento DATE,
    doc_identidade TEXT,
    foto TEXT,
    pai TEXT,
    mae TEXT,
    obs TEXT,
    hab DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    foto1 TEXT,
    foto2 TEXT,
    foto3 TEXT,
    codigo_seguranca TEXT,
    renach TEXT,
    qrcode TEXT
);

-- ====================
-- TABELA ADMINS
-- ====================
CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    `key` VARCHAR(255) NOT NULL UNIQUE,
    creditos INT NOT NULL DEFAULT 0,
    rank INT DEFAULT 0,
    password TEXT DEFAULT '123456'
);

-- ADICIONAR COLUNA PASSWORD SE NÃO EXISTIR
ALTER TABLE admins ADD COLUMN IF NOT EXISTS password TEXT DEFAULT '123456';

-- ====================
-- TABELA NOTICIAS
-- ====================
CREATE TABLE IF NOT EXISTS noticias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo TEXT NOT NULL,
    informacao TEXT NOT NULL,
    data_post TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ====================
-- DADOS INICIAIS
-- ====================

-- Inserir admin padrão (MySQL syntax)
INSERT INTO admins (nome, `key`, creditos, rank, password) VALUES 
('Ventura', '270584', 99962, 0, '123456')
ON DUPLICATE KEY UPDATE creditos = creditos;

-- Inserir notícias iniciais
INSERT INTO noticias (titulo, informacao, data_post) VALUES 
('Sistema DATA SYSTEM Atualizado', 'Nova versão do sistema com melhorias na geração de CNH e interface otimizada para mobile.', '2025-07-07 10:39:41.738367'),
('Nova Atualização do Sistema', 'Melhorias significativas na interface e performance do sistema foram implementadas.', NOW()),
('Funcionalidade de Tema Escuro', 'Agora você pode alternar entre tema claro e escuro para uma melhor experiência visual.', NOW() - INTERVAL '1 day'),
('Sistema de Download Aprimorado', 'O download do aplicativo Android foi otimizado para maior velocidade e confiabilidade.', NOW() - INTERVAL '2 days'),
('Validação de Segurança', 'Implementadas novas medidas de segurança para proteger suas informações pessoais.', NOW() - INTERVAL '3 days'),
('Performance Otimizada', 'Melhorias na velocidade de carregamento e processamento de dados em todo o sistema.', NOW() - INTERVAL '4 days'),
('Interface Modernizada', 'Nova interface com design mais limpo e navegação intuitiva para melhor usabilidade.', NOW() - INTERVAL '5 days')
ON CONFLICT DO NOTHING;

-- ====================
-- ÍNDICES PARA PERFORMANCE
-- ====================
CREATE INDEX IF NOT EXISTS idx_usuarios_cpf ON usuarios(cpf);
CREATE INDEX IF NOT EXISTS idx_admins_key ON admins(key);
CREATE INDEX IF NOT EXISTS idx_noticias_data_post ON noticias(data_post DESC);

-- ====================
-- COMENTÁRIOS
-- ====================
COMMENT ON TABLE usuarios IS 'Tabela principal para armazenar dados de CNH dos usuários';
COMMENT ON TABLE admins IS 'Tabela para administradores do sistema com controle de créditos';
COMMENT ON TABLE noticias IS 'Tabela para notícias e atualizações do sistema';

COMMENT ON COLUMN usuarios.cpf IS 'CPF do usuário (chave única)';
COMMENT ON COLUMN usuarios.foto IS 'Caminho para foto do usuário';
COMMENT ON COLUMN usuarios.foto1 IS 'Matriz CNH Final';
COMMENT ON COLUMN usuarios.foto2 IS 'Matriz CNH Meio';
COMMENT ON COLUMN usuarios.foto3 IS 'Matriz CNH Verso';
COMMENT ON COLUMN usuarios.codigo_seguranca IS 'Código de segurança da CNH';
COMMENT ON COLUMN usuarios.renach IS 'Número RENACH da CNH';

COMMENT ON COLUMN admins.key IS 'Chave de acesso do administrador (apenas números)';
COMMENT ON COLUMN admins.creditos IS 'Quantidade de créditos disponíveis';
COMMENT ON COLUMN admins.rank IS 'Nível de acesso do administrador';