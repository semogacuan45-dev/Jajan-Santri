let admin = JSON.parse(localStorage.getItem("admin"));

if (!admin) {
  admin = { username: "admin", password: "12345" };
  localStorage.setItem("admin", JSON.stringify(admin));
}

function login() {
  let user = document.getElementById("username").value.trim();
  let pass = document.getElementById("password").value;

  let data = JSON.parse(localStorage.getItem("admin"));

  if (user == data.username && pass == data.password) {
    localStorage.setItem("login", "true");
    localStorage.setItem("loginTerakhir", new Date().toISOString());

    let log = JSON.parse(localStorage.getItem("aktivitas") || "[]");
    log.unshift({ waktu: new Date().toLocaleString("id-ID"), teks: "🔓 Login sebagai " + user });
    if (log.length > 200) log = log.slice(0, 200);
    localStorage.setItem("aktivitas", JSON.stringify(log));

    window.location = "dashboard.html";
  } else {
    alert("Username atau password salah");
  }
}
