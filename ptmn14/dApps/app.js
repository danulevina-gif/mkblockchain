// ===== Elemen Tampilan =====
const elStatus = document.getElementById("status");
const elDaftar = document.getElementById("daftar");
const elJumlah = document.getElementById("jumlah");
const elTx = document.getElementById("elTx");
const elFormDaftar = document.getElementById("elDaftar");
const elTransfer = document.getElementById("elTransfer");
const elSimpanDokumen = document.getElementById("elSimpanDokumen");
const elDokumen = document.getElementById("dokumen");
const elFeed = document.getElementById("elFeed");

// Label sesuai enum Status di QurbanChain.sol: 0=Terdaftar, 1=DalamPerjalanan, 2=SampaiTujuan, 3=Disembelih
const LABEL_STATUS = ["Terdaftar", "Dalam Perjalanan", "Sampai Tujuan", "Telah Disembelih"];
const KELAS_BADGE = ["terdaftar", "dalamperjalanan", "sampaitujuan", "disembelih"];

// ===== ABI Lengkap QurbanChain.sol =====
const abi = [
  "function totalHewan() view returns (uint256)",
  "function getDetailHewan(uint256 _id) view returns (uint256 id, string jenis, uint256 berat, string lokasi, address pemilikSaatIni, string statusSaatIni, uint256 umurBulan, bool sehat)",
  "function dokumenHewan(uint256) view returns (string)",
  "function daftarkanHewan(string _jenis, uint256 _berat, string _lokasi, uint256 _umurBulan, bool _sehat)",
  "function updateStatus(uint256 _id, uint8 _statusBaru)",
  "function transferKepemilikan(uint256 _id, address _pemilikBaru)",
  "function simpanDokumen(uint256 _id, string _cid)",
  "event HewanDidaftarkan(uint256 indexed id, string jenis, address indexed pemilik)",
  "event StatusDiperbarui(uint256 indexed id, uint8 statusBaru)",
  "event KepemilikanBerpindah(uint256 indexed id, address pemilikLama, address pemilikBaru)",
  "event DokumenDitautkan(uint256 indexed idHewan, string cid, address pelaku)"
];

// ===== Koneksi Provider & Contract =====
const alamatKontrak = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
const readProvider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
const kontrak = new ethers.Contract(alamatKontrak, abi, readProvider);

function setStatusTx(el, tahap, pesan) {
  el.className = "tx tx-" + tahap;
  el.innerText = pesan;
}

// ===== Helper Pindah Jaringan Otomatis ke Hardhat Local (Chain ID 31337) =====
async function pastikanJaringanHardhat() {
  if (!window.ethereum) throw new Error("MetaMask tidak ditemukan.");
  const chainIdHardhat = "0x7a69"; // 31337 dalam heksadesimal
  const chainSaatIni = await window.ethereum.request({ method: "eth_chainId" });

  if (chainSaatIni !== chainIdHardhat) {
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: chainIdHardhat }]
      });
    } catch (err) {
      if (err.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [{
            chainId: chainIdHardhat,
            chainName: "Hardhat Local",
            rpcUrls: ["http://127.0.0.1:8545"],
            nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 }
          }]
        });
      } else {
        throw err;
      }
    }
  }
}

// ===== Pertemuan 9: Connect Wallet =====
async function hubungkanWallet() {
  try {
    await pastikanJaringanHardhat();
    const walletProvider = new ethers.BrowserProvider(window.ethereum);
    const akun = await walletProvider.send("eth_requestAccounts", []);
    const alamat = akun[0];
    document.getElementById("address").innerText = alamat;
    const saldo = await readProvider.getBalance(alamat);
    document.getElementById("saldo").innerText = ethers.formatEther(saldo) + " ETH";
  } catch (e) {
    document.getElementById("address").innerText = "Gagal connect — cek MetaMask.";
    console.error(e);
  }
}
document.getElementById("btnConnect").onclick = hubungkanWallet;

// ===== Pertemuan 10: Membaca Data Smart Contract =====
async function muatStatus() {
  try {
    elStatus.innerText = "Memuat...";
    const h = await kontrak.getDetailHewan(1);
    elStatus.innerText = `#${h.id} - ${h.jenis} (${h.berat.toString()} kg, ${h.umurBulan.toString()} bln) | Lokasi: ${h.lokasi} | Status: ${h.statusSaatIni}`;
  } catch (e) {
    elStatus.innerText = "Hewan #1 belum ada di sistem.";
    console.error(e);
  }
}
document.getElementById("btnMuat").onclick = muatStatus;

