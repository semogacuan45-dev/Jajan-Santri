let santri = JSON.parse(localStorage.getItem("santri")) || [];
let transaksi = JSON.parse(localStorage.getItem("transaksi")) || [];

let filter = "semua";
let kataCari = "";

loadSantri();
tampilRiwayat();

document.addEventListener("DOMContentLoaded", () => {
  pasangFormatRibuan(document.getElementById("nominal"));
});

// =====================
// TAMPIL PILIHAN SANTRI
// =====================

function loadSantri() {
  let select = document.getElementById("santri");
  if (!select) return;

  let html = "";
  if (santri.length == 0) {
    html = `<option value="">Belum ada data santri</option>`;
  } else {
    santri.forEach((s, index) => {
      html += `<option value="${index}">${s.nama}</option>`;
    });
  }
  select.innerHTML = html;
}

// =====================
// SIMPAN TRANSAKSI
// =====================

function simpanTransaksi() {
  let index = Number(document.getElementById("santri").value);

  if (!santri[index]) {
    alert("Pilih santri terlebih dahulu");
    return;
  }

  let nominal = angkaSaja(document.getElementById("nominal").value);
  let jenis = document.getElementById("jenis").value;
  let kategori = document.getElementById("kategori").value;
  let keterangan = document.getElementById("keterangan").value;

  if (nominal <= 0) {
    alert("Nominal tidak valid");
    return;
  }

  let batasKonfirmasi = getPengaturan().nominalKonfirmasi;
  if (nominal >= batasKonfirmasi) {
    let ok = confirm(
      `Nominal ${formatRupiah(nominal)} cukup besar (di atas ${formatRupiah(batasKonfirmasi)}).\nLanjutkan transaksi ini?`
    );
    if (!ok) return;
  }

  let saldo = santri[index].saldo || 0;

  if (jenis == "setoran") {
    saldo += nominal;
  } else {
    if (nominal > saldo) {
      alert("Saldo tidak mencukupi");
      return;
    }
    saldo -= nominal;
  }

  santri[index].saldo = saldo;

  transaksi.unshift({
    nama: santri[index].nama,
    jenis: jenis,
    kategori: kategori,
    nominal: nominal,
    saldo: saldo,
    keterangan: keterangan,
    tanggal: new Date().toLocaleString("id-ID"),
    tanggalISO: new Date().toISOString()
  });

  simpanData();
  catatAktivitas(`💰 ${jenis === "setoran" ? "Setoran" : "Penarikan"} ${formatRupiah(nominal)} untuk ${santri[index].nama}`);

  document.getElementById("nominal").value = "";
  document.getElementById("keterangan").value = "";

  tampilRiwayat();
  tampilkanToast("Transaksi tersimpan");
}

// =====================
// TAMPIL RIWAYAT
// =====================

function dalamRentangTanggal(t) {
  let dari = document.getElementById("dariTanggal");
  let sampai = document.getElementById("sampaiTanggal");
  if (!dari || !sampai) return true;
  if (!dari.value && !sampai.value) return true;
  if (!t.tanggalISO) return true; // data lama tanpa tanggalISO tetap ditampilkan

  let tgl = t.tanggalISO.slice(0, 10);
  if (dari.value && tgl < dari.value) return false;
  if (sampai.value && tgl > sampai.value) return false;
  return true;
}

function tampilRiwayat() {
  let html = "";

  let hasil = transaksi.filter((t) => {
    let nama = String(t.nama || "").toLowerCase().trim();
    if (filter != "semua" && t.jenis != filter) return false;
    if (kataCari != "" && !nama.includes(kataCari)) return false;
    if (!dalamRentangTanggal(t)) return false;
    return true;
  });

  hasil.forEach((t) => {
    let index = transaksi.indexOf(t);

    html += `
    <div class="entry ${t.jenis}">
      <div class="row">
        <b>👤 ${t.nama}</b>
        <span class="money ${t.jenis === "setoran" ? "plus" : "minus"}">${t.jenis === "setoran" ? "+" : "-"} ${formatRupiah(t.nominal)}</span>
      </div>
      <div class="label">📅 ${t.tanggal}</div>
      <div class="label">💳 ${t.jenis == "setoran" ? "💚 Setoran" : "🔴 Penarikan"} ${t.kategori ? "• 🏷️ " + t.kategori : ""}</div>
      <div class="label">💰 Saldo setelahnya: ${formatRupiah(t.saldo)}</div>
      <div class="label">📝 ${t.keterangan || "-"}</div>
      <div class="btn-row" style="margin-top:10px">
        <button class="btn secondary sm" onclick="cetakStruk(${index})">🧾 Struk</button>
        <button class="btn gold sm" onclick="kirimStrukWA(${index})">📲 Kirim WA</button>
      </div>
      <div class="btn-row">
        <button class="btn secondary sm" onclick="editTransaksi(${index})">✏️ Edit</button>
        <button class="btn danger sm" onclick="hapusTransaksi(${index})">🗑️ Hapus</button>
      </div>
    </div>
    `;
  });

  if (html == "") {
    html = `<div class="empty"><span class="big">🧾</span>Belum ada transaksi</div>`;
  }

  let area = document.getElementById("riwayat");
  if (area) area.innerHTML = html;
}

