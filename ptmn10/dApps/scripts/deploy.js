import { network } from "hardhat";


async function main() {

  const { ethers } = await network.connect();


  const Kontrak = await ethers.getContractFactory("QurbanChain");

  const kontrak = await Kontrak.deploy();

  await kontrak.waitForDeployment();


  const alamat = await kontrak.getAddress();

  console.log("Alamat contract:", alamat);


  // Daftarkan 2 data hewan uji awal

  const tx1 = await kontrak.daftarkanHewan("Sapi", 450, "Peternakan Cirebon", 26, true);

  await tx1.wait();


  const tx2 = await kontrak.daftarkanHewan("Kambing", 35, "Kandang Kuningan", 14, true);

  await tx2.wait();


  console.log("Berhasil mendaftarkan 2 data hewan uji!");

}


main().catch((e) => {

  console.error(e);

  process.exitCode = 1;

});