async function muatDashboard() {
  try {
    elDaftar.innerText = "Memuat...";
    const total = Number(await kontrak.totalHewan());
    elJumlah.innerText = total.toString();

    if (total === 0) {
      elDaftar.innerText = "Belum ada data hewan qurban.";
      return;
    }

    const ids = Array.from({ length: total }, (_, i) => i + 1);
    const [hasil, daftarCid] = await Promise.all([
      Promise.all(ids.map((id) => kontrak.getDetailHewan(id))),
      Promise.all(ids.map((id) => kontrak.dokumenHewan(id)))
    ]);

    elDaftar.innerHTML = hasil.map((h, i) => {
      const idxStatus = LABEL_STATUS.indexOf(h.statusSaatIni);
      const kelas = idxStatus >= 0 ? KELAS_BADGE[idxStatus] : "terdaftar";
      const cid = daftarCid[i];
      const blokDokumen = cid
        ? `<br><small>Dokumen IPFS: <a href="https://gateway.pinata.cloud/ipfs/${escapeHtml(cid)}" target="_blank" rel="noopener">Buka Dokumen (IPFS)</a> | CID: <code>${escapeHtml(cid)}</code></small>`
        : "";
      return `<div class="kartu">
        <strong>Hewan #${h.id}: ${escapeHtml(h.jenis)}</strong> (${h.berat.toString()} kg, Umur: ${h.umurBulan.toString()} bln) — 
        <span class="badge badge-${kelas}">${h.statusSaatIni}</span>
        <br><small>Lokasi: ${escapeHtml(h.lokasi)} | Pemilik: ${h.pemilikSaatIni}</small>${blokDokumen}
      </div>`;
    }).join("");
  } catch (e) {
    elDaftar.innerText = "Gagal memuat dashboard.";
    console.error(e);
  }
}
document.getElementById("btnRefresh").onclick = muatDashboard;

async function muatAman() {
  try {
    const net = await readProvider.getNetwork();
    if (net.chainId !== 31337n) {
      elStatus.innerText = "Pindah ke jaringan Hardhat Local dulu.";
      return;
    }
    await muatDashboard();
  } catch (e) {
    elStatus.innerText = "Gagal membaca: cek alamat contract dan ABI.";
    console.error(e);
  }
}

// ===== Pertemuan 14: Membaca Dokumen IPFS On-Chain =====
async function muatDokumen(id) {
  if (!id) {
    elDokumen.innerHTML = "";
    return;
  }
  try {
    const cid = await kontrak.dokumenHewan(Number(id));
    if (!cid) {
      elDokumen.innerHTML = `<small class="muted-hint">Belum ada dokumen IPFS untuk Hewan #${Number(id)}.</small>`;
      return;
    }
    const cidAman = escapeHtml(cid);
    elDokumen.innerHTML = `<div class="info-box">
      <span class="info-label">Dokumen Terverifikasi (Hewan #${Number(id)})</span>
      <a href="https://gateway.pinata.cloud/ipfs/${cidAman}" target="_blank" rel="noopener">Buka Dokumen (IPFS)</a>
      <br><small class="mono-text">CID: ${cidAman}</small>
    </div>`;
  } catch (e) {
    elDokumen.innerHTML = '<small class="muted-hint">Gagal memuat dokumen IPFS.</small>';
    console.error(e);
  }
}

// ===== Pertemuan 11: Menulis ke Smart Contract =====
async function dapatkanKontrakTulis() {
  await pastikanJaringanHardhat();
  const walletProvider = new ethers.BrowserProvider(window.ethereum);
  const signer = await walletProvider.getSigner();
  return kontrak.connect(signer);
}

async function isiPilihanHewan() {
  try {
    const total = Number(await kontrak.totalHewan());
    const pilih = document.getElementById("pilihHewan");
    const pilihTransfer = document.getElementById("pilihTransferHewan");
    const pilihDokumen = document.getElementById("pilihDokumenHewan");
    pilih.innerHTML = "";
    pilihTransfer.innerHTML = "";
    pilihDokumen.innerHTML = "";

    for (let i = 1; i <= total; i++) {
      const opt = document.createElement("option");
      opt.value = String(i);
      opt.textContent = "Hewan #" + i;
      pilih.appendChild(opt);
      pilihTransfer.appendChild(opt.cloneNode(true));
      pilihDokumen.appendChild(opt.cloneNode(true));
    }
    if (total === 0) {
      elTx.innerText = "Belum ada hewan — daftarkan hewan dulu (Tahap 1).";
    } else {
      await muatDokumen(pilihDokumen.value);
    }
  } catch (e) {
    console.error(e);
  }
}
isiPilihanHewan();

