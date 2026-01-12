"use client";

import { InputHTMLAttributes, forwardRef } from "react";

interface SliderProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
  label?: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  showValue?: boolean;
  unit?: string;
  onChange: (value: number) => void;
}

const Slider = forwardRef<HTMLInputElement, SliderProps>(
  (
    {
      label,
      value,
      min = 0,
      max = 100,
      step = 1,
      showValue = true,
      unit = "",
      onChange,
      className = "",
      ...props
    },
    ref
  ) => {
    const percentage = ((value - min) / (max - min)) * 100;

    return (
      <div className={`flex flex-col gap-2 ${className}`}>
        {(label || showValue) && (
          <div className="flex items-center justify-between">
            {label && (
              <span className="text-sm font-medium text-zinc-300">{label}</span>
            )}
            {showValue && (
              <span className="text-sm font-mono text-zinc-500">
                {value}
                {unit}
              </span>
            )}
          </div>
        )}
        <div className="relative h-2 w-full">
          <div className="absolute inset-0 rounded-full bg-zinc-800" />
          <div
            className="absolute left-0 top-0 bottom-0 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600"
            style={{ width: `${percentage}%` }}
          />
          <input
            ref={ref}
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(parseFloat(e.target.value))}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            {...props}
          />
          <div
            className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white shadow-lg shadow-violet-500/30 pointer-events-none transition-all duration-75"
            style={{ left: `calc(${percentage}% - 8px)` }}
          />
        </div>
      </div>
    );
  }
);

Slider.displayName = "Slider";

export { Slider };
