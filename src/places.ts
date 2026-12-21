/**
 * Bagian beranda punya alamat sendiri tanpa tanda pagar: /katalog, /ukuran, /cara-pesan, /keamanan, /faq.
 * Semuanya halaman beranda yang sama, hanya posisi gulirnya yang berbeda.
 */
export const SECTIONS = ['katalog', 'ukuran', 'cara-pesan', 'keamanan', 'faq']

/** Bagian yang dituju sebuah alamat, atau undefined bila bukan alamat bagian. */
export const sectionOf = (path: string) => SECTIONS.find((id) => path === `/${id}`)

/** Halaman yang sebenarnya ditampilkan: alamat bagian tetap beranda. */
export const pageOf = (path: string) => (sectionOf(path) ? '/' : path)
