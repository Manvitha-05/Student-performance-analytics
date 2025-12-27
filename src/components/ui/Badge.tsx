"use client";

import { forwardRef } from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?:
    | "default"
    | "secondary"
    | "success"
    | "warning"
    | "danger"
    | "outline"
    | "info";
  size?: "sm" | "md" | "lg";
  dot?: boolean;
}

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      variant = "default",
      size = "md",
      dot = false,
      children,
      style,
      ...props
    },
    ref,
  ) => {
    const variantStyles: Record<string, React.CSSProperties> = {
      default: {
        backgroundColor: "#800020",
        color: "#ffffff",
      },
      secondary: {
        backgroundColor: "#fdf2f4",
        color: "#800020",
        border: "1px solid rgba(128, 0, 32, 0.15)",
      },
      success: {
        backgroundColor: "#ecfdf5",
        color: "#059669",
        border: "1px solid rgba(5, 150, 105, 0.15)",
      },
      warning: {
        backgroundColor: "#fffbeb",
        color: "#d97706",
        border: "1px solid rgba(217, 119, 6, 0.15)",
      },
      danger: {
        backgroundColor: "#fef2f2",
        color: "#dc2626",
        border: "1px solid rgba(220, 38, 38, 0.15)",
      },
      outline: {
        backgroundColor: "transparent",
        color: "#800020",
        border: "1px solid #800020",
      },
      info: {
        backgroundColor: "#eff6ff",
        color: "#2563eb",
        border: "1px solid rgba(37, 99, 235, 0.15)",
      },
    };

    const sizeStyles: Record<string, React.CSSProperties> = {
      sm: {
        padding: "2px 8px",
        fontSize: "11px",
        borderRadius: "6px",
      },
      md: {
        padding: "4px 12px",
        fontSize: "12px",
        borderRadius: "8px",
      },
      lg: {
        padding: "6px 16px",
        fontSize: "13px",
        borderRadius: "10px",
      },
    };

    const dotColors: Record<string, string> = {
      default: "#ffffff",
      secondary: "#800020",
      success: "#059669",
      warning: "#d97706",
      danger: "#dc2626",
      outline: "#800020",
      info: "#2563eb",
    };

    const badgeStyle: React.CSSProperties = {
      display: "inline-flex",
      alignItems: "center",
      gap: "6px",
      fontWeight: 600,
      whiteSpace: "nowrap",
      letterSpacing: "0.01em",
      ...variantStyles[variant],
      ...sizeStyles[size],
      ...style,
    };

    return (
      <span ref={ref} style={badgeStyle} {...props}>
        {dot && (
          <span
            style={{
              width: size === "sm" ? "5px" : "6px",
              height: size === "sm" ? "5px" : "6px",
              borderRadius: "50%",
              backgroundColor: dotColors[variant],
              flexShrink: 0,
            }}
          />
        )}
        {children}
      </span>
    );
  },
);

Badge.displayName = "Badge";

export { Badge };
