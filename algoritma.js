// Binary Search ITERATIF
function binarySearchIteratif(arr, target) {
  let low = 0;
  let high = arr.length - 1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1; // tidak ditemukan
}

// Binary Search REKURSIF
function binarySearchRekursif(arr, target, low = 0, high = arr.length - 1) {
  if (low > high) return -1; // base case: tidak ditemukan

  const mid = Math.floor((low + high) / 2);
  if (arr[mid] === target) return mid;
  if (arr[mid] < target) return binarySearchRekursif(arr, target, mid + 1, high);
  return binarySearchRekursif(arr, target, low, mid - 1);
}

// ===== VERSI PENGHITUNG LANGKAH (untuk demo) =====
function hitungLangkahIteratif(arr, target) {
  let low = 0, high = arr.length - 1, langkah = 0;
  while (low <= high) {
    langkah++;
    const mid = Math.floor((low + high) / 2);
    if (arr[mid] === target) return { indeks: mid, langkah };
    if (arr[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return { indeks: -1, langkah };
}

function hitungLangkahRekursif(arr, target, low, high, langkah) {
  if (low > high) return { indeks: -1, langkah };
  const mid = Math.floor((low + high) / 2);
  if (arr[mid] === target) return { indeks: mid, langkah: langkah + 1 };
  if (arr[mid] < target) return hitungLangkahRekursif(arr, target, mid + 1, high, langkah + 1);
  return hitungLangkahRekursif(arr, target, low, mid - 1, langkah + 1);
}

// ===== PERHITUNGAN SIGMA =====
// Cworst(n) = sigma(i=1..k) 1 = k, dengan k = floor(log2 n) + 1
function sigmaWorst(n) {
  let k = 0;
  for (let sisa = n; sisa >= 1; sisa = Math.floor(sisa / 2)) k += 1;
  return k;
}

// Cavg(n) = [ sigma(i=1..k-1) i * 2^(i-1) + k * (n - 2^(k-1) + 1) ] / n
function sigmaAverage(n) {
  const k = sigmaWorst(n);
  let total = 0;
  for (let i = 1; i <= k - 1; i++) total += i * 2 ** (i - 1);
  total += k * (n - 2 ** (k - 1) + 1);
  return total / n;
}