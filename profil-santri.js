// ===============================
// PROFIL SANTRI
// ===============================

let index = parseInt(localStorage.getItem("lihatSantri"));
let santri = JSON.parse(localStorage.getItem("santri") || "[]");
let transaksi = JSON.parse(localStorage.getItem("transaksi") || "[]");

if (isNaN(index) || !santri[index]) {
  alert("Data santri tidak ditemukan.");
  history.back();
}

let s = santri[index];

document.addEventListener("DOMContentLoaded", () => {
  let avatarEl = document.getElementById("avatarSantri");
  if (avatarEl) {
    avatarEl.innerHTML = s.foto
      ? `<img src="${s.foto}">`
      : String(s.nama || "?").trim().split(/\s+/).slice(0, 2).map((k) => k[0]).join("").toUpperCase();
  }

  document.getElementById("namaSantri").innerText = "👤 " + s.nama;
  document.getElementById("kelasSantri").innerText = s.kelas || "-";
  document.getElementById("kamarSantri").innerText = s.kamar || "-";
  document.getElementById("waliSantri").innerText = s.wali || "-";
  document.getElementById("saldoSantri").innerText = formatRupiah(s.saldo || 0);

  let riwayat = transaksi.filter((t) => t.nama === s.nama);
  let totalMasuk = 0, totalKeluar = 0;
  let html = "";

  riwayat.forEach((t) => {
    let nominal = Number(t.nominal) || 0;
    if (t.jenis === "setoran") totalMasuk += nominal;
    else totalKeluar += nominal;

    html += `
    <div class="entry ${t.jenis}">
      <div class="row">
        <b>${t.jenis == "setoran" ? "💚 Setoran" : "🔴 Penarikan"}</b>
        <span class="money ${t.jenis === "setoran" ? "plus" : "minus"}">${formatRupiah(nominal)}</span>
      </div>
      <div class="label">${t.keterangan || "-"}</div>
      <div class="label">📅 ${t.tanggal || "-"}</div>
    </div>
    `;
  });

  document.getElementById("totalMasuk").innerText = formatRupiah(totalMasuk);
  document.getElementById("totalKeluar").innerText = formatRupiah(totalKeluar);
  document.getElementById("riwayat").innerHTML = html || `<div class="empty"><span class="big">🧾</span>Belum ada transaksi.</div>`;
});

function kirimProfilWA() {
  let pesan =
    `Assalamu'alaikum, info profil santri:\n\n` +
    `Nama: ${s.nama}\n` +
    `Kelas: ${s.kelas || "-"}\n` +
    `Kamar: ${s.kamar || "-"}\n` +
    `Saldo saat ini: ${formatRupiah(s.saldo || 0)}\n\n` +
    `Terima kasih.`;
  bukaWhatsApp(s.wali, pesan);
}

function cetakProfil() {
  window.print();
}