// =====================
// FILTER
// =====================

function filterTransaksi(jenis) {
  filter = jenis;
  document.querySelectorAll(".chip[data-jenis]").forEach((c) => {
    c.classList.toggle("active", c.dataset.jenis === jenis);
  });
  tampilRiwayat();
}

function cariTransaksi() {
  kataCari = document.getElementById("cariTransaksi").value.toLowerCase().trim();
  tampilRiwayat();
}

// =====================
// STRUK / KWITANSI
// =====================

function buatTeksStruk(t) {
  let p = getPengaturan();
  return (
    `${p.namaPondok}\n${p.subJudul}\n` +
    `--------------------------------\n` +
    `Nama   : ${t.nama}\n` +
    `Jenis  : ${t.jenis === "setoran" ? "Setoran" : "Penarikan"}\n` +
    (t.kategori ? `Kategori: ${t.kategori}\n` : "") +
    `Nominal: ${formatRupiah(t.nominal)}\n` +
    `Saldo  : ${formatRupiah(t.saldo)}\n` +
    `Ket.   : ${t.keterangan || "-"}\n` +
    `Tanggal: ${t.tanggal}\n` +
    `--------------------------------\n` +
    `Terima kasih.`
  );
}

function cetakStruk(index) {
  let t = transaksi[index];
  if (!t) return;
  let p = getPengaturan();

  let jendela = window.open("", "_blank");
  jendela.document.write(`
    <html><head><title>Struk Transaksi</title>
    <link rel="stylesheet" href="style.css"></head>
    <body onload="window.print()">
    <div class="container">
      <div class="receipt">
        <h2>${p.namaPondok}</h2>
        <p class="center hint">${p.subJudul}</p>
        <div class="divider"></div>
        <div class="line"><span>Nama</span><b>${t.nama}</b></div>
        <div class="line"><span>Jenis</span><b>${t.jenis === "setoran" ? "Setoran" : "Penarikan"}</b></div>
        ${t.kategori ? `<div class="line"><span>Kategori</span><b>${t.kategori}</b></div>` : ""}
        <div class="line"><span>Nominal</span><b>${formatRupiah(t.nominal)}</b></div>
        <div class="line"><span>Saldo</span><b>${formatRupiah(t.saldo)}</b></div>
        <div class="line"><span>Keterangan</span><b>${t.keterangan || "-"}</b></div>
        <div class="divider"></div>
        <p class="center hint">${t.tanggal}</p>
        <p class="center hint">Terima kasih</p>
      </div>
    </div>
    </body></html>
  `);
  jendela.document.close();
}

function kirimStrukWA(index) {
  let t = transaksi[index];
  if (!t) return;
  let s = santri.find((x) => x.nama === t.nama);
  bukaWhatsApp(s ? s.wali : null, buatTeksStruk(t));
}

// =====================
// HAPUS
// =====================

function hapusTransaksi(index) {
  if (!confirm("Hapus transaksi ini?")) return;

  let t = transaksi[index];
  let s = santri.find((x) => x.nama == t.nama);

  if (s) {
    if (t.jenis == "setoran") s.saldo -= t.nominal;
    else s.saldo += t.nominal;
  }

  transaksi.splice(index, 1);
  simpanData();
  catatAktivitas("🗑️ Menghapus transaksi " + t.nama + " sebesar " + formatRupiah(t.nominal));
  tampilRiwayat();
}

// =====================
// EDIT
// =====================

function editTransaksi(index) {
  let t = transaksi[index];
  let baru = prompt("Nominal baru", t.nominal);
  if (baru == null) return;

  baru = angkaSaja(baru);
  if (baru <= 0) { alert("Nominal tidak valid"); return; }

  let s = santri.find((x) => x.nama == t.nama);
  if (s) {
    // kembalikan efek nominal lama, lalu terapkan nominal baru
    if (t.jenis == "setoran") s.saldo = (s.saldo || 0) - t.nominal + baru;
    else s.saldo = (s.saldo || 0) + t.nominal - baru;
    t.saldo = s.saldo;
  }

  t.nominal = baru;

  simpanData();
  catatAktivitas("✏️ Mengubah nominal transaksi " + t.nama + " menjadi " + formatRupiah(baru));
  tampilRiwayat();
}

// =====================
// SIMPAN DATA
// =====================

function simpanData() {
  localStorage.setItem("santri", JSON.stringify(santri));
  localStorage.setItem("transaksi", JSON.stringify(transaksi));
}
