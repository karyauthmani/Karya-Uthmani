/* Kempen aktif mengikut waktu Malaysia. endsAt ialah waktu tamat eksklusif. */
const PROMOTIONS = [
  {
    id: 'kombo-akhir-tahun-2026',
    enabled: true,
    title: 'Promosi Akhir Tahun 2026',
    description: 'Lengkapkan koleksi makhraj, tajwid dan akhlak anda dengan pilihan kombo istimewa.',
    offer: 'Kombo bermula RM79',
    poster: 'promosi/akhir-tahun-2026-v2.png',
    terms: 'Stok terhad. Penghantaran percuma untuk pembelian kombo. Percuma Tahzib Sirah bernilai RM15 selagi stok masih ada.',
    startsAt: null,
    endsAt: '2027-01-01T00:00:00+08:00',
    endLabel: 'Sehingga 31 Disember 2026',
    bookIds: ['nota', 'latihan', 'tajwid', 'akhlak'],
    options: [
      {
        id: 'lengkap',
        title: 'Kombo Lengkap',
        price: 'RM99',
        saving: 'Harga asal RM138 · Jimat RM39',
        description: 'Nota Mudah Makhraj + Kesimpulan Makhraj + Terjemahan Tajwid al-Nasyr + Akhlak Pendukung al-Quran.',
        bookIds: ['nota', 'latihan', 'tajwid', 'akhlak']
      },
      {
        id: 'tajwid',
        title: 'Kombo Tajwid',
        price: 'RM79',
        saving: 'Harga asal RM113 · Jimat RM34',
        description: 'Nota Mudah Makhraj + Kesimpulan Makhraj + Terjemahan Tajwid al-Nasyr. Sesuai untuk yang sudah memiliki buku Akhlak.',
        bookIds: ['nota', 'latihan', 'tajwid']
      }
    ]
  },
  {
    id: 'promosi-akhlak',
    enabled: true,
    title: 'Akhlak Pendukung al-Quran',
    description: 'Terjemahan Abu Sulaym dengan kata pengantar Dr. Muhammad Lukman bin Mat Sin.',
    offer: 'RM30 termasuk penghantaran',
    poster: 'promosi/akhlak-pendukung-al-quran.png',
    terms: 'Stok terhad. Sahkan ketersediaan dan butiran penghantaran melalui WhatsApp.',
    startsAt: null,
    endsAt: null,
    bookIds: ['akhlak'],
    order: 'akhlak',
    buttonLabel: 'Beli buku · RM30'
  }
];
