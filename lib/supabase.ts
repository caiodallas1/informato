import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://wmpbxoagpgzxjdxbhyej.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_1rdpyJURnPOgCLG9MrzALQ_iRvtoD_Q';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);