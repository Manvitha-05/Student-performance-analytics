"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  color: "maroon" | "green" | "amber" | "red" | "purple";
  delay?: number;
}

const colorClasses = {
  maroon: {
    bg: "bg-[#fdf2f4]",
    icon: "text-[#800020]",
    gradient: "from-[#800020] to-[#a91d4a]",
    border: "border-[#800020]/10",
  },
  green: {
    bg: "bg-emerald-50",
    icon: "text-emerald-600",
    gradient: "from-emerald-500 to-emerald-600",
    border: "border-emerald-200",
  },
  amber: {
    bg: "bg-amber-50",
    icon: "text-amber-600",
    gradient: "from-amber-500 to-amber-600",
    border: "border-amber-200",
  },
  red: {
    bg: "bg-red-50",
    icon: "text-red-600",
    gradient: "from-red-500 to-red-600",
    border: "border-red-200",
  },
  purple: {
    bg: "bg-purple-50",
    icon: "text-purple-600",
    gradient: "from-purple-500 to-purple-600",
    border: "border-purple-200",
  },
};

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  color,
  delay = 0,
}: StatCardProps) {
  const colors = colorClasses[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className={cn(
        "relative overflow-hidden rounded-2xl p-6",
        "bg-white",
        "border border-gray-100",
        "shadow-lg shadow-gray-200/50",
        "hover:shadow-xl hover:shadow-[#800020]/10 transition-shadow duration-300",
      )}
    >
      {/* Gradient accent */}
      <div
        className={cn(
          "absolute top-0 right-0 w-32 h-32 -mr-16 -mt-16 rounded-full opacity-20",
          `bg-gradient-to-br ${colors.gradient}`,
        )}
      />

      {/* Left accent line */}
      <div
        className={cn(
          "absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b",
          colors.gradient,
        )}
      />

      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <motion.p
            initial={{ scale: 0.5 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, delay: delay + 0.2 }}
            className="mt-2 text-3xl font-bold text-gray-900"
          >
            {value}
          </motion.p>
          {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
          {trend && (
            <div className="mt-2 flex items-center gap-1">
              <span
                className={cn(
                  "text-sm font-medium",
                  trend.isPositive ? "text-emerald-600" : "text-red-600",
                )}
              >
                {trend.isPositive ? "+" : ""}
                {trend.value}%
              </span>
              <span className="text-xs text-gray-500">vs last month</span>
            </div>
          )}
        </div>
        <div className={cn("p-3 rounded-xl", colors.bg)}>
          <Icon className={cn("w-6 h-6", colors.icon)} />
        </div>
      </div>
    </motion.div>
  );
}
