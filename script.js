"use strict";

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

function logEntry(panelId, text, cls = "") {
  const panel = document.getElementById(panelId);
  const first = panel.querySelector(".log-placeholder");
  if (first) first.remove();
  const span = document.createElement("span");
  span.className = "log-entry " + cls;
  span.textContent = text;
  panel.appendChild(span);
  panel.scrollTop = panel.scrollHeight;
}

function clearLog(panelId) {
  document.getElementById(panelId).innerHTML =
    '<div class="log-placeholder">Press ▶ Start to begin the visualization…</div>';
}

function setupSpeedDisplay(sliderId, displayId) {
  const slider = document.getElementById(sliderId);
  const display = document.getElementById(displayId);
  slider.addEventListener("input", () => {
    display.textContent = slider.value + "ms";
  });
}

function getSpeed(sliderId) {
  return parseInt(document.getElementById(sliderId).value, 10);
}

// Setup canvas responsively
function setupCanvas(canvasId) {
  const canvas = document.getElementById(canvasId);
  const wrap = canvas.parentElement;
  canvas.width  = wrap.clientWidth - 32;
  canvas.height = 220;
  return canvas;
}

// Draw bars on a canvas
function drawBars(canvas, arr, colors, labels = {}) {
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const n = arr.length;
  const barW = Math.floor((W - 20) / n) - 2;
  const maxVal = Math.max(...arr.map(Math.abs), 1);
  const baseline = H - 30;

  for (let i = 0; i < n; i++) {
    const x = 10 + i * (barW + 2);
    const barH = Math.max(4, (Math.abs(arr[i]) / maxVal) * (baseline - 20));
    const y = arr[i] >= 0 ? baseline - barH : baseline;
    const actualH = barH;

    ctx.fillStyle = colors[i] || "#334155";
    ctx.beginPath();
    ctx.roundRect(x, y, barW, actualH, 2);
    ctx.fill();

    // Value label
    ctx.fillStyle = "#cdd9f0";
    ctx.font = `${Math.min(11, barW - 2)}px 'Share Tech Mono', monospace`;
    ctx.textAlign = "center";
    ctx.fillText(arr[i], x + barW / 2, arr[i] >= 0 ? y - 4 : y + actualH + 12);

    // Index label
    if (labels[i] !== undefined) {
      ctx.fillStyle = "#00e5ff";
      ctx.font = `bold ${Math.min(10, barW)}px 'Share Tech Mono', monospace`;
      ctx.fillText(labels[i], x + barW / 2, baseline + 16);
    }
  }

  // Baseline
  ctx.strokeStyle = "#1e3a5f";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(10, baseline);
  ctx.lineTo(W - 10, baseline);
  ctx.stroke();
}

//  TAB NAVIGATION

document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".algo-section").forEach(s => s.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.target).classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

setupSpeedDisplay("ms-speed", "ms-speed-val");
setupSpeedDisplay("qs-speed", "qs-speed-val");
setupSpeedDisplay("mm-speed", "mm-speed-val");
setupSpeedDisplay("sa-speed", "sa-speed-val");

//  1. MERGE SORT

let msArray   = [];
let msRunning = false;
let msOriginal = [];

function msGenArray() {
  const n = randInt(8, 14);
  msArray = Array.from({ length: n }, () => randInt(5, 95));
  msOriginal = [...msArray];
  const canvas = setupCanvas("ms-canvas");
  drawBars(canvas, msArray, new Array(n).fill("#334155"));
  clearLog("ms-log");
}

function msReset() {
  msRunning = false;
  msArray = [...msOriginal];
  const canvas = setupCanvas("ms-canvas");
  drawBars(canvas, msArray, new Array(msArray.length).fill("#334155"));
  clearLog("ms-log");
}

async function msPlay() {
  if (msRunning) return;
  msRunning = true;
  msArray = [...msOriginal];
  clearLog("ms-log");
  const canvas = setupCanvas("ms-canvas");

  const colors = new Array(msArray.length).fill("#334155");
  drawBars(canvas, msArray, colors);

  logEntry("ms-log", "▶ Starting Merge Sort on [" + msArray.join(", ") + "]", "log-info");
  await sleep(getSpeed("ms-speed"));

  await mergeSort(msArray, 0, msArray.length - 1, colors, canvas);

  colors.fill("#4ade80");
  drawBars(canvas, msArray, colors);
  logEntry("ms-log", "✓ Done! Sorted: [" + msArray.join(", ") + "]", "log-result");
  msRunning = false;
}

