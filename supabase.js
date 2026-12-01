
 // =========================================
 // PASEBANAN - SUPABASE CONNECTION
 // =========================================

const SUPABASE_URL = "https://ndysqqcdwxyimaiskiuc.supabase.co";
const SUPABASE_KEY = "sb_publishable_-Z20HKyYvwxYbvcQ5WYtog_SWFbZv19";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// TEST KONEKSI
async function testSupabaseConnection() {
  const { data, error } = await supabaseClient
    .from("cafe_tables")
    .select("table_number, area, status")
    .limit(1);

  if (error) {
    console.error("Supabase connection error:", error.message);
    return;
  }

  console.log("Supabase berhasil terhubung!");
  console.log("Data meja berhasil dibaca:", data);
}

testSupabaseConnection();
