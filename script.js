/* ==========================================================
   Dheju Yuhuu - Kasir & Stok
   Data disimpan di localStorage browser.
   Batas maksimal barang: 15 jenis.
   ========================================================== */

const MAX_BARANG = 15;
const NAMA_TOKO = "Dheju Yuhuu";
const ALAMAT_TOKO = "Jl. Contoh No. 12, Jakarta";
const AKUN = { username: "admin", password: "admin123" };
const KEY = { barang: "raksa_barang", trx: "raksa_trx", sesi: "raksa_sesi" };

/* ---------- Helper ---------- */
const $ = (id) => document.getElementById(id);
const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");
const waktu = (iso) =>
  new Date(iso).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- FOTO PRODUK ---------- */
const fotoPlaceholder = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='180' viewBox='0 0 240 180'%3E%3Crect width='240' height='180' fill='%23eeeeea'/%3E%3Cpath d='M85 65h70l15 90H70z' fill='%23cfcfc9'/%3E%3Cpath d='M100 65q20 25 40 0' fill='none' stroke='%23999' stroke-width='6'/%3E%3Ctext x='120' y='165' text-anchor='middle' font-family='Arial' font-size='12' fill='%23666'%3EFoto produk%3C/text%3E%3C/svg%3E";

let fotoTerpilih = "";

function gambarProduk(foto, kelas = "foto-produk") {
  const src = foto || fotoPlaceholder;
  return `<img class="${kelas}" src="${src}" alt="Foto produk" loading="lazy">`;
}

function kompresFoto(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      return reject(new Error("Pilih file gambar yang valid."));
    }

    if (file.size > 2 * 1024 * 1024) {
      return reject(new Error("Ukuran foto maksimal 2 MB."));
    }

    const reader = new FileReader();

    reader.onerror = () => reject(new Error("Foto gagal dibaca."));

    reader.onload = () => {
      const img = new Image();

      img.onerror = () => reject(new Error("File gambar tidak dapat dibuka."));

      img.onload = () => {
        const max = 900;
        const scale = Math.min(1, max / Math.max(img.width, img.height));

        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));

        canvas.getContext("2d").drawImage(
          img, 0, 0, canvas.width, canvas.height
        );

        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };

      img.src = reader.result;
    };

    reader.readAsDataURL(file);
  });
}

/* ---------- Penyimpanan ---------- */
function baca(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v ?? fallback;
  } catch (e) {
    return fallback;
  }
}

function simpan(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {
    toast("Gagal menyimpan data");
  }
}

let toastTimer;

function toast(pesan) {
  const t = $("toast");
  t.textContent = pesan;
  t.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    t.classList.remove("show");
  }, 2200);
}

/* ---------- Data awal ---------- */
function seed() {
  if (localStorage.getItem(KEY.barang) !== null) return;

  simpan(KEY.barang, [
    { id: 1, kode: "BJ-001", nama: "Kaos Oversize Dheju Hitam", kategori: "Kaos", ukuran: "M, L, XL", harga: 89000, stok: 24 },
    { id: 2, kode: "BJ-002", nama: "Kaos Boxy Putih Polos", kategori: "Kaos", ukuran: "S, M, L", harga: 79000, stok: 30 },
    { id: 3, kode: "BJ-003", nama: "Hoodie Zipper Abu", kategori: "Hoodie", ukuran: "M, L, XL", harga: 189000, stok: 12 },
    { id: 4, kode: "BJ-004", nama: "Jaket Coach Navy", kategori: "Jaket", ukuran: "L, XL", harga: 229000, stok: 8 },
    { id: 5, kode: "BJ-005", nama: "Kemeja Flannel Kotak", kategori: "Kemeja", ukuran: "M, L", harga: 149000, stok: 15 },
    { id: 6, kode: "BJ-006", nama: "Celana Cargo Olive", kategori: "Celana", ukuran: "30, 32, 34", harga: 175000, stok: 4 },
    { id: 7, kode: "BJ-007", nama: "Topi Trucker Dheju", kategori: "Topi", ukuran: "All size", harga: 59000, stok: 20 },
    { id: 8, kode: "BJ-008", nama: "Tote Bag Kanvas", kategori: "Aksesoris", ukuran: "All size", harga: 45000, stok: 3 },
  ]);

  simpan(KEY.trx, []);
}