async function mergeSort(arr, l, r, colors, canvas) {
  if (l >= r) return;

  const mid = Math.floor((l + r) / 2);
  const delay = getSpeed("ms-speed");

  // Mark divide range
  logEntry("ms-log", `÷ DIVIDE  [${l}..${r}] → left[${l}..${mid}] + right[${mid+1}..${r}]`, "log-divide");
  for (let i = l; i <= r; i++) colors[i] = "#f97316";
  drawBars(canvas, arr, colors);
  await sleep(delay);

  // Conquer left
  for (let i = l; i <= r; i++) colors[i] = "#334155";
  await mergeSort(arr, l, mid, colors, canvas);

  // Conquer right
  await mergeSort(arr, mid + 1, r, colors, canvas);

  // Merge
  logEntry("ms-log", `⊕ COMBINE [${l}..${mid}] + [${mid+1}..${r}]`, "log-combine");
  for (let i = l; i <= r; i++) colors[i] = "#60a5fa";
  drawBars(canvas, arr, colors);
  await sleep(delay);

  await merge(arr, l, mid, r, colors, canvas);
}

async function merge(arr, l, mid, r, colors, canvas) {
  const delay = getSpeed("ms-speed");
  const left  = arr.slice(l, mid + 1);
  const right = arr.slice(mid + 1, r + 1);
  let i = 0, j = 0, k = l;

  while (i < left.length && j < right.length) {
    colors[k] = "#e879f9";
    drawBars(canvas, arr, colors);
    await sleep(Math.floor(delay * 0.6));

    if (left[i] <= right[j]) {
      arr[k++] = left[i++];
    } else {
      arr[k++] = right[j++];
    }
    colors[k - 1] = "#60a5fa";
    drawBars(canvas, arr, colors);
  }

  while (i < left.length) { arr[k++] = left[i++]; }
  while (j < right.length) { arr[k++] = right[j++]; }

  for (let x = l; x <= r; x++) colors[x] = "#4ade80";
  drawBars(canvas, arr, colors);
  await sleep(delay * 0.4);
}

document.getElementById("ms-gen").addEventListener("click", msGenArray);
document.getElementById("ms-play").addEventListener("click", msPlay);
document.getElementById("ms-reset").addEventListener("click", msReset);
msGenArray();

//  2. QUICK SORT

let qsArray   = [];
let qsRunning = false;
let qsOriginal = [];

function qsGenArray() {
  const n = randInt(8, 13);
  qsArray = Array.from({ length: n }, () => randInt(5, 95));
  qsOriginal = [...qsArray];
  const canvas = setupCanvas("qs-canvas");
  drawBars(canvas, qsArray, new Array(n).fill("#334155"));
  clearLog("qs-log");
}

function qsReset() {
  qsRunning = false;
  qsArray = [...qsOriginal];
  const canvas = setupCanvas("qs-canvas");
  drawBars(canvas, qsArray, new Array(qsArray.length).fill("#334155"));
  clearLog("qs-log");
}

async function qsPlay() {
  if (qsRunning) return;
  qsRunning = true;
  qsArray = [...qsOriginal];
  clearLog("qs-log");
  const canvas = setupCanvas("qs-canvas");

  const colors = new Array(qsArray.length).fill("#334155");
  drawBars(canvas, qsArray, colors);

  logEntry("qs-log", "▶ Starting Quick Sort on [" + qsArray.join(", ") + "]", "log-info");
  await sleep(getSpeed("qs-speed"));

  await quickSort(qsArray, 0, qsArray.length - 1, colors, canvas);

  colors.fill("#4ade80");
  drawBars(canvas, qsArray, colors);
  logEntry("qs-log", "✓ Done! Sorted: [" + qsArray.join(", ") + "]", "log-result");
  qsRunning = false;
}

async function quickSort(arr, l, r, colors, canvas) {
  if (l >= r) {
    if (l === r) colors[l] = "#a78bfa";
    drawBars(canvas, arr, colors);
    return;
  }

  const p = await partition(arr, l, r, colors, canvas);
  colors[p] = "#a78bfa";
  drawBars(canvas, arr, colors);
  logEntry("qs-log", `  → Pivot ${arr[p]} placed at index ${p}`, "log-combine");

  await quickSort(arr, l, p - 1, colors, canvas);
  await quickSort(arr, p + 1, r, colors, canvas);
}

