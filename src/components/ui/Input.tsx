"use client";

import { forwardRef, useState } from "react";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  helperText?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, icon, rightIcon, helperText, style, ...props }, ref) => {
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

    const inputWrapperStyle: React.CSSProperties = {
      position: "relative",
      display: "flex",
      alignItems: "center",
    };

    const inputStyle: React.CSSProperties = {
      width: "100%",
      height: "48px",
      padding: icon ? "0 16px 0 48px" : rightIcon ? "0 48px 0 16px" : "0 16px",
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
      fontFamily: "inherit",
      ...style,
    };

    const iconStyle: React.CSSProperties = {
      position: "absolute",
      left: "16px",
      top: "50%",
      transform: "translateY(-50%)",
      color: isFocused ? "#800020" : "#9ca3af",
      transition: "color 0.2s ease",
      pointerEvents: "none",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    };

    const rightIconStyle: React.CSSProperties = {
      position: "absolute",
      right: "16px",
      top: "50%",
      transform: "translateY(-50%)",
      color: "#9ca3af",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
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
        <div style={inputWrapperStyle}>
          {icon && <span style={iconStyle}>{icon}</span>}
          <input
            ref={ref}
            style={inputStyle}
            onFocus={(e) => {
              setIsFocused(true);
              props.onFocus?.(e);
            }}
            onBlur={(e) => {
              setIsFocused(false);
              props.onBlur?.(e);
            }}
            {...props}
          />
          {rightIcon && <span style={rightIconStyle}>{rightIcon}</span>}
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

Input.displayName = "Input";

export { Input };
