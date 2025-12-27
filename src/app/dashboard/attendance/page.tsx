"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  Download,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Users,
  Filter,
  TrendingUp,
  TrendingDown,
  UserX,
  CalendarDays,
  ArrowUpRight,
  ArrowDownRight,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import { Header } from "@/components/dashboard/Header";
import {
  AttendanceChart,
  AttendanceDonut,
} from "@/components/charts/AttendanceChart";
import { generateAttendanceExcel } from "@/lib/reports";

interface AttendanceData {
  summary: {
    total: number;
    present: number;
    absent: number;
    late: number;
    excused: number;
    percentage: number;
  };
  chartData: Array<{
    name: string;
    present: number;
    absent: number;
    late: number;
  }>;
  lowAttendanceStudents: Array<{
    id: string;
    name: string;
    rollNumber: string;
    class: string;
    percentage: number;
  }>;
}

interface ClassOption {
  id: string;
  name: string;
  section: string;
}

// Stat Card Component
function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
  trend,
  delay = 0,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ComponentType<{ style?: React.CSSProperties }>;
  color: "green" | "red" | "amber" | "maroon" | "blue" | "purple";
  trend?: { value: number; isPositive: boolean };
  delay?: number;
}) {
  const colorMap = {
    green: { bg: "#ecfdf5", icon: "#059669", accent: "#059669" },
    red: { bg: "#fef2f2", icon: "#dc2626", accent: "#dc2626" },
    amber: { bg: "#fffbeb", icon: "#d97706", accent: "#d97706" },
    maroon: { bg: "#fdf2f4", icon: "#800020", accent: "#800020" },
    blue: { bg: "#eff6ff", icon: "#2563eb", accent: "#2563eb" },
    purple: { bg: "#faf5ff", icon: "#9333ea", accent: "#9333ea" },
  };

  const colors = colorMap[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      style={{
        backgroundColor: "#ffffff",
        borderRadius: "16px",
        padding: "24px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
        border: "1px solid #f3f4f6",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: "4px",
          backgroundColor: colors.accent,
        }}
      />
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <div style={{ flex: 1 }}>
          <p
            style={{
              fontSize: "13px",
              fontWeight: 500,
              color: "#6b7280",
              marginBottom: "8px",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
            }}
          >
            {title}
          </p>
          <p
            style={{
              fontSize: "32px",
              fontWeight: 700,
              color: "#111827",
              lineHeight: 1.1,
            }}
          >
            {value}
          </p>
          {subtitle && (
            <p style={{ fontSize: "13px", color: "#6b7280", marginTop: "4px" }}>
              {subtitle}
            </p>
          )}
          {trend && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                marginTop: "8px",
              }}
            >
              {trend.isPositive ? (
                <ArrowUpRight
                  style={{ width: "16px", height: "16px", color: "#059669" }}
                />
              ) : (
                <ArrowDownRight
                  style={{ width: "16px", height: "16px", color: "#dc2626" }}
                />
              )}
              <span
                style={{
                  fontSize: "13px",
                  fontWeight: 600,
                  color: trend.isPositive ? "#059669" : "#dc2626",
                }}
              >
                {trend.value}%
              </span>
              <span style={{ fontSize: "12px", color: "#9ca3af" }}>
                vs last period
              </span>
            </div>
          )}
        </div>
        <div
          style={{
            width: "48px",
            height: "48px",
            borderRadius: "12px",
            backgroundColor: colors.bg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Icon style={{ width: "24px", height: "24px", color: colors.icon }} />
        </div>
      </div>
    </motion.div>
  );
}