async function partition(arr, l, r, colors, canvas) {
  const delay = getSpeed("qs-speed");
  const pivot = arr[r];
  colors[r] = "#f43f5e";

  logEntry("qs-log", `÷ DIVIDE  [${l}..${r}], pivot = ${pivot}`, "log-divide");
  drawBars(canvas, arr, colors);
  await sleep(delay);

  let i = l - 1;

  for (let j = l; j < r; j++) {
    colors[j] = "#60a5fa"; // comparing
    drawBars(canvas, arr, colors);
    await sleep(Math.floor(delay * 0.5));

    if (arr[j] <= pivot) {
      i++;
      colors[j] = "#4ade80";
      [arr[i], arr[j]] = [arr[j], arr[i]];
      if (i !== j) colors[i] = "#4ade80";
    } else {
      colors[j] = "#f97316";
    }
    drawBars(canvas, arr, colors);
    await sleep(Math.floor(delay * 0.4));
  }

  i++;
  [arr[i], arr[r]] = [arr[r], arr[i]];
  colors[r] = "#334155";

  return i;
}

document.getElementById("qs-gen").addEventListener("click", qsGenArray);
document.getElementById("qs-play").addEventListener("click", qsPlay);
document.getElementById("qs-reset").addEventListener("click", qsReset);
qsGenArray();

//  3. MIN & MAX FINDING

let mmArray   = [];
let mmRunning = false;
let mmOriginal = [];
let mmComparisons = 0;

function mmGenArray() {
  const n = randInt(8, 14);
  mmArray = Array.from({ length: n }, () => randInt(1, 99));
  mmOriginal = [...mmArray];
  mmComparisons = 0;
  const canvas = setupCanvas("mm-canvas");
  drawBars(canvas, mmArray, new Array(n).fill("#334155"));
  clearLog("mm-log");
  const res = document.getElementById("mm-result");
  res.classList.remove("show");
}

function mmReset() {
  mmRunning = false;
  mmArray = [...mmOriginal];
  mmComparisons = 0;
  const canvas = setupCanvas("mm-canvas");
  drawBars(canvas, mmArray, new Array(mmArray.length).fill("#334155"));
  clearLog("mm-log");
  const res = document.getElementById("mm-result");
  res.classList.remove("show");
}

async function mmPlay() {
  if (mmRunning) return;
  mmRunning = true;
  mmComparisons = 0;
  mmArray = [...mmOriginal];
  clearLog("mm-log");
  const canvas = setupCanvas("mm-canvas");
  const colors = new Array(mmArray.length).fill("#334155");
  drawBars(canvas, mmArray, colors);

  logEntry("mm-log", "▶ Starting Min & Max Finding on [" + mmArray.join(", ") + "]", "log-info");
  logEntry("mm-log", `  Array size: ${mmArray.length} | Expected comparisons: ${Math.ceil(3 * mmArray.length / 2) - 2}`, "log-info");
  await sleep(getSpeed("mm-speed"));

  const { min, max } = await findMinMax(mmArray, 0, mmArray.length - 1, colors, canvas);

  colors.fill("#334155");
  // Highlight min and max
  const minIdx = mmArray.indexOf(min);
  const maxIdx = mmArray.lastIndexOf(max);
  colors[minIdx] = "#4ade80";
  colors[maxIdx] = "#f43f5e";
  drawBars(canvas, mmArray, colors, { [minIdx]: "MIN", [maxIdx]: "MAX" });

  const res = document.getElementById("mm-result");
  res.innerHTML = `✓  Min = <span style="color:#4ade80">${min}</span> &nbsp;|&nbsp; Max = <span style="color:#f43f5e">${max}</span> &nbsp;|&nbsp; Comparisons used: <span style="color:#fbbf24">${mmComparisons}</span> &nbsp;(Naive would need ${2 * (mmArray.length - 1)})`;
  res.classList.add("show");

  logEntry("mm-log", `✓ Min = ${min},  Max = ${max}`, "log-result");
  logEntry("mm-log", `  D&C comparisons: ${mmComparisons}  |  Naive 2(n-1) = ${2 * (mmArray.length - 1)}`, "log-info");
  mmRunning = false;
}