// Tahap 1: Daftar Hewan Baru
async function kirimDaftarHewan() {
  const jenis = document.getElementById("jenisHewan").value;
  const berat = Number(document.getElementById("beratKg").value);
  const lokasi = document.getElementById("lokasiHewan").value.trim();
  const umur = Number(document.getElementById("umurBulan").value);
  const sehat = document.getElementById("kondisiSehat").value === "true";

  if (!berat || berat <= 0 || !lokasi || !umur) {
    setStatusTx(elFormDaftar, "gagal", "Lengkapi berat (>0), lokasi, dan umur hewan terlebih dahulu.");
    return;
  }
  if (jenis === "Kambing" && umur < 12) {
    setStatusTx(elFormDaftar, "gagal", "Validasi Syariat: Kambing minimal berumur 12 bulan.");
    return;
  }
  if (jenis === "Sapi" && umur < 24) {
    setStatusTx(elFormDaftar, "gagal", "Validasi Syariat: Sapi minimal berumur 24 bulan.");
    return;
  }
  if (!sehat) {
    setStatusTx(elFormDaftar, "gagal", "Validasi Syariat: Hewan qurban harus sehat dan tidak cacat.");
    return;
  }

  try {
    const kontrakTulis = await dapatkanKontrakTulis();
    setStatusTx(elFormDaftar, "signing", "Menunggu tanda tangan di MetaMask...");
    const tx = await kontrakTulis.daftarkanHewan(jenis, berat, lokasi, umur, sehat);
    setStatusTx(elFormDaftar, "pending", "Transaksi dikirim, menunggu konfirmasi...");
    const receipt = await tx.wait();

    if (receipt.status === 1) {
      setStatusTx(elFormDaftar, "confirmed", "Berhasil! Hewan terdaftar. Hash: " + tx.hash);
      infoHewanCache.clear();
      await muatDashboard();
      await isiPilihanHewan();
      await isiPilihanFeed();
    } else {
      setStatusTx(elFormDaftar, "gagal", "Gagal (revert).");
    }
  } catch (e) {
    if (e.code === 4001 || e.code === "ACTION_REJECTED") {
      setStatusTx(elFormDaftar, "gagal", "Transaksi dibatalkan pengguna.");
    } else if (e.reason) {
      setStatusTx(elFormDaftar, "gagal", "Ditolak Contract: " + e.reason);
    } else {
      setStatusTx(elFormDaftar, "gagal", "Error: " + (e.shortMessage || e.message));
    }
    console.error(e);
  }
}
document.getElementById("btnDaftar").onclick = kirimDaftarHewan;

// Tahap 2: Ubah Status Hewan
async function kirimStatusAman() {
  const id = document.getElementById("pilihHewan").value;
  const status = document.getElementById("pilihStatus").value;
  if (!id || !status) {
    setStatusTx(elTx, "gagal", "Pilih hewan dan status baru dulu.");
    return;
  }

  try {
    const kontrakTulis = await dapatkanKontrakTulis();
    setStatusTx(elTx, "signing", "Menunggu tanda tangan di MetaMask...");
    const tx = await kontrakTulis.updateStatus(Number(id), Number(status));
    setStatusTx(elTx, "pending", "Transaksi dikirim, menunggu konfirmasi...");
    const receipt = await tx.wait();

    if (receipt.status === 1) {
      setStatusTx(elTx, "confirmed", "Berhasil! Hash: " + tx.hash);
      await muatDashboard();
    } else {
      setStatusTx(elTx, "gagal", "Gagal (revert) — cek aturan di contract.");
    }
  } catch (e) {
    if (e.code === 4001 || e.code === "ACTION_REJECTED") {
      setStatusTx(elTx, "gagal", "Transaksi dibatalkan pengguna.");
    } else if (e.reason) {
      setStatusTx(elTx, "gagal", "Ditolak Contract: " + e.reason);
    } else {
      setStatusTx(elTx, "gagal", "Error: " + (e.shortMessage || e.message));
    }
    console.error(e);
  }
}
document.getElementById("btnKirim").onclick = kirimStatusAman;

