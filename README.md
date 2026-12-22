<div align="center">

# Liquid Glass Kit

**Pustaka JavaScript tanpa dependensi untuk membangun permukaan kaca cair dengan refraksi, pencahayaan, kedalaman 3D, dan interaksi elastis.**

![Liquid Glass Kit preview](assets/liquid-glass-kit-preview.png)

[Instalasi](#instalasi) · [Mulai cepat](#mulai-cepat) · [API](#referensi-api) · [Semua konstanta](#referensi-konfigurasi-lengkap) · [Interaksi elastis](#interaksi-elastis) · [Demo](#demo)

</div>

---

## Daftar Isi

- [Tentang](#tentang)
- [Fitur](#fitur)
- [Persyaratan dan kompatibilitas](#persyaratan-dan-kompatibilitas)
- [Instalasi](#instalasi)
- [Mulai cepat](#mulai-cepat)
- [Cara membuat dan menempatkan kaca](#cara-membuat-dan-menempatkan-kaca)
- [Template bentuk](#template-bentuk)
- [Referensi API](#referensi-api)
- [Referensi konfigurasi lengkap](#referensi-konfigurasi-lengkap)
  - [Bentuk dan ukuran](#1-bentuk-dan-ukuran)
  - [Refraksi dan geometri optik](#2-refraksi-dan-geometri-optik)
  - [Latar](#3-latar)
  - [Warna, serapan, dan pantulan](#4-warna-serapan-dan-pantulan)
  - [Warna adaptif dan aberasi](#5-warna-adaptif-dan-aberasi)
  - [Ketebalan, bayangan, dan cahaya](#6-ketebalan-bayangan-dan-cahaya)
  - [Interaksi, tekan, dan tarikan elastis](#7-interaksi-tekan-dan-tarikan-elastis)
  - [Animasi kemunculan dan fallback](#8-animasi-kemunculan-dan-fallback)
  - [Penempatan dan konten](#9-penempatan-dan-konten)
- [Preset variant dan appearance](#preset-variant-dan-appearance)
- [Panduan mengatur tampilan](#panduan-mengatur-tampilan)
- [Contoh konfigurasi siap pakai](#contoh-konfigurasi-siap-pakai)
- [Demo](#demo)
- [Cara kerja internal](#cara-kerja-internal)
- [Performa dan praktik penggunaan](#performa-dan-praktik-penggunaan)
- [Batasan](#batasan)
- [Struktur paket](#struktur-paket)

## Tentang

**Liquid Glass Kit** adalah pustaka JavaScript kecil untuk memberi elemen DOM tampilan kaca cair (*liquid glass*). Efek refraksi dibuat menggunakan displacement map SVG yang diterapkan melalui `backdrop-filter: url(#...)` pada browser yang mendukungnya. Lapisan visual lain membentuk tint, serapan warna, pantulan, bevel, kilau tepi, glow, kaustik, dan bayangan.

Pustaka juga menyediakan interaksi pointer: cahaya dapat mengikuti pointer atau kemiringan perangkat, elemen dapat memberi respons tekan, kilau sentuh dapat mengikuti jari, dan opsi `elastic` membuat elemen meregang serta memantul kembali.

### Prinsip penggunaan

- Tidak membutuhkan framework UI atau dependensi eksternal.
- Dapat digunakan sebagai script browser, CommonJS, AMD, atau melalui bundler.
- Dapat membuat elemen baru atau menerapkan efek ke elemen DOM yang sudah ada.
- Konfigurasi dapat diberikan saat pembuatan maupun diperbarui melalui `glass.set()`.
- Browser tanpa dukungan refraksi SVG menggunakan fallback blur.
- API konfigurasi utama tersedia melalui objek `LiquidGlass.defaults`, `LiquidGlass.templates`, dan `LiquidGlass.presets`.

## Fitur

| Fitur | Keterangan |
|---|---|
| Refraksi latar | Membelokkan konten di belakang kaca melalui displacement map SVG. |
| Hukum Snell | Menghitung pembelokan cahaya berdasarkan indeks bias dan profil permukaan. |
| Dispersi dan aberasi | Memisahkan kanal warna dan memberi aberasi kromatik radial. |
| Fresnel dan chrome | Membentuk pantulan yang berubah menurut sudut permukaan serta pantulan lingkungan di tepi. |
| Beer–Lambert | Mensimulasikan serapan warna berdasarkan ketebalan. |
| Pencahayaan | Bevel, specular, rim, glow, dan kaustik. |
| Kedalaman 3D | Bayangan luar bertingkat dan garis tepi yang dipengaruhi arah cahaya. |
| Interaksi cahaya | Arah cahaya mengikuti pointer atau orientasi perangkat. |
| Respons sentuh | Press spring, touch glow, dan elastic drag 2D dengan momentum saat dilepas. |
| Preset | `variant: "regular"` / `"clear"` dan `appearance: "light"` / `"dark"` / `"auto"`. |
| Resize otomatis | Ukuran dipantau menggunakan `ResizeObserver` jika tersedia. |
| Fallback | Blur biasa pada browser yang tidak mendukung refraksi penuh. |

## Persyaratan dan kompatibilitas

Pustaka membutuhkan lingkungan browser yang menyediakan DOM, Canvas, SVG, pointer event, dan API browser modern.

| Browser/lingkungan | Perilaku |
|---|---|
| Chrome / Chromium | Refraksi penuh jika `backdrop-filter: url(#svg)` tersedia. |
| Edge, Brave, Opera, Samsung Internet | Refraksi penuh jika engine dan versi browser mendukung filter tersebut. |
| Safari | Fallback blur jika filter SVG tidak didukung; lapisan cahaya dan bayangan tetap digunakan. |
| Firefox | Fallback blur jika filter SVG tidak didukung; lapisan cahaya dan bayangan tetap digunakan. |
| Node.js | Dapat memuat modul untuk pengujian fungsi ekspor tertentu, tetapi pembuatan elemen membutuhkan DOM browser. |

Periksa dukungan runtime menggunakan `LiquidGlass.supported` atau `glass.supported`. Jangan mengandalkan nama browser saja karena dukungan dapat berubah antarversi.

## Instalasi

### 1. Script browser

Salin `liquid-glass.js` ke proyek dan muat sebelum kode pemanggil:

```html
<div id="app"></div>
<script src="./liquid-glass.js"></script>
<script>
  const glass = LiquidGlass.createLiquidGlass("card", {
    parent: "#app",
    content: "Hello, Liquid Glass"
  });
</script>
```

Script browser menyediakan global `LiquidGlass`.

### 2. npm atau bundler

Paket mendeklarasikan `liquid-glass.js` sebagai entry point:

```bash
npm install ./liquid-glass-kit
```

Contoh import:

```js
import LiquidGlass from "liquid-glass-kit";

const glass = LiquidGlass.createLiquidGlass("card", {
  parent: "#app",
  content: "Hello, Liquid Glass"
});
```

Jika konfigurasi bundler menggunakan interoperabilitas CommonJS/ESM yang berbeda, sesuaikan bentuk import dengan konfigurasi bundler tersebut.

### 3. Menjalankan demo

```bash
cd liquid-glass-kit
python -m http.server 8000
```

Buka `http://localhost:8000/demo.html`.

## Mulai cepat

```js
const glass = LiquidGlass.createLiquidGlass("capsule", {
  parent: "#app",
  width: 280,
  height: 64,
  content: "Tombol kaca",
  refraction: 30,
  chrome: 0.5,
  press: true
});
```

Ubah konfigurasi setelah instance dibuat:

```js
glass.set({
  refraction: 38,
  lightAngle: 25,
  appearance: "dark"
});
```

Hapus instance saat tidak digunakan:

```js
glass.destroy();
```

## Cara membuat dan menempatkan kaca

### Bentuk pemanggilan

Fungsi pembuatan mendukung dua bentuk:

```js
// Nama template + objek opsi
const a = LiquidGlass.createLiquidGlass("card", {
  width: 320,
  height: 180
});

// Satu objek konfigurasi
const b = LiquidGlass.createLiquidGlass({
  template: "card",
  width: 320,
  height: 180
});
```

`LiquidGlass.create()` adalah alias dari `LiquidGlass.createLiquidGlass()`.

### Menentukan parent

```js
parent: "#app"       // selector CSS
parent: appElement   // referensi HTMLElement
```

Jika `parent` tidak diberikan, elemen baru dibuat tetapi tidak otomatis dimasukkan ke dokumen. Anda dapat menambahkannya sendiri melalui DOM.

### Menggunakan elemen yang sudah ada

```js
const glass = LiquidGlass.createLiquidGlass("card", {
  element: "#existing-card",
  refraction: 32,
  chrome: 0.5
});
```

`element` dapat berupa selector atau referensi `HTMLElement`. Jika opsi ini diberikan, pustaka menerapkan efek ke elemen tersebut, bukan membuat elemen baru.

### Mengatur ukuran

```js
width: 280,       // angka berarti px
height: 64,
width: "100%",    // string diteruskan sebagai nilai CSS
height: "auto"    // menghapus ukuran eksplisit
```

Jika template `circle` hanya menerima `width` atau `height`, dimensi yang tidak diberikan akan mengikuti dimensi yang diberikan.

## Template bentuk

Template menentukan ukuran awal, radius, dan pada `ellipse` juga bentuk geometris.

| Template | Bentuk | Ukuran awal | Radius/karakteristik |
|---|---|---:|---|
| `custom` | Kotak membulat | 200 × 120 px | 24 px |
| `box` | Kotak membulat | 160 × 160 px | 20 px |
| `card` | Kartu | 300 × 190 px | 28 px |
| `longbox` | Kotak memanjang | 360 × 72 px | 18 px |
| `capsule` | Kapsul | 240 × 64 px | Setengah tinggi |
| `circle` | Lingkaran | 120 × 120 px | Setengah sisi terpendek |
| `squircle` | Kotak superbulat | 160 × 160 px | 36% sisi terpendek |
| `ellipse` | Elips | 220 × 140 px | Bentuk elips |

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

### Menambahkan template sendiri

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

Template tambahan menerima properti ukuran dan radius yang sama. Bentuk default-nya kotak membulat; template `ellipse` bawaan menggunakan `shape: "ellipse"`.

## Referensi API

### `LiquidGlass.create()` / `LiquidGlass.createLiquidGlass()`

```js
const glass = LiquidGlass.createLiquidGlass(template, options);
```

- `template`: nama template dalam bentuk string.
- `options`: objek konfigurasi instance.
- Alternatif: satu objek yang berisi `template` dan opsi lainnya.
- Mengembalikan objek instance.

### Properti instance

| Properti | Tipe | Keterangan |
|---|---|---|
| `glass.el` | `HTMLElement` | Elemen DOM yang diberi efek kaca. |
| `glass.config` | `object` | Salinan konfigurasi efektif instance saat ini. |
| `glass.supported` | `boolean` | Status dukungan jalur refraksi penuh. |

`glass.config` merupakan salinan objek konfigurasi; ubah konfigurasi melalui `glass.set()` agar proses render dijadwalkan dengan benar.

### `glass.set(patch)`

Memperbarui satu atau beberapa opsi:

```js
glass.set({
  refraction: 40,
  lightAngle: 25,
  elastic: true
});
```

- Opsi yang tidak disebutkan tetap menggunakan nilai sebelumnya.
- `template`, `width`, dan `height` memicu pembaruan ukuran/template.
- Memperbarui binding interaksi dan menjadwalkan render ulang bila diperlukan.
- Mengembalikan instance yang sama sehingga pemanggilan dapat dirangkai.

### `glass.resize(width, height)`

Mengubah ukuran elemen. Angka berarti piksel dan string diteruskan sebagai nilai CSS.

```js
glass.resize(320, 180);
```

### `glass.refresh()`

Memaksa perhitungan ulang peta efek:

```js
await document.fonts.ready;
glass.refresh();
```

Gunakan ketika perubahan eksternal memengaruhi tampilan tetapi tidak terdeteksi sebagai perubahan ukuran.

### `glass.destroy()`

Membersihkan observer, event listener, filter SVG, animasi terjadwal, style efek, dan lapisan efek sentuh. Jika elemen dibuat oleh pustaka, elemen tersebut juga dihapus dari DOM. Jika menggunakan `element` milik Anda sendiri, elemen tidak dihapus.

### `LiquidGlass.setDefaults(options)`

Mengubah default global untuk instance yang dibuat setelah pemanggilan:

```js
LiquidGlass.setDefaults({
  chrome: 0.6,
  lightAngle: -45,
  appearance: "dark"
});
```

Konfigurasi instance dapat menimpa default global. Pemanggilan ini mengubah objek default pustaka yang berlaku untuk pembuatan berikutnya.

### Properti tingkat pustaka

| Properti | Keterangan |
|---|---|
| `LiquidGlass.templates` | Objek template bentuk; dapat ditambah atau disesuaikan. |
| `LiquidGlass.defaults` | Objek nilai konfigurasi default. |
| `LiquidGlass.supported` | Hasil pemeriksaan dukungan refraksi penuh pada lingkungan saat ini. |
| `LiquidGlass.presets.variant` | Objek preset `regular` dan `clear`. |
| `LiquidGlass.presets.appearance` | Objek preset `light` dan `dark`. |
| `LiquidGlass._compute` | Fungsi internal untuk pengujian perhitungan; bukan API konfigurasi aplikasi. |

## Referensi konfigurasi lengkap

Semua properti di bawah ini dapat diberikan saat pembuatan atau diubah menggunakan `glass.set()`. Default mengacu pada objek `LiquidGlass.defaults` di implementasi paket.

**Cara membaca tabel:** rentang adalah panduan nilai yang wajar/diterapkan oleh desain parameter, bukan selalu validasi keras. Nilai ekstrem dapat menghasilkan hasil visual yang tidak diinginkan. Untuk opsi yang menerima warna, gunakan format warna CSS.

### 1. Bentuk dan ukuran

| Opsi | Default | Nilai | Fungsi dan cara penggunaan |
|---|---:|---|---|
| `template` | `"capsule"` | Nama template | Memilih geometri dan ukuran awal. Contoh: `template: "card"`. |
| `width` | Mengikuti template | Angka / string CSS | Lebar elemen. Angka berarti px; string seperti `"100%"` atau `"min(100%, 360px)"` diteruskan ke CSS. |
| `height` | Mengikuti template | Angka / string CSS | Tinggi elemen. Angka berarti px; `"auto"` menghapus tinggi eksplisit. |
| `radius` | `"auto"` | `"auto"` / angka | Radius sudut dalam px. `"auto"` memakai radius template; angka akan dibatasi agar tidak melebihi setengah sisi terpendek. |

### 2. Refraksi dan geometri optik

| Opsi | Default | Rentang/pilihan | Fungsi dan cara penggunaan |
|---|---:|---|---|
| `refraction` | `26` | `0–80` px | Besar pembelokan maksimum di tepi. Naikkan untuk distorsi latar yang lebih kuat; gunakan `0` untuk meniadakan displacement utama. |
| `bezel` | `24` | `4–60` px | Lebar zona lengkung dari tepi menuju bidang datar. Nilai lebih besar membuat transisi refraksi menyebar lebih jauh. Secara internal dibatasi maksimal setengah sisi terpendek. |
| `ior` | `1.5` | `1–2.5` | *Index of Refraction*, indeks bias untuk hukum Snell. Nilai mendekati `1` mengurangi pembelokan; nilai lebih tinggi memperkuat respons optik. |
| `slope` | `0.95` | `0.3–3` | Batas perubahan displacement per langkah jarak. Nilai di bawah/sekitar `1` cenderung menjaga peta lebih stabil; nilai di atas `1` mengizinkan perubahan lebih agresif dan distorsi lebih kuat. |
| `surface` | `"squircle"` | `squircle`, `circle`, `concave`, `lip` | Memilih profil lengkung permukaan yang digunakan untuk menghitung refraksi. Lihat penjelasan di bawah tabel. |
| `dispersion` | `0.05` | `0–0.4` | Dispersi warna: kanal RGB menerima skala pembelokan sedikit berbeda. `0` menonaktifkan efek pelangi. |
| `magnify` | `0` | `0–0.5` | Menambahkan pembesaran seperti lensa lup pada bagian tengah. Mulai dari nilai kecil, misalnya `0.05`. |

Profil `surface`:

- `squircle`: profil standar dengan transisi lengkung halus.
- `circle`: profil lengkung lingkaran.
- `concave`: menggunakan profil squircle dengan arah displacement dibalik.
- `lip`: menambahkan karakter tepi menonjol lalu perubahan lengkung di belakangnya.

Contoh:

```js
glass.set({
  surface: "lip",
  bezel: 30,
  ior: 1.7,
  refraction: 38,
  dispersion: 0.08
});
```

### 3. Latar

| Opsi | Default | Rentang/pilihan | Fungsi dan cara penggunaan |
|---|---:|---|---|
| `blur` | `1` | `0–12` | Blur konten latar di balik kaca. Nilai lebih besar melembutkan detail; preset `regular` menetapkan `2` jika tidak ditimpa. |
| `saturate` | `1.6` | `0.5–3` | Saturasi warna latar. `1` adalah tingkat normal; di atas `1` memperkuat warna. |
| `brightness` | `1.06` | `0.6–1.6` | Kecerahan latar setelah filter. Nilai di bawah `1` menggelapkan; di atas `1` mencerahkan. |

### 4. Warna, serapan, dan pantulan

| Opsi | Default | Rentang/pilihan | Fungsi dan cara penggunaan |
|---|---:|---|---|
| `tint` | `"#ffffff"` | Warna CSS | Warna dasar/tint kaca. Contoh: `"#9dcfff"`, `"rgba(255,255,255,.2)"`. |
| `tintOpacity` | `0.05` | `0–1` | Opasitas tint. Naikkan untuk membuat warna permukaan lebih terlihat. |
| `absorb` | `0.08` | `0–1` | Serapan warna model Beer–Lambert. Efeknya berkaitan dengan ketebalan; nilai tinggi membuat kesan kaca lebih pekat. |
| `specular` | `0.8` | `0–1.5` | Intensitas kilau spekular pada permukaan/tepi. |
| `rim` | `1.5` | `0.4–6` px | Lebar karakter garis kilau tepi. |
| `glow` | `0.5` | `0–1.5` | Intensitas pendar tepi dan kaustik. |
| `chrome` | `0.4` | `0–1.5` | Intensitas pantulan lingkungan bernuansa metalik pada tepi. |

Contoh kaca biru dengan pantulan tegas:

```js
glass.set({
  tint: "#9dcfff",
  tintOpacity: 0.12,
  absorb: 0.16,
  specular: 1.1,
  rim: 2.2,
  chrome: 0.65
});
```

### 5. Warna adaptif dan aberasi

| Opsi | Default | Rentang/pilihan | Fungsi dan cara penggunaan |
|---|---:|---|---|
| `tintMode` | `"manual"` | `"manual"` / `"auto"` | `manual` memakai warna `tint`; `auto` mengambil warna latar untuk lapisan tint ketebalan secara per piksel. |
| `shadowColorMode` | `"manual"` | `"manual"` / `"auto"` | `manual` memakai warna tetap untuk bayangan internal ketebalan; `auto` mengikuti warna latar. Bayangan luar tetap menggunakan `shadowColor`. |
| `adaptRadius` | `14` | `2–40` px | Radius blur/area pengambilan sampel untuk warna adaptif. Nilai lebih besar merata-ratakan area yang lebih luas. |
| `aberration` | `2` | `0–12` px | Aberasi kromatik radial. Kanal warna bergeser ke arah tepi; `0` menonaktifkan aberasi ini. |

Contoh:

```js
glass.set({
  tintMode: "auto",
  shadowColorMode: "auto",
  adaptRadius: 18,
  aberration: 3
});
```

Mode warna `auto`, aberasi, dan refraksi SVG penuh bergantung pada jalur filter Chromium yang didukung. Pada fallback browser, mode warna adaptif dipaksa kembali ke `manual`.

### 6. Ketebalan, bayangan, dan cahaya

| Opsi | Default | Rentang/pilihan | Fungsi dan cara penggunaan |
|---|---:|---|---|
| `thickness` | `18` | `0–80` px | Ketebalan simulasi kaca. Memengaruhi kedalaman bayangan, bevel, dan serapan warna. |
| `shadow` | `0.5` | `0–1.5` | Intensitas bayangan luar. `0` mematikan bayangan luar yang dibentuk opsi ini. |
| `shadowColor` | `"#000000"` | Warna CSS | Warna bayangan luar. Tidak sama dengan warna bayangan internal adaptif. |
| `lightAngle` | `-35` | `-180–180` derajat | Arah sumber cahaya. `0` = dari atas, `90` = dari kanan, `-90` = dari kiri, `180`/`-180` = dari bawah. |
| `interactive` | `false` | `false`, `true`, `"pointer"`, `"tilt"` | Mengatur sumber pembaruan `lightAngle`. `false` memakai sudut tetap; `true`/`"pointer"` mengikuti pointer; `"tilt"` memakai orientasi perangkat bila tersedia. |
| `edge` | `0.35` | `0–2` | Intensitas garis tepi CSS yang tajam. Tetap dapat terlihat pada browser fallback. |

Contoh arah cahaya statis:

```js
glass.set({ lightAngle: 90, thickness: 24, shadow: 0.7 });
```

Contoh cahaya mengikuti pointer:

```js
const glass = LiquidGlass.createLiquidGlass("card", {
  parent: "#app",
  interactive: "pointer"
});
```

### 7. Interaksi, tekan, dan tarikan elastis

| Opsi | Default | Rentang/pilihan | Fungsi dan cara penggunaan |
|---|---:|---|---|
| `press` | `false` | `false`, `true`, angka | Mengaktifkan respons tekan dengan pegas. `true` menggunakan skala sekitar `6%`; angka seperti `0.04` menentukan tambahan skala secara langsung. |
| `touchGlow` | `0.8` | `0–1` | Intensitas kilau putih radial pada titik pointer/touch. Kilau mengikuti posisi jari dengan sedikit keterlambatan dan memudar saat dilepas. `0` menonaktifkannya. |
| `movement` | `false` | boolean | Kaca bisa digeser ke mana saja dengan mouse/jari (pegas + momentum). Saat aktif, efek tarikan dan pantulan elastis mati (kaca diam). |
| `movementSpring` | `0.78` | `0.1–0.98` | Redaman pegas gerak: `0.1` sangat memantul, `0.98` tanpa pantulan. |
| `movementMomentum` | `0.3` | `0–1` | Seberapa jauh kaca meluncur setelah dilepas. |
| `movementBounds` | `"window"` | `"window"`, `false` | `"window"`: kaca tetap di dalam layar. |
| `morphing` | `false` | boolean | Kaca yang berdekatan (satu `parent` + `morphGroup` sama) menyatu menjadi satu bentuk cair; bagian yang menyatu tidak punya garis tepi, tepi baru muncul lagi saat dipisah. |
| `morphGroup` | `"default"` | string | Nama grup penyatuan. |
| `morphStrength` | `1` | `0–2` | Pengali jarak penyatuan (`0` = tidak pernah menyatu). |
| `morphDistance` | `28` | px | Celah maksimum antar kaca agar mulai menyatu. |
| `morphPull` | `1` | `0–2` | Saat kaca terlepas dari kaca lain, ia meregang sedikit ke tepi yang tadi tersambung (±10 px pada `1`). `0` = mati. |
| `morphRecoil` | `1` | `0–2` | Setelah tercabut, kaca terpental ke arah berlawanan dari kaca yang tadi menempel (lepas di kanan-bawah → pantul ke kiri-atas). `0` = mati. |
| `morphSettle` | `0.7` | `0.2–2` | Detik sampai kaca diam setelah terlepas. |
| `morphBounce` | `2.5` | `1–6` | Frekuensi pantulan setelah terlepas (Hz). |
| `elastic` | `false` | Boolean | Mengaktifkan deformasi tarik 2D. Saat pointer ditahan dan digerakkan, elemen meregang mengikuti arah tarikan, sisi berlawanan menjadi titik tambat, lalu kembali dengan pegas saat dilepas. |
| `elasticSquash` | `0.45` | `0–0.8` | Mengatur penyusutan pada sumbu tegak lurus arah tarikan. `0` menghasilkan peregangan tanpa squash; nilai lebih tinggi memperkuat kesan volume yang terjaga. |
| `elasticSettle` | `0.9` | `0.2–6` detik | Parameter waktu redaman menuju diam. Nilai lebih besar membuat proses settle/pantulan berlangsung lebih lama. |
| `elasticBounce` | `2` | `1–6` Hz | Frekuensi alami pegas. Nilai lebih tinggi membuat osilasi lebih cepat. |
| `elasticMax` | `60` | px | Skala batas tarikan. Tarikan mendekati batas menjadi semakin berat, bukan bertambah linear tanpa batas. |
| `elasticOffCenter` | `0.35` | `0–1` | Seberapa besar posisi sentuhan yang tidak berada di tengah memengaruhi komponen tarikan menyamping. `0` menghilangkan pengaruh offset tersebut. |

#### Cara mengaktifkan tarikan elastis

```js
const glass = LiquidGlass.createLiquidGlass("card", {
  parent: "#app",
  width: 300,
  height: 180,
  elastic: true,
  elasticSquash: 0.45,
  elasticSettle: 0.9,
  elasticBounce: 2,
  elasticMax: 60,
  elasticOffCenter: 0.35,
  touchGlow: 0.8
});
```

#### Bagaimana arah tarikan bekerja

- Arah deformasi diperbarui selama pointer bergerak, sehingga bukan hanya memakai arah gerakan pertama.
- Jika tarikan awal menuju kanan-bawah lalu posisi tarikan berubah ke kiri-bawah atau kiri-atas, orientasi deformasi ikut diperbarui ke arah tarikan saat ini.
- Arah dihitung dari perpindahan pointer terhadap titik awal drag. Perubahan arah yang sangat kecil di bawah ambang gerak sekitar 3 px tidak langsung mengganti sumbu, untuk menghindari perubahan orientasi akibat jitter.
- Besar perpindahan dibatasi secara elastis oleh `elasticMax`; arah sumbu dihitung dari vektor gerak mentah agar pembatasan jarak tidak mengubah orientasinya.
- Ketika dilepas, pegas menggunakan kecepatan gerak terakhir sebagai momentum awal, selama pointer tidak berhenti cukup lama sebelum dilepas.

`elastic` juga memberi respons tekan kecil secara otomatis ketika `press` tidak ditentukan. Jika `press: true` atau angka diberikan, nilai `press` tersebut mengambil alih pengaturan skala tekan.

**Catatan input:** mode elastic menggunakan Pointer Events dan menonaktifkan gesture browser bawaan pada elemen (`touch-action: none`) selama mode ini aktif. Ini membuat drag sentuh dapat dikendalikan oleh efek, tetapi berarti elemen tersebut tidak lagi memakai gesture scroll/zoom browser normal ketika interaksi dimulai.

### 8. Animasi kemunculan dan fallback

| Opsi | Default | Rentang/pilihan | Fungsi dan cara penggunaan |
|---|---:|---|---|
| `variant` | `"regular"` | `"regular"` / `"clear"` | Memilih preset karakter kaca. Lihat [Preset variant dan appearance](#preset-variant-dan-appearance). |
| `appearance` | `"light"` | `"light"` / `"dark"` / `"auto"` | Memilih preset warna terang/gelap atau mengikuti preferensi sistem. |
| `materialize` | `0` | Milidetik | Durasi peningkatan displacement map dari nol ke nilai penuh saat elemen pertama kali dirender. `0` menonaktifkan animasi ini. |
| `fallbackBlur` | `10` | `0–30` px | Blur minimum yang digunakan saat refraksi penuh tidak didukung. Nilai aktual fallback menggunakan nilai terbesar antara `blur` dan `fallbackBlur`. |
| `clip` | `true` | Boolean | Memotong konten elemen mengikuti radius/bentuk kaca melalui `overflow: hidden`. `false` membiarkan konten melampaui batas elemen. |

### 9. Penempatan dan konten

| Opsi | Default | Tipe | Fungsi dan cara penggunaan |
|---|---|---|---|
| `parent` | `null` | Selector / `HTMLElement` | Target tempat elemen baru dimasukkan. |
| `content` | `null` | String / `Node` | Konten awal. String dimasukkan melalui `innerHTML`; Node ditambahkan sebagai child. |
| `className` | `""` | String | Class CSS tambahan yang ditambahkan ke elemen. |
| `element` | `null` | Selector / `HTMLElement` | Elemen yang sudah ada untuk diberi efek. Jika diisi, pustaka tidak membuat elemen baru. |

**Keamanan `content`:** string `content` diperlakukan sebagai HTML melalui `innerHTML`. Jangan masukkan string yang berasal dari pengguna atau sumber tidak tepercaya secara langsung. Untuk teks biasa, gunakan Node/elemen yang dibuat sendiri dan atur `textContent`.

## Preset variant dan appearance

Preset menyediakan nilai awal. Urutan prioritas konfigurasi adalah:

1. `LiquidGlass.defaults` (default pustaka/global),
2. preset `variant`,
3. preset `appearance`,
4. opsi yang diberikan pengguna (prioritas tertinggi).

### `variant`

| Nilai | Nilai preset yang diterapkan | Karakter visual |
|---|---|---|
| `regular` | `blur: 2`, `tintOpacity: 0.07` | Kaca lebih berembun dengan blur dan tint lebih terasa. |
| `clear` | `blur: 0`, `tintOpacity: 0`, `absorb: 0`, `glow: 0.35`, `specular: 1` | Kaca lebih bening dengan kilau spekular yang lebih kuat. |

### `appearance`

| Nilai | Nilai preset yang diterapkan | Karakter visual |
|---|---|---|
| `light` | Tidak menimpa nilai tambahan | Menggunakan konfigurasi warna terang/default. |
| `dark` | `tint: "#0a0c14"`, `tintOpacity: 0.2`, `absorb: 0.25`, `brightness: 0.9`, `specular: 0.6`, `shadow: 0.7` | Permukaan gelap dengan serapan dan bayangan lebih kuat. |
| `auto` | Memilih `light` atau `dark` melalui `prefers-color-scheme` | Mengikuti preferensi tema sistem; perubahan tema sistem dipantau. |

Contoh preset dengan override:

```js
const glass = LiquidGlass.createLiquidGlass("card", {
  parent: "#app",
  variant: "clear",
  appearance: "dark",
  // Override tetap menang atas nilai preset:
  tint: "#15243a",
  tintOpacity: 0.12,
  refraction: 32,
  press: true
});
```

Preset dapat diperiksa melalui:

```js
console.log(LiquidGlass.presets.variant.regular);
console.log(LiquidGlass.presets.variant.clear);
console.log(LiquidGlass.presets.appearance.light);
console.log(LiquidGlass.presets.appearance.dark);
```

## Panduan mengatur tampilan

Gunakan panduan ini sebagai titik awal, lalu sesuaikan pada latar dan ukuran elemen sebenarnya.

| Tujuan | Parameter yang biasanya diubah | Arah penyesuaian |
|---|---|---|
| Kaca lebih bening | `variant`, `blur`, `tintOpacity`, `absorb` | Pilih `clear`; kecilkan blur/tint/absorb. |
| Refraksi lebih kuat | `refraction`, `ior`, `bezel` | Naikkan bertahap; perhatikan distorsi di sudut. |
| Tepi lebih tegas | `specular`, `rim`, `chrome`, `edge` | Naikkan kilau dan pantulan secara bertahap. |
| Kaca lebih tebal | `thickness`, `absorb`, `shadow` | Naikkan ketebalan lalu sesuaikan serapan dan bayangan. |
| Warna kaca terlihat | `tint`, `tintOpacity`, `tintMode` | Gunakan tint manual atau mode auto pada jalur yang mendukungnya. |
| Tampilan gelap | `appearance: "dark"` | Tambahkan override `tint` bila warna gelap bawaan tidak sesuai. |
| Tarikan lebih lentur | `elasticSettle`, `elasticBounce` | Atur durasi redaman dan frekuensi pegas. |
| Tarikan lebih jauh | `elasticMax` | Naikkan batas jarak secara bertahap. |
| Penyusutan lebih terlihat | `elasticSquash` | Naikkan nilai, jangan langsung ke batas maksimum. |
| Kilau sentuh dimatikan | `touchGlow: 0` | Tidak menampilkan lapisan glow pointer. |

## Contoh konfigurasi siap pakai

### Tombol kapsul bening

```js
const button = LiquidGlass.createLiquidGlass("capsule", {
  parent: "#toolbar",
  width: 220,
  height: 58,
  variant: "clear",
  press: true,
  materialize: 220,
  bezel: 14,
  content: "Mulai"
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

### Panel dengan cahaya pointer

```js
const panel = LiquidGlass.createLiquidGlass("longbox", {
  parent: "#app",
  width: 360,
  height: 80,
  interactive: "pointer",
  content: "Arah cahaya mengikuti pointer"
});
```

### Kartu yang dapat ditarik ke segala arah

```js
const draggableGlass = LiquidGlass.createLiquidGlass("card", {
  parent: "#app",
  width: 300,
  height: 180,
  elastic: true,
  elasticMax: 72,
  elasticSettle: 0.85,
  elasticBounce: 2.2,
  elasticSquash: 0.42,
  elasticOffCenter: 0.3,
  touchGlow: 0.75
});
```

### Default global

```js
LiquidGlass.setDefaults({
  variant: "clear",
  appearance: "dark",
  chrome: 0.6,
  lightAngle: -45
});

// Instance ini memakai default global di atas.
const first = LiquidGlass.createLiquidGlass("card", {
  parent: "#app"
});

// Opsi lokal menimpa default global.
const second = LiquidGlass.createLiquidGlass("card", {
  parent: "#app",
  appearance: "light",
  chrome: 0.25
});
```

### Beberapa elemen dengan konfigurasi sama

```js
const shared = {
  variant: "clear",
  appearance: "dark",
  press: true,
  refraction: 30
};

const labels = ["Beranda", "Cari", "Koleksi"];
const glasses = labels.map((label) =>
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

`demo.html` adalah halaman demonstrasi interaktif yang memuat beberapa template dan panel pengaturan.

Fitur panel demo meliputi:

- Slider untuk parameter numerik yang disediakan demo.
- Pilihan `surface`, `variant`, `appearance`, dan `interactive`.
- Pemilih warna `tint` dan `shadowColor`.
- Pengaturan `clip`.
- Tombol reset dan penyalinan konfigurasi saat ini.

Jalankan dari server lokal:

```bash
python -m http.server 8000
```

Kemudian buka `http://localhost:8000/demo.html`.

## Cara kerja internal

Implementasi memisahkan peta displacement dan peta pencahayaan agar perubahan parameter cahaya tidak selalu memaksa perhitungan ulang refraksi.

1. **Geometri** — menghitung jarak ke tepi dan normal permukaan untuk rounded rectangle atau elips.
2. **Permukaan** — membentuk profil tinggi bezel dan kemiringan berdasarkan `surface`.
3. **Refraksi** — menggunakan hukum Snell untuk membuat displacement map.
4. **Dispersi** — menerapkan pembelokan berbeda pada kanal warna.
5. **Optik** — menggabungkan Fresnel, chrome, dan serapan Beer–Lambert.
6. **Cahaya** — membentuk bevel, specular, rim, glow, dan kaustik.
7. **Kedalaman** — membentuk bayangan luar bertingkat berdasarkan `thickness`, `shadow`, `shadowColor`, dan `lightAngle`.
8. **Interaksi** — memperbarui transformasi tekan/tarikan melalui satu loop `requestAnimationFrame`; perubahan tarikan tidak perlu menghitung ulang peta refraksi.

Beberapa konstanta internal seperti resolusi tabel refraksi, batas resolusi peta, koefisien pegas, dan ambang penghentian animasi merupakan detail implementasi, bukan opsi konfigurasi publik. Ubah hanya melalui modifikasi source code yang disengaja; konstanta tersebut tidak tersedia sebagai properti `options`.

## Performa dan praktik penggunaan

- Letakkan kaca di atas gambar, gradien, teks, atau konten yang memiliki detail agar refraksi terlihat.
- Gunakan ukuran elemen secukupnya. Peta piksel otomatis memakai skala resolusi yang dibatasi berdasarkan ukuran elemen dan `devicePixelRatio`.
- Hindari mengubah ukuran elemen besar pada setiap frame animasi karena perubahan ukuran memicu perhitungan ulang peta.
- Gunakan `glass.set()` untuk memperbarui konfigurasi; jangan membuat ulang elemen setiap kali nilai berubah.
- Panggil `glass.destroy()` saat instance tidak lagi diperlukan.
- Aktifkan `interactive: "pointer"` hanya pada elemen yang membutuhkan cahaya dinamis.
- Gunakan `fallbackBlur` untuk mengatur blur pada browser tanpa refraksi penuh.
- Panggil `glass.refresh()` setelah font atau konten eksternal selesai dimuat jika tampilan perlu dihitung ulang.
- Untuk banyak elemen besar, uji performa pada perangkat target; biaya peta bergantung pada luas elemen dan frekuensi perubahan konfigurasi/ukuran.

## Batasan

- Refraksi penuh bergantung pada dukungan `backdrop-filter: url(#svg)`. Browser yang tidak mendukungnya menggunakan fallback blur.
- Efek membelokkan konten di belakang permukaan kaca, bukan konten anak di dalam elemen.
- Hasil visual merupakan simulasi berbasis teknologi web dan tidak identik piksel dengan implementasi native Apple.
- Mode tint/bayangan adaptif dan aberasi bergantung pada jalur filter yang mendukungnya; pada fallback, mode warna kembali ke manual.
- `interactive: "tilt"` bergantung pada ketersediaan event orientasi perangkat dan izin/platform yang relevan.
- Mode `elastic` mengambil alih pointer gesture pada elemen saat interaksi aktif melalui `touch-action: none`.
- Morphing tersedia, tetapi hanya menggabungkan elemen yang berada pada `parent` DOM dan `morphGroup` yang sama; bukan lintas parent atau lintas grup.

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

`assets/liquid-glass-kit-preview.png` adalah gambar pratinjau dokumentasi. File implementasi, demo, metadata paket, dan lisensi dipertahankan.

---

<div align="center">

**Liquid Glass Kit · v1.0.0**

Dokumentasi ini disusun berdasarkan API dan implementasi yang tersedia pada paket.

</div>


## Dokumentasi tambahan: gerak bebas dan morphing

Bagian ini melengkapi penjelasan opsi yang implementasinya tersedia di `liquid-glass.js`, terutama perilaku batas gerak, mekanisme penggabungan, serta API kontrol posisi instance.

### Gerak bebas (`movement`)

`movement: true` mengaktifkan drag posisi: kaca berpindah sebagai elemen UI, bukan berubah bentuk seperti `elastic`. Pada mode ini deformasi elastic dinonaktifkan. `movement` dan `elastic` sebaiknya diperlakukan sebagai mode interaksi alternatif.

```js
const glass = LiquidGlass.createLiquidGlass("card", {
  parent: "#stage",
  width: 240,
  height: 140,
  movement: true,
  movementSpring: 0.78,
  movementMomentum: 0.3,
  movementBounds: "window"
});
```

- `movementSpring` mengatur redaman animasi menuju posisi target. Implementasi mengubahnya menjadi koefisien redaman (`zeta = 0.22 + 0.78 × clamp(value, 0.05, 1)`). Nilai lebih rendah menghasilkan gerak lebih memantul; mendekati `1` lebih teredam.
- `movementMomentum` mengatur tambahan jarak luncur dari estimasi kecepatan pointer terakhir. `0` meniadakan luncuran, nilai lebih tinggi meningkatkan luncuran (dibatasi internal).
- `movementBounds: "window"` membatasi posisi agar elemen tetap dalam area viewport, memakai ukuran elemen dan posisi awalnya. `false` melepas pembatas tersebut. Pembatas ini bukan batas parent/container.
- Pointer capture dipakai selama drag bila browser mendukungnya; histori pointer singkat digunakan untuk estimasi momentum.
- Drag yang benar-benar menggerakkan elemen mencegah click berikutnya agar tidak keliru memicu aksi anak.
- Mode movement menetapkan `touch-action: none` dan cursor `grab`; pada perangkat sentuh ini mengambil alih gesture ketika interaksi berlangsung.

### Morphing (penyatuan beberapa kaca)

Morphing membangun lapisan kaca gabungan yang menggambar silhouette dan efek optik dari beberapa anggota. Anggota asli disembunyikan efek kaca individualnya saat bergabung; konten DOM-nya tetap ada. Ketika jarak anggota cukup jauh, mereka dipisah kembali dan efek individual dipulihkan.

**Syarat penggabungan:**
1. Masing-masing kaca harus memakai `morphing: true`.
2. Mereka harus berada di elemen `parent` DOM yang sama.
3. Nilai `morphGroup` harus sama.
4. Jarak geometris antar-batas elemen harus berada dalam jangkauan yang ditentukan oleh `morphDistance` dan `morphStrength`.
5. Elemen harus tersambung di DOM, dan ukuran aktualnya lebih besar dari ambang internal 2 px.

```html
<div id="stage" style="position:relative;display:flex;gap:12px">
  <div id="one"></div>
  <div id="two"></div>
</div>
<script>
const shared = {
  parent: "#stage",
  morphing: true,
  morphGroup: "toolbar",
  morphDistance: 28,
  morphStrength: 1,
  morphPull: 1,
  morphRecoil: 1
};
const a = LiquidGlass.createLiquidGlass("capsule", {
  ...shared, element: document.querySelector("#one"), width: 100, height: 60
});
const b = LiquidGlass.createLiquidGlass("capsule", {
  ...shared, element: document.querySelector("#two"), width: 100, height: 60
});
</script>
```

- `morphGroup` adalah identitas grup logis. Gunakan string berbeda untuk mencegah kaca dari grup yang berbeda menyatu.
- `morphDistance` adalah jarak dasar antar elemen dalam piksel.
- `morphStrength` mengalikan jangkauan: `0` mematikan penggabungan; nilai di atas `1` memperluas jangkauan sampai batas nilai konfigurasi.
- `morphPull` mengatur tarikan deformasi kecil ke arah tetangga yang baru terlepas. `0` mematikan tarikan tersebut.
- `morphRecoil` mengatur pantulan berlawanan arah setelah koneksi terputus. `0` mematikan recoil.
- `morphSettle` dan `morphBounce` mengatur durasi redaman dan frekuensi pegas pada pelepasan.
- Pengelompokan kedekatan dilakukan per pasangan anggota, lalu komponen yang terhubung diproses sebagai satu gabungan. Karena itu, rangkaian beberapa kaca dapat menyatu walau tidak semua pasangan saling berdekatan langsung.
- Lapisan gabungan dibuat sebagai overlay dekoratif dengan `pointer-events: none`; interaksi pointer tetap ditangani elemen anggota.

**Penting:** implementasi morphing menggabungkan tampilan kaca, bukan konten HTML menjadi satu node. Susun tata letak dan urutan konten di dalam `parent` seperti biasa.

### API kontrol posisi instance

Instance yang dikembalikan `createLiquidGlass()` menyediakan metode berikut:

| API | Mekanisme / penggunaan |
|---|---|
| `glass.position` | Getter mengembalikan `{ x, y }`, offset posisi saat ini dalam piksel dari posisi layout. |
| `glass.moveTo(x, y, animate)` | Menetapkan target offset. `animate: false` memindahkan langsung dan menghapus kecepatan; jika tidak, gerak mengikuti animasi mode movement. Mengembalikan instance untuk chaining. |
| `glass.resetPosition(animate)` | Mengembalikan offset ke `(0, 0)` melalui mekanisme `moveTo`. |
| `glass.resize(width, height)` | Shortcut `glass.set({ width, height })`. |
| `glass.refresh()` | Mengosongkan cache perhitungan tampilan dan menjadwalkan render ulang; berguna setelah perubahan eksternal yang tidak tertangkap observer. |
| `glass.destroy()` | Menghentikan observer/event/animasi, menghapus filter dan lapisan, serta menghapus elemen yang dibuat pustaka. Untuk elemen yang diberikan lewat `element`, elemen DOM pengguna tidak dihapus. |

Contoh pemindahan programatis:

```js
glass.moveTo(40, 20);          // animasi menuju offset
glass.moveTo(0, 0, false);     // langsung kembali ke posisi layout
console.log(glass.position);   // { x, y }
```

### `setDefaults()` dan urutan prioritas konfigurasi

`LiquidGlass.setDefaults(patch)` mengubah objek default pustaka untuk instance yang dibuat setelah perubahan. Contoh:

```js
LiquidGlass.setDefaults({
  blur: 2,
  tintOpacity: 0.07,
  movement: false
});
```

Resolusi konfigurasi mengikuti urutan prioritas: **defaults → preset `variant` → preset `appearance` → opsi pengguna**. Dengan demikian, opsi yang eksplisit dikirim saat pembuatan atau melalui `glass.set()` mengalahkan nilai preset. `setDefaults()` memutasi defaults yang digunakan bersama; hindari mengubahnya berulang kali jika aplikasi mengandalkan nilai default yang konsisten.

### Catatan konfigurasi dan batas praktis

- `radius: "auto"` mengambil radius berdasarkan template; radius numerik menetapkan radius sudut untuk bentuk rounded-rectangle. Template `ellipse` memakai geometri elips.
- `clip: true` memotong konten mengikuti bentuk/radius elemen. Matikan bila konten memang perlu keluar dari batas kaca.
- `interactive: true` dan `"pointer"` mengaktifkan cahaya dinamis dari pointer; `"tilt"` mengambil orientasi perangkat. Dukungan tilt bergantung pada browser/perangkat dan izin yang berlaku.
- `tintMode` dan `shadowColorMode` menerima `"auto"` atau `"manual"`. Mode auto menyesuaikan tint/bayangan terhadap latar yang dianalisis; `adaptRadius` menentukan radius area sampling.
- Parameter optik seperti `bezel`, `slope`, `ior`, `refraction`, `dispersion`, `magnify`, `thickness`, `absorb`, `chrome`, `specular`, `rim`, dan `glow` saling memengaruhi hasil visual. Rentang slider di demo merupakan rentang UI demo, bukan validasi keras bagi seluruh API.
- Morphing dan efek refraksi berbasis SVG cukup intensif secara komputasi, khususnya pada grup besar atau elemen berukuran besar. Batasi anggota grup dan gunakan ukuran yang sesuai.
