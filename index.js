import mysql from 'mysql2/promise';
import readline from 'readline-sync';

// Konfigurasi koneksi database
const dbConfig = {
    host: 'localhost',
    user: 'root',      // Sesuaikan dengan user MySQL kamu
    password: '',      // Sesuaikan dengan password MySQL kamu
    database: 'toko_retail'
};

let connection;

async function main() {
    try {
        connection = await mysql.createConnection(dbConfig);
        let running = true;

        while (running) {
            console.log("\n=================================");
            console.log("       MENU TOKO RETAIL          ");
            console.log("=================================");
            console.log("1. Tampil Semua Data");
            console.log("2. Tambah Data");
            console.log("3. Cari Data");
            console.log("4. Ubah Data");
            console.log("5. Hapus Data");
            console.log("0. Keluar");
            console.log("=================================");

            const pilihan = readline.question("Pilihan : ");

            switch (pilihan) {
                case '1':
                    await tampilSemuaData();
                    break;
                case '2':
                    await tambahData();
                    break;
                case '3':
                    await cariData();
                    break;
                case '4':
                    await ubahData();
                    break;
                case '5':
                    await hapusData();
                    break;
                case '0':
                    console.log("Terima kasih telah menggunakan aplikasi!");
                    running = false;
                    break;
                default:
                    console.log("Pilihan tidak valid, silakan coba lagi.");
            }
        }
    } catch (error) {
        console.error("Terjadi kesalahan:", error.message);
    } finally {
        if (connection) await connection.end();
    }
}

// 1. Tampil Semua Data
async function tampilSemuaData() {
    const [rows] = await connection.query("SELECT * FROM tbl_barang");
    console.log("\nDAFTAR BARANG TOKO RETAIL");
    if (rows.length === 0) {
        console.log("Tidak ada data barang.");
        return;
    }
    
    console.log("------------------------------------------------------------------");
    console.log(`| #  | Kode   | Nama Barang          | Harga      | Stok     |`);
    console.log("------------------------------------------------------------------");
    rows.forEach((row, index) => {
        // Menyesuaikan dengan properti kolom dari database kamu
        const kode = row.kode_barang || '';
        const nama = row.nama_barang || '';
        const harga = String(row.harga_barang || 0);
        const stok = String(row.stok_barang || 0);
        
        console.log(`| ${(index + 1).toString().padEnd(2)} | ${kode.padEnd(6)} | ${nama.padEnd(20)} | ${harga.padEnd(10)} | ${stok.padEnd(8)} |`);
    });
    console.log("------------------------------------------------------------------");
    console.log(`Total: ${rows.length} barang`);
}

// 2. Tambah Data
async function tambahData() {
    console.log("\n--- TAMBAH DATA BARANG ---");
    const kode = readline.question("Masukkan Kode Barang: ");
    const nama = readline.question("Masukkan Nama Barang: ");
    const harga = parseInt(readline.question("Masukkan Harga: "), 10);
    const stok = parseInt(readline.question("Masukkan Stok: "), 10);

    if (!kode || !nama || isNaN(harga) || isNaN(stok)) {
        console.log("Input tidak valid. Gagal menambah data.");
        return;
    }

    try {
        await connection.query(
            "INSERT INTO tbl_barang (kode_barang, nama_barang, harga_barang, stok_barang) VALUES (?, ?, ?, ?)",
            [kode, nama, harga, stok]
        );
        console.log("Data barang berhasil ditambahkan!");
    } catch (err) {
        console.log("Gagal menambahkan data:", err.message);
    }
}

// 3. Cari Data
async function cariData() {
    console.log("\n--- CARI DATA BARANG ---");
    const keyword = readline.question("Masukkan nama atau kode barang yang dicari: ");

    const [rows] = await connection.query(
        "SELECT * FROM tbl_barang WHERE kode_barang LIKE ? OR nama_barang LIKE ?",
        [`%${keyword}%`, `%${keyword}%`]
    );

    console.log("\nHASIL PENCARIAN:");
    if (rows.length === 0) {
        console.log("Barang tidak ditemukan.");
        return;
    }

    console.table(rows);
}

// 4. Ubah Data
async function ubahData() {
    console.log("\n--- UBAH DATA BARANG ---");
    const kode = readline.question("Masukkan Kode Barang yang ingin diubah: ");

    const [rows] = await connection.query("SELECT * FROM tbl_barang WHERE kode_barang = ?", [kode]);
    if (rows.length === 0) {
        console.log("Data barang tidak ditemukan.");
        return;
    }

    console.log(`Data saat ini: ${rows[0].nama_barang} | Harga: ${rows[0].harga_barang} | Stok: ${rows[0].stok_barang}`);
    
    const nama = readline.question("Nama Baru (kosongkan jika tidak diubah): ") || rows[0].nama_barang;
    const inputHarga = readline.question("Harga Baru (kosongkan jika tidak diubah): ");
    const inputStok = readline.question("Stok Baru (kosongkan jika tidak diubah): ");

    const harga = inputHarga !== "" ? parseInt(inputHarga, 10) : rows[0].harga_barang;
    const stok = inputStok !== "" ? parseInt(inputStok, 10) : rows[0].stok_barang;

    await connection.query(
        "UPDATE tbl_barang SET nama_barang = ?, harga_barang = ?, stok_barang = ? WHERE kode_barang = ?",
        [nama, harga, stok, kode]
    );
    console.log("Data barang berhasil diperbarui!");
}

// 5. Hapus Data
async function hapusData() {
    console.log("\n--- HAPUS DATA BARANG ---");
    const kode = readline.question("Masukkan Kode Barang yang ingin dihapus: ");

    const [rows] = await connection.query("SELECT * FROM tbl_barang WHERE kode_barang = ?", [kode]);
    if (rows.length === 0) {
        console.log("Data barang tidak ditemukan.");
        return;
    }

    const konfirmasi = readline.question(`Apakah Anda yakin ingin menghapus ${rows[0].nama_barang}? (y/n): `);
    if (konfirmasi.toLowerCase() === 'y') {
        await connection.query("DELETE FROM tbl_barang WHERE kode_barang = ?", [kode]);
        console.log("Data barang berhasil dihapus!");
    } else {
        console.log("Penghapusan dibatalkan.");
    }
}

// Jalankan program utama
main();