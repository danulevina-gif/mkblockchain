# LAPORAN PRAKTIKUM

**Mata Kuliah:** Sistem Rantai Pasok / Keamanan Sistem Informasi

**Judul Praktikum:** Implementasi Sistem Pelacakan Rantai Pasok Hewan Qurban Berbasis Blockchain

**Aggota Kelompok:**
1. Danu Suryana [2530801070]
2. Moh. Nukas Herdiansyah []
3. Mohammad Farizul Haq []

## 1. Tujuan Praktikum

1. Mahasiswa dapat memahami konsep dasar arsitektur *Blockchain* dan *Proof of Work* (PoW).
2. Mahasiswa mampu mengimplementasikan sistem pelacakan ( *traceability* ) pada rantai pasok hewan qurban.
3. Mahasiswa dapat menganalisis keamanan data melalui simulasi peretasan (manipulasi *node*) dan proses validasi integritas sistem.

## 2. Dasar Teori

Rantai pasok ( *supply chain* ) konvensional seringkali rentan terhadap asimetri informasi dan manipulasi data. Dalam konteks ibadah qurban, transparansi mengenai jenis hewan, bobot aktual, asal peternakan, dan riwayat kesehatan sangatlah krusial.

*Blockchain* menawarkan solusi melalui buku besar terdesentralisasi ( *decentralized ledger* ) di mana data diamankan menggunakan kriptografi *hash* (SHA-256). Setiap transaksi dibungkus dalam sebuah "Blok" yang terhubung dengan blok sebelumnya ( *Previous Hash* ). Perubahan sekecil apa pun pada data akan mengubah nilai *hash*, sehingga sistem dapat dengan mudah mendeteksi adanya intrusi atau manipulasi data.

## 3. Alat dan Bahan

1. Sistem Operasi (Windows / macOS / Linux)
2. Bahasa Pemrograman Python 3.x
3. *Library* Python: `streamlit`
4. *Text Editor* / IDE (VS Code, PyCharm, dsb.)
5. Kode sumber: `core.py` (Logika Blockchain) dan `app.py` (Antarmuka Pengguna)

## 4. Langkah Kerja

1. **Inisialisasi Lingkungan:** Menginstal modul `streamlit` melalui terminal (`pip install streamlit`).
2. **Implementasi Inti Blockchain (`core.py`):**
   * Membuat *class* `Block` yang memuat indeks, *timestamp*, data qurban, *nonce*, dan *previous_hash*.
   * Membuat fungsi `calculate_hash()` menggunakan SHA-256.
   * Menerapkan *Proof of Work* melalui metode `mine_block(difficulty)`.
   * Membuat *class* `Blockchain` untuk menampung *Genesis Block* dan memvalidasi rantai.
3. **Membangun Antarmuka Pengguna (`app.py`):**
   * Mengimpor fungsi dari `core.py`.
   * Membuat form input untuk mencatat data hewan qurban (Jenis Hewan, Berat, Asal Peternakan, Nama Peternak).
   * Membuat fungsi tombol simulasi peretasan untuk menguji keamanan sistem.
4. **Pengujian (Running):** Menjalankan aplikasi dengan perintah `streamlit run app.py` di terminal.

## 5. Hasil Percobaan dan Pembahasan

### 1. Tampilan Awal Program (Genesis Block)
Program berhasil dijalankan menggunakan *framework* Streamlit tanpa error. Tampilan awal menunjukkan antarmuka sistem dan *Genesis Block* (Blok #0) yang menandakan dimulainya rantai pasok dalam *ledger*.

![Foto Tampilan Awal](image.png)

### 2. Penambahan Data Hewan Qurban (Mining Blok)
Dilakukan pengujian untuk mendaftarkan data pengiriman hewan qurban baru ke dalam sistem. Input yang dimasukkan:

*   `Jenis Hewan` : "Sapi"
*   `Berat (kg)` : 350
*   `Asal Peternakan` : "Boyolali"
*   `Nama Peternak` : "Budi"

Proses *mining* berhasil dieksekusi dan data tercatat ke dalam *blockchain* (menjadi Blok #1).

![Foto Penambahan Data](image-1.png)

### 3. Pembaruan Buku Besar (Ledger)
Blok baru yang ditambahkan berhasil masuk ke dalam buku besar dengan mencatat informasi krusial sistem. Dapat dilihat bahwa nilai *Previous Hash* pada Blok #1 sama dengan nilai *Hash* milik Blok #0.

![Foto Buku Besar](image-2.png)

### 4. Validasi Keamanan (Status Aman)
Dilakukan pengecekan integritas rantai pada kondisi normal dengan menekan tombol "Cek Integritas Rantai". Sistem memvalidasi seluruh perhitungan *hash* dan menyatakan rantai tidak mengalami perubahan.

![Foto Validasi Keamanan](image-3.png)

### 5. Simulasi Peretasan (Hacking) dan Deteksi
Dilakukan pengujian keamanan dengan mensimulasikan peretasan memori menggunakan tombol "HACK BLOK 1". Sistem secara paksa mengubah data asli menjadi "DATA HEWAN PALSU!". 
Saat dilakukan pengecekan integritas ulang, sistem berhasil mendeteksi adanya manipulasi karena *hash* yang dihasilkan sudah tidak valid.

![Foto Simulasi Peretasan](image-4.png)

## 6. Kesimpulan

1. Sistem pelacakan rantai pasok berbasis blockchain berhasil diimplementasikan untuk merekam data distribusi hewan qurban.
2. Sifat *immutable* (tidak dapat diubah) dari blockchain terbukti bekerja dengan baik. Simulasi peretasan membuktikan bahwa manipulasi pada satu titik (*node*) akan langsung merusak validitas seluruh rantai.
3. Teknologi ini sangat relevan untuk diaplikasikan guna menjaga kepercayaan ( *trust* ) shohibul qurban terhadap kualitas hewan ternak yang dipasok oleh peternak.