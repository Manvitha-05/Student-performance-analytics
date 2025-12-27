"use client";

import { motion } from "framer-motion";

interface CardProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
  hover?: boolean;
  gradient?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
  className?: string;
}

export function Card({
  children,
  style,
  hover = true,
  gradient = false,
  padding = "md",
  className,
}: CardProps) {
  const paddingValues = {
    none: "0",
    sm: "16px",
    md: "24px",
    lg: "32px",
  };

  const cardStyle: React.CSSProperties = {
    backgroundColor: gradient ? undefined : "#ffffff",
    background: gradient
      ? "linear-gradient(135deg, #ffffff 0%, #fdf2f4 100%)"
      : undefined,
    border: "1px solid #f3f4f6",
    borderRadius: "20px",
    padding: paddingValues[padding],
    boxShadow: "0 4px 12px rgba(128, 0, 32, 0.04)",
    transition: "all 0.3s ease",
    ...style,
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      whileHover={
        hover
          ? {
              y: -4,
              boxShadow: "0 20px 40px rgba(128, 0, 32, 0.1)",
              transition: { duration: 0.2 },
            }
          : undefined
      }
      style={cardStyle}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface CardHeaderProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
  withBorder?: boolean;
  className?: string;
}

export function CardHeader({
  children,
  style,
  withBorder = false,
  className,
}: CardHeaderProps) {
  const headerStyle: React.CSSProperties = {
    marginBottom: "20px",
    paddingBottom: withBorder ? "16px" : undefined,
    borderBottom: withBorder ? "1px solid #f3f4f6" : undefined,
    ...style,
  };

  return (
    <div style={headerStyle} className={className}>
      {children}
    </div>
  );
}

interface CardTitleProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function CardTitle({
  children,
  style,
  size = "md",
  className,
}: CardTitleProps) {
  const fontSizes = {
    sm: "16px",
    md: "18px",
    lg: "22px",
  };

  const titleStyle: React.CSSProperties = {
    fontSize: fontSizes[size],
    fontWeight: 600,
    color: "#111827",
    margin: 0,
    letterSpacing: "-0.01em",
    ...style,
  };

  return (
    <h3 style={titleStyle} className={className}>
      {children}
    </h3>
  );
}

interface CardDescriptionProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
}

export function CardDescription({
  children,
  style,
  className,
}: CardDescriptionProps) {
  const descStyle: React.CSSProperties = {
    fontSize: "14px",
    color: "#6b7280",
    marginTop: "6px",
    lineHeight: 1.5,
    ...style,
  };

  return (
    <p style={descStyle} className={className}>
      {children}
    </p>
  );
}

interface CardContentProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
}

export function CardContent({ children, style, className }: CardContentProps) {
  return (
    <div style={style} className={className}>
      {children}
    </div>
  );
}

interface CardFooterProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
  withBorder?: boolean;
  className?: string;
}

export function CardFooter({
  children,
  style,
  withBorder = false,
  className,
}: CardFooterProps) {
  const footerStyle: React.CSSProperties = {
    marginTop: "20px",
    paddingTop: withBorder ? "16px" : undefined,
    borderTop: withBorder ? "1px solid #f3f4f6" : undefined,
    ...style,
  };

  return (
    <div style={footerStyle} className={className}>
      {children}
    </div>
  );
}
