import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartProvider } from "@/lib/cart-context";

export default function KonsumenLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CartProvider>
      <div className="flex flex-col min-h-screen bg-neutral-1 text-neutral-12">
        <Navbar variant="session" />

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-[128px] py-8">
          {children}
        </main>

        <Footer />
      </div>
    </CartProvider>
  );
}
