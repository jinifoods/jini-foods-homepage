// 공개(브라우저)에서 사용하는 Supabase 연결 정보입니다.
// publishable key는 RLS(행 단위 보안)를 전제로 공개되어도 안전하도록 설계된 값입니다.
window.SUPABASE_URL = "https://olvnbgxmvpbzgooqywyt.supabase.co";
window.SUPABASE_PUBLISHABLE_KEY = "sb_publishable_h-QKYkGGusBok7U4P7MG-A_ryl5ZGQS";

window.supabaseClient = window.supabase.createClient(
  window.SUPABASE_URL,
  window.SUPABASE_PUBLISHABLE_KEY
);
