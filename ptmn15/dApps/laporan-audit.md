# Laporan Audit Keamanan dApp - QurbanChain

## Inventaris Fungsi Tulis

| Fungsi | Boleh Dipanggil | Pengaman | Hasil Uji |
| --- | --- | --- | --- |
| `tambahAdmin` | `isAdmin` (`hanyaAdmin`) | `require(_adminBaru != address(0))`, `!isAdmin[_adminBaru]` | Terlindungi modifier `hanyaAdmin` |
| `daftarkanHewan` | `isAdmin` (`hanyaAdmin`) | `hanyaAdmin`, validasi berat > 0, jenis (`Kambing`/`Sapi`), umur minimum, lokasi, dan `_sehat` | Revert untuk bukan-admin (`"Gagal: Anda bukan admin!"`) |
| `updateStatus` | `pemilikSaatIni` atau `isAdmin` (`hanyaPemilikAtauAdmin`) | `hanyaPemilikAtauAdmin`, ID valid, urutan status (`+1`) | Revert untuk bukan-pemilik (`"Gagal: Hanya pemilik atau admin yang berwenang!"`) dan lompat status |
| `transferKepemilikan` | `pemilikSaatIni` atau `isAdmin` (`hanyaPemilikAtauAdmin`) | `hanyaPemilikAtauAdmin`, ID valid, penerima bukan `address(0)` | Revert untuk bukan-pemilik; **Temuan T1** sebelum perbaikan |

## Temuan

### T1 - `transferKepemilikan` membolehkan transfer ke pemilik yang sama dan hewan yang sudah disembelih (Sedang)
- **Bukti:** Test awal `"TEMUAN T1: transferKepemilikan masih bisa dikirim ke pemilik yang sama"` hijau (`5 passing`), membuktikan transfer ke `admin.address` dan hewan berstatus `Disembelih` masih lolos.
- **Rekomendasi:** Tambahkan validasi pada `transferKepemilikan` di `QurbanChain.sol`:
  `require(_pemilikBaru != hewanQurban[_id].pemilikSaatIni, "Pemilik baru tidak boleh sama dengan pemilik saat ini");`
  `require(hewanQurban[_id].status != Status.Disembelih, "Hewan yang sudah disembelih tidak dapat ditransfer");`
- **Status:** **Diperbaiki** — sudah ditambahkan ke `QurbanChain.sol`, di-compile ulang, dan diverifikasi ulang lewat `npx hardhat test test/Audit13.test.ts` (`5 passing`).

### T2 - Reentrancy: tidak berlaku (Info, bukan temuan)
- **Bukti:** Pencarian `.transfer(`, `.call(`, dan `payable` pada `QurbanChain.sol` berjumlah `0` baris (kata `transfer` hanya merujuk pada nama fungsi `transferKepemilikan`), dan contract tidak menyimpan saldo ETH.
- **Rekomendasi:** Tidak diperlukan `ReentrancyGuard` selama tidak ada pemanggilan eksternal atau penyimpanan dana ETH.
- **Status:** Tidak perlu diperbaiki.

### T3 - Audit UI & Kebersihan Repo (Info)
- **Bukti:** `alamatKontrak` di `app.js` (`0x5FbDB2315678afecb367f032d93F642f64180aa3`) sesuai hasil deploy terbaru, tidak ada *private key*/*seed phrase* di kode frontend/repo, dan validasi form menolak input tidak valid sebelum transaksi dibuat.
- **Status:** Aman.