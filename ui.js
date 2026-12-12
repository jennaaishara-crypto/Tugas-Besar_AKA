// ===== REFERENSI ELEMEN WAJIB (ID DIPERTAHANKAN) =====
const inputFile = document.getElementById("inputFile");
const statusEl = document.getElementById("status");
const infoMaks = document.getElementById("infoMaks");

const inputCari = document.getElementById("inputCari");
const modeDemo = document.getElementById("modeDemo");
const tombolAcak = document.getElementById("tombolAcak");
const tombolCari = document.getElementById("tombolCari");
const hasilDemo = document.getElementById("hasilDemo");

const pilihMode = document.getElementById("pilihMode");
const pilihSkenario = document.getElementById("pilihSkenario");
const inputUkuran = document.getElementById("inputUkuran");
const inputUlang = document.getElementById("inputUlang");
const tombolJalan = document.getElementById("tombolJalan");
const hasilEl = document.getElementById("hasil");

// Elemen UI tambahan (presentasi saja)
const dropzoneEl = document.getElementById("dropzone");
const fileChipEl = document.getElementById("fileSelectedChip");
const fileNameEl = document.getElementById("fileSelectedName");
const fileSizeEl = document.getElementById("fileSelectedSize");
const panelDemoEl = document.getElementById("panelDemo");
const panelBenchmarkEl = document.getElementById("panelBenchmark");
const step1El = document.getElementById("step1");
const step2El = document.getElementById("step2");
const step3El = document.getElementById("step3");
const tombolTema = document.getElementById("tombolTema");
const labelTema = document.getElementById("labelTema");
const ikonTema = document.getElementById("ikonTema");
const infoSkenarioEl = document.getElementById("infoSkenario");

let daftarGrafik = [];

// ===== TEMA TERANG / GELAP (VARIABEL JS BIASA, TANPA localStorage) =====
let temaAktif = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
  ? "dark"
  : "light";

function warnaGrafikSesuaiTema(modeTema) {
  const gelap = modeTema === "dark";
  return {
    iteratif: gelap ? "#60a5fa" : "#2563eb",
    iteratifFill: gelap ? "rgba(96, 165, 250, 0.12)" : "rgba(37, 99, 235, 0.08)",
    rekursif: gelap ? "#fb923c" : "#e04f26",
    rekursifFill: gelap ? "rgba(251, 146, 60, 0.12)" : "rgba(224, 79, 38, 0.08)",
    teks: gelap ? "#e2e8f0" : "#0f172a",
    teksRedup: gelap ? "#94a3b8" : "#475569",
    grid: gelap ? "rgba(148, 163, 184, 0.16)" : "rgba(15, 23, 42, 0.08)",
    pointBorder: gelap ? "#111827" : "#ffffff",
    tooltipBg: gelap ? "#1e293b" : "#0f172a",
    tooltipBorder: gelap ? "#334155" : "#1e293b"
  };
}

function terapkanGayaGrafik(chart, modeTema) {
  const palet = warnaGrafikSesuaiTema(modeTema);
  chart.data.datasets.forEach(ds => {
    const isIter = ds.label.toLowerCase().includes("iteratif");
    const warna = isIter ? palet.iteratif : palet.rekursif;
    ds.borderColor = warna;
    ds.backgroundColor = isIter ? palet.iteratifFill : palet.rekursifFill;
    ds.pointBackgroundColor = warna;
    ds.pointBorderColor = palet.pointBorder;
  });

  if (chart.options.plugins && chart.options.plugins.title) {
    chart.options.plugins.title.color = palet.teks;
  }
  if (chart.options.plugins && chart.options.plugins.legend && chart.options.plugins.legend.labels) {
    chart.options.plugins.legend.labels.color = palet.teks;
  }
  if (chart.options.plugins && chart.options.plugins.tooltip) {
    chart.options.plugins.tooltip.backgroundColor = palet.tooltipBg;
    chart.options.plugins.tooltip.borderColor = palet.tooltipBorder;
  }
  if (chart.options.scales) {
    ["x", "y"].forEach(axis => {
      if (!chart.options.scales[axis]) return;
      chart.options.scales[axis].ticks.color = palet.teksRedup;
      chart.options.scales[axis].title.color = palet.teks;
      chart.options.scales[axis].grid.color = palet.grid;
    });
  }
}