// Tahap 3: Transfer Kepemilikan Hewan
async function kirimTransfer() {
  const id = document.getElementById("pilihTransferHewan").value;
  const penerima = document.getElementById("penerimaBaru").value.trim();
  if (!id || !penerima) {
    setStatusTx(elTransfer, "gagal", "Pilih hewan dan isi alamat penerima dulu.");
    return;
  }

  try {
    const kontrakTulis = await dapatkanKontrakTulis();
    setStatusTx(elTransfer, "signing", "Menunggu tanda tangan di MetaMask...");
    const tx = await kontrakTulis.transferKepemilikan(Number(id), penerima);
    setStatusTx(elTransfer, "pending", "Transaksi dikirim, menunggu konfirmasi...");
    const receipt = await tx.wait();

    if (receipt.status === 1) {
      setStatusTx(elTransfer, "confirmed", "Berhasil! Kepemilikan berpindah. Hash: " + tx.hash);
      await muatDashboard();
    } else {
      setStatusTx(elTransfer, "gagal", "Gagal (revert) — cek aturan di contract.");
    }
  } catch (e) {
    if (e.code === 4001 || e.code === "ACTION_REJECTED") {
      setStatusTx(elTransfer, "gagal", "Transaksi dibatalkan pengguna.");
    } else if (e.reason) {
      setStatusTx(elTransfer, "gagal", "Ditolak Contract: " + e.reason);
    } else {
      setStatusTx(elTransfer, "gagal", "Error: " + (e.shortMessage || e.message));
    }
    console.error(e);
  }
}
document.getElementById("btnTransfer").onclick = kirimTransfer;

// Pertemuan 14: Tautkan Dokumen IPFS ke Blockchain
async function kirimDokumen(event) {
  event.preventDefault();
  const id = document.getElementById("pilihDokumenHewan").value;
  const cid = document.getElementById("inputCid").value.trim();
  if (!id || !cid) {
    setStatusTx(elSimpanDokumen, "gagal", "Pilih hewan dan isi CID dokumen dulu.");
    return;
  }

  try {
    const kontrakTulis = await dapatkanKontrakTulis();
    setStatusTx(elSimpanDokumen, "signing", "Menunggu tanda tangan di MetaMask...");
    const tx = await kontrakTulis.simpanDokumen(Number(id), cid);
    setStatusTx(elSimpanDokumen, "pending", "Transaksi dikirim, menunggu konfirmasi...");
    const receipt = await tx.wait();

    if (receipt.status === 1) {
      setStatusTx(elSimpanDokumen, "confirmed", "Berhasil! Dokumen ditautkan. Hash: " + tx.hash);
      await muatDokumen(id);
      await muatDashboard();
    } else {
      setStatusTx(elSimpanDokumen, "gagal", "Gagal (revert) — cek aturan di contract.");
    }
  } catch (e) {
    if (e.code === 4001 || e.code === "ACTION_REJECTED") {
      setStatusTx(elSimpanDokumen, "gagal", "Transaksi dibatalkan pengguna.");
    } else if (e.reason) {
      setStatusTx(elSimpanDokumen, "gagal", "Ditolak Contract: " + e.reason);
    } else {
      setStatusTx(elSimpanDokumen, "gagal", "Error: " + (e.shortMessage || e.message));
    }
    console.error(e);
  }
}
document.getElementById("formDokumen").addEventListener("submit", kirimDokumen);
document.getElementById("pilihDokumenHewan").addEventListener("change", (e) => {
  muatDokumen(e.target.value);
});

muatAman();

// ===== Pertemuan 12: Event Listening & Real-Time Live Feed =====
const infoHewanCache = new Map();
const feedTampil = new Set();

function sudahTampil(data) {
  const log = normalisasiLog(data.log);
  if (!log || !log.transactionHash) return false;
  const kunci = `${log.transactionHash}-${log.index ?? 0}-${data.eventName}`;
  if (feedTampil.has(kunci)) return true;
  feedTampil.add(kunci);
  return false;
}

function singkatAlamat(alamat) {
  const a = String(alamat);
  return a.slice(0, 6) + "..." + a.slice(-4);
}

function singkatHash(hash) {
  const h = String(hash);
  return h.slice(0, 6) + "..." + h.slice(-4);
}

