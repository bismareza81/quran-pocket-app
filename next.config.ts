import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export', // Tambahkan baris ini
  images: {
    unoptimized: true, // Tambahkan ini juga agar gambar tidak error di GitHub Pages
  },
  /* config options lainnya jika ada */
};

export default nextConfig;