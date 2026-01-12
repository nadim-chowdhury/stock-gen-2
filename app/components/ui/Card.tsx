"use client";

import { HTMLAttributes, forwardRef } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "glass" | "gradient";
  hover?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant = "default",
      hover = false,
      padding = "md",
      className = "",
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles = `
      rounded-2xl
      transition-all duration-300 ease-out
    `;

    const variants = {
      default: `
        bg-zinc-900/80 border border-zinc-800
        backdrop-blur-sm
      `,
      glass: `
        bg-white/5 border border-white/10
        backdrop-blur-xl
      `,
      gradient: `
        bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800
        border border-zinc-700/50
      `,
    };

    const hoverStyles = hover
      ? `
        hover:border-zinc-700 hover:shadow-xl hover:shadow-violet-500/5
        hover:-translate-y-1 cursor-pointer
      `
      : "";

    const paddings = {
      none: "",
      sm: "p-4",
      md: "p-6",
      lg: "p-8",
    };

    return (
      <div
        ref={ref}
        className={`${baseStyles} ${variants[variant]} ${hoverStyles} ${paddings[padding]} ${className}`}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = "Card";

export { Card };