// Low Attendance Student Row
function LowAttendanceRow({
  student,
  index,
}: {
  student: {
    id: string;
    name: string;
    rollNumber: string;
    class: string;
    percentage: number;
  };
  index: number;
}) {
  const getStatusColor = () => {
    if (student.percentage < 50)
      return { bg: "#fef2f2", text: "#dc2626", border: "#fecaca" };
    if (student.percentage < 60)
      return { bg: "#fff7ed", text: "#ea580c", border: "#fed7aa" };
    return { bg: "#fffbeb", text: "#d97706", border: "#fef3c7" };
  };

  const colors = getStatusColor();

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      style={{
        display: "flex",
        alignItems: "center",
        padding: "16px 20px",
        backgroundColor: index % 2 === 0 ? "#ffffff" : "#f9fafb",
        borderBottom: "1px solid #f3f4f6",
      }}
    >
      <div
        style={{
          width: "100px",
          fontSize: "14px",
          fontWeight: 500,
          color: "#374151",
        }}
      >
        {student.rollNumber}
      </div>
      <div
        style={{ flex: 1, display: "flex", alignItems: "center", gap: "12px" }}
      >
        <div
          style={{
            width: "36px",
            height: "36px",
            borderRadius: "8px",
            background: "linear-gradient(135deg, #800020 0%, #a91d4a 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#ffffff",
            fontWeight: 600,
            fontSize: "13px",
          }}
        >
          {student.name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .slice(0, 2)}
        </div>
        <span style={{ fontSize: "14px", fontWeight: 500, color: "#111827" }}>
          {student.name}
        </span>
      </div>
      <div style={{ width: "120px", fontSize: "14px", color: "#6b7280" }}>
        {student.class}
      </div>
      <div style={{ width: "100px" }}>
        <span
          style={{
            display: "inline-block",
            padding: "6px 14px",
            borderRadius: "20px",
            fontSize: "13px",
            fontWeight: 600,
            backgroundColor: colors.bg,
            color: colors.text,
            border: `1px solid ${colors.border}`,
          }}
        >
          {student.percentage.toFixed(1)}%
        </span>
      </div>
    </motion.div>
  );
}

