# INTEGRASI FRONT END DAN WEB3 #

## Langkah Pratktikum ##

1. Cek Instalasi Node dan NPM (node -v, npm -v)
2. Jika belum teersedia install via https://nodejs.org/id/download
3. Bukti node js dan NPM sudah terinstall :

<img src="image.png" width=50% />

4. Buat folder baru dengan nama dApps
5. Open Terminal dan CD ke dalam folder tersebut
    ```bash 
    mkdir dApps
    cd dApps
    ```
    
6. Install NPM 
    ```bash
    npm init -y
    ``` 

7. Install Framework Hardhat
    ```bash
    npm install --save-dev hardhat
    ```

8. Menjalankan Hardhat
    ```bash
    npx hardhat --init
    ```

9. Salin file smart contract kelompok (`QurbanChain.sol`) ke dalam folder `contracts/` dan lakukan kompilasi:
   ```bash
   npx hardhat compile