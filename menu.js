function logout(){
  if(!confirm("Yakin ingin keluar?")) return;
  try{ catatAktivitas("🚪 Logout"); }catch(e){}
  localStorage.removeItem("login");
  window.location = "index.html";
}