function escapeHtml(teks) {
  return String(teks)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatWaktuBlok(timestampDetik) {
  const fmt = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  });
  const bagian = {};
  for (const p of fmt.formatToParts(new Date(Number(timestampDetik) * 1000))) {
    if (p.type !== "literal") bagian[p.type] = p.value;
  }
  return `${bagian.day} ${bagian.month} ${bagian.year}, ${bagian.hour}:${bagian.minute} WIB`;
}

async function ambilInfoHewan(id) {
  const numId = Number(id);
  if (infoHewanCache.has(numId)) return infoHewanCache.get(numId);
  try {
    const h = await kontrak.getDetailHewan(numId);
    const info = { jenis: h.jenis, berat: h.berat.toString(), lokasi: h.lokasi };
    infoHewanCache.set(numId, info);
    return info;
  } catch (e) {
    return { jenis: "-", berat: "-", lokasi: "-" };
  }
}

async function ambilWaktuBlok(blockNumber) {
  try {
    const blok = await readProvider.getBlock(blockNumber);
    return formatWaktuBlok(blok.timestamp);
  } catch (e) {
    return "-";
  }
}

function normalisasiLog(event) {
  if (!event) return null;
  return event.log || event;
}

async function buatItemFeed(data) {
  if (sudahTampil(data)) return "";
  const info = await ambilInfoHewan(data.id);
  const log = normalisasiLog(data.log);
  const waktu = log ? await ambilWaktuBlok(log.blockNumber) : "-";
  const blok = log && log.blockNumber != null ? "#" + log.blockNumber : "-";
  const tx = log && log.transactionHash ? singkatHash(log.transactionHash) : "-";

  let judul, barisAktor;
  if (data.eventName === "HewanDidaftarkan") {
    judul = `Hewan #${data.id} — Terdaftar <span class="badge badge-terdaftar">Terdaftar</span>`;
    barisAktor = `Admin Pendaftar: ${singkatAlamat(data.pemilik)} &middot; Event: HewanDidaftarkan`;
  } else if (data.eventName === "KepemilikanBerpindah") {
    judul = `Hewan #${data.id} — Pindah Pemilik <span class="badge badge-sampaitujuan">Transfer</span>`;
    barisAktor = `Dari ${singkatAlamat(data.pemilikLama)} ke ${singkatAlamat(data.pemilikBaru)} &middot; Event: KepemilikanBerpindah`;
  } else if (data.eventName === "DokumenDitautkan") {
    judul = `Hewan #${data.id} — Dokumen Ditautkan <span class="badge badge-terdaftar">IPFS</span>`;
    barisAktor = `CID: ${escapeHtml(singkatHash(data.cid))} &middot; Pelaku: ${singkatAlamat(data.pelaku)} &middot; Event: DokumenDitautkan`;
  } else {
    const idx = Number(data.statusBaru);
    const label = LABEL_STATUS[idx] || "Status Baru";
    const kelas = KELAS_BADGE[idx] || "terdaftar";
    judul = `Hewan #${data.id} — ${label} <span class="badge badge-${kelas}">${label}</span>`;
    barisAktor = `Status Diperbarui &middot; Event: StatusDiperbarui`;
  }

  return `<div class="item">
    <div class="feed-judul">${judul}</div>
    <div class="feed-meta">${escapeHtml(info.jenis)} &middot; ${info.berat} kg &middot; ${escapeHtml(info.lokasi)}</div>
    <div class="feed-meta">${waktu} &middot; Blok ${blok} &middot; tx ${tx}</div>
    <div class="feed-meta">${barisAktor}</div>
  </div>`;
}

// Handler Listener Live (insert di atas / afterbegin)
async function handlerDaftar(id, jenis, pemilik, event) {
  const html = await buatItemFeed({ eventName: "HewanDidaftarkan", id, jenis, pemilik, log: event });
  elFeed.insertAdjacentHTML("afterbegin", html);
}

async function handlerStatus(id, statusBaru, event) {
  const html = await buatItemFeed({ eventName: "StatusDiperbarui", id, statusBaru, log: event });
  elFeed.insertAdjacentHTML("afterbegin", html);
}

async function handlerPindah(id, pemilikLama, pemilikBaru, event) {
  const html = await buatItemFeed({ eventName: "KepemilikanBerpindah", id, pemilikLama, pemilikBaru, log: event });
  elFeed.insertAdjacentHTML("afterbegin", html);
}

