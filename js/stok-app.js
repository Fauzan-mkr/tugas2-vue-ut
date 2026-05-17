const stokApp = new Vue({
  el: '#app-stok',
  data: {
    // Data dummy disalin/diambil dari acuan dataBahanAjar.js
    upbjjList: ["Jakarta", "Surabaya", "Makassar", "Padang", "Denpasar"],
    kategoriList: ["MK Wajib", "MK Pilihan", "Praktikum", "Problem-Based"],
    stok: [
      { kode: "EKMA4116", judul: "Pengantar Manajemen", kategori: "MK Wajib", upbjj: "Jakarta", lokasiRak: "R1-A3", harga: 65000, qty: 28, safety: 20, catatanHTML: "<em>Edisi 2024, cetak ulang</em>" },
      { kode: "EKMA4115", judul: "Pengantar Akuntansi", kategori: "MK Wajib", upbjj: "Jakarta", lokasiRak: "R1-A4", harga: 60000, qty: 7, safety: 15, catatanHTML: "<strong>Cover baru</strong>" },
      { kode: "BIOL4201", judul: "Biologi Umum (Praktikum)", kategori: "Praktikum", upbjj: "Surabaya", lokasiRak: "R3-B2", harga: 80000, qty: 12, safety: 10, catatanHTML: "Butuh <u>pendingin</u> untuk kit basah" },
      { kode: "FISIP4001", judul: "Dasar-Dasar Sosiologi", kategori: "MK Pilihan", upbjj: "Makassar", lokasiRak: "R2-C1", harga: 55000, qty: 0, safety: 8, catatanHTML: "Stok <i>kosong</i>, prioritaskan reorder" },
      { kode: "ADBI4432", judul: "Bisnis Internasional", kategori: "MK Wajib", upbjj: "Padang", lokasiRak: "R4-D1", harga: 75000, qty: 5, safety: 10, catatanHTML: "Edisi revisi" }
    ],
    
    // State untuk Filter
    filterUpbjj: "",
    filterKategori: "",
    filterReorder: false,
    
    // State untuk Sorting
    sortBy: "judul",
    
    // State untuk Form Tambah
    formBaru: {
      kode: "", judul: "", kategori: "", upbjj: "", lokasiRak: "", harga: 0, qty: 0, safety: 0, catatanHTML: ""
    },
    formErrors: {},
    
    // State untuk Edit
    editingKode: null,
    editData: {}
  },
  
  computed: {
    // Kriteria 1.4: Penggunaan Computed Properties untuk filter dan sort secara reaktif
    filteredAndSortedStok() {
      let result = this.stok;
      
      // Filter UPBJJ
      if (this.filterUpbjj) {
        result = result.filter(item => item.upbjj === this.filterUpbjj);
      }
      
      // Filter Kategori (Dependent, hanya aktif jika filterUpbjj terpilih di UI, tapi logika filtering tetap jalan jika ada nilainya)
      if (this.filterKategori) {
        result = result.filter(item => item.kategori === this.filterKategori);
      }
      
      // Filter Re-order (qty < safety atau qty === 0)
      if (this.filterReorder) {
        result = result.filter(item => item.qty < item.safety || item.qty === 0);
      }
      
      // Sorting
      result = result.slice().sort((a, b) => {
        if (this.sortBy === 'judul') {
          return a.judul.localeCompare(b.judul);
        } else if (this.sortBy === 'qty') {
          return a.qty - b.qty;
        } else if (this.sortBy === 'harga') {
          return a.harga - b.harga;
        }
        return 0;
      });
      
      return result;
    }
  },
  
  watch: {
    // Kriteria 1.5: Watchers minimal 2
    // Watcher 1: Mereset filter kategori jika filter UPBJJ berubah
    filterUpbjj(newValue, oldValue) {
      if (newValue !== oldValue) {
        this.filterKategori = ""; // Reset kategori
      }
    },
    
    // Watcher 2: Memantau input kode saat form tambah data, cek duplikasi
    'formBaru.kode': function(newVal) {
      if (newVal && newVal.length > 0) {
        const exists = this.stok.some(item => item.kode.toUpperCase() === newVal.toUpperCase());
        if (exists) {
          this.$set(this.formErrors, 'kode', 'Kode MK sudah digunakan!');
        } else {
          this.$delete(this.formErrors, 'kode');
        }
      } else {
        this.$delete(this.formErrors, 'kode');
      }
    }
  },
  
  methods: {
    // Kriteria 1.4: Methods
    resetFilter() {
      this.filterUpbjj = "";
      this.filterKategori = "";
      this.filterReorder = false;
      this.sortBy = "judul";
    },
    
    formatRupiah(angka) {
      return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(angka);
    },
    
    getStatusLabel(qty, safety) {
      if (qty === 0) return "Kosong";
      if (qty < safety) return "Menipis";
      return "Aman";
    },
    
    getStatusClass(qty, safety) {
      if (qty === 0) return "status-kosong";
      if (qty < safety) return "status-menipis";
      return "status-aman";
    },
    
    getStatusIcon(qty, safety) {
      if (qty === 0) return "fa-solid fa-circle-xmark";
      if (qty < safety) return "fa-solid fa-triangle-exclamation";
      return "fa-solid fa-circle-check";
    },
    
    mulaiEdit(item) {
      this.editingKode = item.kode;
      // Deep copy untuk edit data
      this.editData = JSON.parse(JSON.stringify(item));
    },
    
    simpanEdit() {
      const index = this.stok.findIndex(item => item.kode === this.editingKode);
      if (index !== -1) {
        // Update data dengan Vue.set untuk reaktivitas (meski ubah properti objek langsung jg bisa, tapi ini lbh aman array splice)
        this.stok.splice(index, 1, this.editData);
      }
      this.editingKode = null;
    },
    
    batalEdit() {
      this.editingKode = null;
      this.editData = {};
    },
    
    validasiForm() {
      this.formErrors = {};
      let valid = true;
      
      if (!this.formBaru.kode) { this.formErrors.kode = "Kode wajib diisi"; valid = false; }
      if (!this.formBaru.judul) { this.formErrors.judul = "Judul wajib diisi"; valid = false; }
      if (!this.formBaru.kategori) { this.formErrors.kategori = "Kategori wajib dipilih"; valid = false; }
      if (!this.formBaru.upbjj) { this.formErrors.upbjj = "UPBJJ wajib dipilih"; valid = false; }
      if (this.formBaru.qty < 0 || this.formBaru.qty === '') { this.formErrors.qty = "Qty tidak valid"; valid = false; }
      if (this.formBaru.safety < 0 || this.formBaru.safety === '') { this.formErrors.safety = "Safety tidak valid"; valid = false; }
      
      // Cek ulang duplikat just in case
      if (valid && this.stok.some(item => item.kode.toUpperCase() === this.formBaru.kode.toUpperCase())) {
         this.formErrors.kode = "Kode MK sudah digunakan!";
         valid = false;
      }
      
      // Update formErrors to trigger reactivity explicitly if needed
      this.formErrors = Object.assign({}, this.formErrors);
      return valid;
    },
    
    tambahStok() {
      if (this.validasiForm()) {
        const newItem = { ...this.formBaru, kode: this.formBaru.kode.toUpperCase() };
        this.stok.push(newItem);
        
        // Reset form
        this.formBaru = {
          kode: "", judul: "", kategori: "", upbjj: "", lokasiRak: "", harga: 0, qty: 0, safety: 0, catatanHTML: ""
        };
        alert("Bahan ajar berhasil ditambahkan!");
      }
    }
  }
});