async function findMinMax(arr, l, r, colors, canvas) {
  const delay = getSpeed("mm-speed");

  // Base case: single element
  if (l === r) {
    colors[l] = "#e879f9";
    drawBars(canvas, arr, colors);
    await sleep(Math.floor(delay * 0.4));
    logEntry("mm-log", `  ✦ base case: index ${l} → min=max=${arr[l]}`, "log-conquer");
    return { min: arr[l], max: arr[l] };
  }

  // Base case: two elements
  if (r - l === 1) {
    colors[l] = "#e879f9";
    colors[r] = "#e879f9";
    drawBars(canvas, arr, colors);
    await sleep(Math.floor(delay * 0.5));
    mmComparisons++;
    const mn = Math.min(arr[l], arr[r]);
    const mx = Math.max(arr[l], arr[r]);
    logEntry("mm-log", `  ✦ base case: [${l},${r}] → min=${mn}, max=${mx}  (1 comparison)`, "log-conquer");
    return { min: mn, max: mx };
  }

  const mid = Math.floor((l + r) / 2);

  // Mark active range
  for (let i = l; i <= r; i++) colors[i] = "#60a5fa";
  drawBars(canvas, arr, colors);
  logEntry("mm-log", `÷ DIVIDE  [${l}..${r}] → [${l}..${mid}] + [${mid+1}..${r}]`, "log-divide");
  await sleep(delay);

  const left  = await findMinMax(arr, l, mid, colors, canvas);
  const right = await findMinMax(arr, mid + 1, r, colors, canvas);

  // Combine: 2 comparisons
  mmComparisons += 2;
  const min = Math.min(left.min, right.min);
  const max = Math.max(left.max, right.max);

  for (let i = l; i <= r; i++) colors[i] = "#334155";
  logEntry("mm-log", `⊕ COMBINE [${l}..${mid}]+[${mid+1}..${r}] → min=${min}, max=${max}  (+2 comparisons)`, "log-combine");
  drawBars(canvas, arr, colors);
  await sleep(Math.floor(delay * 0.5));

  return { min, max };
}

document.getElementById("mm-gen").addEventListener("click", mmGenArray);
document.getElementById("mm-play").addEventListener("click", mmPlay);
document.getElementById("mm-reset").addEventListener("click", mmReset);
mmGenArray();

//  4. LARGEST SUBARRAY SUM (Kadane/D&C variant)

let saArray   = [];
let saRunning = false;
let saOriginal = [];

function saGenArray() {
  const n = randInt(8, 13);
  saArray = Array.from({ length: n }, () => randInt(-30, 40));
  // Guarantee at least one positive
  saArray[randInt(0, n - 1)] = randInt(10, 40);
  saOriginal = [...saArray];
  const canvas = setupCanvas("sa-canvas");
  drawBars(canvas, saArray, new Array(n).fill("#334155"));
  clearLog("sa-log");
  const res = document.getElementById("sa-result");
  res.classList.remove("show");
}

function saReset() {
  saRunning = false;
  saArray = [...saOriginal];
  const canvas = setupCanvas("sa-canvas");
  drawBars(canvas, saArray, new Array(saArray.length).fill("#334155"));
  clearLog("sa-log");
  const res = document.getElementById("sa-result");
  res.classList.remove("show");
}

async function saPlay() {
  if (saRunning) return;
  saRunning = true;
  saArray = [...saOriginal];
  clearLog("sa-log");
  const canvas = setupCanvas("sa-canvas");
  const colors = new Array(saArray.length).fill("#334155");
  drawBars(canvas, saArray, colors);

  logEntry("sa-log", "▶ Starting Largest Subarray Sum on [" + saArray.join(", ") + "]", "log-info");
  await sleep(getSpeed("sa-speed"));

  const result = await maxSubarray(saArray, 0, saArray.length - 1, colors, canvas);

  // Highlight best subarray
  colors.fill("#334155");
  for (let i = result.l; i <= result.r; i++) colors[i] = "#4ade80";
  drawBars(canvas, saArray, colors);

  const res = document.getElementById("sa-result");
  res.innerHTML = `✓  Max Subarray: indices [${result.l}..${result.r}] = [${saArray.slice(result.l, result.r + 1).join(", ")}] &nbsp;|&nbsp; Sum = <span style="color:#4ade80;font-size:1.1em">${result.sum}</span>`;
  res.classList.add("show");

  logEntry("sa-log", `✓ Max sum = ${result.sum}  (indices ${result.l} to ${result.r})`, "log-result");
  saRunning = false;
}

