import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { MainLayout } from "./components/Layout";
import { Suspense, lazy } from "react";
import FullScreenLoader from "./components/FullScreenLoader";
import FloatingWhatsAppButton from "./components/FloatingWhatsAppButton";
import ErrorBoundary from "./components/ErrorBoundary";
import SkipLink from "./components/SkipLink";
import FloatingCartButton from "./components/FloatingCartButton";
import { CartProvider } from "./contexts/CartContext";
import { BookingDatesProvider } from "./contexts/BookingDatesContext";

const Browse = lazy(() => import("./pages/browse"));
const BrowseProduct = lazy(() => import("./pages/BrowseProduct"));
const CategoryDetails = lazy(() => import("./pages/CategoryDetails"));
const Details = lazy(() => import("./pages/Details"));
const BundlingDetails = lazy(() => import("./pages/BundlingDetails"));
const BundlingList = lazy(() => import("./pages/BundlingList"));
const BookProduct = lazy(() => import("./pages/BookProduct"));
const SubCategoryDetails = lazy(() => import("./pages/SubCategoryDetails"));
const BrandDetails = lazy(() => import("./pages/BrandDetails"));
const SuccessBooking = lazy(() => import("./pages/SuccessBooking"));
const CheckBooking = lazy(() => import("./pages/CheckBooking"));
const CaraSewa = lazy(() => import("./pages/CaraSewa"));
const SearchResults = lazy(() => import("./pages/SearchResults"));
const Cart = lazy(() => import("./pages/Cart"));

function App() {
  return (
    <BookingDatesProvider enablePersistence={true}>
      <CartProvider>
        <ErrorBoundary>
          <SkipLink targetId="main-content">Skip to main content</SkipLink>

          <BrowserRouter>
            <Suspense fallback={<FullScreenLoader />}>
              <Routes>
                <Route path="/" element={<Browse />} />
                <Route path="/browse-product" element={<BrowseProduct />} />
                <Route path="/products" element={<BrowseProduct />} />
                <Route path="/product/:slug" element={<Details />} />
                <Route path="/bundling/:slug" element={<BundlingDetails />} />
                <Route path="/bundlings" element={<BundlingList />} />
                <Route path="/product/:slug/book" element={<BookProduct />} />
                <Route path="/category/:slug" element={<CategoryDetails />} />
                <Route
                  path="/sub-category/:slug"
                  element={<SubCategoryDetails />}
                />
                <Route path="/brand/:slug" element={<BrandDetails />} />
                <Route path="/success-booking" element={<SuccessBooking />} />
                <Route path="/check-booking" element={<CheckBooking />} />
                <Route path="/cara-sewa" element={<CaraSewa />} />
                <Route path="/search" element={<SearchResults />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="*" element={
                  <MainLayout>
                    <section id="main-content" className="max-w-[640px] mx-auto px-4 py-16 flex flex-col items-center gap-6 text-center">
                      <h1 className="text-2xl md:text-3xl font-bold text-[#000929]">Halaman tidak ditemukan</h1>
                      <p className="text-gray-600">Alamat halaman tidak tersedia. Silakan kembali ke katalog produk.</p>
                      <Link to="/browse-product" className="rounded-full px-6 py-3 bg-[#0D903A] text-white font-bold">Lihat Katalog Produk</Link>
                    </section>
                  </MainLayout>
                } />
              </Routes>
            </Suspense>
            <FloatingWhatsAppButton />
          </BrowserRouter>
        </ErrorBoundary>
      </CartProvider>
    </BookingDatesProvider>
  );
}

export default App;
