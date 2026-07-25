let santri = JSON.parse(localStorage.getItem("santri")) || [];
let transaksi = JSON.parse(localStorage.getItem("transaksi")) || [];

hitungDashboard();
tampilSaldoRendah();
gambarGrafik7Hari();

function hitungDashboard(){

  let totalSaldo = 0;
  let totalSetoran = 0;
  let totalPenarikan = 0;

  santri.forEach(s=>{
    totalSaldo += s.saldo || 0;
  });

  let hariIni = new Date().toLocaleDateString("id-ID");
  let transaksiHariIni = 0;

  transaksi.forEach(t=>{
    if(t.jenis=="setoran"){
      totalSetoran += Number(t.nominal)||0;
    }else{
      totalPenarikan += Number(t.nominal)||0;
    }
    if(String(t.tanggal||"").indexOf(hariIni) === 0){
      transaksiHariIni++;
    }
  });

  document.getElementById("totalSaldo").innerHTML = formatRupiah(totalSaldo);
  document.getElementById("jumlahSantri").innerHTML = santri.length;
  document.getElementById("totalSetoran").innerHTML = formatRupiah(totalSetoran);
  document.getElementById("totalPenarikan").innerHTML = formatRupiah(totalPenarikan);

  let elHariIni = document.getElementById("transaksiHariIni");
  if(elHariIni) elHariIni.innerHTML = transaksiHariIni;
}

function tampilSaldoRendah(){
  let target = document.getElementById("bannerSaldoRendah");
  if(!target) return;

  let rendah = daftarSaldoRendah();
  if(rendah.length === 0){
    target.innerHTML = "";
    return;
  }

  let nama = rendah.slice(0,3).map(s=>s.nama).join(", ");
  let sisa = rendah.length > 3 ? ` dan ${rendah.length - 3} lainnya` : "";

  target.innerHTML = `
    <div class="banner danger">
      ⚠️ <span><b>${rendah.length} santri</b> saldonya di bawah batas minimum: ${nama}${sisa}.
      <a href="santri.html">Lihat data santri</a></span>
    </div>
  `;
}

function gambarGrafik7Hari(){
  let wrap = document.getElementById("grafik7Hari");
  if(!wrap) return;

  let hariLabel = [];
  let setoranPerHari = [];
  let penarikanPerHari = [];

  for(let i=6;i>=0;i--){
    let d = new Date();
    d.setDate(d.getDate()-i);
    let key = d.toLocaleDateString("id-ID");
    hariLabel.push(d.toLocaleDateString("id-ID",{weekday:"short"}));

    let s = 0, p = 0;
    transaksi.forEach(t=>{
      if(String(t.tanggal||"").indexOf(key) === 0){
        if(t.jenis==="setoran") s += Number(t.nominal)||0;
        else p += Number(t.nominal)||0;
      }
    });
    setoranPerHari.push(s);
    penarikanPerHari.push(p);
  }

  let maks = Math.max(1, ...setoranPerHari, ...penarikanPerHari);
  let lebar = 320, tinggi = 130, lebarGrup = lebar/7;

  let svg = `<svg class="chart-wrap" viewBox="0 0 ${lebar} ${tinggi+22}" xmlns="http://www.w3.org/2000/svg" width="100%">`;

  for(let i=0;i<7;i++){
    let x = i*lebarGrup;
    let hS = (setoranPerHari[i]/maks) * tinggi;
    let hP = (penarikanPerHari[i]/maks) * tinggi;
    let barW = lebarGrup/2 - 4;

    svg += `<rect x="${x+4}" y="${tinggi-hS}" width="${barW}" height="${hS}" rx="2" fill="var(--primary)"></rect>`;
    svg += `<rect x="${x+4+barW+2}" y="${tinggi-hP}" width="${barW}" height="${hP}" rx="2" fill="var(--danger)"></rect>`;
    svg += `<text x="${x+lebarGrup/2}" y="${tinggi+16}" text-anchor="middle" class="chart-bar-label">${hariLabel[i]}</text>`;
  }

  svg += `</svg>`;
  wrap.innerHTML = svg;
}
