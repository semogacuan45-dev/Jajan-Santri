// ===============================
// DATA SANTRI
// ===============================

let santri = JSON.parse(localStorage.getItem("santri") || "[]");

window.onload = function () {
  tampilSantri();
  isiFilterKelas();
};

function simpan() {
  localStorage.setItem("santri", JSON.stringify(santri));
}

function resetForm() {
  document.getElementById("namaSantri").value = "";
  document.getElementById("kelasSantri").value = "";
  document.getElementById("kamarSantri").value = "";
  document.getElementById("hpWali").value = "";
  let foto = document.getElementById("fotoSantri");
  if (foto) foto.value = "";
}

function bacaFileSebagaiBase64(file) {
  return new Promise((resolve) => {
    if (!file) { resolve(null); return; }
    let reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

// ===============================
// TAMBAH SANTRI
// ===============================

async function tambahSantri() {
  let nama = document.getElementById("namaSantri").value.trim();
  let kelas = document.getElementById("kelasSantri").value.trim();
  let kamar = document.getElementById("kamarSantri").value.trim();
  let wali = document.getElementById("hpWali").value.trim();
  let fileFoto = document.getElementById("fotoSantri");

  if (nama == "") {
    alert("Nama santri harus diisi");
    return;
  }

  let ada = santri.some((s) => s.nama.toLowerCase() == nama.toLowerCase());
  if (ada) {
    alert("Nama santri sudah ada");
    return;
  }

  let foto = fileFoto && fileFoto.files[0] ? await bacaFileSebagaiBase64(fileFoto.files[0]) : null;

  santri.push({ nama, kelas, kamar, wali, saldo: 0, foto });
  santri.sort((a, b) => a.nama.localeCompare(b.nama));

  simpan();
  catatAktivitas("➕ Menambah data santri: " + nama);
  resetForm();
  tampilSantri();
  isiFilterKelas();
  tampilkanToast("Santri " + nama + " berhasil ditambahkan");
}

// ===============================
// IMPOR MASSAL CSV
// ===============================

function impanSantriCSV() {
  let fileInput = document.getElementById("fileCSVSantri");
  let file = fileInput && fileInput.files[0];
  if (!file) {
    alert("Pilih file CSV terlebih dahulu (format: nama,kelas,kamar,wali)");
    return;
  }

  let reader = new FileReader();
  reader.onload = (e) => {
    let baris = String(e.target.result).split(/\r?\n/).filter((b) => b.trim() != "");
    let ditambah = 0, dilewati = 0;

    baris.forEach((b) => {
      let kolom = b.split(",").map((k) => k.trim().replace(/^"|"$/g, ""));
      let [nama, kelas, kamar, wali] = kolom;
      if (!nama || nama.toLowerCase() === "nama") { dilewati++; return; }

      let ada = santri.some((s) => s.nama.toLowerCase() == nama.toLowerCase());
      if (ada) { dilewati++; return; }

      santri.push({ nama, kelas: kelas || "", kamar: kamar || "", wali: wali || "", saldo: 0, foto: null });
      ditambah++;
    });

    santri.sort((a, b) => a.nama.localeCompare(b.nama));
    simpan();
    catatAktivitas(`📥 Impor massal santri: ${ditambah} ditambahkan, ${dilewati} dilewati`);
    fileInput.value = "";
    tampilSantri();
    isiFilterKelas();
    alert(`Impor selesai.\nDitambahkan: ${ditambah}\nDilewati (duplikat/kosong): ${dilewati}`);
  };
  reader.readAsText(file);
}

// ===============================
// TAMPIL SANTRI
// ===============================

function inisial(nama) {
  return String(nama || "?").trim().split(/\s+/).slice(0, 2).map((k) => k[0]).join("").toUpperCase();
}

function tampilSantri(data = santri) {
  let html = "";
  let jumlah = document.getElementById("jumlahSantri");
  if (jumlah) jumlah.innerText = data.length;

  let batasRendah = getPengaturan().saldoMinimum;

  if (data.length === 0) {
    html = `<div class="empty"><span class="big">📭</span>Belum ada data santri.</div>`;
  }

  data.forEach((s) => {
    let index = santri.findIndex((x) => x.nama === s.nama);
    let rendah = (s.saldo || 0) < batasRendah;

    html += `
    <div class="entry">
      <div style="display:flex;gap:12px;align-items:center">
        <div class="avatar">${s.foto ? `<img src="${s.foto}">` : inisial(s.nama)}</div>
        <div style="flex:1">
          <b>${s.nama}</b> ${rendah ? '<span class="badge danger">Saldo rendah</span>' : ""}
          <div class="label">🏫 ${s.kelas || "-"} &nbsp;•&nbsp; 🛏️ ${s.kamar || "-"}</div>
        </div>
      </div>
      <hr>
      <div class="label">📱 Wali: ${s.wali || "-"}</div>
      <div class="row" style="margin-top:6px">
        <span class="label">Saldo</span>
        <span class="money plus">${formatRupiah(s.saldo || 0)}</span>
      </div>
      <div class="btn-row" style="margin-top:10px">
        <button class="btn secondary sm" onclick="lihatProfil(${index})">👁️ Profil</button>
        <button class="btn secondary sm" onclick="editSantri(${index})">✏️ Edit</button>
      </div>
      <div class="btn-row">
        <button class="btn gold sm" onclick="kirimInfoWali(${index})">📲 Info ke Wali</button>
        <button class="btn danger sm" onclick="hapusSantri(${index})">🗑️ Hapus</button>
      </div>
    </div>
    `;
  });

  document.getElementById("daftarSantri").innerHTML = html;
}

// ===============================
// KIRIM INFO SALDO KE WALI VIA WHATSAPP
// ===============================

function kirimInfoWali(index) {
  let s = santri[index];
  if (!s) return;
  let pesan =
    `Assalamu'alaikum, info saldo uang jajan santri:\n\n` +
    `Nama: ${s.nama}\n` +
    `Kelas: ${s.kelas || "-"}\n` +
    `Saldo saat ini: ${formatRupiah(s.saldo || 0)}\n\n` +
    `Terima kasih.`;
  bukaWhatsApp(s.wali, pesan);
}

// ===============================
// CARI & FILTER SANTRI
// ===============================

function cariSantri() {
  let kata = document.getElementById("cariNama").value.toLowerCase();
  let kelas = document.getElementById("filterKelas").value;

  let hasil = santri.filter((s) => {
    let cocokNama = s.nama.toLowerCase().includes(kata);
    let cocokKelas = kelas == "" || s.kelas == kelas;
    return cocokNama && cocokKelas;
  });

  tampilSantri(hasil);
}

function isiFilterKelas() {
  let select = document.getElementById("filterKelas");
  if (!select) return;

  let daftar = [];
  santri.forEach((s) => {
    if (s.kelas && !daftar.includes(s.kelas)) daftar.push(s.kelas);
  });
  daftar.sort();

  select.innerHTML = '<option value="">Semua Kelas</option>';
  daftar.forEach((k) => {
    select.innerHTML += `<option value="${k}">${k}</option>`;
  });
}

// ===============================
// LIHAT PROFIL
// ===============================

function lihatProfil(index) {
  localStorage.setItem("lihatSantri", index);
  window.location.href = "profil-santri.html";
}

// ===============================
// EDIT SANTRI
// ===============================

function editSantri(index) {
  let s = santri[index];
  if (!s) return;
  let namaLama = s.nama;

  let nama = prompt("Nama Santri", s.nama);
  if (nama === null) return;
  nama = nama.trim();
  if (nama == "") { alert("Nama tidak boleh kosong"); return; }

  let cek = santri.some((x, i) => i != index && x.nama.toLowerCase() == nama.toLowerCase());
  if (cek) { alert("Nama sudah digunakan"); return; }

  let kelas = prompt("Kelas", s.kelas || "");
  if (kelas === null) return;
  let kamar = prompt("Kamar", s.kamar || "");
  if (kamar === null) return;
  let wali = prompt("No HP Wali", s.wali || "");
  if (wali === null) return;

  s.nama = nama.trim();
  s.kelas = kelas.trim();
  s.kamar = kamar.trim();
  s.wali = wali.trim();

  let transaksi = JSON.parse(localStorage.getItem("transaksi") || "[]");
  transaksi.forEach((t) => { if (t.nama === namaLama) t.nama = s.nama; });
  localStorage.setItem("transaksi", JSON.stringify(transaksi));

  santri.sort((a, b) => a.nama.localeCompare(b.nama));

  simpan();
  catatAktivitas("✏️ Mengubah data santri: " + namaLama + " → " + s.nama);
  tampilSantri();
  isiFilterKelas();
}

// ===============================
// HAPUS SANTRI
// ===============================

function hapusSantri(index) {
  let s = santri[index];
  if (!s) return;

  let transaksi = JSON.parse(localStorage.getItem("transaksi") || "[]");
  let ada = transaksi.some((t) => t.nama === s.nama);

  if (ada) {
    alert("Santri memiliki transaksi sehingga tidak dapat dihapus.");
    return;
  }

  if (!confirm("Hapus santri " + s.nama + " ?")) return;

  santri.splice(index, 1);

  simpan();
  catatAktivitas("🗑️ Menghapus data santri: " + s.nama);
  tampilSantri();
  isiFilterKelas();
}
