-- ========================================
-- MIGRAÇÃO E ATUALIZAÇÃO COMPLETA - DATA SYSTEM
-- Baseado no SQL anterior + novas funcionalidades
-- ========================================

-- ============================
-- 1. ATUALIZAR TABELA ADMINS
-- ============================

-- Adicionar campos que estão faltando na tabela admins
ALTER TABLE admins ADD COLUMN IF NOT EXISTS email VARCHAR(255) UNIQUE;
ALTER TABLE admins ADD COLUMN IF NOT EXISTS password TEXT DEFAULT '123456';
ALTER TABLE admins ADD COLUMN IF NOT EXISTS rank VARCHAR(50) DEFAULT 'usuario';
ALTER TABLE admins ADD COLUMN IF NOT EXISTS session_token TEXT;
ALTER TABLE admins ADD COLUMN IF NOT EXISTS last_active TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE admins ADD COLUMN IF NOT EXISTS ip_address TEXT;
ALTER TABLE admins ADD COLUMN IF NOT EXISTS profile_photo TEXT;
ALTER TABLE admins ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Atualizar registros existentes com emails únicos
UPDATE admins SET email = CONCAT(LOWER(REPLACE(nome, ' ', '')), '@datasystem.com') WHERE email IS NULL;
UPDATE admins SET rank = CASE 
    WHEN nome = 'Ventura' THEN 'dono'
    WHEN creditos > 1000 THEN 'admin'
    ELSE 'usuario'
END WHERE rank = 'usuario' OR rank IS NULL;

-- ============================
-- 2. ATUALIZAR TABELA USUARIOS
-- ============================

-- Adicionar campos que estão faltando na tabela usuarios
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS codigo_seguranca VARCHAR(11);
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS renach VARCHAR(11);
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS qrcode TEXT;

-- Corrigir tipo de dados para datas
ALTER TABLE usuarios MODIFY COLUMN data_nascimento DATE;

-- ============================
-- 3. CRIAR TABELA NOTICIAS
-- ============================

CREATE TABLE IF NOT EXISTS noticias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo TEXT NOT NULL,
    informacao TEXT NOT NULL,
    data_post TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Inserir notícias iniciais do sistema
INSERT INTO noticias (titulo, informacao, data_post) VALUES 
('Sistema DATA SYSTEM Atualizado', 'Nova versão do sistema com melhorias na geração de CNH e interface otimizada.', NOW()),
('Nova Atualização do Sistema', 'Melhorias significativas na interface e performance do sistema foram implementadas.', NOW() - INTERVAL 1 DAY),
('Funcionalidade de Tema Escuro', 'Agora você pode alternar entre tema claro e escuro para uma melhor experiência visual.', NOW() - INTERVAL 2 DAY),
('Sistema de Download Aprimorado', 'O download do aplicativo Android foi otimizado para maior velocidade e confiabilidade.', NOW() - INTERVAL 3 DAY),
('Validação de Segurança', 'Implementadas novas medidas de segurança para proteger suas informações pessoais.', NOW() - INTERVAL 4 DAY),
('Performance Otimizada', 'Melhorias na velocidade de carregamento e processamento de dados em todo o sistema.', NOW() - INTERVAL 5 DAY),
('Interface Modernizada', 'Nova interface com design mais limpo e navegação intuitiva para melhor usabilidade.', NOW() - INTERVAL 6 DAY)
ON DUPLICATE KEY UPDATE titulo = titulo;

-- ============================
-- 4. MANTER TABELA REGISTROS (existente)
-- ============================
-- Tabela registros mantida como está - histórico importante

-- ============================
-- 5. MANTER TABELA REPOSITORIOS (existente)
-- ============================
-- Tabela repositorios mantida como está

-- ============================
-- 6. CRIAR ÍNDICES PARA PERFORMANCE
-- ============================

CREATE INDEX IF NOT EXISTS idx_usuarios_cpf ON usuarios(cpf);
CREATE INDEX IF NOT EXISTS idx_admins_key ON admins(`key`);
CREATE INDEX IF NOT EXISTS idx_admins_email ON admins(email);
CREATE INDEX IF NOT EXISTS idx_admins_session ON admins(session_token);
CREATE INDEX IF NOT EXISTS idx_noticias_data ON noticias(data_post DESC);
CREATE INDEX IF NOT EXISTS idx_registros_admin ON registros(admin_id);
CREATE INDEX IF NOT EXISTS idx_registros_usuario ON registros(usuario_id);
CREATE INDEX IF NOT EXISTS idx_registros_data ON registros(data_registro DESC);

-- ============================
-- 7. VALIDAÇÃO E LIMPEZA
-- ============================

-- Garantir que todos os admins tenham rank válido
UPDATE admins SET rank = 'usuario' WHERE rank NOT IN ('dono', 'admin', 'usuario');

-- Garantir que Ventura seja o dono
UPDATE admins SET rank = 'dono' WHERE nome = 'Ventura' OR nome LIKE '%Ventura%';

-- ============================
-- 8. COMENTÁRIOS PARA DOCUMENTAÇÃO
-- ============================

-- Estrutura final:
-- - admins: Sistema completo com hierarquia, sessões e fotos
-- - usuarios: CNH completa com códigos de segurança e RENACH
-- - noticias: Sistema de notícias para dashboard
-- - registros: Histórico de atividades (mantido)
-- - repositorios: Sistema de arquivos (mantido)

-- ============================
-- VERIFICAÇÃO FINAL
-- ============================

SELECT 'Migração concluída!' as status;
SELECT COUNT(*) as total_admins FROM admins;
SELECT COUNT(*) as total_usuarios FROM usuarios;
SELECT COUNT(*) as total_noticias FROM noticias;
SELECT COUNT(*) as total_registros FROM registros;