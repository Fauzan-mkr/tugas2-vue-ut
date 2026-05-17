const trackingApp = new Vue({
  el: '#app-tracking',
  data: {
    // Data dummy disalin dari dataBahanAjar.js
    pengirimanList: [
      { kode: "REG", nama: "Reguler (3-5 hari)" },
      { kode: "EXP", nama: "Ekspres (1-2 hari)" }
    ],
    paket: [
      { kode: "PAKET-UT-001", nama: "PAKET IPS Dasar", isi: ["EKMA4116","EKMA4115"], harga: 120000 },
      { kode: "PAKET-UT-002", nama: "PAKET IPA Dasar", isi: ["BIOL4201","FISIP4001"], harga: 140000 }
    ],
    // Ubah objek tracking menjadi array untuk memudahkan List Rendering
    trackingList: [
      {
        noDO: "DO2025-001", // Data awal dari prompt
        nim: "123456789",
        nama: "Rina Wulandari",
        status: "Dalam Perjalanan",
        ekspedisi: "REG",
        tanggalKirim: "2025-08-25",
        paket: "PAKET-UT-001",
        total: 120000
      }
    ],
    
    // State form tambah DO
    formBaru: {
      noDO: "",
      nim: "",
      nama: "",
      ekspedisi: "",
      paket: "",
      tanggalKirim: "",
      total: 0
    },
    
    paketDetail: null // Untuk menyimpan informasi paket yang dipilih
  },
  
  created() {
    // Generate noDO saat inisialisasi aplikasi
    this.generateDO();
    // Set tanggal hari ini default
    this.formBaru.tanggalKirim = new Date().toISOString().slice(0, 10);
  },
  
  watch: {
    // Watcher: Memantau perubahan pilihan 'Paket'
    // Saat paket dipilih, rincian paketDetail akan terupdate, dan Total Harga otomatis terisi
    'formBaru.paket': function(newVal) {
      if (newVal) {
        const selectedPaket = this.paket.find(p => p.kode === newVal);
        if (selectedPaket) {
          this.paketDetail = selectedPaket;
          this.formBaru.total = selectedPaket.harga; // Auto update harga (Kriteria 1.5)
        }
      } else {
        this.paketDetail = null;
        this.formBaru.total = 0;
      }
    },
    
    // Watcher opsional: Mengubah NIM menjadi hanya angka
    'formBaru.nim': function(newVal) {
      if (newVal) {
        this.formBaru.nim = newVal.replace(/[^0-9]/g, '');
      }
    }
  },
  
  methods: {
    formatRupiah(angka) {
      return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(angka);
    },
    
    getNamaPaket(kode) {
      const pkt = this.paket.find(p => p.kode === kode);
      return pkt ? pkt.nama : kode;
    },
    
    getNamaEkspedisi(kode) {
      const eks = this.pengirimanList.find(e => e.kode === kode);
      return eks ? eks.nama : kode;
    },
    
    generateDO() {
      const year = new Date().getFullYear();
      // Hitung seq number dari panjang array + 1
      const sequence = this.trackingList.length + 1;
      // Pad zero: "001", "002" dst
      const paddedSeq = String(sequence).padStart(3, '0');
      this.formBaru.noDO = `DO${year}-${paddedSeq}`;
    },
    
    tambahDO() {
      // Validasi sederhana
      if (!this.formBaru.nim || !this.formBaru.nama || !this.formBaru.ekspedisi || !this.formBaru.paket) {
        alert("Mohon lengkapi semua field yang wajib!");
        return;
      }
      
      const newDO = {
        noDO: this.formBaru.noDO,
        nim: this.formBaru.nim,
        nama: this.formBaru.nama,
        ekspedisi: this.formBaru.ekspedisi,
        paket: this.formBaru.paket,
        tanggalKirim: this.formBaru.tanggalKirim,
        total: this.formBaru.total,
        status: "Dikemas" // Default status
      };
      
      this.trackingList.push(newDO);
      alert(`DO baru berhasil ditambahkan: ${newDO.noDO}`);
      
      // Reset form (kecuali DO akan regenerate)
      this.formBaru = {
        noDO: "",
        nim: "",
        nama: "",
        ekspedisi: "",
        paket: "",
        tanggalKirim: new Date().toISOString().slice(0, 10),
        total: 0
      };
      this.paketDetail = null;
      this.generateDO(); // Generate next DO number
    }
  }
});
