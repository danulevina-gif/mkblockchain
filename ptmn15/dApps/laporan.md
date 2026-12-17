# integrasi front end dan web3 #

## langkah praktikum ##

1. cek instalasi node dan npm (node -v, npm -v)
2. jika belum tersedia install via https://nodejs.org/id/download
3. bukti node js dan npm
![alt text](<Screenshot 2026-10-26 134842.png>)

4. buat folder baru dengan nama dApps

![alt text](image.png)

5. cd ptmn9/dApps
6. npm init -y
7. install framework hardhat
npm install --save-dev hardhat 

8. menjalankan hardhat (npx hardhat --init)

9. unduh dan tempatkan file smart contract yang dibuat dari remix.id ke folder contracts

10. compile projek dApps dengan perintah (npx hardhat compile)
![alt text](image-1.png)

11. menjalankan node untuk mendapatkan aktor dan address (npx hardhat node)
![alt text](image-2.png)

12. Membuat script deploy.js di dalam folder scripts

13. Deploy smart contract ke jaringan lokal (npx hardhat run scripts/deploy.js --network localhost) hingga mendapatkan alamat kontrak ( 0x5FbDB2315678afecb367f032d93F642f64180aa3)
![alt text](image-3.png)

14. Membuat file `index.html` dan `app.js` di dalam folder `dApps` untuk menghubungkan antarmuka web dengan MetaMask dan smart contract menggunakan `ethers.js`.

