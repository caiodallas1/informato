
-- ==========================================================
-- INFORMATO APP - SCRIPT DE CONFIGURAÇÃO COMPLETO (V2)
-- ==========================================================

-- 1. LIMPEZA
DROP TABLE IF EXISTS messages CASCADE;
DROP TABLE IF EXISTS receipts CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS tasks CASCADE;
DROP TABLE IF EXISTS notes CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- 2. TABELA DE USUÁRIOS
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL,
  avatar TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  permissions JSONB DEFAULT '{"canDeleteOrders": false, "canEditFinance": false, "canManageTeam": false}'::jsonb
);

-- 3. TABELA DE PEDIDOS
CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  client_name TEXT NOT NULL,
  client_phone TEXT,
  description TEXT,
  items JSONB DEFAULT '[]'::jsonb,
  bling_link TEXT,
  status TEXT NOT NULL DEFAULT 'art_creation',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  deadline TEXT,
  attachments JSONB DEFAULT '[]'::jsonb,
  history JSONB DEFAULT '[]'::jsonb,
  chat_id TEXT,
  reference_attachment JSONB,
  responsible_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  responsible_name TEXT,
  target_producer TEXT
);

-- 4. TABELA DE MENSAGENS
CREATE TABLE messages (
  id TEXT PRIMARY KEY,
  chat_id TEXT NOT NULL,
  user_id TEXT,
  user_name TEXT,
  content TEXT,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  attachment JSONB
);

-- 5. TABELA DE COMPROVANTES
CREATE TABLE receipts (
  id TEXT PRIMARY KEY,
  url TEXT NOT NULL,
  file_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  month TEXT,
  day TEXT,
  uploader_name TEXT,
  order_id TEXT
);

-- 6. TABELA DE TAREFAS (CHECKLIST)
CREATE TABLE tasks (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  done BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. TABELA DE NOTAS (BLOCO DE NOTAS)
CREATE TABLE notes (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  content TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. DESABILITAR RLS (Para permitir acesso via chave anon)
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE messages DISABLE ROW LEVEL SECURITY;
ALTER TABLE receipts DISABLE ROW LEVEL SECURITY;
ALTER TABLE tasks DISABLE ROW LEVEL SECURITY;
ALTER TABLE notes DISABLE ROW LEVEL SECURITY;

-- 9. CONFIGURAÇÃO DE REALTIME
BEGIN;
  DROP PUBLICATION IF EXISTS supabase_realtime;
  CREATE PUBLICATION supabase_realtime FOR TABLE users, orders, messages, receipts, tasks, notes;
COMMIT;

-- 10. USUÁRIO ADMINISTRADOR INICIAL
INSERT INTO users (id, name, email, role, permissions)
VALUES (
  'admin_01', 
  'Admin Informato', 
  'admin@informato.com', 
  'admin', 
  '{"canDeleteOrders": true, "canEditFinance": true, "canManageTeam": true}'
);

-- 11. ÍNDICES
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_messages_chat_id ON messages(chat_id);
CREATE INDEX idx_tasks_user_id ON tasks(user_id);
