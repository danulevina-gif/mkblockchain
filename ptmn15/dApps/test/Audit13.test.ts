import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.create();

describe("Audit 13 - Keamanan QurbanChain", function () {
  let kontrak: any;
  let admin: any;
  let bukanPemilik: any;

  beforeEach(async function () {
    [admin, bukanPemilik] = await ethers.getSigners();
    kontrak = await ethers.deployContract("QurbanChain");
    // Setup: admin mendaftarkan Hewan #1 (Sapi, 450 kg, 26 bln, sehat)
    await kontrak.connect(admin).daftarkanHewan("Sapi", 450, "Cirebon", 26, true);
  });

  it("bukan-pemilik DITOLAK updateStatus (revert)", async function () {
    await expect(
      kontrak.connect(bukanPemilik).updateStatus(1, 1)
    ).to.be.revertedWith("Gagal: Hanya pemilik atau admin yang berwenang!");
  });

  it("bukan-pemilik DITOLAK transferKepemilikan (revert)", async function () {
    await expect(
      kontrak.connect(bukanPemilik).transferKepemilikan(1, bukanPemilik.address)
    ).to.be.revertedWith("Gagal: Hanya pemilik atau admin yang berwenang!");
  });

  it("bukan-admin DITOLAK daftarkanHewan (revert)", async function () {
    await expect(
      kontrak.connect(bukanPemilik).daftarkanHewan("Kambing", 35, "Kuningan", 14, true)
    ).to.be.revertedWith("Gagal: Anda bukan admin!");
  });

  it("admin DITOLAK melompati status Terdaftar -> Disembelih (revert)", async function () {
    await expect(
      kontrak.connect(admin).updateStatus(1, 3)
    ).to.be.revertedWith("Error: Perubahan status harus berurutan, tidak boleh melompat atau mundur!");
  });

  it("PERBAIKAN T1: transferKepemilikan ke pemilik yang sama DITOLAK (revert)", async function () {
    await expect(
      kontrak.connect(admin).transferKepemilikan(1, admin.address)
    ).to.be.revertedWith("Pemilik baru tidak boleh sama dengan pemilik saat ini");
  });
});