const getBarang = () => baca(KEY.barang, []);
const getTrx = () => baca(KEY.trx, []);

/* ---------- Login ---------- */
function tampilkanApp() {
  $("loginView").hidden = true;
  $("appView").hidden = false;
  gantiHalaman("dashboard");
}

$("loginForm").addEventListener("submit", (e) => {
  e.preventDefault();

  const u = $("username").value.trim();
  const p = $("password").value;

  if (u === AKUN.username && p === AKUN.password) {
    sessionStorage.setItem(KEY.sesi, "1");
    $("loginError").textContent = "";
    $("loginForm").reset();
    tampilkanApp();
  } else {
    $("loginError").textContent = "Username atau password salah.";
  }
});

$("logoutBtn").addEventListener("click", () => {
  sessionStorage.removeItem(KEY.sesi);
  $("appView").hidden = true;
  $("loginView").hidden = false;
});

/* ---------- Navigasi ---------- */
function gantiHalaman(nama) {
  document.querySelectorAll(".page").forEach((p) => {
    p.hidden = p.id !== "page-" + nama;
  });

  document.querySelectorAll("#nav button").forEach((b) => {
    b.classList.toggle("active", b.dataset.page === nama);
  });

  if (nama === "dashboard") renderDashboard();
  if (nama === "barang") renderBarang();
  if (nama === "transaksi") renderTransaksi();
  if (nama === "laporan") renderLaporan();

  window.scrollTo(0, 0);
}

$("nav").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b) gantiHalaman(b.dataset.page);
});

