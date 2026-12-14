"""
Manajemen Rumah Makan - Python OOP
Konsep OOP: Class & Object, Inheritance, Polymorphism, Encapsulation
"""


# ===================== 1. CLASS MENU (INHERITANCE) =====================
class MenuItem:
    """Class induk untuk semua item menu."""

    def __init__(self, kode, nama, harga, stok):
        self.kode = kode
        self.nama = nama
        self.harga = harga
        self.__stok = stok          # private -> Encapsulation

    @property
    def stok(self):                 # getter: stok hanya bisa dibaca dari luar
        return self.__stok

    def kurangi_stok(self, jumlah):
        if jumlah > self.__stok:
            return False
        self.__stok -= jumlah
        return True

    def tambah_stok(self, jumlah):
        self.__stok += jumlah

    def jenis(self):                # akan di-override anak class
        return "Menu"

    def __str__(self):
        return f"[{self.kode}] {self.nama:<18} {self.jenis():<8} Rp{self.harga:>8,} | Stok: {self.__stok}"


class Makanan(MenuItem):
    def jenis(self):                # Polymorphism: sama nama, beda hasil
        return "Makanan"


class Minuman(MenuItem):
    def jenis(self):
        return "Minuman"


# ===================== 2. CLASS PESANAN =====================
class Pesanan:
    """Menyimpan daftar item yang dipesan pada satu meja."""
    _counter = 0                    # class variable untuk nomor pesanan otomatis

    def __init__(self, no_meja):
        Pesanan._counter += 1
        self.id = Pesanan._counter
        self.no_meja = no_meja
        self.items = {}             # {MenuItem: jumlah}
        self.lunas = False

    def tambah_item(self, menu, jumlah):
        if not menu.kurangi_stok(jumlah):
            return False
        self.items[menu] = self.items.get(menu, 0) + jumlah
        return True

    def total(self):
        return sum(m.harga * j for m, j in self.items.items())

    def struk(self, nama_resto):
        garis = "=" * 40
        teks = [garis, nama_resto.center(40), f"Pesanan #{self.id} | Meja {self.no_meja}", garis]
        for m, j in self.items.items():
            teks.append(f"{m.nama:<18}{j:>3} x {m.harga:>7,} = {m.harga * j:>8,}")
        teks += [garis, f"TOTAL: Rp{self.total():,}".rjust(40), garis]
        return "\n".join(teks)


# ===================== 3. CLASS MEJA =====================
class Meja:
    def __init__(self, nomor, kapasitas):
        self.nomor = nomor
        self.kapasitas = kapasitas
        self.terisi = False

    def __str__(self):
        status = "TERISI" if self.terisi else "KOSONG"
        return f"Meja {self.nomor} (kapasitas {self.kapasitas}) - {status}"


# ===================== 4. CLASS UTAMA: RUMAH MAKAN =====================
class RumahMakan:
    """Class pengelola: menghubungkan menu, meja, pesanan, dan laporan."""

    def __init__(self, nama):
        self.nama = nama
        self.menu = {}              # {kode: MenuItem}
        self.meja = {}              # {nomor: Meja}
        self.pesanan_aktif = {}     # {no_meja: Pesanan}
        self.riwayat = []           # pesanan yang sudah lunas

    # ---- Kelola menu ----
    def tambah_menu(self, item):
        self.menu[item.kode] = item

    def hapus_menu(self, kode):
        return self.menu.pop(kode, None) is not None

    def tampil_menu(self):
        print(f"\n--- MENU {self.nama.upper()} ---")
        for item in self.menu.values():
            print(item)

    # ---- Kelola meja ----
    def tambah_meja(self, nomor, kapasitas):
        self.meja[nomor] = Meja(nomor, kapasitas)

    def tampil_meja(self):
        print("\n--- STATUS MEJA ---")
        for m in self.meja.values():
            print(m)

    # ---- Pemesanan ----
    def pesan(self, no_meja, kode, jumlah):
        if no_meja not in self.meja or kode not in self.menu:
            return "Meja atau menu tidak ditemukan."
        # buat pesanan baru jika meja belum punya pesanan
        if no_meja not in self.pesanan_aktif:
            self.pesanan_aktif[no_meja] = Pesanan(no_meja)
            self.meja[no_meja].terisi = True
        if self.pesanan_aktif[no_meja].tambah_item(self.menu[kode], jumlah):
            return "Pesanan ditambahkan."
        return "Stok tidak cukup."

    def bayar(self, no_meja, uang):
        pesanan = self.pesanan_aktif.get(no_meja)
        if not pesanan:
            return "Tidak ada pesanan di meja ini."
        if uang < pesanan.total():
            return f"Uang kurang Rp{pesanan.total() - uang:,}"
        pesanan.lunas = True
        print(pesanan.struk(self.nama))
        print(f"Bayar: Rp{uang:,} | Kembalian: Rp{uang - pesanan.total():,}")
        self.riwayat.append(self.pesanan_aktif.pop(no_meja))
        self.meja[no_meja].terisi = False
        return "Pembayaran berhasil."

    # ---- Laporan ----
    def laporan(self):
        print("\n--- LAPORAN PENJUALAN ---")
        print(f"Jumlah transaksi : {len(self.riwayat)}")
        print(f"Total pendapatan : Rp{sum(p.total() for p in self.riwayat):,}")


# ===================== 5. PROGRAM UTAMA (MENU CLI) =====================
def main():
    resto = RumahMakan("Rumah Makan Sederhana")

    # Data awal
    resto.tambah_menu(Makanan("M01", "Nasi Goreng", 20000, 20))
    resto.tambah_menu(Makanan("M02", "Ayam Bakar", 25000, 15))
    resto.tambah_menu(Minuman("M03", "Es Teh", 5000, 50))
    resto.tambah_menu(Minuman("M04", "Jus Jeruk", 12000, 30))
    for i in range(1, 5):
        resto.tambah_meja(i, 4)

    while True:
        print("\n===== MANAJEMEN RUMAH MAKAN =====")
        print("1. Lihat Menu     2. Tambah Menu    3. Hapus Menu")
        print("4. Status Meja    5. Pesan Makanan  6. Bayar")
        print("7. Laporan        0. Keluar")
        pilih = input("Pilih: ")

        if pilih == "1":
            resto.tampil_menu()
        elif pilih == "2":
            jenis = input("Jenis (makanan/minuman): ").lower()
            kelas = Makanan if jenis == "makanan" else Minuman
            resto.tambah_menu(kelas(input("Kode: "), input("Nama: "),
                                    int(input("Harga: ")), int(input("Stok: "))))
            print("Menu ditambahkan.")
        elif pilih == "3":
            print("Dihapus." if resto.hapus_menu(input("Kode menu: ")) else "Kode tidak ada.")
        elif pilih == "4":
            resto.tampil_meja()
        elif pilih == "5":
            resto.tampil_menu()
            print(resto.pesan(int(input("No meja: ")), input("Kode menu: "),
                              int(input("Jumlah: "))))
        elif pilih == "6":
            print(resto.bayar(int(input("No meja: ")), int(input("Uang bayar: "))))
        elif pilih == "7":
            resto.laporan()
        elif pilih == "0":
            print("Terima kasih!")
            break
        else:
            print("Pilihan tidak valid.")


if __name__ == "__main__":
    main()
