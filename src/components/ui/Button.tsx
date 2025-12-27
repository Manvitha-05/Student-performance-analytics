"use client";

import { forwardRef } from "react";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | "default"
    | "secondary"
    | "outline"
    | "ghost"
    | "danger"
    | "success";
  size?: "sm" | "md" | "lg" | "icon";
  isLoading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "default",
      size = "md",
      isLoading,
      children,
      disabled,
      style,
      ...props
    },
    ref,
  ) => {
    const baseStyle: React.CSSProperties = {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
      borderRadius: "12px",
      fontWeight: 500,
      transition: "all 0.2s ease",
      cursor: disabled || isLoading ? "not-allowed" : "pointer",
      opacity: disabled || isLoading ? 0.6 : 1,
      border: "none",
      outline: "none",
      fontFamily: "inherit",
    };

    const variantStyles: Record<string, React.CSSProperties> = {
      default: {
        backgroundColor: "#800020",
        color: "#ffffff",
        boxShadow: "0 4px 12px rgba(128, 0, 32, 0.25)",
      },
      secondary: {
        backgroundColor: "#fdf2f4",
        color: "#800020",
        border: "1px solid rgba(128, 0, 32, 0.15)",
      },
      outline: {
        backgroundColor: "transparent",
        color: "#800020",
        border: "2px solid #800020",
      },
      ghost: {
        backgroundColor: "transparent",
        color: "#4b5563",
      },
      danger: {
        backgroundColor: "#ef4444",
        color: "#ffffff",
        boxShadow: "0 4px 12px rgba(239, 68, 68, 0.25)",
      },
      success: {
        backgroundColor: "#10b981",
        color: "#ffffff",
        boxShadow: "0 4px 12px rgba(16, 185, 129, 0.25)",
      },
    };

    const sizeStyles: Record<string, React.CSSProperties> = {
      sm: {
        height: "36px",
        padding: "0 16px",
        fontSize: "13px",
      },
      md: {
        height: "44px",
        padding: "0 24px",
        fontSize: "14px",
      },
      lg: {
        height: "52px",
        padding: "0 32px",
        fontSize: "16px",
      },
      icon: {
        height: "44px",
        width: "44px",
        padding: "0",
      },
    };

    const combinedStyle: React.CSSProperties = {
      ...baseStyle,
      ...variantStyles[variant],
      ...sizeStyles[size],
      ...style,
    };

    const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (disabled || isLoading) return;
      const target = e.currentTarget;

      switch (variant) {
        case "default":
          target.style.backgroundColor = "#5c0017";
          target.style.boxShadow = "0 6px 16px rgba(128, 0, 32, 0.35)";
          target.style.transform = "translateY(-1px)";
          break;
        case "secondary":
          target.style.backgroundColor = "#fce7eb";
          break;
        case "outline":
          target.style.backgroundColor = "#800020";
          target.style.color = "#ffffff";
          break;
        case "ghost":
          target.style.backgroundColor = "#f3f4f6";
          target.style.color = "#111827";
          break;
        case "danger":
          target.style.backgroundColor = "#dc2626";
          target.style.boxShadow = "0 6px 16px rgba(239, 68, 68, 0.35)";
          target.style.transform = "translateY(-1px)";
          break;
        case "success":
          target.style.backgroundColor = "#059669";
          target.style.boxShadow = "0 6px 16px rgba(16, 185, 129, 0.35)";
          target.style.transform = "translateY(-1px)";
          break;
      }
    };

    const handleMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
      const target = e.currentTarget;
      target.style.transform = "translateY(0)";

      switch (variant) {
        case "default":
          target.style.backgroundColor = "#800020";
          target.style.boxShadow = "0 4px 12px rgba(128, 0, 32, 0.25)";
          break;
        case "secondary":
          target.style.backgroundColor = "#fdf2f4";
          break;
        case "outline":
          target.style.backgroundColor = "transparent";
          target.style.color = "#800020";
          break;
        case "ghost":
          target.style.backgroundColor = "transparent";
          target.style.color = "#4b5563";
          break;
        case "danger":
          target.style.backgroundColor = "#ef4444";
          target.style.boxShadow = "0 4px 12px rgba(239, 68, 68, 0.25)";
          break;
        case "success":
          target.style.backgroundColor = "#10b981";
          target.style.boxShadow = "0 4px 12px rgba(16, 185, 129, 0.25)";
          break;
      }
    };

    return (
      <button
        style={combinedStyle}
        ref={ref}
        disabled={disabled || isLoading}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        {...props}
      >
        {isLoading && (
          <svg
            style={{
              animation: "spin 1s linear infinite",
              width: "16px",
              height: "16px",
            }}
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              style={{ opacity: 0.25 }}
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              style={{ opacity: 0.75 }}
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {children}
        <style jsx global>{`
          @keyframes spin {
            from {
              transform: rotate(0deg);
            }
            to {
              transform: rotate(360deg);
            }
          }
        `}</style>
      </button>
    );
  },
);

Button.displayName = "Button";

export { Button };
