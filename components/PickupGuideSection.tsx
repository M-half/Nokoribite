import { Eyebrow } from "@/components/ui/Eyebrow";

const PICKUP_GUIDE_STEPS = [
  {
    icon: "/assets/icons/pickup-route.png",
    title: "Cek rute menuju gerai",
    description:
      "Jarak dan estimasi perjalanan membantu mengatur urutan kunjungan. Beri waktu tambahan untuk antre.",
  },
  {
    icon: "/assets/icons/pickup-schedule.png",
    title: "Cocokkan jadwal ambil",
    description:
      "Pilih jam yang tidak bertabrakan. Tinjau ulang jadwal sebelum membayar.",
  },
  {
    icon: "/assets/icons/pickup-ticket.png",
    title: "Simpan tiket per gerai",
    description:
      "Setelah pembayaran berhasil, masing-masing gerai memiliki QR dan kode pengambilan sendiri.",
  },
];

/**
 * PickupGuideSection — Panduan self pick-up multi-gerai Nokoribite.
 * Mengikuti desain `components/Pickup guide.svg` (1185x441, #ABFFAE, sharp).
 */
export function PickupGuideSection({ className = "" }: { className?: string }) {
  return (
    <section className={className}>
      <div className="w-full max-w-[1185px] lg:min-h-[441px] mx-auto bg-[#ABFFAE] rounded-none p-8 sm:p-12 lg:px-[80px] lg:py-[53px] flex flex-col justify-between gap-10 font-satoshi">
        <div className="space-y-4">
          <Eyebrow>Langkah-langkah</Eyebrow>
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-medium text-[#00262B] leading-[1.15] tracking-[-1px]">
            Satu gerai, <br />
            satu tiket pengambilan
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          {PICKUP_GUIDE_STEPS.map((step) => (
            <div key={step.title} className="space-y-3">
              <img
                src={step.icon}
                alt={step.title}
                className="w-[48px] h-[35px] object-contain"
              />
              <h3 className="font-bold text-sm text-[#00262B]">{step.title}</h3>
              <p className="text-xs text-[#00262B]/85 leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