function terapkanTema(tema) {
  temaAktif = tema;
  document.documentElement.setAttribute("data-theme", tema);
  if (labelTema && ikonTema) {
    if (tema === "dark") {
      labelTema.textContent = "Mode Terang";
      ikonTema.innerHTML = `<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>`;
    } else {
      labelTema.textContent = "Mode Gelap";
      ikonTema.innerHTML = `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>`;
    }
  }
  daftarGrafik.forEach(chart => {
    terapkanGayaGrafik(chart, temaAktif);
    chart.update("none");
  });
}

terapkanTema(temaAktif);

if (tombolTema) {
  tombolTema.addEventListener("click", () => {
    terapkanTema(temaAktif === "dark" ? "light" : "dark");
  });
}

// ===== HELPER UI: STATUS, STEPPER, DROPZONE, SEGMENTED CONTROL =====
function aturStateStatus(state) {
  statusEl.setAttribute("data-state", state);
}

function formatUkuranFile(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

function tampilkanInfoFile(file) {
  if (!file || !fileChipEl) return;
  fileNameEl.textContent = file.name;
  fileSizeEl.textContent = formatUkuranFile(file.size);
  fileChipEl.classList.add("is-visible");
}

function bukaKunciPanel() {
  panelDemoEl.classList.remove("panel-locked");
  panelBenchmarkEl.classList.remove("panel-locked");
  step1El.classList.remove("is-active");
  step1El.classList.add("is-done");
  step2El.classList.remove("is-locked");
  step2El.classList.add("is-active");
  step3El.classList.remove("is-locked");
}

// Klik stepper untuk smooth scroll ke panel terkait
[
  [step1El, document.getElementById("panelDataset")],
  [step2El, panelDemoEl],
  [step3El, panelBenchmarkEl]
].forEach(([step, panel]) => {
  if (!step || !panel) return;
  step.addEventListener("click", () => {
    if (step.classList.contains("is-locked")) return;
    panel.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

// Drag & Drop pada area dropzone -> teruskan file ke inputFile asli
if (dropzoneEl) {
  ["dragenter", "dragover"].forEach(evt => {
    dropzoneEl.addEventListener(evt, e => {
      e.preventDefault();
      dropzoneEl.classList.add("is-dragover");
    });
  });

  ["dragleave", "drop"].forEach(evt => {
    dropzoneEl.addEventListener(evt, e => {
      e.preventDefault();
      dropzoneEl.classList.remove("is-dragover");
    });
  });

  dropzoneEl.addEventListener("drop", e => {
    const files = e.dataTransfer && e.dataTransfer.files;
    if (files && files.length > 0) {
      const dt = new DataTransfer();
      dt.items.add(files[0]);
      inputFile.files = dt.files;
      inputFile.dispatchEvent(new Event("change"));
    }
  });
}

// Sinkronisasi dua arah antara segmented control dan <select> asli
const deskripsiSkenario = {
  semua: "Menjalankan Worst Case, Best Case, dan Average Case secara berurutan.",
  worst: "Target dipastikan tidak ada di dataset — kompleksitas O(log n).",
  best: "Target tepat di indeks tengah array — ditemukan pada langkah pertama O(1).",
  average: "1.000 target dipilih acak dari dataset yang tersedia — kompleksitas O(log n)."
};

function sinkronTampilan(buttons, selectEl, onChangeCallback) {
  buttons.forEach(btn => {
    const aktif = btn.dataset.value === selectEl.value;
    btn.classList.toggle("is-active", aktif);
    btn.setAttribute("aria-checked", aktif ? "true" : "false");
  });
  if (onChangeCallback) onChangeCallback(selectEl.value);
}

function inisialisasiSegmented(selectEl, containerId, onChangeCallback) {
  const container = document.getElementById(containerId);
  if (!container || !selectEl) return;
  const buttons = Array.from(container.querySelectorAll(".seg-btn"));

  buttons.forEach(btn => {
    btn.addEventListener("click", () => {
      selectEl.value = btn.dataset.value;
      selectEl.dispatchEvent(new Event("change", { bubbles: true }));
      sinkronTampilan(buttons, selectEl, onChangeCallback);
    });
  });

  selectEl.addEventListener("change", () => sinkronTampilan(buttons, selectEl, onChangeCallback));
  sinkronTampilan(buttons, selectEl, onChangeCallback);
}

inisialisasiSegmented(modeDemo, "segModeDemo");
inisialisasiSegmented(pilihMode, "segPilihMode");
inisialisasiSegmented(pilihSkenario, "segPilihSkenario", val => {
  if (infoSkenarioEl && deskripsiSkenario[val]) {
    infoSkenarioEl.textContent = deskripsiSkenario[val];
  }
});

// Plugin Chart.js agar gambar PNG yang diunduh punya latar belakang putih (tidak transparan)
let sedangEksporPNG = false;
const pluginBgPutih = {
  id: "bgPutih",
  beforeDraw: (chart) => {
    if (!sedangEksporPNG && temaAktif === "dark") return;
    const ctx = chart.canvas.getContext("2d");
    ctx.save();
    ctx.globalCompositeOperation = "destination-over";
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, chart.width, chart.height);
    ctx.restore();
  }
};

// ===== 1. MUAT FILE CSV =====
inputFile.addEventListener("change", async () => {
  const file = inputFile.files[0];
  if (!file) return;

  tampilkanInfoFile(file);
  aturStateStatus("loading");
  statusEl.textContent = "Membaca & mengurutkan file CSV... (tunggu beberapa detik)";
  await new Promise(r => setTimeout(r, 50));

  try {
    const teks = await file.text();
    const jumlah = muatData(teks);
    aturStateStatus("success");
    statusEl.textContent = `Data siap: ${jumlah.toLocaleString("id-ID")} judul berita unik (sudah terurut).`;
    infoMaks.textContent = `Batas maksimal n saat ini: ${jumlah.toLocaleString("id-ID")} judul berita.`;

    tombolJalan.disabled = false;
    tombolAcak.disabled = false;
    tombolCari.disabled = false;
    bukaKunciPanel();
  } catch (err) {
    aturStateStatus("error");
    statusEl.textContent = "Gagal membaca CSV: " + err.message;
  }
});

// ===== 2. DEMO CARI BERITA =====
tombolAcak.addEventListener("click", () => {
  inputCari.value = ambilContohJudul();
});

tombolCari.addEventListener("click", () => {
  const target = inputCari.value.trim();
  if (!target) {
    hasilDemo.style.display = "block";
    hasilDemo.innerHTML = `<div class="demo-card demo-card-warning">Masukkan judul berita terlebih dahulu atau klik 'Ambil Judul Acak'.</div>`;
    return;
  }

  const mode = modeDemo.value;
  const res = cariBeritaDemo(target, mode);
  const n = res.totalData;
  const k = sigmaWorst(n);
  const rataTeori = sigmaAverage(n).toFixed(2);
  const ditemukan = res.indeks !== -1;

  hasilDemo.style.display = "block";
  hasilDemo.innerHTML = "";

  const kartuDemo = document.createElement("div");
  kartuDemo.className = "demo-card";

  const bagianAtas = document.createElement("div");
  bagianAtas.className = "demo-card-top";
  bagianAtas.innerHTML = `
    <span class="badge ${ditemukan ? "badge-success" : "badge-danger"}">
      ${ditemukan ? "Ditemukan" : "Tidak Ditemukan"}
    </span>
    <span class="badge ${mode === "iteratif" ? "badge-iteratif" : "badge-rekursif"}">
      <span class="dot"></span>Binary Search ${mode === "iteratif" ? "Iteratif" : "Rekursif"}
    </span>
  `;

  const kotakTarget = document.createElement("div");
  kotakTarget.className = "demo-target-box";
  const labelTarget = document.createElement("span");
  labelTarget.className = "demo-target-label";
  labelTarget.textContent = "Judul Berita Target";
  const teksTarget = document.createElement("div");
  teksTarget.className = "demo-target-text";
  teksTarget.textContent = target;
  kotakTarget.appendChild(labelTarget);
  kotakTarget.appendChild(teksTarget);

  const gridMetrik = document.createElement("div");
  gridMetrik.className = "demo-metrics";
  gridMetrik.innerHTML = `
    <div class="demo-metric">
      <span class="demo-metric-label">Indeks Hasil</span>
      <span class="demo-metric-value ${ditemukan ? "is-success" : "is-danger"}">${ditemukan ? "#" + res.indeks.toLocaleString("id-ID") : "—"}</span>
      <span class="demo-metric-sub">${ditemukan ? `dari ${res.totalData.toLocaleString("id-ID")} judul` : "Tidak ada di dataset"}</span>
    </div>
    <div class="demo-metric">
      <span class="demo-metric-label">Jumlah Langkah</span>
      <span class="demo-metric-value">${res.langkah}</span>
      <span class="demo-metric-sub">perbandingan dilakukan</span>
    </div>
    <div class="demo-metric">
      <span class="demo-metric-label">Best Case</span>
      <span class="demo-metric-value">1</span>
      <span class="demo-metric-sub">Σ(i=1..1) 1 = 1</span>
    </div>
    <div class="demo-metric">
      <span class="demo-metric-label">Worst Case</span>
      <span class="demo-metric-value">${k}</span>
      <span class="demo-metric-sub">Σ(i=1..${k}) 1 = ${k}, dengan ${k} = ⌊log₂ ${n}⌋ + 1</span>
    </div>
    <div class="demo-metric">
      <span class="demo-metric-label">Average Case</span>
      <span class="demo-metric-value">${rataTeori}</span>
      <span class="demo-metric-sub">[Σ(i=1..${k - 1}) i·2^(i−1) + ${k}·(${n} − 2^${k - 1} + 1)] / ${n}</span>
    </div>
  `;

  kartuDemo.appendChild(bagianAtas);
  kartuDemo.appendChild(kotakTarget);
  kartuDemo.appendChild(gridMetrik);
  hasilDemo.appendChild(kartuDemo);

  step2El.classList.remove("is-active");
  step2El.classList.add("is-done");
  if (!step3El.classList.contains("is-done")) {
    step3El.classList.add("is-active");
  }
});

// ===== 3. BENCHMARK & GRAFIK =====
function parseUkuranInput(teks) {
  const mentah = teks.split(",").map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n) && n >= 1);
  const valid = mentah.filter(n => n <= DATA_TERURUT.length);
  const dilewati = mentah.filter(n => n > DATA_TERURUT.length);
  return {
    ukuran: [...new Set(valid)].sort((a, b) => a - b),
    dilewati: [...new Set(dilewati)]
  };
}

function buatTabelHTML(data, mode) {
  let html = `<div class="tabel-wrapper"><table><thead><tr><th>Input Size (n)</th>`;
  if (mode === "iteratif" || mode === "keduanya") {
    html += `<th><span class="th-with-dot"><span class="seg-dot seg-dot-iteratif"></span>Iteratif (µs)</span></th>`;
  }
  if (mode === "rekursif" || mode === "keduanya") {
    html += `<th><span class="th-with-dot"><span class="seg-dot seg-dot-rekursif"></span>Rekursif (µs)</span></th>`;
  }
  if (mode === "keduanya") {
    html += `<th>Selisih (Rek − Iter)</th>`;
  }
  html += `</tr></thead><tbody>`;

  for (const b of data) {
    html += `<tr><td>${b.n.toLocaleString("id-ID")}</td>`;
    if (mode === "iteratif" || mode === "keduanya") {
      html += `<td class="cell-iteratif">${b.iteratif_us.toFixed(4)}</td>`;
    }
    if (mode === "rekursif" || mode === "keduanya") {
      html += `<td class="cell-rekursif">${b.rekursif_us.toFixed(4)}</td>`;
    }
    if (mode === "keduanya") {
      const selisihNum = b.rekursif_us - b.iteratif_us;
      const selisih = selisihNum.toFixed(4);
      let kelasDiff = "diff-zero";
      if (selisihNum > 0) kelasDiff = "diff-pos";
      else if (selisihNum < 0) kelasDiff = "diff-neg";
      html += `<td><span class="diff-pill ${kelasDiff}">${selisihNum > 0 ? "+" + selisih : selisih} µs</span></td>`;
    }
    html += `</tr>`;
  }
  return html + `</tbody></table></div>`;
}

function gambarGrafik(canvas, judul, data, mode) {
  const palet = warnaGrafikSesuaiTema(temaAktif);
  const datasets = [];

  if (mode === "iteratif" || mode === "keduanya") {
    datasets.push({
      label: "Iteratif (µs)",
      data: data.map(b => ({ x: b.n, y: b.iteratif_us })),
      borderColor: palet.iteratif,
      backgroundColor: palet.iteratifFill,
      pointBackgroundColor: palet.iteratif,
      pointBorderColor: palet.pointBorder,
      pointBorderWidth: 2,
      borderWidth: 2.5,
      pointRadius: 4.5,
      pointHoverRadius: 7,
      tension: 0.25,
      fill: mode !== "keduanya"
    });
  }
  if (mode === "rekursif" || mode === "keduanya") {
    datasets.push({
      label: "Rekursif (µs)",
      data: data.map(b => ({ x: b.n, y: b.rekursif_us })),
      borderColor: palet.rekursif,
      backgroundColor: palet.rekursifFill,
      pointBackgroundColor: palet.rekursif,
      pointBorderColor: palet.pointBorder,
      pointBorderWidth: 2,
      borderWidth: 2.5,
      pointRadius: 4.5,
      pointHoverRadius: 7,
      tension: 0.25,
      fill: mode !== "keduanya"
    });
  }

  const chart = new Chart(canvas, {
    type: "line",
    data: { datasets },
    plugins: [pluginBgPutih],
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: "nearest",
        axis: "x",
        intersect: false
      },
      plugins: {
        title: {
          display: true,
          text: judul,
          color: palet.teks,
          padding: { top: 4, bottom: 14 },
          font: {
            family: "'Plus Jakarta Sans', sans-serif",
            size: 14,
            weight: "700"
          }
        },
        legend: {
          position: "top",
          align: "end",
          labels: {
            color: palet.teks,
            usePointStyle: true,
            pointStyle: "circle",
            boxWidth: 8,
            boxHeight: 8,
            padding: 16,
            font: {
              family: "'Plus Jakarta Sans', sans-serif",
              size: 12,
              weight: "600"
            }
          }
        },
        tooltip: {
          backgroundColor: palet.tooltipBg,
          titleColor: "#f8fafc",
          bodyColor: "#e2e8f0",
          borderColor: palet.tooltipBorder,
          borderWidth: 1,
          padding: 11,
          cornerRadius: 8,
          displayColors: true,
          callbacks: {
            title: (items) => {
              if (!items.length) return "";
              return "Ukuran Input n = " + Number(items[0].parsed.x).toLocaleString("id-ID");
            },
            label: (ctx) => {
              return ` ${ctx.dataset.label}: ${Number(ctx.parsed.y).toFixed(4)} µs`;
            }
          }
        }
      },
      scales: {
        x: {
          type: "linear",
          grid: {
            color: palet.grid,
            drawBorder: false
          },
          ticks: {
            color: palet.teksRedup,
            font: { family: "'JetBrains Mono', monospace", size: 11 },
            callback: (val) => Number(val).toLocaleString("id-ID")
          },
          title: {
            display: true,
            text: "Ukuran Input (n)",
            color: palet.teks,
            padding: { top: 8 },
            font: { family: "'Plus Jakarta Sans', sans-serif", size: 12, weight: "600" }
          }
        },
        y: {
          beginAtZero: true,
          grid: {
            color: palet.grid,
            drawBorder: false
          },
          ticks: {
            color: palet.teksRedup,
            font: { family: "'JetBrains Mono', monospace", size: 11 }
          },
          title: {
            display: true,
            text: "Rata-rata Running Time (µs)",
            color: palet.teks,
            padding: { bottom: 8 },
            font: { family: "'Plus Jakarta Sans', sans-serif", size: 12, weight: "600" }
          }
        }
      }
    }
  });

  daftarGrafik.push(chart);
  return chart;
}

