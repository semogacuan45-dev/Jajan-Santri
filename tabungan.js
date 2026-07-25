let santri = JSON.parse(localStorage.getItem("santri")) || [];
let transaksi = JSON.parse(localStorage.getItem("transaksi")) || [];

loadSantriTabungan();

function loadSantriTabungan() {
  let html = "";
  santri.forEach((s, index) => {
    html += `<option value="${index}">${s.nama}</option>`;
  });
  document.getElementById("pilihSantri").innerHTML = html;
  tampilTabungan();
}

function tampilTabungan() {
  let index = document.getElementById("pilihSantri").value;
  let s = santri[index];
  if (!s) {
    document.getElementById("dataTabungan").innerHTML = `<div class="empty"><span class="big">📒</span>Belum ada data santri.</div>`;
    return;
  }

  let riwayat = transaksi.filter((t) => t.nama == s.nama);
  let totalMasuk = 0, totalKeluar = 0;
  riwayat.forEach((t) => {
    if (t.jenis === "setoran") totalMasuk += Number(t.nominal) || 0;
    else totalKeluar += Number(t.nominal) || 0;
  });

  let html = `
    <div class="passbook">
      <div class="label">${s.nama} • ${s.kelas || "-"}</div>
      <div class="amount">${formatRupiah(s.saldo || 0)}</div>
      <div class="stamp">📒 Buku Tabungan Santri</div>
    </div>

    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-label">💚 Total Setoran</div>
        <div class="stat">${formatRupiah(totalMasuk)}</div>
      </div>
      <div class="stat-card danger">
        <div class="stat-label">🔴 Total Penarikan</div>
        <div class="stat">${formatRupiah(totalKeluar)}</div>
      </div>
    </div>

    <div class="btn-row">
      <button class="btn secondary sm" onclick="cetakTabungan(${index})">🖨️ Cetak Buku</button>
      <button class="btn gold sm" onclick="kirimTabunganWA(${index})">📲 Kirim ke Wali</button>
    </div>
  `;

  html += `<div class="section-title">📒 Riwayat</div>`;

  if (riwayat.length === 0) {
    html += `<div class="empty"><span class="big">🧾</span>Belum ada riwayat transaksi.</div>`;
  }

  riwayat.forEach((t) => {
    html += `
    <div class="entry ${t.jenis}">
      <div class="row">
        <span class="label">📅 ${t.tanggal}</span>
        <span class="money ${t.jenis === "setoran" ? "plus" : "minus"}">${t.jenis === "setoran" ? "+" : "-"} ${formatRupiah(t.nominal)}</span>
      </div>
      <div class="label">${t.jenis === "setoran" ? "💚 Setoran" : "🔴 Penarikan"} ${t.kategori ? "• 🏷️ " + t.kategori : ""}</div>
      <div class="label">📝 ${t.keterangan || "-"}</div>
    </div>
    `;
  });

  document.getElementById("dataTabungan").innerHTML = html;
}

function cetakTabungan(index) {
  let s = santri[index];
  if (!s) return;
  window.print();
}

function kirimTabunganWA(index) {
  let s = santri[index];
  if (!s) return;
  let pesan =
    `Assalamu'alaikum, berikut ringkasan buku tabungan santri:\n\n` +
    `Nama: ${s.nama}\n` +
    `Kelas: ${s.kelas || "-"}\n` +
    `Saldo saat ini: ${formatRupiah(s.saldo || 0)}\n\n` +
    `Terima kasih.`;
  bukaWhatsApp(s.wali, pesan);
}
