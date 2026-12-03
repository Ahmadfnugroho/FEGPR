import { Link, useLocation } from "react-router-dom";
import { MainLayout } from "../components/Layout";

import { z } from "zod";

const bookingDetails = z.object({
  booking_trx_id: z.string().trim().min(1).optional(),
  grand_total: z.union([z.number().finite().nonnegative(), z.string().regex(/^\d+(\.\d+)?$/)]).optional(),
});
const bookingState = z.object({
  product: z.object({ name: z.string().optional() }).optional(),
  booking: bookingDetails.extend({ data: bookingDetails.optional() }),
});

export default function SuccessBooking() {
  const { state } = useLocation();
  const parsed = bookingState.safeParse(state);
  const { product, booking } = parsed.success ? parsed.data : {};
  const trx = booking?.booking_trx_id ?? booking?.data?.booking_trx_id;
  const total = booking?.grand_total ?? booking?.data?.grand_total;

  if (!trx) {
    return (
      <MainLayout>
        <section id="main-content" className="max-w-[640px] mx-auto px-4 py-16 flex flex-col items-center gap-6 text-center">
          <h1 className="text-2xl md:text-3xl font-bold text-[#000929]">Konfirmasi booking tidak tersedia</h1>
          <p className="text-gray-600">Halaman ini tidak memiliki data konfirmasi booking. Jika sudah mengirim pesanan, hubungi admin sebelum membuat booking lagi.</p>
          <Link to="/check-booking" className="rounded-full px-6 py-3 bg-[#0D903A] text-white font-bold">Hubungi Admin untuk Konfirmasi</Link>
          <Link to="/" className="rounded-full px-6 py-3 border border-[#000929] font-bold">Kembali ke Beranda</Link>
        </section>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <section
        id="main-content"
        className="max-w-[640px] mx-auto px-4 py-16 flex flex-col items-center gap-6 text-center"
      >
        <div className="w-20 h-20 rounded-full bg-[#0D903A]/10 flex items-center justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="2"
            className="w-10 h-10 stroke-[#0D903A]"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
          </svg>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-[#000929]">
          Booking Berhasil
        </h1>
        <p className="text-gray-600">
          Terima kasih{product?.name ? `, pesanan ${product.name}` : ""} telah kami
          terima. Tim kami akan mengonfirmasi total akhir beserta kode unik
          pembayaran.
        </p>
        {(trx || total !== undefined) && (
          <div className="w-full rounded-[20px] border border-[#E0DEF7] p-6 flex flex-col gap-2 text-left">
            {trx && (
              <div className="flex justify-between">
                <span className="text-gray-600">Kode Booking</span>
                <span className="font-bold">{trx}</span>
              </div>
            )}
            {total !== undefined && (
              <div className="flex justify-between">
                <span className="text-gray-600">Grand Total</span>
                <span className="font-bold">
                  Rp{Number(total).toLocaleString("id-ID")}
                </span>
              </div>
            )}
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            to="/check-booking"
            className="rounded-full px-6 py-3 bg-[#0D903A] text-white font-bold"
          >
            Cek Status Booking
          </Link>
          <Link
            to="/"
            className="rounded-full px-6 py-3 border border-[#000929] font-bold"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </section>
    </MainLayout>
  );
}