async function maxSubarray(arr, l, r, colors, canvas) {
  const delay = getSpeed("sa-speed");

  if (l === r) {
    logEntry("sa-log", `  ✦ base: index ${l}, value ${arr[l]}`, "log-conquer");
    return { l, r, sum: arr[l] };
  }

  const mid = Math.floor((l + r) / 2);

  for (let i = l; i <= r; i++) colors[i] = "#60a5fa";
  drawBars(canvas, arr, colors);
  logEntry("sa-log", `÷ DIVIDE  [${l}..${r}] → [${l}..${mid}] + [${mid+1}..${r}]`, "log-divide");
  await sleep(delay);

  for (let i = l; i <= r; i++) colors[i] = "#334155";

  const leftRes  = await maxSubarray(arr, l, mid, colors, canvas);
  const rightRes = await maxSubarray(arr, mid + 1, r, colors, canvas);

  // Find max crossing subarray
  logEntry("sa-log", `  → Finding crossing subarray at mid=${mid}`, "log-info");

  // Scan left from mid
  let leftSum = -Infinity, sum = 0, maxL = mid;
  for (let i = mid; i >= l; i--) {
    colors[i] = "#f97316";
    drawBars(canvas, arr, colors);
    await sleep(Math.floor(delay * 0.3));
    sum += arr[i];
    if (sum > leftSum) { leftSum = sum; maxL = i; }
  }

  // Scan right from mid+1
  let rightSum = -Infinity;
  sum = 0;
  let maxR = mid + 1;
  for (let i = mid + 1; i <= r; i++) {
    colors[i] = "#60a5fa";
    drawBars(canvas, arr, colors);
    await sleep(Math.floor(delay * 0.3));
    sum += arr[i];
    if (sum > rightSum) { rightSum = sum; maxR = i; }
  }

  const crossSum = leftSum + rightSum;

  // Highlight crossing
  for (let i = maxL; i <= maxR; i++) colors[i] = "#e879f9";
  drawBars(canvas, arr, colors);
  logEntry("sa-log", `⊕ COMBINE cross[${maxL}..${maxR}]=${crossSum}, left=${leftRes.sum}, right=${rightRes.sum}`, "log-combine");
  await sleep(delay);

  for (let i = l; i <= r; i++) colors[i] = "#334155";
  drawBars(canvas, arr, colors);

  // Return best of three
  if (leftRes.sum >= rightRes.sum && leftRes.sum >= crossSum) {
    logEntry("sa-log", `  → Best: LEFT subarray [${leftRes.l}..${leftRes.r}] sum=${leftRes.sum}`, "log-divide");
    return leftRes;
  } else if (rightRes.sum >= leftRes.sum && rightRes.sum >= crossSum) {
    logEntry("sa-log", `  → Best: RIGHT subarray [${rightRes.l}..${rightRes.r}] sum=${rightRes.sum}`, "log-divide");
    return rightRes;
  } else {
    logEntry("sa-log", `  → Best: CROSS subarray [${maxL}..${maxR}] sum=${crossSum}`, "log-combine");
    return { l: maxL, r: maxR, sum: crossSum };
  }
}

document.getElementById("sa-gen").addEventListener("click", saGenArray);
document.getElementById("sa-play").addEventListener("click", saPlay);
document.getElementById("sa-reset").addEventListener("click", saReset);
saGenArray();

//  WINDOW RESIZE — redraw canvases

window.addEventListener("resize", () => {
  const msCanvas = document.getElementById("ms-canvas");
  if (msCanvas && msArray.length) {
    const c = setupCanvas("ms-canvas");
    drawBars(c, msArray, new Array(msArray.length).fill("#334155"));
  }
  const qsCanvas = document.getElementById("qs-canvas");
  if (qsCanvas && qsArray.length) {
    const c = setupCanvas("qs-canvas");
    drawBars(c, qsArray, new Array(qsArray.length).fill("#334155"));
  }
  const mmCanvas = document.getElementById("mm-canvas");
  if (mmCanvas && mmArray.length) {
    const c = setupCanvas("mm-canvas");
    drawBars(c, mmArray, new Array(mmArray.length).fill("#334155"));
  }
  const saCanvas = document.getElementById("sa-canvas");
  if (saCanvas && saArray.length) {
    const c = setupCanvas("sa-canvas");
    drawBars(c, saArray, new Array(saArray.length).fill("#334155"));
  }
});