function buatRingkasanHTML(kumpulanData, ukuran, jumlahSkenario, mode, pengulangan) {
  let judulUtama = "";
  let subUtama = "";
  let kelasUtama = "";

  if (mode === "keduanya") {
    let totalIter = 0;
    let totalRek = 0;
    let count = 0;
    for (const baris of kumpulanData) {
      totalIter += baris.iteratif_us;
      totalRek += baris.rekursif_us;
      count++;
    }
    const rataIter = count ? totalIter / count : 0;
    const rataRek = count ? totalRek / count : 0;

    if (rataIter <= rataRek) {
      const rasio = rataIter > 0 ? (rataRek / rataIter).toFixed(2).replace(".", ",") : "1,00";
      judulUtama = "Iteratif Lebih Cepat";
      subUtama = `Rata-rata ${rataIter.toFixed(4)} µs vs ${rataRek.toFixed(4)} µs (~${rasio}×)`;
      kelasUtama = "is-iteratif";
    } else {
      const rasio = rataRek > 0 ? (rataIter / rataRek).toFixed(2).replace(".", ",") : "1,00";
      judulUtama = "Rekursif Lebih Cepat";
      subUtama = `Rata-rata ${rataRek.toFixed(4)} µs vs ${rataIter.toFixed(4)} µs (~${rasio}×)`;
      kelasUtama = "is-rekursif";
    }
  } else if (mode === "iteratif") {
    const rata = kumpulanData.reduce((acc, b) => acc + b.iteratif_us, 0) / (kumpulanData.length || 1);
    judulUtama = "Mode Iteratif";
    subUtama = `Rata-rata keseluruhan ${rata.toFixed(4)} µs`;
    kelasUtama = "is-iteratif";
  } else {
    const rata = kumpulanData.reduce((acc, b) => acc + b.rekursif_us, 0) / (kumpulanData.length || 1);
    judulUtama = "Mode Rekursif";
    subUtama = `Rata-rata keseluruhan ${rata.toFixed(4)} µs`;
    kelasUtama = "is-rekursif";
  }

  const minN = ukuran[0].toLocaleString("id-ID");
  const maxN = ukuran[ukuran.length - 1].toLocaleString("id-ID");

  return `
    <div class="summary-strip" aria-label="Ringkasan Hasil Benchmark">
      <div class="summary-card">
        <span class="summary-label">Ringkasan Performa</span>
        <span class="summary-value ${kelasUtama}">${judulUtama}</span>
        <span class="summary-sub">${subUtama}</span>
      </div>
      <div class="summary-card">
        <span class="summary-label">Variasi Ukuran Input (n)</span>
        <span class="summary-value">${ukuran.length} titik uji</span>
        <span class="summary-sub">Rentang n = ${minN} hingga ${maxN}</span>
      </div>
      <div class="summary-card">
        <span class="summary-label">Cakupan Eksperimen</span>
        <span class="summary-value">${jumlahSkenario} skenario</span>
        <span class="summary-sub">${pengulangan.toLocaleString("id-ID")} pengulangan per titik (median 5 ronde)</span>
      </div>
    </div>
  `;
}

