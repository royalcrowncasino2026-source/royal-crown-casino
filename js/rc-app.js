const K = "royal_crown_v1";
let S = JSON.parse(localStorage.getItem(K) || "null") || { users: [], user: null, bal: 0, fee: 0, wgSec: 30, wgLen: 30, hist: [], utrs: [] };
let mode = "login", avT = null, avM = 1, avOn = false, avNet = 0, mines = [], mActive = false, mNet = 0, depT = null, depLeft = 300;
const save = () => { localStorage.setItem(K, JSON.stringify(S)); syncUi(); };
const stake = () => Math.max(1, Number(document.getElementById("stakeInp")?.value || 10));
const setStake = v => { const el = document.getElementById("stakeInp"); if (el) el.value = v; syncUi(); };
const log = m => { S.hist.unshift(`${new Date().toLocaleTimeString()} • ${m}`); S.hist = S.hist.slice(0, 30); };

function authMode(m) {
  mode = m;
  document.getElementById("regFields").classList.toggle("hide", m !== "reg");
  document.getElementById("gSubmit").textContent = m === "reg" ? "Create Account & Enter" : "Unlock Terminal";
}
function doAuth() {
  const ph = (document.getElementById("gPhone").value || "").replace(/\D/g, "").slice(-10);
  const pin = (document.getElementById("gPin").value || "").trim();
  const msg = document.getElementById("gMsg");
  if (!/^\d{10}$/.test(ph) || !/^\d{4}$/.test(pin)) { msg.textContent = "10-digit phone aur 4-digit PIN daalo."; return; }
  if (mode === "reg") {
    const name = (document.getElementById("gName").value || "").trim() || "Player";
    const dob = (document.getElementById("gDob").value || "").trim();
    if (!dob) { msg.textContent = "DOB select karo."; return; }
    if (S.users.some(u => u.ph === ph)) { msg.textContent = "Ye number pehle se registered hai."; return; }
    const u = { ph, pin, name, dob }; S.users.push(u); S.user = u; log(`Registered ${name}`); save();
  } else {
    const u = S.users.find(x => x.ph === ph && x.pin === pin);
    if (!u) { msg.textContent = "Phone ya PIN galat hai."; return; }
    S.user = u; log(`Login ${u.name}`); save();
  }
}
function logout() { S.user = null; save(); }
function charge(amt) { const f = +(amt * .2).toFixed(2); if (S.bal < amt) return null; S.bal = +(S.bal - amt).toFixed(2); S.fee = +(S.fee + f).toFixed(2); return { f, net: +(amt - f).toFixed(2) }; }
function go(v) { ["wingo", "games", "wallet", "wheel"].forEach(x => document.getElementById("v-" + x).classList.toggle("hide", x !== v)); document.querySelectorAll(".nav button").forEach(b => b.classList.toggle("on", b.dataset.v === v)); }
function setWg(s) { S.wgLen = s; S.wgSec = s; save(); }
function betWg(pick, m) {
  const a = stake(), c = charge(a); if (!c) return alert("Balance kam hai, Deposit karo.");
  const r = Math.floor(Math.random() * 10), col = r === 0 || r === 5 ? "Violet" : (r % 2 ? "Green" : "Red"), bs = r >= 5 ? "Big" : "Small";
  const win = pick === col || pick === bs || pick === String(r);
  if (win) { const p = +(c.net * m).toFixed(2); S.bal = +(S.bal + p).toFixed(2); log(`WinGo ${pick} WIN +₹${p} (Ball ${r})`); }
  else { log(`WinGo ${pick} LOSS -₹${a} (Ball ${r}, Fee ₹${c.f})`); }
  save();
}
function startAv() {
  if (avOn) return; const a = stake(), c = charge(a); if (!c) return alert("Balance kam hai.");
  avNet = c.net; avM = 1; avOn = true; const end = +(1.2 + Math.random() * 3.5).toFixed(2);
  document.getElementById("avStart").disabled = true; document.getElementById("avCash").disabled = false; save();
  avT = setInterval(() => { avM = +(avM + .08).toFixed(2); document.getElementById("avMult").textContent = avM.toFixed(2) + "x"; if (avM >= end) { clearInterval(avT); avOn = false; document.getElementById("avStart").disabled = false; document.getElementById("avCash").disabled = true; log(`Aviator FLEW ${end}x`); save(); } }, 180);
}
function cashAv() { if (!avOn) return; clearInterval(avT); avOn = false; const p = +(avNet * avM).toFixed(2); S.bal = +(S.bal + p).toFixed(2); document.getElementById("avStart").disabled = false; document.getElementById("avCash").disabled = true; log(`Aviator CASH ${avM}x +₹${p}`); save(); }
function playDvt(pick) { const a = stake(), c = charge(a); if (!c) return alert("Balance kam hai."); const opts = ["Dragon", "Tiger", "Tie"], res = opts[Math.floor(Math.random() * 3)]; if (pick === res) { const p = +(c.net * (res === "Tie" ? 4 : 1.9)).toFixed(2); S.bal = +(S.bal + p).toFixed(2); log(`DvT ${pick} WIN +₹${p}`); } else { log(`DvT ${pick} LOSS (${res})`); } save(); }
function startMines() { const a = stake(), c = charge(a); if (!c) return alert("Balance kam hai."); mNet = c.net; mActive = true; mines = []; while (mines.length < 3) { const r = Math.floor(Math.random() * 15); if (!mines.includes(r)) mines.push(r); } const g = document.getElementById("minesGrid"); g.innerHTML = ""; for (let i = 0; i < 15; i++) { const b = document.createElement("button"); b.className = "ball"; b.textContent = "?"; b.onclick = () => tapMine(i, b); g.appendChild(b); } save(); }
function tapMine(i, b) { if (!mActive || b.disabled) return; b.disabled = true; if (mines.includes(i)) { b.textContent = "💣"; mActive = false; log("Mines BOOM"); } else { b.textContent = "💎"; const p = +(mNet * 1.25).toFixed(2); S.bal = +(S.bal + p).toFixed(2); log(`Mines SAFE +₹${p}`); } save(); }
function spinWh() { const pr = [0, 10, 25, 50, 100], v = pr[Math.floor(Math.random() * pr.length)]; S.bal = +(S.bal + v).toFixed(2); document.getElementById("whOut").textContent = v ? `Won ₹${v}` : "Try Again"; log(`Wheel +₹${v}`); save(); }
function openDep() { depLeft = 300; clearInterval(depT); const el = document.getElementById("depBox"); el.classList.remove("hide"); el.style.display = "flex"; depT = setInterval(() => { depLeft = Math.max(0, depLeft - 1); document.getElementById("depT").textContent = `${String(Math.floor(depLeft / 60)).padStart(2, "0")}:${String(depLeft % 60).padStart(2, "0")}`; }, 1000); }
function closeDep() { clearInterval(depT); const el = document.getElementById("depBox"); el.style.display = "none"; el.classList.add("hide"); }
function addDep() { const a = +document.getElementById("depAmt").value, u = document.getElementById("depUtr").value.trim(); if (a < 100 || u.length < 6 || S.utrs.includes(u)) return alert("Min ₹100 / unique UTR daalo."); S.utrs.push(u); S.bal = +(S.bal + a).toFixed(2); log(`Deposit +₹${a} (${u})`); closeDep(); save(); }
function openWd() { const a = +prompt("Withdraw amount (min ₹100):"); if (!a || a < 100 || S.bal < a) return alert("Invalid / kam balance."); S.bal = +(S.bal - a).toFixed(2); log(`Withdraw -₹${a}`); save(); }

