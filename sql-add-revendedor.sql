-- Migração para adicionar cargo de revendedor
-- Execute este SQL para criar um usuário revendedor de exemplo

-- Atualizar Garcia Original para revendedor
UPDATE admins SET rank = 'revendedor' WHERE id = 2;

-- Ou inserir um novo revendedor (opcional)
-- INSERT INTO admins (nome, email, key, password, creditos, rank) 
-- VALUES ('João Revendedor', 'revendedor@datasystem.com', '123456', '123456', 100, 'revendedor');

-- Verificar a estrutura atualizada
SELECT id, nome, email, key, creditos, rank FROM admins ORDER BY 
  CASE rank 
    WHEN 'dono' THEN 1 
    WHEN 'admin' THEN 2 
    WHEN 'revendedor' THEN 3 
    ELSE 4 
  END;