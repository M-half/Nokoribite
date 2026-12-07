import React from "react";

interface AuthShellProps {
  children: React.ReactNode;
}

export function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="min-h-[calc(100vh-80px)] w-full grid grid-cols-1 lg:grid-cols-2 bg-white font-satoshi">
      {/* Left Column: #ABFFAE Brand & Illustration Panel (matching Login Page.svg & Register Page.svg) */}
      <div className="bg-[#ABFFAE] flex flex-col justify-between overflow-hidden">
        <div className="px-6 sm:px-14 lg:px-20 pt-6 sm:pt-10 lg:pt-20 space-y-3 sm:space-y-5 lg:space-y-6">
          <h1 className="font-satoshi font-bold text-2xl sm:text-3xl lg:text-[42px] xl:text-[46px] text-[#00262B] leading-[1.15] tracking-tight">
            Kurangi sampah
            <br />
            dari scroll sampai
            <br />
            suapan pertama
          </h1>
        </div>

        {/* Bottom Illustration */}
        <div className="mt-4 sm:mt-6 lg:mt-8 w-full flex items-end justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/auth/playful-bread-bites-duo.avif"
            alt="Kurangi sampah makananmu bersama Nokoribite"
            className="w-full h-[130px] sm:h-[220px] lg:h-[440px] object-cover object-top select-none"
          />
        </div>
      </div>

      {/* Right Column: Pure White Centered Form Panel */}
      <div className="bg-white flex items-center justify-center px-6 py-6 sm:px-12 sm:py-10 lg:px-16 lg:py-12">
        <div className="w-full max-w-[465px]">{children}</div>
      </div>
    </div>
  );
}
