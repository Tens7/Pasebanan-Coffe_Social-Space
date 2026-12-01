// =========================================
// PASEBANAN - SUPABASE CONNECTION
// =========================================

const SUPABASE_URL = "https://ndysqqcdwxyimaiskiuc.supabase.co";
const SUPABASE_KEY = "sb_publishable_-Z20HKyYvwxYbvcQ5WYtog_SWFbZv19";

let supabaseClient = null;

if (window.supabase && typeof window.supabase.createClient === "function") {
  supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

  console.log("Supabase berhasil diinisialisasi!");
} else {
  console.error("Supabase SDK belum berhasil dimuat.");
}
