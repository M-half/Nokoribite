"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Sparkles,
  ShieldCheck,
  HelpCircle,
  Leaf,
  ArrowLeft,
  CheckCircle2,
  Calculator,
  Calendar,
  AlertTriangle,
  Flame,
  Droplets,
  Coins,
} from "lucide-react";
import { formatRupiah } from "@/lib/utils";

export default function FoodRescueEducationPage() {
  const [portions, setPortions] = useState(6);

  // ESG Impact formula:
  // 1 portion = ~2.5 kg CO2e saved, ~Rp 18.000 average saving, ~450 L virtual water saved
  const moneySaved = portions * 18500;
  const co2Prevented = (portions * 2.5).toFixed(1);
  const waterSaved = portions * 420;

  const articles = [
    {
      title: "Memahami 'Expiry Date' vs 'Best Before'",
      category: "Standar Keamanan Pangan",
      summary:
        "Expiry Date (Gunakan Sebelum) berkaitan langsung dengan batas mikrobiologis, sedangkan Best Before (Baik Digunakan Sebelum) berkaitan dengan optimalitas tekstur dan rasa prima.",
      badge: "Panduan Label Pangan",
      points: [
        "Expiry Date: Batas mutlak keamanan konsumsi pangan siap santap.",
        "Best Before: Masih layak dikonsumsi jika aroma, warna, dan tekstur normal.",
        "Produk Nokoribite: Seluruh produk belum kedaluwarsa (kedaluwarsa besok) dan melewati kurasi sortir organoleptik toko.",
      ],
    },
    {
      title: "Panduan Penyimpanan Roti & Produk yang Kedaluwarsa Besok di Rumah",
      category: "Tips Konsumen Bijak",
      summary:
        "Konsumsi hari ini tetap disarankan, namun menyimpan produk surplus yang kedaluwarsa besok dengan benar membantu menjaga kualitas dan higienitas pangan.",
      badge: "SOP Higienitas",
      points: [
        "Simpan roti di wadah kedap udara pada suhu ruang untuk konsumsi 1-2 hari.",
        "Bekukan dalam freezer jika ingin dikonsumsi lebih dari 3 hari (bisa dihangatkan kembali).",
        "Makanan olahan chiller wajib segera dimasukkan lemari pendingin (2-4°C).",
      ],
    },
    {
      title: "Landasan Hukum & Regulasi Food Rescue di Indonesia",
      category: "Kerangka Hukum",
      summary:
        "Memahami hak dan kewajiban perlindungan konsumen serta komitmen transparansi informasi produk belum kedaluwarsa.",
      badge: "UU No. 8/1999 & Bappenas",
      points: [
        "UU No. 8/1999 tentang Perlindungan Konsumen: Hak atas informasi kondisi produk yang benar, jelas, dan jujur.",
        "Studi Bappenas (2021): Kerugian food loss & waste Indonesia mencapai Rp107 - 346 triliun per tahun.",
        "SOP Sortir Ritel: Produk yang lolos kurasi Nokoribite adalah produk belum kedaluwarsa (kedaluwarsa besok) yang memenuhi pemeriksaan organoleptik toko.",
      ],
    },
  ];

  return (
    <div className="space-y-10">
      {/* Web Hero Banner */}
      <div className="bg-gradient-to-r from-[#00262B] via-[#00383F] to-emerald-900 text-white p-8 lg:p-10 rounded-none border border-emerald-800/40">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-bold bg-[#ABFFAE]/20 text-[#ABFFAE] px-3.5 py-1.5 rounded-full border border-[#ABFFAE]/30 uppercase tracking-wider">
            <Leaf className="w-3.5 h-3.5" />
            <span>Hub Edukasi & Kalkulator ESG Nokoribite</span>
          </div>
          <h1 className="text-headline-h2 font-black font-satoshi text-white tracking-tight">
            Pahami pangan. Selamatkan bumi.
          </h1>
          <p className="text-body-l-reguler text-slate-200 leading-relaxed">
            Edukasi praktis seputar food waste, panduan membaca label tanggal kedaluwarsa, dan kalkulator dampak personalmu untuk bumi.
          </p>
        </div>
      </div>

      {/* Main Grid: Calculator Left (6 cols) vs Articles Right (6 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Interactive ESG Impact Calculator */}
        <div className="lg:col-span-6 bg-white rounded-none p-6 lg:p-8 border border-neutral-4 space-y-6">
          <div className="border-b border-neutral-3 pb-3">
            <div className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-dark-green-6" />
              <h2 className="text-lg font-bold text-neutral-12 font-satoshi">
                Kalkulator Dampak Penyelamatan Makanan
              </h2>
            </div>
            <p className="text-xs text-neutral-7 mt-1">
              Geser slider untuk melihat kontribusi finansial dan lingkunganmu
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between font-bold text-neutral-12 text-sm">
              <span>Simulasi Makanan yang Diselamatkan:</span>
              <span className="text-base font-black text-dark-green-6 font-mono bg-neutral-2 px-3 py-1 rounded-none border border-neutral-4">
                {portions} Porsi / Bulan
              </span>
            </div>

            <input
              type="range"
              min={1}
              max={30}
              value={portions}
              onChange={(e) => setPortions(Number(e.target.value))}
              className="w-full accent-dark-green-6 h-3 bg-neutral-3 rounded-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-neutral-6">
              <span>1 Porsi</span>
              <span>15 Porsi</span>
              <span>30 Porsi</span>
            </div>
          </div>

          {/* 3 Metric Results Cards */}
          <div className="grid grid-cols-3 gap-3 pt-2 text-center">
            <div className="bg-emerald-50 p-4 rounded-none border border-emerald-200 space-y-1">
              <Coins className="w-5 h-5 text-dark-green-6 mx-auto" />
              <div className="text-sm font-black text-emerald-950 font-mono">{formatRupiah(moneySaved)}</div>
              <div className="text-xs text-emerald-800">Hemat Dompet</div>
            </div>

            <div className="bg-amber-50 p-4 rounded-none border border-amber-200 space-y-1">
              <Flame className="w-5 h-5 text-amber-600 mx-auto" />
              <div className="text-sm font-black text-amber-950 font-mono">{co2Prevented} kg</div>
              <div className="text-xs text-amber-800">CO₂e Dicegah</div>
            </div>

            <div className="bg-blue-50 p-4 rounded-none border border-blue-200 space-y-1">
              <Droplets className="w-5 h-5 text-blue-600 mx-auto" />
              <div className="text-sm font-black text-blue-950 font-mono">{waterSaved} L</div>
              <div className="text-xs text-blue-800">Air Virtual Hemat</div>
            </div>
          </div>
        </div>

        {/* Right Column: Article Cards */}
        <div className="lg:col-span-6 space-y-4">
          {articles.map((art, idx) => (
            <div
              key={idx}
              className="bg-white rounded-none p-6 border border-neutral-4 space-y-3 hover:border-dark-green-5 transition"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="text-dark-green-6 font-bold">{art.category}</span>
                <span className="bg-neutral-2 text-neutral-8 px-2.5 py-0.5 rounded-full font-semibold border border-neutral-3">
                  {art.badge}
                </span>
              </div>
              <h3 className="font-bold text-base text-neutral-12 leading-snug">{art.title}</h3>
              <p className="text-xs text-neutral-7 leading-relaxed">{art.summary}</p>

              <ul className="list-disc pl-5 text-xs text-neutral-8 space-y-1 pt-1">
                {art.points.map((pt, pIdx) => (
                  <li key={pIdx}>{pt}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
