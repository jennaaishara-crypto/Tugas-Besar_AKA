// ===== DATA =====
let DATA_TERURUT = [];

// Parser CSV mandiri (menangani koma di dalam tanda kutip)
function parseCSV(teks) {
  const baris = [];
  let kolom = [];
  let sel = "";
  let dalamKutip = false;

  for (let i = 0; i < teks.length; i++) {
    const c = teks[i];

    if (dalamKutip) {
      if (c === '"') {
        if (teks[i + 1] === '"') { sel += '"'; i++; }
        else dalamKutip = false;
      } else {
        sel += c;
      }
    } else if (c === '"') {
      dalamKutip = true;
    } else if (c === ",") {
      kolom.push(sel); sel = "";
    } else if (c === "\n") {
      kolom.push(sel); baris.push(kolom);
      kolom = []; sel = "";
    } else if (c !== "\r") {
      sel += c;
    }
  }
  if (sel !== "" || kolom.length > 0) { kolom.push(sel); baris.push(kolom); }
  return baris;
}

// Ambil kolom "title", bersihkan, buang duplikat, lalu urutkan SEKALI
function muatData(teks) {
  const baris = parseCSV(teks);
  if (baris.length < 2) throw new Error("File CSV kosong atau tidak valid.");

  const header = baris[0].map(h => h.replace(/^\uFEFF/, "").trim().toLowerCase());
  const idx = header.indexOf("title");
  if (idx === -1) throw new Error("Kolom 'title' tidak ditemukan di CSV.");

  const unik = new Set();
  for (let i = 1; i < baris.length; i++) {
    const judul = (baris[i][idx] || "").trim();
    if (judul === "") continue;
    if (/[^\x00-\x7F]/.test(judul)) continue;
    unik.add(judul);
  }

  DATA_TERURUT = Array.from(unik).sort();
  return DATA_TERURUT.length;
}

// ===== DEMO PENCARIAN LANGSUNG =====

// Ambil satu judul acak dari dataset untuk mempermudah demo
function ambilContohJudul() {
  if (DATA_TERURUT.length === 0) return "";
  const idxAcak = Math.floor(Math.random() * DATA_TERURUT.length);
  return DATA_TERURUT[idxAcak];
}

// Cari satu judul berita beserta jumlah perbandingan (langkah) untuk tampilan demo
function cariBeritaDemo(target, mode) {
  const hasil = mode === "iteratif"
    ? hitungLangkahIteratif(DATA_TERURUT, target)
    : hitungLangkahRekursif(DATA_TERURUT, target, 0, DATA_TERURUT.length - 1, 0);
  return { indeks: hasil.indeks, langkah: hasil.langkah, totalData: DATA_TERURUT.length };
}

// ===== BENCHMARK =====

// Ambil n judul dari data terurut secara merata (hasilnya tetap terurut)
function ambilData(n) {
  const total = DATA_TERURUT.length;
  const arr = new Array(n);
  for (let i = 0; i < n; i++) arr[i] = DATA_TERURUT[Math.floor((i * total) / n)];
  return arr;
}

// Siapkan target pencarian sesuai skenario
function buatTarget(arr, skenario) {
  const n = arr.length;
  if (skenario === "best") return [arr[Math.floor((n - 1) / 2)]]; // tepat di tengah: O(1)

  const targets = [];
  if (skenario === "worst") {
    // 1000 target bervariasi yang pasti tidak ada di dataset (adil vs average case)
    for (let i = 0; i < 1000; i++) {
      targets.push(arr[Math.floor((i * n) / 1000)] + "###404###");
    }
    return targets;
  }

  // average: 1000 target acak yang ada di dataset
  for (let i = 0; i < 1000; i++) {
    targets.push(arr[Math.floor(Math.random() * n)]);
  }
  return targets;
}

// Ukur waktu rata-rata satu kali pencarian (ambil MEDIAN dari 5 ronde agar bebas noise)
function ukurWaktu(fungsi, arr, targets, pengulangan) {
  let sink = 0;
  const ronde = 5;
  const perRonde = Math.max(1000, Math.floor(pengulangan / ronde));
  const hasilRonde = [];

  for (let r = 0; r < ronde; r++) {
    const mulai = performance.now();
    for (let i = 0; i < perRonde; i++) {
      sink += fungsi(arr, targets[i % targets.length]);
    }
    const selesai = performance.now();
    hasilRonde.push(((selesai - mulai) / perRonde) * 1000); // ms -> mikrodetik (µs)
  }

  window.__sink = sink;
  hasilRonde.sort((a, b) => a - b);
  return hasilRonde[Math.floor(ronde / 2)]; // ambil nilai tengah (median)
}

// Pemanasan JIT global sekali sebelum benchmark dimulai agar n=10 tidak anjlok/tinggi sendiri
function pemanasanJIT() {
  const contoh = ambilData(Math.min(1000, DATA_TERURUT.length));
  const target = buatTarget(contoh, "average");
  let sink = 0;
  for (let i = 0; i < 30000; i++) {
    const t = target[i % target.length];
    sink += binarySearchIteratif(contoh, t);
    sink += binarySearchRekursif(contoh, t);
  }
  window.__sink = sink;
}

// Jalankan benchmark untuk daftar ukuran input sesuai mode pilihan user
function jalankanBenchmark(ukuranList, skenario, mode = "keduanya", pengulangan = 50000) {
  pemanasanJIT();

  const hasil = [];
  for (const n of ukuranList) {
    if (n < 1 || n > DATA_TERURUT.length) continue;

    const arr = ambilData(n);
    const targets = buatTarget(arr, skenario);

    const baris = { n: n, iteratif_us: null, rekursif_us: null };

    if (mode === "iteratif" || mode === "keduanya") {
      const wi = ukurWaktu(binarySearchIteratif, arr, targets, pengulangan);
      baris.iteratif_us = Number(wi.toFixed(4));
    }
    if (mode === "rekursif" || mode === "keduanya") {
      const wr = ukurWaktu(binarySearchRekursif, arr, targets, pengulangan);
      baris.rekursif_us = Number(wr.toFixed(4));
    }

    hasil.push(baris);
  }
  return hasil;
}