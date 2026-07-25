let santri = JSON.parse(localStorage.getItem("santri") || "[]");
let transaksi = JSON.parse(localStorage.getItem("transaksi") || "[]");

document.addEventListener("DOMContentLoaded", () => {
  isiFilterKelasLaporan();
  tampilLaporan();
});

function isiFilterKelasLaporan() {
  let select = document.getElementById("filterKelasLaporan");
  if (!select) return;
  let daftar = [];
  santri.forEach((s) => { if (s.kelas && !daftar.includes(s.kelas)) daftar.push(s.kelas); });
  daftar.sort();
  select.innerHTML = '<option value="">Semua Kelas</option>';
  daftar.forEach((k) => { select.innerHTML += `<option value="${k}">${k}</option>`; });
}

function transaksiTerfilter() {
  let dari = document.getElementById("dariLaporan").value;
  let sampai = document.getElementById("sampaiLaporan").value;
  let kelas = document.getElementById("filterKelasLaporan").value;
  let kategori = document.getElementById("filterKategoriLaporan").value;

  return transaksi.filter((t) => {
    if (dari || sampai) {
      if (t.tanggalISO) {
        let tgl = t.tanggalISO.slice(0, 10);
        if (dari && tgl < dari) return false;
        if (sampai && tgl > sampai) return false;
      }
    }
    if (kelas) {
      let s = santri.find((x) => x.nama === t.nama);
      if (!s || s.kelas !== kelas) return false;
    }
    if (kategori && t.kategori !== kategori) return false;
    return true;
  });
}

function tampilLaporan() {
  let data = transaksiTerfilter();

  let totalSetoran = 0, totalPenarikan = 0;
  let perKelas = {};

  data.forEach((t) => {
    let nominal = Number(t.nominal) || 0;
    if (t.jenis == "setoran") totalSetoran += nominal;
    else totalPenarikan += nominal;

    let s = santri.find((x) => x.nama === t.nama);
    let kelas = (s && s.kelas) || "Tanpa Kelas";
    if (!perKelas[kelas]) perKelas[kelas] = { setoran: 0, penarikan: 0 };
    if (t.jenis == "setoran") perKelas[kelas].setoran += nominal;
    else perKelas[kelas].penarikan += nominal;
  });

  document.getElementById("jumlahTransaksi").innerHTML = data.length;
  document.getElementById("laporanSetoran").innerHTML = formatRupiah(totalSetoran);
  document.getElementById("laporanPenarikan").innerHTML = formatRupiah(totalPenarikan);

  let htmlKelas = "";
  Object.keys(perKelas).sort().forEach((k) => {
    htmlKelas += `
      <div class="entry">
        <div class="row"><b>🏫 ${k}</b></div>
        <div class="row"><span class="label">Setoran</span><span class="money plus">${formatRupiah(perKelas[k].setoran)}</span></div>
        <div class="row"><span class="label">Penarikan</span><span class="money minus">${formatRupiah(perKelas[k].penarikan)}</span></div>
      </div>
    `;
  });
  let elKelas = document.getElementById("laporanPerKelas");
  if (elKelas) elKelas.innerHTML = htmlKelas || `<div class="empty">Belum ada data.</div>`;

  let html = "";
  data.forEach((t) => {
    html += `
    <div class="entry ${t.jenis}">
      <div class="row">
        <b>👤 ${t.nama || "-"}</b>
        <span class="money ${t.jenis === "setoran" ? "plus" : "minus"}">${t.jenis === "setoran" ? "+" : "-"} ${formatRupiah(Number(t.nominal) || 0)}</span>
      </div>
      <div class="label">📅 ${t.tanggal || "-"}</div>
      <div class="label">💳 ${t.jenis || "-"} ${t.kategori ? "• 🏷️ " + t.kategori : ""}</div>
      <div class="label">💰 Saldo: ${formatRupiah(Number(t.saldo) || 0)}</div>
      <div class="label">📝 ${t.keterangan || "-"}</div>
    </div>
    `;
  });

  document.getElementById("isiLaporan").innerHTML = html || `<div class="empty"><span class="big">📭</span>Belum ada transaksi</div>`;
}

function ekspornCSV() {
  let data = transaksiTerfilter();
  let baris = data.map((t) => {
    let s = santri.find((x) => x.nama === t.nama);
    return [t.tanggal, t.nama, s ? s.kelas : "", t.jenis, t.kategori || "", t.nominal, t.saldo, t.keterangan || ""];
  });
  unduhCSV("laporan-uang-santri.csv",
    ["Tanggal", "Nama", "Kelas", "Jenis", "Kategori", "Nominal", "Saldo Setelah", "Keterangan"],
    baris
  );
  catatAktivitas("📤 Mengekspor laporan ke CSV (" + data.length + " transaksi)");
}

document.addEventListener("DOMContentLoaded", () => {
  let btn = document.getElementById("btnLaporan");
  if (btn) {
    btn.addEventListener("click", function () {
      if (document.getElementById("btnPrint")) return;
      let tombol = document.createElement("button");
      tombol.id = "btnPrint";
      tombol.className = "btn secondary";
      tombol.innerHTML = "🖨️ Simpan sebagai PDF";
      tombol.onclick = function () { window.print(); };
      document.querySelector(".container").appendChild(tombol);
    });
  }
});