15. Instal ekstensi MetaMask pada browser
16. Login atau buat akun wallet baru di MetaMask
17. Membuat custom network baru dengan nama Hardhat Local (RPC URL: http://127.0.0.1:8545, Chain ID: 31337, Currency: ETH)
18. Mengimpor salah satu akun pengujian dari output `npx hardhat node` ke MetaMask menggunakan Private Key pada jaringan Hardhat Local hingga saldo 10000 ETH tampil.
![alt text](image-4.png)
19. Menjalankan proyek `dApps` menggunakan server lokal (`npx serve .`) melalui terminal dan membuka alamat `http://localhost:3000` di browser.
20. Menghubungkan aplikasi web dengan MetaMask melalui tombol **Connect Wallet** hingga alamat wallet aktif (`0x70997970c51812dc3a010c7d01b50e0d17dc79c8`), saldo `10000.0 ETH`, dan data on-chain dari smart contract tampil di halaman web.
![alt text](<Screenshot 2026-12-13 121512.png>)


## Langkah Praktikum Pertemuan 10 (Membaca Data Smart Contract) ##

21. Menyiapkan ABI pada `app.js` sesuai fungsi baca (`view`) yang ada di `QurbanChain.sol`, yaitu `totalHewan()` dan `getDetailHewan(uint256 _id)`.

22. Menghubungkan frontend dengan instance smart contract `QurbanChain` (`new ethers.Contract(alamatKontrak, abi, readProvider)`) pada alamat `0x5FbDB2315678afecb367f032d93F642f64180aa3` menggunakan `ethers.JsonRpcProvider("http://127.0.0.1:8545")`.

23. Menguji pembacaan satu data on-chain melalui fungsi `muatStatus()` yang memanggil `kontrak.getDetailHewan(1)` saat tombol `btnMuat` ditekan, hingga detail Hewan #1 (id, jenis, berat dengan `.toString()`, umur, lokasi, dan status) tampil pada elemen `#status`.
![alt text](<Screenshot 2026-12-13 163353.png>)

24. Menguji pembacaan banyak data secara paralel melalui fungsi `muatDashboard()` saat tombol **Refresh Semua Data** (`btnRefresh`) ditekan. Fungsi ini membaca jumlah data dari `kontrak.totalHewan()`, membangun daftar ID secara dinamis, lalu memanggil `kontrak.getDetailHewan(id)` secara paralel menggunakan `Promise.all` hingga total hewan (`2`) dan kartu seluruh hewan tampil pada elemen `#daftar`.
![alt text](<Screenshot 2026-12-13 163443.png>)

25. Menerapkan format `BigInt` dengan `.toString()` (pada `id`, `berat`, `umurBulan`, dan `totalHewan`) serta penanganan error menggunakan `try/catch` dan pengecekan jaringan (`net.chainId !== 31337n`) di dalam fungsi `muatAman()` yang otomatis berjalan saat halaman dimuat.


## Langkah Praktikum Pertemuan 11 (Menulis ke Smart Contract) ##

26. Memastikan prasyarat Pertemuan 11 aktif (node Hardhat, contract `QurbanChain` ter-deploy, dashboard Pertemuan 10 tampil) serta mengaktifkan akun Admin/Deployer (`Account #0`: `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266`) di MetaMask agar memiliki hak akses fungsi tulis (`hanyaAdmin` dan `hanyaPemilikAtauAdmin`).

27. Menghubungkan instance `kontrak` ke `signer` melalui fungsi `dapatkanKontrakTulis()` (`walletProvider.getSigner()` dan `kontrak.connect(signer)`) pada `app.js` agar aplikasi web dapat menandatangani dan mengirim transaksi.

28. Menguji pengiriman transaksi tulis melalui form **Ubah Status** (`kirimStatusAman()`) hingga status transaksi tampil bertahap (`Menunggu tanda tangan di MetaMask...` -> `Transaksi dikirim, menunggu konfirmasi...` -> `Berhasil! Hash: 0x...`).
![alt text](<Screenshot 2026-12-13 205032.png>)

29. Memastikan fungsi `muatDashboard()` otomatis dipanggil setelah `receipt.status === 1`, sehingga status hewan pada kartu **Data On-Chain** langsung diperbarui menjadi `Dalam Perjalanan` tanpa me-reload halaman.
![alt text](image-6.png)

30. Menguji validasi input dan penanganan error (`try/catch`) pada `kirimStatusAman()`, termasuk penolakan transaksi oleh smart contract (*revert*) saat urutan status tidak valid (`Ditolak Contract: ...`) serta penolakan pengguna di MetaMask (`ACTION_REJECTED`).
![alt text](<Screenshot 2026-12-13 205430.png>)


## Langkah Praktikum Pertemuan 12 (Event Listening & Real-Time Update) ##

31. Memastikan prasyarat Pertemuan 12 aktif (node Hardhat berjalan, contract `QurbanChain` ter-deploy di `0x5FbDB2315678afecb367f032d93F642f64180aa3`, MetaMask terhubung dengan akun Admin `0xf39Fd...92266` pada jaringan Hardhat Local, dan `npx serve .` aktif).

32. Memastikan smart contract `QurbanChain.sol` memiliki deklarasi `event` dengan parameter `indexed` (`HewanDidaftarkan`, `StatusDiperbarui`, dan `KepemilikanBerpindah`) beserta `emit` pada fungsi tulisnya, dan ketiganya sudah dimuat pada `abi` di `app.js`.

33. Menguji pemuatan histori event saat halaman dibuka melalui fungsi `muatFeed()` yang memanggil `kontrak.queryFilter(...)` secara paralel untuk event `HewanDidaftarkan`, `StatusDiperbarui`, dan `KepemilikanBerpindah` dari blok `0` hingga `latest`, sehingga riwayat `Hewan #1` dan `Hewan #2` tampil pada `#elFeed`.
![alt text](<Screenshot 2026-12-13 211832.png>)

34. Menguji listener real-time (`pasangListener()` dengan `kontrak.on(...)`) dengan mengirim transaksi `Ubah Status` pada `Hewan #1` ke `Dalam Perjalanan`. Tanpa me-reload halaman, item event baru (`Hewan #1 — Dalam Perjalanan`) otomatis muncul di bagian paling atas feed (`afterbegin`).
![alt text](image-7.png)

35. Menguji filter parameter `indexed` per hewan melalui dropdown `#pilihFeedHewan` dan tombol `#btnFilterFeed` yang memanggil `muatFeed(idFilter)` menggunakan `kontrak.filters.HewanDidaftarkan(filterId)`, `StatusDiperbarui(filterId)`, dan `KepemilikanBerpindah(filterId)`, sehingga feed hanya menampilkan riwayat event untuk `Hewan #1`.
![alt text](image-8.png)

36. Menerapkan fungsi `lepasListener()` yang memanggil `kontrak.off(...)` untuk ketiga event saat `beforeunload`, lalu menguji reload halaman (`F5`) untuk memastikan tidak terjadi listener ganda maupun duplikasi item di feed.
![alt text](<Screenshot 2026-12-13 223836.png>)


## Langkah Praktikum Pertemuan 13 (Audit Keamanan Dasar dApp) ##

37. Memastikan prasyarat Pertemuan 13 aktif pada `ptmn13/dApps` (`contracts/`, `test/`, `index.html`, dan `app.js` lengkap, node Hardhat berjalan, serta dua akun uji di MetaMask: `Account #0` sebagai Admin/Pemilik dan `Account #1` sebagai bukan-pemilik).

38. Melakukan inventaris seluruh fungsi tulis pada `QurbanChain.sol`, yaitu `tambahAdmin`, `daftarkanHewan`, `updateStatus`, dan `transferKepemilikan`, beserta modifier/require pengaman dan kandidat temuan (pada `transferKepemilikan` belum ada validasi larangan transfer ke pemilik yang sama atau saat status sudah `Disembelih`).

39. Membuat dan menjalankan skrip pengujian akses `test/Audit13.test.ts` dengan `npx hardhat test test/Audit13.test.ts`. Hasil test membuktikan akun bukan-pemilik/bukan-admin ditolak (`revert` sesuai string asli di `QurbanChain.sol`), urutan status yang melompat ditolak, serta membuktikan Temuan T1 bahwa `transferKepemilikan` masih membolehkan transfer ke alamat pemilik yang sama.
![alt text](<Screenshot 2026-12-14 000855.png>)

40. Memeriksa potensi *reentrancy* pada `QurbanChain.sol` dengan mencari pola `.transfer(`, `.call(`, dan `payable`. Hasil pencarian menunjukkan `0` baris pemanggilan eksternal (kata `transfer` hanya nama fungsi `transferKepemilikan`) dan contract tidak menyimpan ETH, sehingga disimpulkan **reentrancy tidak berlaku**.

41. Melakukan audit UI dan kebersihan repositori: memastikan `alamatKontrak` pada `app.js` (`0x5FbDB2315678afecb367f032d93F642f64180aa3`) sesuai hasil deploy terbaru, memastikan tidak ada *private key* atau *seed phrase* di repo/frontend, serta memastikan validasi form di `app.js` menolak input kosong/tidak valid sebelum transaksi dibuat.

42. Memperbaiki Temuan T1 pada fungsi `transferKepemilikan` di `QurbanChain.sol` dengan menambahkan validasi larangan transfer ke pemilik yang sama dan saat status sudah `Disembelih`, lalu memperbarui `test/Audit13.test.ts` dan menjalankan ulang `npx hardhat compile` serta `npx hardhat test test/Audit13.test.ts` hingga seluruh test kembali hijau (`5 passing`).
![alt text](<Screenshot 2026-12-14 003137.png>)

43. Menyusun ringkasan inventaris fungsi tulis, temuan, bukti, rekomendasi, dan status perbaikan dalam file `laporan-audit.md` sesuai format evaluasi audit dApp.


## Pertemuan 14: Penyimpanan Terdesentralisasi (IPFS)

44. Menyiapkan folder kerja `ptmn14/dApps` serta dokumen pendukung hewan kurban (`SKKH_QurbanChain_Hewan1.pdf`) untuk diunggah ke jaringan IPFS.

45. Mengunggah dokumen pendukung ke Pinata hingga berstatus `Pinned`, memperoleh CID (`bafkreid4rskgjiw7txxzxxyildmoin7pmsbgnymzyuqf2pzr6zdwpwni2u`), dan memverifikasi dokumen dapat dibuka melalui gateway Pinata (`https://gateway.pinata.cloud/ipfs/bafkreid4rskgjiw7txxzxxyildmoin7pmsbgnymzyuqf2pzr6zdwpwni2u`) serta `https://ipfs.io/ipfs/bafkreid4rskgjiw7txxzxxyildmoin7pmsbgnymzyuqf2pzr6zdwpwni2u`.
    ![alt text](image-8.png)
    ![alt text](image-7.png)

46. Menambahkan mapping `dokumenHewan`, event `DokumenDitautkan(uint256 indexed idHewan, string cid, address pelaku)`, serta fungsi `simpanDokumen` pada `contracts/QurbanChain.sol` dengan proteksi `hanyaPemilikAtauAdmin`.

47. Melakukan kompilasi ulang dan deploy ulang smart contract `QurbanChain` ke jaringan lokal Hardhat (`http://127.0.0.1:8545`).

48. Memperbarui `index.html` dan `app.js` dengan menambahkan form penautan dokumen IPFS (`simpanDokumen`), pembacaan CID on-chain (`dokumenHewan`), tampilan link gateway IPFS beserta CID pada dashboard, serta listener real-time untuk event `DokumenDitautkan`.

49. Menautkan CID dokumen IPFS (`bafkreid4rskgjiw7txxzxxyildmoin7pmsbgnymzyuqf2pzr6zdwpwni2u`) ke `Hewan #1` melalui dApp QurbanChain (Tx Hash: `<isi_tx_hash>`), serta memverifikasi link **Buka Dokumen (IPFS)** dan item **Dokumen Ditautkan** langsung tampil di Live Event Feed tanpa refresh.
    ![alt text](<Screenshot 2026-12-14 070514.png>)
    ![alt text](<Screenshot 2026-12-14 070738.png>)

50. Memverifikasi konsistensi CID antara Pinata, data on-chain di dashboard, dan URL gateway saat dokumen dibuka, serta menguji akses penautan dokumen dengan akun non-pemilik/non-admin yang berhasil ditolak smart contract (`Gagal: Hanya pemilik atau admin yang berwenang!`).
![alt text](image-9.png)