const metaSkenario = {
  worst: { judul: "Worst Case", sub: "Target Tidak Ditemukan", kompleksitas: "O(log n)" },
  best: { judul: "Best Case", sub: "Target Tepat di Tengah", kompleksitas: "O(1)" },
  average: { judul: "Average Case", sub: "Target Acak pada Dataset", kompleksitas: "O(log n)" }
};

tombolJalan.addEventListener("click", async () => {
  const { ukuran, dilewati } = parseUkuranInput(inputUkuran.value);
  if (ukuran.length === 0) {
    aturStateStatus("error");
    statusEl.textContent = "Ukuran input tidak valid atau semua melebihi jumlah data (" + DATA_TERURUT.length + ").";
    return;
  }

  const pengulangan = Math.max(1000, parseInt(inputUlang.value, 10) || 50000);

  daftarGrafik.forEach(c => c.destroy());
  daftarGrafik = [];
  hasilEl.innerHTML = "";
  tombolJalan.disabled = true;
  tombolJalan.classList.add("is-loading");
  const labelTombolJalan = tombolJalan.querySelector(".btn-text");
  if (labelTombolJalan) labelTombolJalan.textContent = "Menjalankan Benchmark...";

  const mode = pilihMode.value;
  const semuaSkenario = [
    ["worst", "Worst Case (Target Tidak Ditemukan — O(log n))"],
    ["best", "Best Case (Target Tepat di Tengah — O(1))"],
    ["average", "Average Case (Target Acak — O(log n))"]
  ];
  const skenarioDipilih = pilihSkenario.value === "semua"
    ? semuaSkenario
    : semuaSkenario.filter(([kode]) => kode === pilihSkenario.value);

  const semuaBarisHasil = [];

  for (const [kode, nama] of skenarioDipilih) {
    aturStateStatus("loading");
    statusEl.textContent = "Sedang mengukur: " + nama + " ...";
    await new Promise(r => setTimeout(r, 60));

    const dataHasil = jalankanBenchmark(ukuran, kode, mode, pengulangan);
    semuaBarisHasil.push(...dataHasil);

    const info = metaSkenario[kode] || { judul: nama, sub: "", kompleksitas: "O(log n)" };
    const kartu = document.createElement("article");
    kartu.className = "kartu-hasil";
    kartu.innerHTML = `
      <div class="kartu-header">
        <div class="kartu-title-wrap">
          <div class="kartu-title-row">
            <h3>${info.judul}</h3>
            <span class="badge badge-neutral badge-mono">${info.kompleksitas}</span>
          </div>
          <p class="kartu-desc">${info.sub}</p>
        </div>
        <button type="button" class="btn-unduh">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 10 12 15 17 10"></polyline>
            <line x1="12" y1="15" x2="12" y2="3"></line>
          </svg>
          Download Grafik (PNG)
        </button>
      </div>
      ${buatTabelHTML(dataHasil, mode)}
      <div class="wadah-grafik"><canvas></canvas></div>
    `;
    hasilEl.appendChild(kartu);

    const canvas = kartu.querySelector("canvas");
    const chartInstance = gambarGrafik(canvas, nama, dataHasil, mode);

    kartu.querySelector(".btn-unduh").addEventListener("click", () => {
      const perluGantiTemaSementara = temaAktif === "dark";
      sedangEksporPNG = true;
      if (perluGantiTemaSementara) {
        terapkanGayaGrafik(chartInstance, "light");
        chartInstance.update("none");
      } else {
        chartInstance.update("none");
      }

      const link = document.createElement("a");
      link.download = `grafik-binary-search-${kode}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();

      sedangEksporPNG = false;
      if (perluGantiTemaSementara) {
        terapkanGayaGrafik(chartInstance, "dark");
        chartInstance.update("none");
      }
    });
  }

  if (semuaBarisHasil.length > 0) {
    hasilEl.insertAdjacentHTML(
      "afterbegin",
      buatRingkasanHTML(semuaBarisHasil, ukuran, skenarioDipilih.length, mode, pengulangan)
    );
  }

  const pesanLewat = dilewati.length > 0
    ? ` (Catatan: n = ${dilewati.join(", ")} dilewati karena melebihi jumlah data).`
    : "";
  aturStateStatus("success");
  statusEl.textContent = "Benchmark selesai." + pesanLewat;

  tombolJalan.disabled = false;
  tombolJalan.classList.remove("is-loading");
  if (labelTombolJalan) labelTombolJalan.textContent = "Jalankan Benchmark";

  step3El.classList.remove("is-active");
  step3El.classList.add("is-done");

  hasilEl.scrollIntoView({ behavior: "smooth", block: "start" });
});
