import React, { forwardRef } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "tertiary" | "tiertiary" | "outline" | "ghost" | "destructive";
  size?: "sm" | "md" | "lg";
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  isLoading?: boolean;
  href?: string;
  asLink?: boolean;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      className = "",
      variant = "primary",
      size = "md",
      leftIcon,
      rightIcon,
      isLoading = false,
      disabled = false,
      href,
      fullWidth = false,
      type = "button",
      ...props
    },
    ref
  ) => {
    // Base classes: Sharp (rounded-none), Satoshi font, transitions, focus ring
    const baseClasses =
      "inline-flex items-center justify-center font-satoshi text-body-button rounded-none transition-all duration-150 select-none cursor-pointer focus-visible:outline-none disabled:cursor-not-allowed";

    // Variants according to Kigen Design System tokens:
    // Primary: #ABFFAE bg (polar-green-4), #00262B text (dark-green-6)
    // Secondary: #00262B bg (dark-green-6), #FFFFFF text
    // Tertiary: #FFFFFF bg, border-none (no line), shadow-none (no shadow), #00262B text, flat
    // Outline: #FFFFFF bg, #00262B border
    // Ghost: transparent bg
    // Destructive: #F5222D bg, #FFFFFF text
    const variantClasses = {
      primary:
        "bg-[#ABFFAE] text-[#00262B] hover:bg-[#89CC8B] active:bg-[#80BF83] focus-visible:ring-4 focus-visible:ring-[#ABFFAE]/60 disabled:bg-[#E5FFE6] disabled:text-[#00262B]/40 disabled:hover:bg-[#E5FFE6]",
      secondary:
        "bg-[#00262B] text-white hover:bg-[#335155] active:bg-[#193B3F] focus-visible:ring-4 focus-visible:ring-[#00262B]/30 disabled:bg-[#B0BCBD] disabled:text-white/60 disabled:hover:bg-[#B0BCBD]",
      tertiary:
        "bg-white text-[#00262B] border-none shadow-none hover:bg-[#E6E9EA] active:bg-[#D5DADD] focus-visible:ring-4 focus-visible:ring-[#00262B]/15 disabled:bg-white disabled:text-[#8C8C8C] disabled:opacity-50",
      tiertiary:
        "bg-white text-[#00262B] border-none shadow-none hover:bg-[#E6E9EA] active:bg-[#D5DADD] focus-visible:ring-4 focus-visible:ring-[#00262B]/15 disabled:bg-white disabled:text-[#8C8C8C] disabled:opacity-50",
      outline:
        "bg-white border border-[#00262B] text-[#00262B] hover:bg-[#E6E9EA] active:bg-[#D5DADD] focus-visible:ring-4 focus-visible:ring-[#00262B]/20 disabled:border-neutral-4 disabled:text-[#8C8C8C] disabled:bg-white",
      ghost:
        "bg-transparent text-[#00262B] hover:bg-[#ABFFAE]/30 active:bg-[#ABFFAE]/50 focus-visible:ring-4 focus-visible:ring-[#ABFFAE]/40 disabled:text-[#8C8C8C] disabled:bg-transparent",
      destructive:
        "bg-[#F5222D] text-white hover:bg-[#CF1322] active:bg-[#A8071A] focus-visible:ring-4 focus-visible:ring-[#F5222D]/30 disabled:bg-[#FFA39E] disabled:text-white/60",
    }[variant];

    // Sizes:
    // md: Height 40px (Kigen default Size=md, min-w-[129px] or compact), px-5
    // lg: Height 48px, px-6
    // sm: Height 32px, px-3
    const sizeClasses = {
      sm: "h-8 px-3 gap-1.5 text-xs",
      md: "h-10 px-5 gap-2 text-sm min-w-[129px]",
      lg: "h-12 px-6 gap-2.5 text-base min-w-[144px]",
    }[size];

    const widthClass = fullWidth ? "w-full" : "";

    const combinedClasses = `${baseClasses} ${variantClasses} ${sizeClasses} ${widthClass} ${className}`.trim();

    const content = (
      <>
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
        ) : (
          leftIcon && <span className="shrink-0">{leftIcon}</span>
        )}
        <span>{children}</span>
        {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </>
    );

    if (href && !disabled && !isLoading) {
      return (
        <Link href={href} className={combinedClasses}>
          {content}
        </Link>
      );
    }

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={combinedClasses}
        {...props}
      >
        {content}
      </button>
    );
  }
);

Button.displayName = "Button";
