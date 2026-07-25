document.addEventListener("DOMContentLoaded", () => {
  tampilInfoBackupHalaman();
});

function tampilInfoBackupHalaman() {
  let el = document.getElementById("infoBackup");
  if (!el) return;
  let hari = hariSejakBackup();
  if (hari === null) el.textContent = "Kamu belum pernah membuat backup di HP ini.";
  else if (hari === 0) el.textContent = "Backup terakhir dibuat hari ini. Mantap!";
  else el.textContent = `Backup terakhir dibuat ${hari} hari yang lalu.`;
}

function backupData() {
  let data = {
    santri: JSON.parse(localStorage.getItem("santri") || "[]"),
    transaksi: JSON.parse(localStorage.getItem("transaksi") || "[]"),
    pengaturanUmum: JSON.parse(localStorage.getItem("pengaturanUmum") || "null"),
    dibuat: new Date().toISOString()
  };

  let isi = JSON.stringify(data, null, 2);
  let blob = new Blob([isi], { type: "application/json" });
  let url = URL.createObjectURL(blob);
  let a = document.createElement("a");
  let tanggal = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `backup-uang-santri-${tanggal}.json`;
  a.click();
  URL.revokeObjectURL(url);

  tandaiSudahBackup();
  catatAktivitas("💾 Membuat backup data");
  tampilInfoBackupHalaman();
  tampilkanToast("Backup berhasil diunduh");
}

function restoreData() {
  let file = document.getElementById("fileBackup").files[0];

  if (!file) {
    alert("Pilih file backup dulu");
    return;
  }

  if (!confirm("Restore akan MENGGANTI data santri & transaksi yang ada saat ini dengan isi file backup. Lanjutkan?")) {
    return;
  }

  let reader = new FileReader();

  reader.onload = function (e) {
    let data;
    try {
      data = JSON.parse(e.target.result);
    } catch (err) {
      alert("File backup tidak valid.");
      return;
    }

    localStorage.setItem("santri", JSON.stringify(data.santri || []));
    localStorage.setItem("transaksi", JSON.stringify(data.transaksi || []));
    if (data.pengaturanUmum) {
      localStorage.setItem("pengaturanUmum", JSON.stringify(data.pengaturanUmum));
    }

    catatAktivitas("♻️ Memulihkan data dari file backup");
    alert("Data berhasil dikembalikan");
    location.reload();
  };

  reader.readAsText(file);
}
