document.addEventListener("DOMContentLoaded", () => {
  isiFormPengaturan();
  tampilRiwayatAktivitas();
  tampilInfoBackup();
});

function isiFormPengaturan() {
  let p = getPengaturan();
  document.getElementById("namaPondok").value = p.namaPondok;
  document.getElementById("subJudul").value = p.subJudul;
  document.getElementById("saldoMinimum").value = p.saldoMinimum;
  document.getElementById("nominalKonfirmasi").value = p.nominalKonfirmasi;
  document.getElementById("toggleDarkMode").checked = !!p.darkMode;
}

function simpanBranding() {
  let p = getPengaturan();
  p.namaPondok = document.getElementById("namaPondok").value.trim() || p.namaPondok;
  p.subJudul = document.getElementById("subJudul").value.trim() || p.subJudul;
  p.saldoMinimum = angkaSaja(document.getElementById("saldoMinimum").value) || 0;
  p.nominalKonfirmasi = angkaSaja(document.getElementById("nominalKonfirmasi").value) || 0;
  simpanPengaturan(p);
  catatAktivitas("⚙️ Mengubah pengaturan aplikasi");
  tampilkanToast("Pengaturan tersimpan");
}

function ubahDarkMode(el) {
  setDarkMode(el.checked);
  catatAktivitas(el.checked ? "🌙 Mengaktifkan mode gelap" : "☀️ Menonaktifkan mode gelap");
}

function gantiPassword() {
  let lama = document.getElementById("lama").value;
  let baru = document.getElementById("baru").value;

  let admin = JSON.parse(localStorage.getItem("admin"));

  if (lama != admin.password) {
    alert("Password lama salah");
    return;
  }
  if (baru.length < 4) {
    alert("Password minimal 4 karakter");
    return;
  }

  admin.password = baru;
  localStorage.setItem("admin", JSON.stringify(admin));
  catatAktivitas("🔑 Mengganti password admin");

  alert("Password berhasil diganti");
  document.getElementById("lama").value = "";
  document.getElementById("baru").value = "";
}

function tampilRiwayatAktivitas() {
  let target = document.getElementById("riwayatAktivitas");
  if (!target) return;

  let log = JSON.parse(localStorage.getItem("aktivitas") || "[]");
  if (log.length === 0) {
    target.innerHTML = `<div class="empty">Belum ada aktivitas tercatat.</div>`;
    return;
  }

  target.innerHTML = log
    .slice(0, 30)
    .map((l) => `<div class="entry"><div class="label">${l.waktu}</div>${l.teks}</div>`)
    .join("");
}

function tampilInfoBackup() {
  let el = document.getElementById("infoBackupTerakhir");
  if (!el) return;
  let hari = hariSejakBackup();
  if (hari === null) el.textContent = "Belum pernah backup.";
  else if (hari === 0) el.textContent = "Backup terakhir: hari ini.";
  else el.textContent = `Backup terakhir: ${hari} hari yang lalu.`;
}

function resetSemuaData() {
  let konfirmasi1 = confirm(
    "PERINGATAN: Ini akan menghapus SEMUA data santri dan transaksi secara permanen dari HP ini. Lanjutkan?"
  );
  if (!konfirmasi1) return;

  let ketik = prompt('Untuk konfirmasi akhir, ketik "HAPUS" (huruf besar):');
  if (ketik !== "HAPUS") {
    alert("Dibatalkan. Data tidak dihapus.");
    return;
  }

  localStorage.removeItem("santri");
  localStorage.removeItem("transaksi");
  catatAktivitas("⚠️ Menghapus seluruh data santri & transaksi");
  alert("Seluruh data santri dan transaksi telah dihapus.");
  window.location = "dashboard.html";
}

function logout() {
  localStorage.removeItem("login");
  window.location = "index.html";
}
