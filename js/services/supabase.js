import { ENV } from '../env.js';

// Initialize the Supabase client
const _supabase = supabase.createClient(ENV.SUPABASE_URL, ENV.SUPABASE_ANON_KEY);

export default _supabase;
