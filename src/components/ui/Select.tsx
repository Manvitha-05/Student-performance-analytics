"use client";

import { forwardRef, useState } from "react";
import { ChevronDown } from "lucide-react";

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  options: { value: string; label: string }[];
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, helperText, options, style, ...props }, ref) => {
    const [isFocused, setIsFocused] = useState(false);

    const containerStyle: React.CSSProperties = {
      width: "100%",
    };

    const labelStyle: React.CSSProperties = {
      display: "block",
      fontSize: "14px",
      fontWeight: 500,
      color: "#374151",
      marginBottom: "8px",
    };

    const selectWrapperStyle: React.CSSProperties = {
      position: "relative",
    };

    const selectStyle: React.CSSProperties = {
      width: "100%",
      height: "48px",
      padding: "0 44px 0 16px",
      backgroundColor: isFocused ? "#ffffff" : "#fafafa",
      border: error
        ? "2px solid #ef4444"
        : isFocused
          ? "2px solid #800020"
          : "1px solid #e5e7eb",
      borderRadius: "12px",
      fontSize: "15px",
      color: "#111827",
      outline: "none",
      transition: "all 0.2s ease",
      boxShadow:
        isFocused && !error ? "0 0 0 4px rgba(128, 0, 32, 0.08)" : "none",
      appearance: "none",
      cursor: "pointer",
      fontFamily: "inherit",
      ...style,
    };

    const iconStyle: React.CSSProperties = {
      position: "absolute",
      right: "16px",
      top: "50%",
      transform: `translateY(-50%) rotate(${isFocused ? "180deg" : "0deg"})`,
      color: isFocused ? "#800020" : "#9ca3af",
      transition: "all 0.2s ease",
      pointerEvents: "none",
    };

    const errorStyle: React.CSSProperties = {
      fontSize: "13px",
      color: "#ef4444",
      marginTop: "6px",
      display: "flex",
      alignItems: "center",
      gap: "6px",
    };

    const helperStyle: React.CSSProperties = {
      fontSize: "13px",
      color: "#6b7280",
      marginTop: "6px",
    };

    return (
      <div style={containerStyle}>
        {label && <label style={labelStyle}>{label}</label>}
        <div style={selectWrapperStyle}>
          <select
            ref={ref}
            style={selectStyle}
            onFocus={(e) => {
              setIsFocused(true);
              props.onFocus?.(e);
            }}
            onBlur={(e) => {
              setIsFocused(false);
              props.onBlur?.(e);
            }}
            {...props}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown size={18} style={iconStyle} />
        </div>
        {error && (
          <p style={errorStyle}>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            {error}
          </p>
        )}
        {helperText && !error && <p style={helperStyle}>{helperText}</p>}
      </div>
    );
  },
);

Select.displayName = "Select";

export { Select };
