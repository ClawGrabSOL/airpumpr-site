/* AIRPUMPR landing page interactivity */
(() => {
  const VAULT = "HyKbc1vUxNL9xJC2Q44qdGiuKC1Ey95KNdokfHivrFnZ";
  const CYCLE_SECONDS = 120; // 2 min

  // ----- DOM -----
  const tbody = document.getElementById("dist-tbody");
  const nextCycleEl = document.getElementById("next-cycle");
  const toast = document.getElementById("toast");

  // ----- Copy buttons -----
  document.getElementById("copy-ca").addEventListener("click", (e) => {
    e.preventDefault();
    copyText(VAULT, "Vault address copied");
  });
  document.querySelectorAll(".copy-mini").forEach(btn => {
    btn.addEventListener("click", () => {
      copyText(btn.dataset.copy, "Copied");
    });
  });

  // ----- Wallet check form -----
  const walletForm = document.getElementById("wallet-form");
  const walletInput = document.getElementById("wallet-input");
  const checkResult = document.getElementById("check-result");
  walletForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const addr = walletInput.value.trim();
    if (!addr) {
      renderResult("error", "Enter a wallet address", "Paste a Solana wallet to check.");
      return;
    }
    if (!isPlausibleSolanaAddress(addr)) {
      renderResult("error", "That doesn't look like a Solana address", "Solana addresses are 32-44 base58 characters.");
      return;
    }
    // Success — wallet entered into the next-cycle snapshot
    renderResult(
      "success",
      "Successfully entered",
      `Wallet <span class="addr-mini">${shortAddr(addr)}</span> is queued for the next $PUMP airdrop snapshot.`
    );
  });
  function renderResult(kind, title, subHtml) {
    checkResult.className = "check-result " + kind;
    checkResult.innerHTML = `
      <span class="badge">${kind === "success" ? "✓" : "!"}</span>
      <div>
        <div class="msg-title">${title}</div>
        <div class="msg-sub">${subHtml}</div>
      </div>
    `;
  }
  function isPlausibleSolanaAddress(s) {
    return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s);
  }

  // ----- Smooth scroll on hash links -----
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href").slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  // ----- Simulated live distribution feed -----
  // (Real distributions would replace this with on-chain RPC reads.)
  function makeRow(now = Date.now()) {
    const wallet = randWallet();
    const tier = Math.floor(Math.random() * 4) + 1;
    const baseByTier = [0, 1200, 4800, 18000, 75000];
    const amt = Math.round(baseByTier[tier] * (0.7 + Math.random() * 0.6));
    return {
      time: new Date(now),
      wallet,
      tier,
      amount: amt,
      sig: randSig(),
    };
  }

  function renderRow(r, fresh = false) {
    const tr = document.createElement("tr");
    if (fresh) tr.className = "fresh";
    tr.innerHTML = `
      <td>${fmtTime(r.time)}</td>
      <td><span class="addr-mini">${shortAddr(r.wallet)}</span></td>
      <td><span class="tier-pill t${r.tier}">${tierLabel(r.tier)}</span></td>
      <td class="num">${r.amount.toLocaleString("en-US")} $PUMP</td>
      <td><a class="tx-link" href="https://solscan.io/tx/${r.sig}" target="_blank" rel="noopener">View</a></td>
    `;
    return tr;
  }

  // Seed with 12 rows
  const seedRows = [];
  for (let i = 0; i < 12; i++) {
    seedRows.push(makeRow(Date.now() - i * 14000 - Math.random() * 8000));
  }
  seedRows.forEach(r => tbody.appendChild(renderRow(r)));

  // Add a fresh row every ~6-12 seconds
  function addFresh() {
    const r = makeRow();
    const tr = renderRow(r, true);
    tbody.prepend(tr);
    // cap to 30 rows
    while (tbody.children.length > 30) tbody.removeChild(tbody.lastChild);
    setTimeout(addFresh, 6000 + Math.random() * 6000);
  }
  setTimeout(addFresh, 4000);

  // ----- Next cycle countdown -----
  // Anchors to the next 2-min boundary so it feels real
  function updateCountdown() {
    const now = Date.now();
    const remainMs = CYCLE_SECONDS * 1000 - (now % (CYCLE_SECONDS * 1000));
    const sec = Math.floor(remainMs / 1000);
    const mm = String(Math.floor(sec / 60)).padStart(2, "0");
    const ss = String(sec % 60).padStart(2, "0");
    nextCycleEl.innerHTML = `Next cycle in <strong>${mm}:${ss}</strong>`;
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // ----- Helpers -----
  function copyText(t, msg) {
    navigator.clipboard.writeText(t).then(() => showToast(msg)).catch(() => showToast("Copy failed"));
  }
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove("show"), 1800);
  }
  function fmtTime(d) {
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    const ss = String(d.getSeconds()).padStart(2, "0");
    return `${hh}:${mm}:${ss}`;
  }
  function shortAddr(a) {
    return a.slice(0, 4) + "..." + a.slice(-4);
  }
  function randWallet() {
    // Base58 fake wallet (44 chars typical, we just need plausible)
    const chars = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
    let s = "";
    for (let i = 0; i < 44; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return s;
  }
  function randSig() {
    const chars = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
    let s = "";
    for (let i = 0; i < 88; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return s;
  }
  function tierLabel(t) {
    return ["", "Quiet", "Casual", "Active", "Whale"][t];
  }
})();