function syncUi() {
  const locked = !S.user;
  document.getElementById("gateBox")?.classList.toggle("hide", !locked);
  document.getElementById("appBox")?.classList.toggle("hide", locked);
  if (locked) return;
  const a = stake();
  document.getElementById("balTxt").textContent = "₹" + S.bal.toFixed(2);
  document.getElementById("wBal").textContent = "₹" + S.bal.toFixed(2);
  document.getElementById("wFee").textContent = "₹" + S.fee.toFixed(2);
  document.getElementById("wgFee").textContent = "₹" + (a * .2).toFixed(2);
  document.getElementById("uLine").textContent = `${S.user.name} • +91 ${S.user.ph}`;
  document.getElementById("histBox").innerHTML = S.hist.map(x => `<div>• ${x}</div>`).join("") || "No bets yet";
}
document.addEventListener("DOMContentLoaded", () => {
  const bg = document.getElementById("wgBalls");
  for (let i = 0; i < 10; i++) { const b = document.createElement("button"); b.className = "ball"; b.textContent = i; b.onclick = () => betWg(String(i), 6); bg.appendChild(b); }
  setInterval(() => { S.wgSec = S.wgSec <= 1 ? S.wgLen : S.wgSec - 1; const el = document.getElementById("wgTimer"); if (el) el.textContent = "00:" + String(S.wgSec).padStart(2, "0"); }, 1000);
  syncUi();
});
