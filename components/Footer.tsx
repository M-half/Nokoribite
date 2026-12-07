import Link from "next/link";

/**
 * Footer global Nokoribite yang konsisten dengan desain Home Page (Frame 58).
 */
export function Footer() {
  return (
    <footer className="bg-white border-t border-neutral-4 pt-16 pb-16 font-satoshi text-[#00262B]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-[128px]">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Left Brand Col */}
          <div className="md:col-span-6 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/assets/home/image8_23_160.png"
                alt="Nokoribite Logo"
                className="w-10 h-10 object-contain"
              />
              <span className="font-satoshi font-bold text-3xl text-[#00262B] tracking-tight">
                Nokoribite.
              </span>
            </div>
            <p className="text-sm text-[#00262B]/80 max-w-sm leading-relaxed">
              Marketplace flash sale food rescue untuk produk ritel modern yang kedaluwarsa besok.
            </p>
            <p className="text-xs text-[#00262B]/60 pt-4">@2026 Nokoribite</p>
          </div>

          {/* Right Links Columns */}
          <div className="md:col-span-6 grid grid-cols-3 gap-6">
            {/* Menu */}
            <div className="space-y-3">
              <h4 className="font-satoshi font-bold text-sm text-[#00262B]">Menu</h4>
              <ul className="space-y-2 text-xs text-[#00262B]/75">
                <li>
                  <Link href="/" className="hover:text-emerald-700 transition">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/consumer/home" className="hover:text-emerald-700 transition">
                    Market
                  </Link>
                </li>
                <li>
                  <Link href="/consumer/cart" className="hover:text-emerald-700 transition">
                    Keranjang
                  </Link>
                </li>
              </ul>
            </div>

            {/* Legal */}
            <div className="space-y-3">
              <h4 className="font-satoshi font-bold text-sm text-[#00262B]">Legal</h4>
              <ul className="space-y-2 text-xs text-[#00262B]/75">
                <li>
                  <Link href="/legal/privacy" className="hover:text-emerald-700 transition">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link href="/legal/terms" className="hover:text-emerald-700 transition">
                    Terms
                  </Link>
                </li>
              </ul>
            </div>

            {/* Kontak */}
            <div className="space-y-3">
              <h4 className="font-satoshi font-bold text-sm text-[#00262B]">Kontak</h4>
              <ul className="space-y-2 text-xs text-[#00262B]/75">
                <li>
                  <a href="mailto:Nokori@com" className="hover:text-emerald-700 transition">
                    Nokori@com
                  </a>
                </li>
                <li>
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-emerald-700 transition"
                  >
                    Instagram
                  </a>
                </li>
                <li>
                  <a
                    href="https://linkedin.com"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-emerald-700 transition"
                  >
                    LinkedIn
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