async function handlerDokumen(idHewan, cid, pelaku, event) {
  const html = await buatItemFeed({ eventName: "DokumenDitautkan", id: idHewan, cid, pelaku, log: event });
  elFeed.insertAdjacentHTML("afterbegin", html);
}

let listenerAktif = false;
function pasangListener() {
  if (listenerAktif) return;
  kontrak.on("HewanDidaftarkan", handlerDaftar);
  kontrak.on("StatusDiperbarui", handlerStatus);
  kontrak.on("KepemilikanBerpindah", handlerPindah);
  kontrak.on("DokumenDitautkan", handlerDokumen);
  listenerAktif = true;
}

// Tahap 4: Memuat Histori Event (queryFilter)
async function muatFeed(idFilter = "") {
  try {
    elFeed.innerHTML = "Memuat riwayat event...";

    const filterId = idFilter ? Number(idFilter) : null;

    const [evDaftar, evStatus, evPindah, evDokumen] = await Promise.all([
      kontrak.queryFilter(kontrak.filters.HewanDidaftarkan(filterId), 0, "latest"),
      kontrak.queryFilter(kontrak.filters.StatusDiperbarui(filterId), 0, "latest"),
      kontrak.queryFilter(kontrak.filters.KepemilikanBerpindah(filterId), 0, "latest"),
      kontrak.queryFilter(kontrak.filters.DokumenDitautkan(filterId), 0, "latest")
    ]);

    const semuaEvent = [
      ...evDaftar.map((e) => ({ type: "HewanDidaftarkan", log: e, args: e.args })),
      ...evStatus.map((e) => ({ type: "StatusDiperbarui", log: e, args: e.args })),
      ...evPindah.map((e) => ({ type: "KepemilikanBerpindah", log: e, args: e.args })),
      ...evDokumen.map((e) => ({ type: "DokumenDitautkan", log: e, args: e.args }))
    ].sort((a, b) => (a.log.blockNumber - b.log.blockNumber) || (a.log.index - b.log.index));

    elFeed.innerHTML = "";
    feedTampil.clear();
    if (semuaEvent.length === 0) {
      elFeed.innerText = "Belum ada riwayat event tercatat.";
    } else {
      for (const item of semuaEvent) {
        let html = "";
        if (item.type === "HewanDidaftarkan") {
          html = await buatItemFeed({ eventName: item.type, id: item.args.id, jenis: item.args.jenis, pemilik: item.args.pemilik, log: item.log });
        } else if (item.type === "StatusDiperbarui") {
          html = await buatItemFeed({ eventName: item.type, id: item.args.id, statusBaru: item.args.statusBaru, log: item.log });
        } else if (item.type === "KepemilikanBerpindah") {
          html = await buatItemFeed({ eventName: item.type, id: item.args.id, pemilikLama: item.args.pemilikLama, pemilikBaru: item.args.pemilikBaru, log: item.log });
        } else if (item.type === "DokumenDitautkan") {
          html = await buatItemFeed({ eventName: item.type, id: item.args.idHewan, cid: item.args.cid, pelaku: item.args.pelaku, log: item.log });
        }
        elFeed.insertAdjacentHTML("beforeend", html);
      }
    }

    pasangListener();
  } catch (e) {
    elFeed.innerText = "Gagal memuat feed: cek alamat contract dan ABI.";
    console.error(e);
  }
}

async function isiPilihanFeed() {
  try {
    const total = Number(await kontrak.totalHewan());
    const pilih = document.getElementById("pilihFeedHewan");
    pilih.innerHTML = '<option value="">Semua hewan</option>';
    for (let i = 1; i <= total; i++) {
      const opt = document.createElement("option");
      opt.value = String(i);
      opt.textContent = "Hewan #" + i;
      pilih.appendChild(opt);
    }
  } catch (e) {
    console.error(e);
  }
}

document.getElementById("btnFilterFeed").onclick = () => {
  muatFeed(document.getElementById("pilihFeedHewan").value);
};

muatFeed();
isiPilihanFeed();

// Tahap 5: Lepas Listener saat halaman ditutup
function lepasListener() {
  kontrak.off("HewanDidaftarkan", handlerDaftar);
  kontrak.off("StatusDiperbarui", handlerStatus);
  kontrak.off("KepemilikanBerpindah", handlerPindah);
  kontrak.off("DokumenDitautkan", handlerDokumen);
  listenerAktif = false;
}
window.addEventListener("beforeunload", lepasListener);