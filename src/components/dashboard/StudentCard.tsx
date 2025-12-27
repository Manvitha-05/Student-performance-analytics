"use client";

import { motion } from "framer-motion";
import {
  Mail,
  Phone,
  TrendingUp,
  TrendingDown,
  Minus,
  BookOpen,
} from "lucide-react";

interface StudentCardProps {
  student: {
    id: string;
    rollNumber: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    class: {
      name: string;
      section: string;
    };
    averageMarks: number;
    attendancePercentage: number;
    trend: "up" | "down" | "stable";
  };
  onClick?: () => void;
  index?: number;
}

function getGradeFromPercentage(percentage: number): string {
  if (percentage >= 90) return "A+";
  if (percentage >= 80) return "A";
  if (percentage >= 70) return "B+";
  if (percentage >= 60) return "B";
  if (percentage >= 50) return "C";
  if (percentage >= 40) return "D";
  return "F";
}

function getGradeColor(grade: string): string {
  switch (grade) {
    case "A+":
      return "#059669";
    case "A":
      return "#10b981";
    case "B+":
      return "#84cc16";
    case "B":
      return "#eab308";
    case "C":
      return "#f97316";
    case "D":
      return "#a91d4a";
    default:
      return "#800020";
  }
}

export function StudentCard({ student, onClick, index = 0 }: StudentCardProps) {
  const grade = getGradeFromPercentage(student.averageMarks);
  const gradeColor = getGradeColor(grade);

  const cardStyle: React.CSSProperties = {
    backgroundColor: "#ffffff",
    border: "1px solid #f3f4f6",
    borderRadius: "20px",
    padding: "24px",
    cursor: onClick ? "pointer" : "default",
    transition: "all 0.3s ease",
    boxShadow: "0 4px 12px rgba(128, 0, 32, 0.04)",
    position: "relative",
    overflow: "hidden",
  };

  const avatarStyle: React.CSSProperties = {
    width: "56px",
    height: "56px",
    borderRadius: "16px",
    background: "linear-gradient(135deg, #800020 0%, #a91d4a 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#fff",
    fontWeight: 700,
    fontSize: "18px",
    letterSpacing: "0.5px",
    boxShadow: "0 4px 12px rgba(128, 0, 32, 0.25)",
  };

  const badgeStyle: React.CSSProperties = {
    padding: "6px 14px",
    backgroundColor: "#fdf2f4",
    border: "1px solid rgba(128, 0, 32, 0.15)",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: 600,
    color: "#800020",
  };

  const statBoxStyle: React.CSSProperties = {
    flex: 1,
    padding: "16px",
    backgroundColor: "#fafafa",
    borderRadius: "14px",
    border: "1px solid #f3f4f6",
  };

  const contactStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    fontSize: "13px",
    color: "#6b7280",
  };

  const TrendIcon =
    student.trend === "up"
      ? TrendingUp
      : student.trend === "down"
        ? TrendingDown
        : Minus;

  const trendColor =
    student.trend === "up"
      ? "#10b981"
      : student.trend === "down"
        ? "#ef4444"
        : "#9ca3af";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      whileHover={{
        y: -6,
        boxShadow: "0 20px 40px rgba(128, 0, 32, 0.12)",
        transition: { duration: 0.2 },
      }}
      onClick={onClick}
      style={cardStyle}
    >
      {/* Accent Line */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: "4px",
          background: "linear-gradient(180deg, #800020 0%, #a91d4a 100%)",
          borderRadius: "4px 0 0 4px",
        }}
      />

      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          marginBottom: "20px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div style={avatarStyle}>
            {student.firstName[0]}
            {student.lastName[0]}
          </div>
          <div>
            <h3
              style={{
                fontSize: "17px",
                fontWeight: 600,
                color: "#111827",
                margin: 0,
              }}
            >
              {student.firstName} {student.lastName}
            </h3>
            <p style={{ fontSize: "14px", color: "#6b7280", marginTop: "4px" }}>
              {student.rollNumber}
            </p>
          </div>
        </div>
        <div style={badgeStyle}>
          <BookOpen
            size={12}
            style={{
              display: "inline",
              marginRight: "6px",
              verticalAlign: "middle",
            }}
          />
          {student.class.name} {student.class.section}
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "flex", gap: "12px", marginBottom: "20px" }}>
        <div style={statBoxStyle}>
          <p
            style={{
              fontSize: "12px",
              color: "#6b7280",
              marginBottom: "8px",
              fontWeight: 500,
            }}
          >
            Performance
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span
              style={{
                fontSize: "24px",
                fontWeight: 700,
                color: gradeColor,
              }}
            >
              {grade}
            </span>
            <span style={{ fontSize: "14px", color: "#6b7280" }}>
              ({student.averageMarks.toFixed(1)}%)
            </span>
            <TrendIcon
              size={18}
              style={{ color: trendColor, marginLeft: "auto" }}
            />
          </div>
        </div>
        <div style={statBoxStyle}>
          <p
            style={{
              fontSize: "12px",
              color: "#6b7280",
              marginBottom: "8px",
              fontWeight: 500,
            }}
          >
            Attendance
          </p>
          <span
            style={{
              fontSize: "24px",
              fontWeight: 700,
              color:
                student.attendancePercentage >= 75
                  ? "#10b981"
                  : student.attendancePercentage >= 60
                    ? "#f59e0b"
                    : "#ef4444",
            }}
          >
            {student.attendancePercentage.toFixed(0)}%
          </span>
        </div>
      </div>

      {/* Contact Info */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        <div style={contactStyle}>
          <div
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "8px",
              backgroundColor: "#fdf2f4",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Mail size={14} style={{ color: "#800020" }} />
          </div>
          <span
            style={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {student.email}
          </span>
        </div>
        {student.phone && (
          <div style={contactStyle}>
            <div
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "8px",
                backgroundColor: "#fdf2f4",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Phone size={14} style={{ color: "#800020" }} />
            </div>
            <span>{student.phone}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
