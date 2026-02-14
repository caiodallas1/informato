
import { createClient } from '@supabase/supabase-js';

// URL do seu projeto Supabase (Substitua se necessário)
const SUPABASE_URL = 'https://wmpbxoagpgzxjdxbhyej.supabase.co';

// NOTA: A chave abaixo é a 'anon public' do seu painel Supabase. 
// Ela geralmente começa com 'eyJ...'. Se estiver usando a chave 'sb_publishable...', 
// verifique se ela é a correta para o seu projeto.
const SUPABASE_ANON_KEY = 'sb_publishable_1rdpyJURnPOgCLG9MrzALQ_iRvtoD_Q';

// Helper simples para validar se a chave parece minimamente correta
const isKeyPotentiallyValid = (key: string) => key && key.length > 10 && key !== 'invalid_key_placeholder';

export const supabase = createClient(
  SUPABASE_URL, 
  isKeyPotentiallyValid(SUPABASE_ANON_KEY) ? SUPABASE_ANON_KEY : 'invalid_key_placeholder'
);