/* ---------- Dashboard ---------- */
function renderDashboard() {
  const barang = getBarang();
  const trx = getTrx();
  const hariIni = new Date().toDateString();

  const trxHariIni = trx.filter(
    (t) => new Date(t.tanggal).toDateString() === hariIni
  );

  $("today").textContent = new Date().toLocaleDateString(
    "id-ID", { dateStyle: "full" }
  );

  $("stBarang").textContent = barang.length;
  $("stStok").textContent = barang.reduce((a, b) => a + b.stok, 0);
  $("stNilai").textContent = rupiah(
    barang.reduce((a, b) => a + b.stok * b.harga, 0)
  );

  $("stHariIni").textContent = rupiah(
    trxHariIni.reduce((a, t) => a + t.total, 0)
  );

  $("stTrxHariIni").textContent = trxHariIni.length + " transaksi";

  const low = barang
    .filter((b) => b.stok <= 5)
    .sort((a, b) => a.stok - b.stok);

  $("lowStock").innerHTML = low.length
    ? `<table>
        <thead>
          <tr><th>Barang</th><th>Ukuran</th><th class="num">Sisa stok</th></tr>
        </thead>
        <tbody>
          ${low.map((b) => `
            <tr>
              <td>${esc(b.nama)}</td>
              <td>${esc(b.ukuran)}</td>
              <td class="num low">${b.stok}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>`
    : `<p class="empty">Semua stok aman.</p>`;
}

/* ---------- Data barang (CRUD) ---------- */
function renderBarang() {
  const q = $("cariBarang").value.trim().toLowerCase();
  const semua = getBarang();

  const data = semua.filter(
    (b) => b.nama.toLowerCase().includes(q) ||
           b.kode.toLowerCase().includes(q)
  );

  $("kuota").textContent = semua.length + " / " + MAX_BARANG;
  $("tambahBtn").disabled = semua.length >= MAX_BARANG;

  $("tambahBtn").title = semua.length >= MAX_BARANG
    ? "Batas 15 barang sudah tercapai" : "";

  $("barangBody").innerHTML = data.length
    ? data.map((b) => `
      <tr>
        <td>${gambarProduk(b.foto, "foto-tabel")}</td>
        <td>${esc(b.kode)}</td>
        <td><b>${esc(b.nama)}</b></td>
        <td>${esc(b.kategori)}</td>
        <td>${esc(b.ukuran)}</td>
        <td class="num">${rupiah(b.harga)}</td>
        <td class="num ${b.stok <= 5 ? "low" : ""}">${b.stok}</td>
        <td class="no-print">
          <button class="btn sm" onclick="editBarang(${b.id})">Ubah</button>
          <button class="btn sm danger" onclick="hapusBarang(${b.id})">Hapus</button>
        </td>
      </tr>
    `).join("")
    : `<tr><td colspan="8" class="empty">Belum ada barang yang cocok.</td></tr>`;
}

$("cariBarang").addEventListener("input", renderBarang);

function kodeBerikutnya(barang) {
  let n = 1;
  const dipakai = new Set(barang.map((b) => b.kode));

  while (dipakai.has("BJ-" + String(n).padStart(3, "0"))) n++;

  return "BJ-" + String(n).padStart(3, "0");
}

/* ---------- Tambah barang ---------- */
$("tambahBtn").addEventListener("click", () => {
  if (getBarang().length >= MAX_BARANG) {
    toast("Maksimal " + MAX_BARANG + " barang");
    return;
  }

  $("barangForm").reset();
  $("fId").value = "";

  fotoTerpilih = "";
  $("fFoto").value = "";

  tampilkanPreviewFoto();

  $("formError").textContent = "";
  $("dialogTitle").textContent = "Tambah barang";
  $("barangDialog").showModal();
});

/* ---------- Edit barang ---------- */
window.editBarang = function (id) {
  const b = getBarang().find((x) => x.id === id);
  if (!b) return;

  $("fId").value = b.id;
  $("fNama").value = b.nama;
  $("fKategori").value = b.kategori;
  $("fUkuran").value = b.ukuran;
  $("fHarga").value = b.harga;
  $("fStok").value = b.stok;

  fotoTerpilih = b.foto || "";
  $("fFoto").value = "";

  tampilkanPreviewFoto();

  $("formError").textContent = "";
  $("dialogTitle").textContent = "Ubah barang";
  $("barangDialog").showModal();
};

/* ---------- Hapus barang ---------- */
window.hapusBarang = function (id) {
  const b = getBarang().find((x) => x.id === id);

  if (!b || !confirm('Hapus "' + b.nama + '" dari daftar barang?')) {
    return;
  }

  simpan(
    KEY.barang,
    getBarang().filter((x) => x.id !== id)
  );

  renderBarang();
  toast("Barang dihapus");
};

$("batalBtn").addEventListener("click", () => {
  $("barangDialog").close();
});

/* ---------- Preview foto ---------- */
function tampilkanPreviewFoto() {
  const wrap = $("fotoPreviewWrap");

  if (fotoTerpilih) {
    $("fotoPreview").src = fotoTerpilih;
    wrap.hidden = false;
  } else {
    $("fotoPreview").removeAttribute("src");
    wrap.hidden = true;
  }
}

/* ---------- Upload foto ---------- */
$("fFoto").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  try {
    fotoTerpilih = await kompresFoto(file);
    tampilkanPreviewFoto();
    $("formError").textContent = "";
  } catch (err) {
    e.target.value = "";
    $("formError").textContent = err.message;
  }
});

/* ---------- Hapus foto ---------- */
$("hapusFotoBtn").addEventListener("click", () => {
  fotoTerpilih = "";
  $("fFoto").value = "";
  tampilkanPreviewFoto();
});

/* ---------- Simpan barang ---------- */
$("barangForm").addEventListener("submit", (e) => {
  e.preventDefault();

  const barang = getBarang();
  const id = $("fId").value ? Number($("fId").value) : null;
  const nama = $("fNama").value.trim();
  const harga = Number($("fHarga").value);
  const stok = Number($("fStok").value);

  if (!nama) {
    return ($("formError").textContent = "Nama barang wajib diisi.");
  }

  if (!(harga > 0)) {
    return ($("formError").textContent = "Harga harus lebih dari 0.");
  }

  if (!(stok >= 0) || !Number.isInteger(stok)) {
    return ($("formError").textContent = "Stok harus berupa angka bulat.");
  }

  const isi = {
    nama,
    kategori: $("fKategori").value,
    ukuran: $("fUkuran").value.trim(),
    harga,
    stok,
    foto: fotoTerpilih
  };

  if (id) {
    const i = barang.findIndex((b) => b.id === id);
    barang[i] = { ...barang[i], ...isi };
    toast("Barang diperbarui");
  } else {
    if (barang.length >= MAX_BARANG) {
      return ($("formError").textContent =
        "Batas maksimal 15 barang sudah tercapai.");
    }

    const idBaru = barang.reduce(
      (m, b) => Math.max(m, b.id), 0
    ) + 1;

    barang.push({
      id: idBaru,
      kode: kodeBerikutnya(barang),
      ...isi
    });

    toast("Barang ditambahkan");
  }

  simpan(KEY.barang, barang);
  $("barangDialog").close();
  renderBarang();
});

/* ---------- Transaksi ---------- */
let keranjang = [];

function renderTransaksi() {
  const barang = getBarang();

  $("katalog").innerHTML = barang.length
    ? barang.map((b) => `
      <button class="item"
        ${b.stok < 1 ? "disabled" : ""}
        onclick="tambahKeranjang(${b.id})">

        ${gambarProduk(b.foto, "foto-katalog")}

        <span class="tag">${esc(b.kategori)}</span>
        <span class="nm">${esc(b.nama)}</span>
        <span class="st">Ukuran ${esc(b.ukuran)}</span>
        <span class="pr">${rupiah(b.harga)}</span>
        <span class="st">
          ${b.stok < 1 ? "Stok habis" : "Stok " + b.stok}
        </span>
      </button>
    `).join("")
    : `<p class="empty">Belum ada barang. Tambahkan di menu Data barang.</p>`;

  renderKeranjang();
}

window.tambahKeranjang = function (id) {
  const b = getBarang().find((x) => x.id === id);
  if (!b) return;

  const baris = keranjang.find((k) => k.id === id);
  const sekarang = baris ? baris.qty : 0;

  if (sekarang + 1 > b.stok) {
    return toast("Stok " + b.nama + " tidak cukup");
  }

  if (baris) baris.qty++;
  else keranjang.push({ id, qty: 1 });

  renderKeranjang();
};

window.ubahQty = function (id, delta) {
  const baris = keranjang.find((k) => k.id === id);
  const b = getBarang().find((x) => x.id === id);

  if (!baris || !b) return;

  const baru = baris.qty + delta;

  if (baru > b.stok) {
    return toast("Stok " + b.nama + " tidak cukup");
  }

  if (baru < 1) {
    keranjang = keranjang.filter((k) => k.id !== id);
  } else {
    baris.qty = baru;
  }

  renderKeranjang();
};

function totalKeranjang() {
  const barang = getBarang();

  return keranjang.reduce((sum, k) => {
    const b = barang.find((x) => x.id === k.id);
    return sum + (b ? b.harga * k.qty : 0);
  }, 0);
}

function renderKeranjang() {
  const barang = getBarang();

  $("cartList").innerHTML = keranjang.length
    ? keranjang.map((k) => {
        const b = barang.find((x) => x.id === k.id);
        if (!b) return "";

        return `
          <div class="cart-row">
            <span class="nm">${esc(b.nama)}</span>
            <span class="sub">${rupiah(b.harga * k.qty)}</span>
            <div class="qty">
              <button onclick="ubahQty(${b.id}, -1)" aria-label="Kurangi">-</button>
              <span>${k.qty}</span>
              <button onclick="ubahQty(${b.id}, 1)" aria-label="Tambah">+</button>
            </div>
            <span class="muted">${rupiah(b.harga)}</span>
          </div>
        `;
      }).join("")
    : `<p class="empty">Keranjang kosong. Pilih barang di sebelah kiri.</p>`;

  $("cartTotal").textContent = rupiah(totalKeranjang());
  hitungKembali();
}

function hitungKembali() {
  const kembali = Number($("bayar").value || 0) - totalKeranjang();
  $("kembali").textContent = rupiah(kembali > 0 ? kembali : 0);
}

$("bayar").addEventListener("input", hitungKembali);

$("kosongkanBtn").addEventListener("click", () => {
  keranjang = [];
  $("bayar").value = "";
  $("trxError").textContent = "";
  renderKeranjang();
});

/* ---------- Proses pembayaran ---------- */
$("bayarBtn").addEventListener("click", () => {
  const err = $("trxError");
  err.textContent = "";

  if (!keranjang.length) {
    return (err.textContent = "Keranjang masih kosong.");
  }

  const total = totalKeranjang();
  const bayar = Number($("bayar").value || 0);

  if (bayar < total) {
    return (err.textContent =
      "Uang diterima kurang dari total belanja.");
  }

  const barang = getBarang();
  const items = [];

  for (const k of keranjang) {
    const b = barang.find((x) => x.id === k.id);

    if (!b || k.qty > b.stok) {
      return (err.textContent =
        "Stok salah satu barang sudah berubah. Cek keranjang lagi.");
    }

    items.push({
      kode: b.kode,
      nama: b.nama,
      ukuran: b.ukuran,
      harga: b.harga,
      qty: k.qty
    });
  }

  keranjang.forEach((k) => {
    barang.find((x) => x.id === k.id).stok -= k.qty;
  });

  simpan(KEY.barang, barang);

  const daftar = getTrx();

  const trx = {
    no: "TRX-" +
      new Date().toISOString().slice(0, 10).replace(/-/g, "") +
      "-" + String(daftar.length + 1).padStart(3, "0"),

    tanggal: new Date().toISOString(),
    items,
    total,
    bayar,
    kembali: bayar - total
  };

  daftar.push(trx);
  simpan(KEY.trx, daftar);

  keranjang = [];
  $("bayar").value = "";

  renderTransaksi();
  toast("Transaksi " + trx.no + " tersimpan");
  cetakStruk(trx.no);
});

/* ---------- Laporan ---------- */
function renderLaporan() {
  const trx = getTrx().slice().reverse();

  $("lpTrx").textContent = trx.length;
  $("lpOmzet").textContent = rupiah(
    trx.reduce((a, t) => a + t.total, 0)
  );

  $("laporanBody").innerHTML = trx.length
    ? trx.map((t) => `
      <tr>
        <td><b>${esc(t.no)}</b></td>
        <td>${waktu(t.tanggal)}</td>
        <td>${t.items.map(
          (i) => esc(i.nama) + " x" + i.qty
        ).join("<br>")}</td>
        <td class="num">${rupiah(t.total)}</td>
        <td class="no-print">
          <button class="btn sm" onclick="cetakStruk('${esc(t.no)}')">
            Cetak struk
          </button>
        </td>
      </tr>
    `).join("")
    : `<tr><td colspan="5" class="empty">Belum ada transaksi.</td></tr>`;
}

$("hapusRiwayatBtn").addEventListener("click", () => {
  if (!getTrx().length) return toast("Riwayat masih kosong");

  if (!confirm(
    "Hapus seluruh riwayat transaksi? Stok barang tidak akan dikembalikan."
  )) return;

  simpan(KEY.trx, []);
  renderLaporan();
  toast("Riwayat dihapus");
});

/* ---------- Cetak ---------- */
function cetak(html) {
  const area = $("printArea");
  area.innerHTML = html;
  window.print();
}

window.addEventListener("afterprint", () => {
  $("printArea").innerHTML = "";
});

window.cetakStruk = function (no) {
  const t = getTrx().find((x) => x.no === no);
  if (!t) return toast("Transaksi tidak ditemukan");

  cetak(`
    <div class="struk">
      <h1>${esc(NAMA_TOKO)}</h1>
      <p class="c">${esc(ALAMAT_TOKO)}</p>
      <hr>

      <div class="ln"><span>No</span><span>${esc(t.no)}</span></div>
      <div class="ln"><span>Waktu</span><span>${waktu(t.tanggal)}</span></div>
      <div class="ln"><span>Kasir</span><span>${AKUN.username}</span></div>

      <hr>

      ${t.items.map((i) => `
        <div>${esc(i.nama)}</div>
        <div class="ln">
          <span>${i.qty} x ${rupiah(i.harga)}</span>
          <span>${rupiah(i.qty * i.harga)}</span>
        </div>
      `).join("")}

      <hr>

      <div class="ln b"><span>TOTAL</span><span>${rupiah(t.total)}</span></div>
      <div class="ln"><span>Bayar</span><span>${rupiah(t.bayar)}</span></div>
      <div class="ln"><span>Kembali</span><span>${rupiah(t.kembali)}</span></div>

      <hr>
      <p class="c">Terima kasih sudah belanja!</p>
    </div>
  `);
};

$("cetakBarangBtn").addEventListener("click", () => {
  const barang = getBarang();

  if (!barang.length) {
    return toast("Belum ada barang untuk dicetak");
  }

  cetak(`
    <div class="doc">
      <h1>Daftar Barang - ${esc(NAMA_TOKO)}</h1>
      <p class="sub">Dicetak ${waktu(new Date().toISOString())}</p>

      <table>
        <thead>
          <tr>
            <th>Kode</th><th>Nama</th><th>Kategori</th>
            <th>Ukuran</th><th>Harga</th><th>Stok</th>
          </tr>
        </thead>
        <tbody>
          ${barang.map((b) => `
            <tr>
              <td>${esc(b.kode)}</td>
              <td>${esc(b.nama)}</td>
              <td>${esc(b.kategori)}</td>
              <td>${esc(b.ukuran)}</td>
              <td>${rupiah(b.harga)}</td>
              <td>${b.stok}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <p class="sum">
        Total stok: ${barang.reduce((a, b) => a + b.stok, 0)} pcs
      </p>
    </div>
  `);
});

$("cetakLaporanBtn").addEventListener("click", () => {
  const trx = getTrx();

  if (!trx.length) {
    return toast("Belum ada transaksi untuk dicetak");
  }

  cetak(`
    <div class="doc">
      <h1>Laporan Penjualan - ${esc(NAMA_TOKO)}</h1>
      <p class="sub">Dicetak ${waktu(new Date().toISOString())}</p>

      <table>
        <thead>
          <tr>
            <th>No. transaksi</th><th>Waktu</th>
            <th>Barang</th><th>Total</th>
          </tr>
        </thead>
        <tbody>
          ${trx.map((t) => `
            <tr>
              <td>${esc(t.no)}</td>
              <td>${waktu(t.tanggal)}</td>
              <td>${t.items.map(
                (i) => esc(i.nama) + " x" + i.qty
              ).join("<br>")}</td>
              <td>${rupiah(t.total)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <p class="sum">
        Total omzet: ${rupiah(trx.reduce((a, t) => a + t.total, 0))}
        (${trx.length} transaksi)
      </p>
    </div>
  `);
});

/* ---------- Mulai ---------- */
seed();

if (sessionStorage.getItem(KEY.sesi) === "1") {
  tampilkanApp();
}
