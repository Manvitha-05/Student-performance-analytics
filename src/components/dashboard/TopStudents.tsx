"use client";

import { motion } from "framer-motion";
import { Trophy, Medal, Award, Star } from "lucide-react";

interface Student {
  id: string;
  name: string;
  class: string;
  averageMarks: number;
  rank: number;
}

interface TopStudentsProps {
  students: Student[];
  title?: string;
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

const rankConfig = {
  1: { icon: Trophy, color: "#f59e0b", bgColor: "#fffbeb", label: "Gold" },
  2: { icon: Medal, color: "#9ca3af", bgColor: "#f3f4f6", label: "Silver" },
  3: { icon: Award, color: "#d97706", bgColor: "#fef3c7", label: "Bronze" },
};

export function TopStudents({
  students,
  title = "Top Performers",
}: TopStudentsProps) {
  const containerStyle: React.CSSProperties = {
    backgroundColor: "#ffffff",
    borderRadius: "20px",
    border: "1px solid #f3f4f6",
    boxShadow: "0 4px 12px rgba(128, 0, 32, 0.04)",
    overflow: "hidden",
  };

  const headerStyle: React.CSSProperties = {
    padding: "20px 24px",
    borderBottom: "1px solid #f3f4f6",
    background: "linear-gradient(135deg, #fdf2f4 0%, #fff 100%)",
    display: "flex",
    alignItems: "center",
    gap: "12px",
  };

  const studentItemStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    padding: "16px 24px",
    borderBottom: "1px solid #f9fafb",
    transition: "background-color 0.15s ease",
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <div
          style={{
            width: "40px",
            height: "40px",
            borderRadius: "12px",
            background: "linear-gradient(135deg, #800020 0%, #a91d4a 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 12px rgba(128, 0, 32, 0.25)",
          }}
        >
          <Trophy size={20} style={{ color: "#fff" }} />
        </div>
        <div>
          <h3
            style={{
              fontSize: "16px",
              fontWeight: 600,
              color: "#111827",
              margin: 0,
            }}
          >
            {title}
          </h3>
          <p style={{ fontSize: "13px", color: "#6b7280", marginTop: "2px" }}>
            Based on overall performance
          </p>
        </div>
      </div>

      <div>
        {students.map((student, index) => {
          const config = rankConfig[student.rank as keyof typeof rankConfig];
          const grade = getGradeFromPercentage(student.averageMarks);
          const gradeColor = getGradeColor(grade);
          const Icon = config?.icon || Star;

          return (
            <motion.div
              key={student.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.08 }}
              style={studentItemStyle}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#fdf2f4";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
              }}
            >
              {/* Rank Badge */}
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "14px",
                  backgroundColor: config?.bgColor || "#f3f4f6",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  position: "relative",
                }}
              >
                {config ? (
                  <Icon size={24} style={{ color: config.color }} />
                ) : (
                  <span
                    style={{
                      fontSize: "16px",
                      fontWeight: 700,
                      color: "#6b7280",
                    }}
                  >
                    #{student.rank}
                  </span>
                )}
                {student.rank <= 3 && (
                  <span
                    style={{
                      position: "absolute",
                      bottom: "-4px",
                      right: "-4px",
                      width: "20px",
                      height: "20px",
                      borderRadius: "50%",
                      backgroundColor: "#fff",
                      border: `2px solid ${config?.color}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "10px",
                      fontWeight: 700,
                      color: config?.color,
                    }}
                  >
                    {student.rank}
                  </span>
                )}
              </div>

              {/* Student Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <p
                  style={{
                    fontSize: "15px",
                    fontWeight: 600,
                    color: "#111827",
                    margin: 0,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {student.name}
                </p>
                <p
                  style={{
                    fontSize: "13px",
                    color: "#6b7280",
                    marginTop: "4px",
                  }}
                >
                  {student.class}
                </p>
              </div>

              {/* Score Section */}
              <div style={{ textAlign: "right" }}>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "8px 14px",
                    backgroundColor: "#fdf2f4",
                    borderRadius: "12px",
                    border: "1px solid rgba(128, 0, 32, 0.1)",
                  }}
                >
                  <span
                    style={{
                      fontSize: "20px",
                      fontWeight: 700,
                      color: gradeColor,
                    }}
                  >
                    {grade}
                  </span>
                  <div
                    style={{
                      width: "1px",
                      height: "24px",
                      backgroundColor: "#e5e7eb",
                    }}
                  />
                  <span
                    style={{
                      fontSize: "14px",
                      fontWeight: 600,
                      color: "#6b7280",
                    }}
                  >
                    {student.averageMarks.toFixed(1)}%
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Footer */}
      <div
        style={{
          padding: "16px 24px",
          borderTop: "1px solid #f3f4f6",
          textAlign: "center",
          background: "linear-gradient(135deg, #fdf2f4 0%, #fff 100%)",
        }}
      >
        <button
          style={{
            background: "none",
            border: "none",
            fontSize: "14px",
            fontWeight: 600,
            color: "#800020",
            cursor: "pointer",
            padding: "8px 20px",
            borderRadius: "10px",
            transition: "background-color 0.15s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "rgba(128, 0, 32, 0.1)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "transparent";
          }}
        >
          View Full Leaderboard
        </button>
      </div>
    </div>
  );
}
