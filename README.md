<div align="center">

# Liquid Glass Kit

**Pustaka JavaScript tanpa dependensi untuk membuat efek kaca cair dengan refraksi, pencahayaan, dan kedalaman 3D.**

![Liquid Glass Kit preview](assets/liquid-glass-kit-preview.png)

[Instalasi](#instalasi) · [Mulai cepat](#mulai-cepat) · [API](#referensi-api) · [Konfigurasi](#referensi-konfigurasi) · [Demo](#demo)

</div>

---

## Daftar Isi

- [Tentang](#tentang)
- [Fitur](#fitur)
- [Persyaratan dan kompatibilitas](#persyaratan-dan-kompatibilitas)
- [Instalasi](#instalasi)
- [Mulai cepat](#mulai-cepat)
- [Cara kerja dasar](#cara-kerja-dasar)
- [Template bentuk](#template-bentuk)
- [Referensi API](#referensi-api)
- [Referensi konfigurasi](#referensi-konfigurasi)
- [Preset tampilan](#preset-tampilan)
- [Contoh penggunaan](#contoh-penggunaan)
- [Demo](#demo)
- [Cara kerja efek optik](#cara-kerja-efek-optik)
- [Performa dan praktik penggunaan](#performa-dan-praktik-penggunaan)
- [Batasan](#batasan)
- [Struktur paket](#struktur-paket)

## Tentang

**Liquid Glass Kit** adalah pustaka JavaScript kecil untuk membuat elemen UI dengan tampilan kaca cair (*liquid glass*). Efeknya tidak hanya mengandalkan blur: pada browser yang mendukung, pustaka membangun peta pergeseran SVG untuk membelokkan konten di belakang elemen kaca.

Pustaka juga menggambar lapisan tint, pantulan, kilau tepi, cahaya, dan bayangan agar permukaan terlihat memiliki ketebalan.

### Prinsip penggunaan

- Tidak membutuhkan framework UI.
- Tidak membutuhkan dependensi eksternal.
- Dapat digunakan melalui tag `<script>` atau modul JavaScript.
- Elemen kaca dapat dibuat dari template atau diterapkan ke elemen DOM yang sudah ada.
- Konfigurasi dapat diubah setelah elemen dibuat.
- Jika refraksi penuh tidak didukung, pustaka menggunakan efek blur sebagai fallback.

## Fitur

| Fitur | Keterangan |
|---|---|
| Refraksi latar | Membelokkan konten di belakang kaca menggunakan displacement map. |
| Model Snell | Menghitung pembelokan berdasarkan indeks bias dan profil permukaan. |
| Dispersi warna | Membuat pergeseran kanal merah, hijau, dan biru yang sedikit berbeda. |
| Fresnel | Mengatur pantulan berdasarkan sudut permukaan. |
| Chrome | Menambahkan pantulan lingkungan pada tepian kaca. |
| Beer–Lambert | Mensimulasikan serapan warna berdasarkan ketebalan kaca. |
| Pencahayaan | Menghasilkan bevel, kilau spekular, glow, dan kaustik. |
| Bayangan 3D | Membuat beberapa lapisan bayangan mengikuti arah cahaya. |
| Interaksi | Cahaya dapat mengikuti pointer atau kemiringan perangkat. |
| Respons sentuh | Efek tekan dengan skala pegas dan kilau pada titik sentuh. |
| Tema | Preset `regular`/`clear` dan `light`/`dark`/`auto`. |
| Resize otomatis | Ukuran elemen dipantau menggunakan `ResizeObserver`. |
| Fallback | Blur biasa tetap tersedia saat refraksi penuh tidak didukung. |

## Persyaratan dan kompatibilitas

Liquid Glass Kit berjalan di lingkungan browser yang menyediakan DOM, Canvas, SVG, dan API browser modern.

| Browser | Perilaku |
|---|---|
| Chrome / Chromium | Refraksi penuh jika dukungan `backdrop-filter: url(#...)` tersedia. |
| Edge, Brave, Opera, Samsung Internet | Refraksi penuh jika berbasis Chromium dan fitur filter tersedia. |
| Safari | Fallback blur, dengan lapisan cahaya dan bayangan tetap ditampilkan. |
| Firefox | Fallback blur, dengan lapisan cahaya dan bayangan tetap ditampilkan. |

Pustaka memeriksa dukungan fitur saat dimuat melalui `LiquidGlass.supported` dan pada setiap instance melalui `instance.supported`.

> Dukungan fitur dapat berbeda menurut versi browser dan platform. Pemeriksaan runtime lebih dapat diandalkan daripada hanya memeriksa nama browser.

## Instalasi

### 1. Menggunakan file JavaScript langsung

Salin `liquid-glass.js` ke proyek, lalu muat sebelum kode yang menggunakannya:

```html
<script src="./liquid-glass.js"></script>
<script>
  const glass = LiquidGlass.createLiquidGlass("card", {
    parent: "#app",
    content: "Hello, Liquid Glass"
  });
</script>
```

Global browser yang disediakan adalah `LiquidGlass`.

### 2. Menggunakan npm

Paket ini mendeklarasikan `liquid-glass.js` sebagai entry point:

```bash
npm install ./liquid-glass-kit
```

Di lingkungan bundler:

```js
import LiquidGlass from "liquid-glass-kit";

const glass = LiquidGlass.createLiquidGlass("card", {
  parent: "#app",
  content: "Hello, Liquid Glass"
});
```

Objek ekspor menyediakan `create` dan alias `createLiquidGlass`. Jika konfigurasi bundler Anda menggunakan interoperabilitas CommonJS/ESM yang berbeda, sesuaikan bentuk import dengan bundler tersebut.

### 3. Tanpa instalasi

Untuk prototipe sederhana, cukup buka `demo.html` melalui server lokal. Demo memuat `./liquid-glass.js` dari direktori yang sama.

## Mulai cepat

### Buat elemen kaca

```js
const glass = LiquidGlass.createLiquidGlass("capsule", {
  parent: "#app",
  width: 280,
  height: 64,
  content: "<strong>Beranda</strong>",
  refraction: 30,
  chrome: 0.5
});
```

`createLiquidGlass()` mengembalikan instance yang berisi elemen DOM dan metode untuk mengelolanya.

### Tambahkan isi setelah dibuat

```js
const glass = LiquidGlass.createLiquidGlass("card", {
  parent: "#app",
  width: 300,
  height: 180
});

glass.el.innerHTML = "<h2>Kartu</h2><p>Konten di dalam kaca.</p>";
glass.el.style.color = "#ffffff";
glass.el.style.padding = "20px";
```

Isi elemen kaca tidak ikut dibiaskan. Yang dibelokkan adalah konten yang berada **di belakang** permukaan kaca.

### Ubah konfigurasi

```js
glass.set({
  refraction: 36,
  blur: 2,
  tint: "#8cc8ff",
  tintOpacity: 0.12
});
```

### Hapus elemen

```js
glass.destroy();
```

## Cara kerja dasar

Fungsi utama menerima dua bentuk pemanggilan:

```js
// Bentuk 1: nama template + konfigurasi
LiquidGlass.createLiquidGlass("card", {
  width: 320,
  height: 180
});

// Bentuk 2: seluruh konfigurasi dalam satu objek
LiquidGlass.createLiquidGlass({
  template: "card",
  width: 320,
  height: 180
});
```

Bentuk pertama memudahkan pemilihan template. Bentuk kedua berguna saat konfigurasi sudah disimpan sebagai satu objek.

### Menentukan elemen tujuan

Properti `parent` menentukan tempat elemen baru dimasukkan:

```js
parent: "#app"       // selector CSS
parent: appElement   // referensi elemen DOM
```

Jika `parent` tidak diberikan, elemen dibuat tetapi tidak otomatis dimasukkan ke dokumen.

Untuk menggunakan elemen yang sudah ada, berikan `element`:

```js
const glass = LiquidGlass.createLiquidGlass("card", {
  element: "#existing-card"
});
```

Jika `element` diberikan, pustaka menerapkan efek ke elemen tersebut, bukan membuat elemen baru.

### Mengatur ukuran

```js
width: 280,           // angka berarti px
height: 64,
width: "100%",        // string diteruskan sebagai nilai CSS
height: "auto"
```

Nilai `"auto"` menghapus ukuran eksplisit sehingga ukuran mengikuti tata letak/isi elemen. Untuk template `circle`, jika hanya `width` yang diberikan, `height` mengikuti `width`, dan sebaliknya.

## Template bentuk

Template menentukan ukuran awal dan geometri elemen. Ukuran tersebut dapat ditimpa melalui `width`, `height`, dan `radius`.

| Template | Bentuk | Ukuran awal | Radius |
|---|---|---:|---|
| `custom` | Bentuk bebas / kotak membulat | 200 × 120 px | 24 px |
| `box` | Kotak membulat | 160 × 160 px | 20 px |
| `card` | Kartu | 300 × 190 px | 28 px |
| `longbox` | Kotak memanjang | 360 × 72 px | 18 px |
| `capsule` | Kapsul | 240 × 64 px | Setengah tinggi |
| `circle` | Lingkaran | 120 × 120 px | Setengah sisi terpendek |
| `squircle` | Kotak superbulat | 160 × 160 px | 36% sisi terpendek |
| `ellipse` | Elips | 220 × 140 px | Geometri elips |

### Contoh template

```js
const button = LiquidGlass.createLiquidGlass("capsule", {
  parent: "#toolbar",
  width: 220,
  height: 58,
  content: "Lanjutkan"
});

const iconButton = LiquidGlass.createLiquidGlass("circle", {
  parent: "#toolbar",
  width: 56,
  content: "▶"
});
```

### Membuat template sendiri

`LiquidGlass.templates` dapat diperluas:

```js
LiquidGlass.templates.ticket = {
  width: 260,
  height: 90,
  radius: 14
};

const ticket = LiquidGlass.createLiquidGlass("ticket", {
  parent: "#app",
  content: "Tiket"
});
```

Template kustom menggunakan bentuk kotak membulat kecuali bentuk ditentukan oleh struktur template yang tersedia di pustaka.

## Referensi API

### `LiquidGlass.create()` / `LiquidGlass.createLiquidGlass()`

Membuat instance Liquid Glass.

```js
const glass = LiquidGlass.createLiquidGlass(template, options);
```

| Argumen | Tipe | Keterangan |
|---|---|---|
| `template` | `string` | Nama template, misalnya `"card"` atau `"capsule"`. |
| `options` | `object` | Konfigurasi instance. |
| `options` (bentuk objek tunggal) | `object` | Alternatif: masukkan `template` dan opsi lain dalam satu objek. |

Keduanya adalah alias dari fungsi pembuatan yang sama.

### Properti instance

| Properti | Tipe | Keterangan |
|---|---|---|
| `glass.el` | `HTMLElement` | Elemen DOM yang diberi efek kaca. |
| `glass.config` | `object` | Salinan konfigurasi instance saat ini. |
| `glass.supported` | `boolean` | `true` jika jalur refraksi penuh didukung. |

### `glass.set(patch)`

Mengubah satu atau beberapa opsi setelah instance dibuat.

```js
glass.set({
  refraction: 40,
  lightAngle: 25,
  appearance: "dark"
});
```

- `patch` adalah objek berisi properti konfigurasi yang ingin diubah.
- Properti yang tidak disertakan tetap menggunakan nilai sebelumnya.
- Perubahan `template`, `width`, atau `height` juga memperbarui ukuran/template.
- Mengembalikan instance yang sama sehingga pemanggilan dapat dirangkai.

### `glass.resize(width, height)`

Mengubah ukuran elemen.

```js
glass.resize(320, 180);
```

Argumen ukuran menerima angka dalam piksel atau string CSS, sama seperti `width` dan `height`.

### `glass.refresh()`

Memaksa pustaka menghitung ulang peta efek.

```js
await document.fonts.ready;
glass.refresh();
```

Gunakan ketika perubahan eksternal memengaruhi tampilan tetapi tidak memicu perubahan ukuran yang terdeteksi.

### `glass.destroy()`

Membersihkan instance:

```js
glass.destroy();
```

Metode ini membatalkan pekerjaan render terjadwal, melepas observer dan event listener milik instance, menghapus filter SVG, membersihkan style efek, serta menghapus elemen jika elemen tersebut dibuat oleh pustaka.

### `LiquidGlass.setDefaults(options)`

Mengubah nilai default global untuk instance yang dibuat **setelah** pemanggilan:

```js
LiquidGlass.setDefaults({
  chrome: 0.6,
  lightAngle: -45
});
```

Opsi instance tetap dapat menimpa default global.

### Properti tingkat pustaka

| Properti | Keterangan |
|---|---|
| `LiquidGlass.templates` | Daftar template bentuk; dapat ditambah. |
| `LiquidGlass.defaults` | Objek konfigurasi default. |
| `LiquidGlass.supported` | Status dukungan refraksi penuh pada lingkungan saat ini. |
| `LiquidGlass.presets.variant` | Preset konfigurasi varian. |
| `LiquidGlass.presets.appearance` | Preset konfigurasi appearance. |

## Referensi konfigurasi

Semua opsi dapat diberikan saat membuat instance atau diubah melalui `glass.set()`.

### Bentuk dan ukuran

| Opsi | Default | Tipe / nilai | Keterangan |
|---|---:|---|---|
| `template` | `"capsule"` | Nama template | Template bentuk awal. |
| `width` | Template | Angka / string CSS | Lebar elemen. Angka berarti px. |
| `height` | Template | Angka / string CSS | Tinggi elemen. Angka berarti px. |
| `radius` | `"auto"` | Angka / `"auto"` | Radius sudut dalam px; `"auto"` mengikuti template. |

### Refraksi dan permukaan

| Opsi | Default | Rentang / nilai | Keterangan |
|---|---:|---|---|
| `refraction` | `26` | `0–80` | Besar maksimum pembelokan latar di tepi, dalam px. |
| `bezel` | `24` | `4–60` | Lebar area lengkung tepi. Secara internal dibatasi maksimal setengah sisi terpendek. |
| `ior` | `1.5` | `1–2.5` | Indeks bias yang digunakan dalam perhitungan Snell. |
| `slope` | `0.95` | `0.3–3` | Batas kemiringan peta pergeseran. Nilai di atas 1 dapat menghasilkan distorsi lebih kuat. |
| `surface` | `"squircle"` | `squircle`, `circle`, `concave`, `lip` | Profil permukaan lengkung. |
| `dispersion` | `0.05` | `0–0.4` | Besar pemisahan warna kanal RGB. `0` menonaktifkannya. |
| `magnify` | `0` | `0–0.5` | Efek pembesaran seperti lensa lup di bagian tengah. |

Profil `surface`:

- `squircle`: lengkung standar yang halus.
- `circle`: profil lengkung lingkaran.
- `concave`: profil cekung; implementasi membalik arah pergeseran permukaan.
- `lip`: profil dengan tepi menonjol dan perubahan lengkung setelah tepi.

### Latar

| Opsi | Default | Rentang | Keterangan |
|---|---:|---:|---|
| `blur` | `1` | `0–12` | Blur konten latar yang melewati kaca. Preset `regular` mengubahnya menjadi `2`. |
| `saturate` | `1.6` | `0.5–3` | Saturasi warna latar. |
| `brightness` | `1.06` | `0.6–1.6` | Kecerahan latar. |

### Warna dan pantulan

| Opsi | Default | Rentang / nilai | Keterangan |
|---|---:|---|---|
| `tint` | `"#ffffff"` | Warna CSS | Warna dasar kaca. |
| `tintOpacity` | `0.05` | `0–1` | Opasitas tint. |
| `absorb` | `0.08` | `0–1` | Kekuatan serapan warna berdasarkan model Beer–Lambert. |
| `specular` | `0.8` | `0–1.5` | Kekuatan kilau spekular. |
| `rim` | `1.5` | `0.4–6` | Lebar efek kilau tepi dalam px. |
| `glow` | `0.5` | `0–1.5` | Kekuatan glow dan kaustik. |
| `chrome` | `0.4` | `0–1.5` | Kekuatan pantulan lingkungan pada tepi. |
| `edge` | `0.35` | `0–2` | Kekuatan garis tepi CSS yang tajam. |

### Ketebalan, bayangan, dan cahaya

| Opsi | Default | Rentang / nilai | Keterangan |
|---|---:|---|---|
| `thickness` | `18` | `0–80` | Ketebalan simulasi kaca; memengaruhi bayangan dan serapan. |
| `shadow` | `0.5` | `0–1.5` | Kekuatan bayangan luar. |
| `shadowColor` | `"#000000"` | Warna CSS | Warna bayangan. |
| `lightAngle` | `-35` | `-180–180` | Arah sumber cahaya dalam derajat. `0` dari atas, `90` dari kanan. |
| `interactive` | `false` | `false`, `true`, `"pointer"`, `"tilt"` | Mode pembaruan arah cahaya berdasarkan interaksi. |

Mode `interactive`:

- `false`: arah cahaya tetap pada `lightAngle`.
- `true` atau `"pointer"`: arah cahaya mengikuti posisi pointer.
- `"tilt"`: arah cahaya mengikuti orientasi perangkat ketika event orientasi tersedia.

### Gaya, animasi, dan fallback

| Opsi | Default | Rentang / nilai | Keterangan |
|---|---:|---|---|
| `variant` | `"regular"` | `"regular"` / `"clear"` | Preset gaya kaca. |
| `appearance` | `"light"` | `"light"` / `"dark"` / `"auto"` | Preset tampilan terang, gelap, atau mengikuti sistem. |
| `press` | `false` | `false`, `true`, angka | Aktifkan respons tekan dengan pegas. `true` berarti skala bertambah sekitar 6%; angka menentukan besar skala. |
| `touchGlow` | `0.8` | `0–1` | Kilau putih lembut yang muncul di titik sentuh dan mengikuti jari (sedikit tertinggal) saat disentuh atau ditarik, lalu memudar saat dilepas. Berjalan di lapisan terpisah (hanya `transform`/`opacity`), jadi ringan. `0` = mati. |
| `materialize` | `0` | Milidetik | Durasi kemunculan efek lensing secara bertahap. |
| `fallbackBlur` | `10` | `0–30` | Nilai blur saat refraksi penuh tidak didukung. |
| `clip` | `true` | Boolean | Potong isi elemen mengikuti sudut kaca. |

### Penempatan dan konten

| Opsi | Default | Tipe | Keterangan |
|---|---|---|---|
| `parent` | `null` | Selector / `Element` | Tempat memasukkan elemen baru. |
| `content` | `null` | String / `Node` | Konten awal elemen kaca. |
| `className` | `""` | String | Class CSS tambahan. |
| `element` | `null` | Selector / `Element` | Elemen yang sudah ada untuk diberi efek. |

Jika `content` berupa string, pustaka memasukkannya sebagai HTML melalui `innerHTML`. Jangan gunakan string dari sumber yang tidak tepercaya. Jika konten berasal dari input pengguna, buat `Node` secara aman atau atur `textContent` setelah instance dibuat.

## Warna otomatis, aberasi, dan tarikan elastis

| Opsi | Bawaan | Rentang | Arti |
|---|---|---|---|
| `tintMode` | `"manual"` | `auto`, `manual` | `auto`: tint ketebalan diambil per piksel dari latar. `manual`: memakai `tint`. |
| `shadowColorMode` | `"manual"` | `auto`, `manual` | Sama, untuk bayangan ketebalan di dalam kaca. Bayangan luar tetap memakai `shadowColor`. |
| `adaptRadius` | `14` | `2–40` | Luas area latar yang dirata-rata untuk warna `auto`. |
| `aberration` | `2` | `0–12` | Aberasi kromatik lensa dalam px, makin kuat ke arah tepi. |
| `elastic` | `false` | boolean | Aktifkan tarikan elastis ala Apple: kaca meregang searah tarikan (sisi seberang tertambat), menipis di sisi tegak lurus, lalu memantul balik dengan pegas yang membawa momentum lepasan jari. Bukan morphing. Sudah termasuk respons tekan kecil (4%). |
| `elasticSquash` | `0.45` | `0–0.8` | Seberapa tipis kaca di sisi tegak lurus saat diregangkan (menjaga kesan volume). `0` = peregangan murni. |
| `elasticSettle` | `0.9` | `0.2–6` | Detik sampai diam. Makin besar, makin lama memantul. |
| `elasticBounce` | `2` | `1–6` | Jumlah pantulan per detik. |
| `elasticMax` | `60` | px | Batas jauh tarikan. |
| `elasticOffCenter` | `0.35` | `0–1` | Pengaruh posisi pegang yang meleset dari tengah pada arah menyamping. |

- Tepi atau ujung yang dipegang ditarik, sisi seberangnya tertambat. Pegangan di tengah mengikuti arah tarikan.
- Saat dilepas, pantulan pertama mengarah berlawanan dengan tarikan (contoh: ditarik ke bawah-kiri, memantul ke atas-kanan).
- Warna `auto`, aberasi, dan refraksi hanya jalan di Chromium. Di Safari/Firefox warna memakai nilai manual.

## Preset tampilan

Preset adalah kumpulan nilai awal, bukan mode yang mengunci konfigurasi. Opsi yang Anda berikan sendiri tetap memiliki prioritas lebih tinggi daripada nilai preset.

### Variant

| Variant | Efek utama |
|---|---|
| `regular` | Tampilan lebih berembun; blur dan tint sedikit lebih kuat. |
| `clear` | Tampilan lebih bening; blur dan tint dihilangkan, dengan specular lebih kuat. |

### Appearance

| Appearance | Efek utama |
|---|---|
| `light` | Menggunakan konfigurasi warna terang. |
| `dark` | Tint gelap, absorb dan shadow lebih kuat, brightness lebih rendah. |
| `auto` | Memilih `light` atau `dark` berdasarkan `prefers-color-scheme` sistem. |

Contoh:

```js
const glass = LiquidGlass.createLiquidGlass("card", {
  parent: "#app",
  variant: "clear",
  appearance: "dark",
  refraction: 32,
  press: true
});
```

Untuk membaca objek preset:

```js
console.log(LiquidGlass.presets.variant.clear);
console.log(LiquidGlass.presets.appearance.dark);
```

## Contoh penggunaan

### Tombol kapsul

```js
const button = LiquidGlass.createLiquidGlass("capsule", {
  parent: "#toolbar",
  width: 220,
  height: 58,
  variant: "clear",
  press: true,
  materialize: 220,
  bezel: 14,
  content: "<span>Mulai</span>"
});

button.el.style.color = "#fff";
button.el.style.display = "grid";
button.el.style.placeItems = "center";
button.el.style.fontWeight = "600";
```

### Kartu kaca gelap

```js
const card = LiquidGlass.createLiquidGlass("card", {
  parent: "#app",
  width: "min(100%, 360px)",
  height: 190,
  appearance: "dark",
  tint: "#172033",
  tintOpacity: 0.18,
  absorb: 0.2,
  thickness: 28,
  shadow: 0.7,
  chrome: 0.6,
  content: "<h2>Ringkasan</h2><p>Konten kartu.</p>"
});

card.el.style.color = "#fff";
card.el.style.padding = "20px";
```

### Cahaya mengikuti pointer

```js
const panel = LiquidGlass.createLiquidGlass("longbox", {
  parent: "#app",
  width: 360,
  height: 80,
  interactive: "pointer",
  content: "Arah cahaya mengikuti pointer"
});
```

### Konfigurasi global

```js
LiquidGlass.setDefaults({
  chrome: 0.6,
  lightAngle: -45,
  appearance: "dark"
});

const first = LiquidGlass.createLiquidGlass("card", {
  parent: "#app"
});
```

Default global hanya memengaruhi instance yang dibuat setelah `setDefaults()` dipanggil.

### Beberapa elemen dengan konfigurasi sama

```js
const shared = {
  variant: "clear",
  appearance: "dark",
  press: true,
  refraction: 30
};

const items = ["Beranda", "Cari", "Koleksi"];

const glasses = items.map((label) =>
  LiquidGlass.createLiquidGlass("capsule", {
    parent: "#navigation",
    width: 120,
    height: 52,
    content: label,
    ...shared
  })
);
```

## Demo

File `demo.html` merupakan halaman demonstrasi interaktif. Demo menampilkan beberapa template sekaligus dan menyediakan panel untuk mengubah konfigurasi semua kaca.

Fitur panel demo:

- Slider untuk parameter numerik.
- Pilihan `surface`, `variant`, `appearance`, dan `interactive`.
- Pemilih warna untuk `tint` dan `shadowColor`.
- Opsi `clip`.
- Tombol reset.
- Tombol untuk menyalin konfigurasi saat ini.

Jalankan dari server lokal agar pemuatan file JavaScript konsisten:

```bash
cd liquid-glass-kit
python -m http.server 8000
```

Kemudian buka:

```text
http://localhost:8000/demo.html
```

## Cara kerja efek optik

Implementasi di `liquid-glass.js` memisahkan perhitungan geometri, refraksi, dan pencahayaan menjadi beberapa tahap.

1. **Geometri** — menghitung jarak ke tepi dan normal permukaan untuk bentuk kotak membulat atau elips.
2. **Permukaan** — membentuk profil tinggi bezel dan kemiringan berdasarkan jenis permukaan.
3. **Refraksi** — menggunakan hukum Snell untuk menghitung defleksi dan membuat displacement map.
4. **Dispersi** — menerapkan skala pembelokan yang berbeda pada kanal merah, hijau, dan biru.
5. **Optik** — menghitung Fresnel, pantulan lingkungan, dan serapan warna.
6. **Cahaya** — membentuk pencahayaan bevel, garis spekular, glow, dan kaustik.
7. **Kedalaman** — menghasilkan bayangan luar berlapis yang dipengaruhi ketebalan dan arah cahaya.

Peta pergeseran dan peta cahaya dihitung terpisah dan di-cache. Karena itu, perubahan parameter pencahayaan tidak selalu memerlukan perhitungan ulang peta refraksi.

## Performa dan praktik penggunaan

- Letakkan kaca di atas gambar, gradien, teks, atau konten yang terlihat. Latar polos yang seragam tidak memberi banyak detail untuk dibiaskan.
- Gunakan ukuran elemen secukupnya. Peta piksel untuk elemen besar otomatis menggunakan skala resolusi yang lebih rendah.
- Hindari mengubah `width` dan `height` elemen besar pada setiap frame animasi. Perubahan ukuran membuat peta perlu dihitung ulang.
- Gunakan `glass.set()` untuk mengubah konfigurasi, bukan membuat ulang elemen setiap kali.
- Panggil `glass.destroy()` ketika elemen tidak lagi diperlukan.
- Atur `interactive: "pointer"` hanya pada elemen yang memang membutuhkan respons arah cahaya.
- Gunakan `fallbackBlur` untuk mengatur tampilan pada browser yang tidak mendukung refraksi penuh.
- Jika font atau konten eksternal selesai dimuat dan tampilan perlu dihitung ulang, panggil `glass.refresh()`.

## Batasan

- Refraksi penuh bergantung pada dukungan browser terhadap `backdrop-filter: url(#svg)`. Browser yang tidak mendukungnya menggunakan fallback blur.
- Efek hanya membelokkan konten di belakang kaca; konten anak di dalam elemen tidak ikut dibiaskan.
- Hasil visual tidak identik piksel dengan implementasi native Apple. Pustaka ini merupakan pendekatan berbasis teknologi web.
- Pustaka tidak membaca luminansi latar secara native untuk menyesuaikan tint dan bayangan secara otomatis.
- Penggabungan beberapa elemen kaca menjadi satu bentuk cair yang saling menyatu (*morphing*) belum tersedia.
- Mode `tilt` bergantung pada ketersediaan event orientasi perangkat dan izin/platform yang relevan.

## Struktur paket

```text
liquid-glass-kit/
├── assets/
│   └── liquid-glass-kit-preview.png
├── demo.html
├── liquid-glass.js
├── package.json
└── README.md
```

`assets/liquid-glass-kit-preview.png` adalah thumbnail dokumentasi. File implementasi, demo, dan metadata paket tetap dipertahankan dari arsip sumber.

---

<div align="center">

**Liquid Glass Kit · v1.0.0**

Dokumentasi disusun berdasarkan API dan implementasi yang tersedia pada paket ini.

</div>
