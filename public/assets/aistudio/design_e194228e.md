# DESIGN.md
# RUTIN — Design System

## 1. Design Direction

Nama konsep: Modern Productivity Dashboard.

Karakter desain:
- Modern.
- Minimalis.
- Profesional.
- Bersih dan terstruktur.
- Mudah digunakan.
- Responsif.

RUTIN harus memberikan pengalaman seperti aplikasi produktivitas modern, bukan sekadar halaman daftar tugas biasa.

## 2. Color Palette

| Nama | Hex | Penggunaan |
|---|---|---|
| Primary Blue | #3478F6 | Tombol utama dan interaksi |
| Dark Blue | #2056B5 | Hover dan aksen |
| Background | #F6F8FC | Background utama |
| Surface | #FFFFFF | Card dan panel |
| Text Primary | #182230 | Judul dan teks utama |
| Text Secondary | #718096 | Teks pendukung |
| Border | #E7ECF3 | Garis pembatas |
| Success | #22A06B | Aktivitas selesai |
| Warning | #E9A23B | Peringatan |
| Danger | #E05252 | Penghapusan dan error |

## 3. Typography

Font utama: Plus Jakarta Sans.

Penggunaan:
- Heading: Bold / SemiBold.
- Subheading: SemiBold.
- Body: Regular.
- Label: Medium.
- Caption: Regular.

Alternatif: Inter.

## 4. Layout Structure

### Desktop

Sidebar di sebelah kiri dengan konten utama di sebelah kanan.

```text
+----------------------------------------------------+
| LOGO RUTIN              Search        Profile      |
+------------+---------------------------------------+
|            |                                       |
| Dashboard  |  Good Morning!                        |
|            |  Here's your daily overview.          |
| Activities |                                       |
|            |  +----------+ +----------+            |
| Calendar   |  | Tasks    | | Completed|            |
|            |  +----------+ +----------+            |
| Habits     |                                       |
|            |  Today's Activities                   |
| Notes      |  +---------------------------------+  |
|            |  | Activity 1                      |  |
| Statistics |  +---------------------------------+  |
|            |  | Activity 2                      |  |
| Settings   |  +---------------------------------+  |
|            |                                       |
+------------+---------------------------------------+
```

### Mobile

- Sidebar berubah menjadi menu navigasi mobile.
- Konten menggunakan satu kolom.
- Card dapat disusun secara vertikal.
- Tombol utama mudah dijangkau.
- Form menggunakan lebar layar yang tersedia.

## 5. Navigation

Menu utama:

1. Dashboard
2. Aktivitas
3. Kalender
4. Kebiasaan
5. Catatan
6. Statistik
7. Pengaturan

## 6. Component Design

### Buttons
- Primary Button.
- Secondary Button.
- Outline Button.
- Danger Button.
- Icon Button.

### Cards
- Summary Card.
- Activity Card.
- Habit Card.
- Statistics Card.

### Forms
- Text Input.
- Textarea.
- Date Picker.
- Time Picker.
- Select.
- Checkbox.

### Feedback
- Success Toast.
- Error Toast.
- Confirmation Dialog.
- Loading Indicator.
- Empty State.

## 7. Dashboard Design

Dashboard harus memiliki:

1. Header sapaan pengguna.
2. Tanggal hari ini.
3. Ringkasan jumlah aktivitas.
4. Ringkasan aktivitas selesai.
5. Daftar aktivitas hari ini.
6. Progress kebiasaan.
7. Ringkasan produktivitas.

## 8. Interaction Design

- Tombol memiliki hover dan active state.
- Card memiliki interaksi ringan.
- Form menampilkan validasi.
- Loading state ditampilkan saat data diproses.
- Toast muncul setelah operasi berhasil atau gagal.
- Modal digunakan untuk konfirmasi tindakan penting.
- Transisi antarkomponen menggunakan animasi singkat.

Hindari animasi berlebihan.

## 9. Responsive Breakpoints

| Device | Width |
|---|---|
| Mobile | 320–767px |
| Tablet | 768–1023px |
| Desktop | 1024px ke atas |

## 10. Accessibility

- Kontras warna harus mudah dibaca.
- Gunakan label pada setiap input.
- Navigasi dapat digunakan dengan keyboard.
- Jangan menggunakan warna sebagai satu-satunya penanda status.
- Gunakan semantic HTML.
- Sediakan focus state.

## 11. Design Principles

1. Clarity over complexity.
2. Consistency over decoration.
3. Functionality over unnecessary animation.
4. Responsive by default.
5. User-friendly interactions.

## 12. Design Goal

RUTIN harus terasa seperti produk digital yang benar-benar siap digunakan masyarakat.

Prioritaskan keterbacaan, kemudahan navigasi, konsistensi komponen, dan kejelasan informasi.