export default function AttendancePage() {
  const [data, setData] = useState<AttendanceData | null>(null);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [days, setDays] = useState("30");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchClasses() {
      try {
        const res = await fetch("/api/classes");
        if (res.ok) {
          const result = await res.json();
          setClasses(result.classes || []);
        }
      } catch (error) {
        console.error("Error fetching classes:", error);
      }
    }
    fetchClasses();
  }, []);

  useEffect(() => {
    async function fetchAttendance() {
      setLoading(true);
      try {
        const params = new URLSearchParams({ days });
        if (selectedClass) params.append("classId", selectedClass);

        const res = await fetch(`/api/attendance?${params}`);
        if (res.ok) {
          const result = await res.json();
          setData(result);
        }
      } catch (error) {
        console.error("Error fetching attendance:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchAttendance();
  }, [selectedClass, days]);

  const handleExport = () => {
    if (data?.lowAttendanceStudents) {
      generateAttendanceExcel(data.lowAttendanceStudents, "attendance_report");
    }
  };

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#f9fafb",
        }}
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          style={{
            width: "48px",
            height: "48px",
            border: "4px solid #f3f4f6",
            borderTopColor: "#800020",
            borderRadius: "50%",
          }}
        />
      </div>
    );
  }

  const presentPercentage = data
    ? ((data.summary.present / data.summary.total) * 100).toFixed(1)
    : "0";
  const absentPercentage = data
    ? ((data.summary.absent / data.summary.total) * 100).toFixed(1)
    : "0";
  const latePercentage = data
    ? ((data.summary.late / data.summary.total) * 100).toFixed(1)
    : "0";

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f9fafb" }}>
      <Header
        title="Attendance Management"
        subtitle="Track and analyze student attendance patterns"
      />

      <div
        style={{ padding: "24px 32px", maxWidth: "1600px", margin: "0 auto" }}
      >
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            borderRadius: "20px",
            background:
              "linear-gradient(135deg, #800020 0%, #a91d4a 50%, #c73e67 100%)",
            padding: "32px",
            marginBottom: "24px",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              right: "-30px",
              top: "-30px",
              width: "150px",
              height: "150px",
              borderRadius: "50%",
              background: "rgba(255,255,255,0.1)",
            }}
          />
          <div
            style={{
              position: "absolute",
              right: "100px",
              bottom: "-20px",
              width: "80px",
              height: "80px",
              borderRadius: "50%",
              background: "rgba(255,255,255,0.05)",
            }}
          />

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              position: "relative",
              zIndex: 1,
            }}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  marginBottom: "8px",
                }}
              >
                <CalendarDays
                  style={{ width: "28px", height: "28px", color: "#ffffff" }}
                />
                <h2
                  style={{
                    fontSize: "28px",
                    fontWeight: 700,
                    color: "#ffffff",
                  }}
                >
                  Attendance Overview
                </h2>
              </div>
              <p
                style={{
                  fontSize: "16px",
                  color: "rgba(255,255,255,0.8)",
                  maxWidth: "500px",
                }}
              >
                Monitor daily attendance, identify patterns, and take action on
                low attendance
              </p>
            </div>

            <div style={{ display: "flex", gap: "32px" }}>
              <div style={{ textAlign: "center" }}>
                <p
                  style={{
                    fontSize: "42px",
                    fontWeight: 700,
                    color: "#ffffff",
                  }}
                >
                  {data?.summary.percentage.toFixed(1)}%
                </p>
                <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.7)" }}>
                  Overall Rate
                </p>
              </div>
              <div
                style={{
                  width: "1px",
                  backgroundColor: "rgba(255,255,255,0.2)",
                }}
              />
              <div style={{ textAlign: "center" }}>
                <p
                  style={{
                    fontSize: "42px",
                    fontWeight: 700,
                    color: "#ffffff",
                  }}
                >
                  {data?.summary.total || 0}
                </p>
                <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.7)" }}>
                  Total Records
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{
            backgroundColor: "#ffffff",
            borderRadius: "16px",
            padding: "20px 24px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            border: "1px solid #f3f4f6",
            marginBottom: "24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <Filter
                style={{ width: "18px", height: "18px", color: "#6b7280" }}
              />
              <span
                style={{ fontSize: "14px", fontWeight: 500, color: "#374151" }}
              >
                Filter by:
              </span>
            </div>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              style={{
                padding: "10px 16px",
                fontSize: "14px",
                border: "1px solid #e5e7eb",
                borderRadius: "10px",
                outline: "none",
                backgroundColor: "#f9fafb",
                cursor: "pointer",
                minWidth: "160px",
              }}
            >
              <option value="">All Classes</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} {c.section}
                </option>
              ))}
            </select>
            <select
              value={days}
              onChange={(e) => setDays(e.target.value)}
              style={{
                padding: "10px 16px",
                fontSize: "14px",
                border: "1px solid #e5e7eb",
                borderRadius: "10px",
                outline: "none",
                backgroundColor: "#f9fafb",
                cursor: "pointer",
                minWidth: "140px",
              }}
            >
              <option value="7">Last 7 Days</option>
              <option value="14">Last 14 Days</option>
              <option value="30">Last 30 Days</option>
              <option value="60">Last 60 Days</option>
            </select>
          </div>

          <div style={{ display: "flex", gap: "12px" }}>
            <Link
              href="/dashboard/attendance/take"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "10px 20px",
                fontSize: "14px",
                fontWeight: 600,
                color: "#ffffff",
                backgroundColor: "#800020",
                border: "none",
                borderRadius: "10px",
                cursor: "pointer",
                textDecoration: "none",
                transition: "all 0.2s",
              }}
            >
              <UserCheck style={{ width: "18px", height: "18px" }} />
              Take Attendance
            </Link>
            <button
              onClick={handleExport}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "10px 20px",
                fontSize: "14px",
                fontWeight: 500,
                color: "#374151",
                backgroundColor: "#ffffff",
                border: "1px solid #e5e7eb",
                borderRadius: "10px",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#f9fafb";
                e.currentTarget.style.borderColor = "#d1d5db";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#ffffff";
                e.currentTarget.style.borderColor = "#e5e7eb";
              }}
            >
              <Download style={{ width: "18px", height: "18px" }} />
              Export Report
            </button>
          </div>
        </motion.div>

        {data && (
          <>
            {/* Stats Grid */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: "20px",
                marginBottom: "24px",
              }}
            >
              <StatCard
                title="Present"
                value={data.summary.present}
                subtitle={`${presentPercentage}% of total`}
                icon={CheckCircle}
                color="green"
                trend={{ value: 2.5, isPositive: true }}
                delay={0}
              />
              <StatCard
                title="Absent"
                value={data.summary.absent}
                subtitle={`${absentPercentage}% of total`}
                icon={XCircle}
                color="red"
                trend={{ value: 1.2, isPositive: false }}
                delay={0.1}
              />
              <StatCard
                title="Late Arrivals"
                value={data.summary.late}
                subtitle={`${latePercentage}% of total`}
                icon={Clock}
                color="amber"
                delay={0.2}
              />
              <StatCard
                title="Excused"
                value={data.summary.excused}
                subtitle="With valid reasons"
                icon={Calendar}
                color="blue"
                delay={0.3}
              />
            </div>

            {/* Charts Row */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1.5fr 1fr",
                gap: "24px",
                marginBottom: "24px",
              }}
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <AttendanceChart
                  data={data.chartData}
                  title="Daily Attendance Trend"
                />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <AttendanceDonut
                  present={data.summary.present}
                  absent={data.summary.absent}
                  late={data.summary.late}
                  excused={data.summary.excused}
                />
              </motion.div>
            </div>

            {/* Low Attendance Students */}
            {data.lowAttendanceStudents.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                style={{
                  backgroundColor: "#ffffff",
                  borderRadius: "16px",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                  border: "1px solid #fecaca",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    padding: "20px 24px",
                    backgroundColor: "#fef2f2",
                    borderBottom: "1px solid #fecaca",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                    }}
                  >
                    <div
                      style={{
                        width: "44px",
                        height: "44px",
                        borderRadius: "12px",
                        backgroundColor: "#fee2e2",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <UserX
                        style={{
                          width: "22px",
                          height: "22px",
                          color: "#dc2626",
                        }}
                      />
                    </div>
                    <div>
                      <h3
                        style={{
                          fontSize: "18px",
                          fontWeight: 600,
                          color: "#991b1b",
                        }}
                      >
                        Students Below 75% Attendance
                      </h3>
                      <p style={{ fontSize: "13px", color: "#b91c1c" }}>
                        {data.lowAttendanceStudents.length} students require
                        attention
                      </p>
                    </div>
                  </div>
                  <span
                    style={{
                      padding: "8px 16px",
                      borderRadius: "20px",
                      fontSize: "14px",
                      fontWeight: 600,
                      backgroundColor: "#dc2626",
                      color: "#ffffff",
                    }}
                  >
                    {data.lowAttendanceStudents.length} Students
                  </span>
                </div>

                {/* Table Header */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "14px 20px",
                    backgroundColor: "#f9fafb",
                    borderBottom: "1px solid #e5e7eb",
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "#6b7280",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                  }}
                >
                  <div style={{ width: "100px" }}>Roll No</div>
                  <div style={{ flex: 1 }}>Student Name</div>
                  <div style={{ width: "120px" }}>Class</div>
                  <div style={{ width: "100px" }}>Attendance</div>
                </div>

                {/* Table Body */}
                <div style={{ maxHeight: "400px", overflowY: "auto" }}>
                  {data.lowAttendanceStudents.map((student, index) => (
                    <LowAttendanceRow
                      key={student.id}
                      student={student}
                      index={index}
                    />
                  ))}
                </div>
              </motion.div>
            )}

            {/* Attendance Tips */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              style={{
                marginTop: "24px",
                backgroundColor: "#ffffff",
                borderRadius: "16px",
                padding: "24px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                border: "1px solid #f3f4f6",
              }}
            >
              <h3
                style={{
                  fontSize: "18px",
                  fontWeight: 600,
                  color: "#111827",
                  marginBottom: "20px",
                }}
              >
                Attendance Insights
              </h3>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: "20px",
                }}
              >
                <div
                  style={{
                    padding: "20px",
                    borderRadius: "12px",
                    backgroundColor: "#ecfdf5",
                    border: "1px solid #d1fae5",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      marginBottom: "12px",
                    }}
                  >
                    <TrendingUp
                      style={{
                        width: "20px",
                        height: "20px",
                        color: "#059669",
                      }}
                    />
                    <span
                      style={{
                        fontSize: "14px",
                        fontWeight: 600,
                        color: "#059669",
                      }}
                    >
                      Positive Trend
                    </span>
                  </div>
                  <p style={{ fontSize: "15px", color: "#374151" }}>
                    Overall attendance rate of{" "}
                    {data.summary.percentage.toFixed(1)}% shows healthy student
                    engagement.
                  </p>
                </div>
                <div
                  style={{
                    padding: "20px",
                    borderRadius: "12px",
                    backgroundColor: "#fffbeb",
                    border: "1px solid #fef3c7",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      marginBottom: "12px",
                    }}
                  >
                    <AlertTriangle
                      style={{
                        width: "20px",
                        height: "20px",
                        color: "#d97706",
                      }}
                    />
                    <span
                      style={{
                        fontSize: "14px",
                        fontWeight: 600,
                        color: "#d97706",
                      }}
                    >
                      Attention Needed
                    </span>
                  </div>
                  <p style={{ fontSize: "15px", color: "#374151" }}>
                    {data.lowAttendanceStudents.length} students are below the
                    75% attendance threshold.
                  </p>
                </div>
                <div
                  style={{
                    padding: "20px",
                    borderRadius: "12px",
                    backgroundColor: "#fdf2f4",
                    border: "1px solid #fce7f3",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      marginBottom: "12px",
                    }}
                  >
                    <Users
                      style={{
                        width: "20px",
                        height: "20px",
                        color: "#800020",
                      }}
                    />
                    <span
                      style={{
                        fontSize: "14px",
                        fontWeight: 600,
                        color: "#800020",
                      }}
                    >
                      Recommendation
                    </span>
                  </div>
                  <p style={{ fontSize: "15px", color: "#374151" }}>
                    Consider parent meetings for students with attendance below
                    60%.
                  </p>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
}
