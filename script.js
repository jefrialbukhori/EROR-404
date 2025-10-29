// === SkyFly Pro - CRUD + Payment Sederhana ===

const q = (s) => document.querySelector(s);
const lsKey = "skyfly_orders";
let editingId = null;

// ====== Navigasi ======
function showPage(id) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  q(`#${id}`).classList.add("active");
  if (id === "riwayatPage") renderRiwayat();
  if (id === "pesanPage") updateHarga();
}

// ====== Inisialisasi ======
document.addEventListener("DOMContentLoaded", () => {
  q("#formPemesanan").addEventListener("submit", saveOrder);
  q("#themeToggle").addEventListener("click", toggleTheme);
  ["maskapai", "kelas", "jumlah"].forEach(id => q(`#${id}`).addEventListener("change", updateHarga));
  showPage("homePage");
});

// ====== Tema ======
function toggleTheme() {
  document.body.classList.toggle("dark");
  q("#themeToggle").textContent = document.body.classList.contains("dark") ? "Light" : "Dark";
}

// ====== CRUD ======
function saveOrder(e) {
  e.preventDefault();
  const data = {
    id: editingId || Date.now(),
    nama: q("#nama").value,
    asal: q("#asal").value,
    tujuan: q("#tujuan").value,
    tanggal: q("#tanggal").value,
    jumlah: q("#jumlah").value,
    maskapai: q("#maskapai").value,
    kelas: q("#kelas").value,
    total: hitungTotal(),
    paid: false
  };

  let arr = JSON.parse(localStorage.getItem(lsKey) || "[]");
  if (editingId) {
    arr = arr.map(o => o.id === editingId ? data : o);
    alert("Data diperbarui!");
  } else {
    arr.push(data);
    alert("Pesanan disimpan!");
  }
  localStorage.setItem(lsKey, JSON.stringify(arr));

  editingId = null;
  q("#formPemesanan").reset();
  q("#totalHarga").textContent = "Rp0";
  showPage("riwayatPage");
}

function renderRiwayat() {
  const container = q("#riwayatContainer");
  const arr = JSON.parse(localStorage.getItem(lsKey) || "[]").reverse();
  if (!arr.length) {
    container.innerHTML = `<div class="p-4 bg-white rounded-xl border">Belum ada data.</div>`;
    return;
  }
  container.innerHTML = arr.map(o => `
    <div class="p-4 bg-white rounded-xl border flex justify-between items-start">
      <div>
        <div class="text-lg font-bold">${o.nama}</div>
        <div class="text-sm text-gray-600">${o.asal} → ${o.tujuan} | ${o.kelas} | ${o.maskapai}</div>
        <div class="text-sm text-green-700 font-semibold mt-1">${o.total}</div>
        <div class="text-xs mt-1">${o.paid ? "✅ Lunas" : "❌ Belum Bayar"}</div>
      </div>
      <div class="flex gap-2">
        ${!o.paid ? `<button class="btn-primary-lg" onclick="openPayment(${o.id})">Bayar</button>` : ""}
        <button class="btn-outline" onclick="editOrder(${o.id})">Edit</button>
        <button class="btn-outline" onclick="deleteOrder(${o.id})">Hapus</button>
      </div>
    </div>
  `).join("");
}

function editOrder(id) {
  const arr = JSON.parse(localStorage.getItem(lsKey) || "[]");
  const o = arr.find(x => x.id === id);
  if (!o) return;
  editingId = id;
  q("#nama").value = o.nama;
  q("#asal").value = o.asal;
  q("#tujuan").value = o.tujuan;
  q("#tanggal").value = o.tanggal;
  q("#jumlah").value = o.jumlah;
  q("#maskapai").value = o.maskapai;
  q("#kelas").value = o.kelas;
  updateHarga();
  showPage("pesanPage");
}

function deleteOrder(id) {
  if (!confirm("Yakin ingin menghapus pesanan ini?")) return;
  let arr = JSON.parse(localStorage.getItem(lsKey) || "[]");
  arr = arr.filter(o => o.id !== id);
  localStorage.setItem(lsKey, JSON.stringify(arr));
  renderRiwayat();
  alert("Pesanan dihapus!");
}

// ====== Payment ======
function openPayment(id) {
  const arr = JSON.parse(localStorage.getItem(lsKey) || "[]");
  const order = arr.find(o => o.id === id);
  if (!order) return alert("Data tidak ditemukan.");

  const confirmPay = confirm(
    `Konfirmasi Pembayaran:\n\nNama: ${order.nama}\nMaskapai: ${order.maskapai}\nKelas: ${order.kelas}\nTotal: ${order.total}\n\nTekan OK untuk simulasikan pembayaran.`
  );
  if (confirmPay) {
    order.paid = true;
    localStorage.setItem(lsKey, JSON.stringify(arr));
    alert("Pembayaran berhasil (simulasi)!");
    renderRiwayat();
  }
}

// ====== Harga Otomatis ======
function hitungTotal() {
  const maskapai = q("#maskapai");
  const kelas = q("#kelas");
  const base = +maskapai.selectedOptions[0].dataset.harga || 0;
  const mult = +kelas.selectedOptions[0].dataset.multiplier || 1;
  const jml = +q("#jumlah").value || 1;
  return "Rp" + (base * mult * jml).toLocaleString("id-ID");
}
function updateHarga() {
  q("#totalHarga").textContent = hitungTotal();
}
