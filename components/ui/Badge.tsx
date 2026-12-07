import React from "react";

interface BadgeProps {
  variant?: "primary" | "success" | "danger" | "warning";
  children: React.ReactNode;
  className?: string;
}

export function Badge({ variant = "primary", children, className = "" }: BadgeProps) {
  const variantStyles = {
    primary: "bg-primary-1 text-primary-7 border-primary-3",
    success: "bg-polar-green-1 text-polar-green-8 border-polar-green-4",
    danger: "bg-dust-red-1 text-dust-red-7 border-dust-red-3",
    warning: "bg-volcano-1 text-volcano-7 border-volcano-3",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-none border text-body-s-medium font-medium transition ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
