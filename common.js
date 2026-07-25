// common.js - dipakai di semua halaman (kecuali login)

// ===============================
// PENGATURAN UMUM (branding, ambang saldo, dsb)
// ===============================

function getPengaturan(){
  let def = {
    namaPondok: "Pondok Pesantren Kahuripan Nurul Falah Sumedang",
    subJudul: "Uang Jajan Santri",
    saldoMinimum: 10000,
    nominalKonfirmasi: 200000,
    darkMode: false
  };
  let simpan = JSON.parse(localStorage.getItem("pengaturanUmum") || "null");
  return Object.assign(def, simpan || {});
}

function simpanPengaturan(p){
  localStorage.setItem("pengaturanUmum", JSON.stringify(p));
}

// ===============================
// FORMAT RUPIAH
// ===============================

function formatRupiah(angka){
  angka = Number(angka) || 0;
  return "Rp " + angka.toLocaleString("id-ID");
}

function angkaSaja(teks){
  return Number(String(teks || "").replace(/[^0-9]/g, "")) || 0;
}

// Membuat input nominal otomatis berformat ribuan saat diketik (mis: 10.000)
function pasangFormatRibuan(el){
  if(!el) return;
  el.setAttribute("inputmode", "numeric");
  el.addEventListener("input", () => {
    let angka = angkaSaja(el.value);
    el.value = angka ? angka.toLocaleString("id-ID") : "";
  });
}

// ===============================
// DARK MODE
// ===============================

function terapkanDarkMode(){
  let p = getPengaturan();
  document.body.classList.toggle("dark", !!p.darkMode);
}

function setDarkMode(aktif){
  let p = getPengaturan();
  p.darkMode = !!aktif;
  simpanPengaturan(p);
  terapkanDarkMode();
}

// ===============================
// LOG AKTIVITAS (riwayat perubahan penting)
// ===============================

function catatAktivitas(teks){
  let log = JSON.parse(localStorage.getItem("aktivitas") || "[]");
  log.unshift({ waktu: new Date().toLocaleString("id-ID"), teks: teks });
  if(log.length > 200) log = log.slice(0, 200);
  localStorage.setItem("aktivitas", JSON.stringify(log));
}

// ===============================
// PENGINGAT BACKUP
// ===============================

function tandaiSudahBackup(){
  localStorage.setItem("lastBackup", new Date().toISOString());
}

function hariSejakBackup(){
  let t = localStorage.getItem("lastBackup");
  if(!t) return null;
  let selisih = Date.now() - new Date(t).getTime();
  return Math.floor(selisih / (1000 * 60 * 60 * 24));
}

// Tampilkan banner pengingat backup di elemen dengan id="bannerBackup" (jika ada di halaman)
function tampilkanPengingatBackup(){
  let target = document.getElementById("bannerBackup");
  if(!target) return;

  let transaksi = JSON.parse(localStorage.getItem("transaksi") || "[]");
  if(transaksi.length === 0){ target.innerHTML = ""; return; }

  let hari = hariSejakBackup();

  if(hari === null){
    target.innerHTML = `<div class="banner">⚠️ <span>Data belum pernah di-backup. Sebaiknya segera <a href="backup.html">backup data</a> supaya tidak hilang.</span></div>`;
  }else if(hari >= 7){
    target.innerHTML = `<div class="banner">⚠️ <span>Sudah ${hari} hari sejak backup terakhir. Yuk <a href="backup.html">backup data</a> sekarang.</span></div>`;
  }else{
    target.innerHTML = "";
  }
}

// ===============================
// PERINGATAN SALDO RENDAH
// ===============================

function daftarSaldoRendah(){
  let p = getPengaturan();
  let santri = JSON.parse(localStorage.getItem("santri") || "[]");
  return santri.filter(s => (s.saldo || 0) < p.saldoMinimum);
}

// ===============================
// KIRIM INFO KE WALI VIA WHATSAPP
// ===============================

function bukaWhatsApp(nomor, pesan){
  if(!nomor){
    alert("No HP wali belum diisi untuk santri ini.");
    return;
  }
  let n = String(nomor).replace(/[^0-9]/g, "");
  if(n.startsWith("0")) n = "62" + n.slice(1);
  else if(!n.startsWith("62")) n = "62" + n;
  let url = "https://wa.me/" + n + "?text=" + encodeURIComponent(pesan);
  window.open(url, "_blank");
}

// ===============================
// TOAST NOTIFIKASI RINGAN
// ===============================

function tampilkanToast(teks){
  let lama = document.querySelector(".toast");
  if(lama) lama.remove();
  let el = document.createElement("div");
  el.className = "toast";
  el.textContent = teks;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

// ===============================
// EXPORT CSV
// ===============================

function unduhCSV(namaFile, header, baris){
  let isi = header.join(";") + "\n";
  baris.forEach(b => {
    isi += b.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(";") + "\n";
  });
  let blob = new Blob(["\uFEFF" + isi], { type: "text/csv;charset=utf-8;" });
  let url = URL.createObjectURL(blob);
  let a = document.createElement("a");
  a.href = url;
  a.download = namaFile;
  a.click();
  URL.revokeObjectURL(url);
}

// ===============================
// TERAPKAN BRANDING KE HEADER
// ===============================

function terapkanBranding(){
  let p = getPengaturan();
  document.querySelectorAll("[data-nama-pondok]").forEach(el => {
    el.textContent = p.namaPondok;
  });
}

// ===============================
// SERVICE WORKER + TOMBOL INSTALL
// ===============================

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}

let deferredPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
  showInstallButton();
});

function showInstallButton() {
  if (document.getElementById("installBtn")) return;
  const btn = document.createElement("button");
  btn.id = "installBtn";
  btn.textContent = "⬇️ Instal Aplikasi ke HP";
  btn.style.cssText =
    "position:fixed;bottom:75px;left:15px;right:15px;z-index:999;" +
    "padding:12px;border:none;border-radius:12px;background:#111;color:#fff;" +
    "font-size:14px;font-weight:bold;box-shadow:0 3px 10px rgba(0,0,0,0.25);cursor:pointer;";
  btn.onclick = async () => {
    btn.remove();
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
  };
  document.body.appendChild(btn);
}

// ===============================
// INISIALISASI HALAMAN
// ===============================

document.addEventListener("DOMContentLoaded", () => {
  terapkanDarkMode();
  terapkanBranding();
  tampilkanPengingatBackup();

  const current = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".bottom-nav a").forEach((a) => {
    const href = a.getAttribute("href");
    if (href === current) {
      a.classList.add("active");
    }
  });
});
