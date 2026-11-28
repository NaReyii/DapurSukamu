/* ============================================================
   config.js — satu-satunya file yang perlu Anda isi
   Tempel alamat Web App dari Apps Script (berakhiran /exec) di antara tanda kutip.
   Contoh: "https://script.google.com/macros/s/AKfycb.../exec"
   Boleh dikosongkan: aplikasi akan menanyakan alamatnya saat pertama dibuka.
   ============================================================ */
window.POS_CONFIG = {
  API_URL: "https://script.google.com/macros/s/AKfycbyNto-R6NJDwPOW2ARDJyYyDHjeI-qT-DM1H2csdIQtzVYGgeUoYO-cJ_YKzqeWIOHJ/exec",

  /* ---- Struk (printer thermal 58 mm, mis. RPP02N) ---- */
  NAMA_USAHA: "DapurSukamu",
  ALAMAT: "",                                   // boleh dikosongkan, mis. "Jl. Contoh No. 1, Makassar"
  FOOTER: "Terima kasih, selamat menikmati!",
  LEBAR: 32                                     // jumlah karakter per baris: 32 untuk kertas 58 mm
};
