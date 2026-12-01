// =========================================
// PASEBANANAN - SUPABASE CONNECTION
// =========================================

const SUPABASE_URL = "ISI_PROJECT_URL_KAMU";
const SUPABASE_KEY = "ISI_PUBLISHABLE_KEY_KAMU";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

console.log("Supabase connected!");
