import { Link } from "react-router-dom";
import { MainLayout } from "../components/Layout";

export default function CheckBooking() {
  return (
    <MainLayout>
      <section id="main-content" className="max-w-[640px] mx-auto px-4 py-16 flex flex-col items-center gap-6 text-center">
        <h1 className="text-2xl md:text-3xl font-bold text-[#000929]">Cek Status Booking</h1>
        <p className="text-gray-600">
          Pengecekan status booking melalui halaman ini belum tersedia.
          Hubungi admin melalui WhatsApp untuk meminta konfirmasi pesanan Anda.
          Siapkan kode booking jika sudah menerima kode tersebut.
        </p>
        <a href="https://wa.me/6281212349564" target="_blank" rel="noopener noreferrer" className="rounded-full px-6 py-3 bg-[#0D903A] text-white font-bold">
          Hubungi Admin via WhatsApp
        </a>
        <Link to="/" className="rounded-full px-6 py-3 border border-[#000929] font-bold">Kembali ke Beranda</Link>
      </section>
    </MainLayout>
  );
}
