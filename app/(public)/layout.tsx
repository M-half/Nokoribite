import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen bg-white text-[#00262B] font-satoshi">
      <Navbar variant="session" />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
