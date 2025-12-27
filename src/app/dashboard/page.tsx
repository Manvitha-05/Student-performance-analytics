"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { useSession } from "next-auth/react";
import Link from "next/link";
import {
  Users,
  BookOpen,
  GraduationCap,
  Calendar,
  AlertTriangle,
  FileText,
  TrendingUp,
  Download,
  UserPlus,
  UserCog,
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
} from "lucide-react";
import { Header } from "@/components/dashboard/Header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PerformanceChart } from "@/components/charts/PerformanceChart";
import {
  AttendanceChart,
  AttendanceDonut,
} from "@/components/charts/AttendanceChart";
import { GradeDistribution } from "@/components/charts/GradeDistribution";
import { TopStudents } from "@/components/dashboard/TopStudents";
import { AlertsPanel } from "@/components/dashboard/AlertsPanel";

const DashboardScene = dynamic(
  () => import("@/components/three/DashboardScene"),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          width: "200px",
          height: "120px",
          background: "rgba(255,255,255,0.1)",
          borderRadius: "12px",
        }}
      />
    ),
  },
);

interface DashboardStats {
  totalStudents: number;
  totalClasses: number;
  totalSubjects: number;
  totalTeachers: number;
  averageAttendance: number;
  averageMarks: number;
  pendingAssignments: number;
  alertsCount: number;
}

interface PerformanceData {
  performanceTrends: Array<{
    name: string;
    average: number;
    highest: number;
    lowest: number;
  }>;
  gradeDistribution: Array<{ grade: string; count: number }>;
  topStudents: Array<{
    id: string;
    name: string;
    class: string;
    averageMarks: number;
    rank: number;
  }>;
  subjectPerformance: Array<{
    subject: string;
    score: number;
    classAverage: number;
  }>;
}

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

interface Alert {
  id: string;
  type:
    | "LOW_ATTENDANCE"
    | "POOR_PERFORMANCE"
    | "MISSING_ASSIGNMENT"
    | "IMPROVEMENT"
    | "GENERAL";
  title: string;
  message: string;
  studentName: string;
  isRead: boolean;
  createdAt: string;
}

// Stat Card Component with inline styles
function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  color,
  delay = 0,
}: {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ style?: React.CSSProperties }>;
  trend?: { value: number; isPositive: boolean };
  color: "maroon" | "green" | "amber" | "red" | "purple";
  delay?: number;
}) {
  const colorMap = {
    maroon: { bg: "#fdf2f4", icon: "#800020", accent: "#800020" },
    green: { bg: "#ecfdf5", icon: "#059669", accent: "#059669" },
    amber: { bg: "#fffbeb", icon: "#d97706", accent: "#d97706" },
    red: { bg: "#fef2f2", icon: "#dc2626", accent: "#dc2626" },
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
        boxShadow: "0 1px 3px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.06)",
        border: "1px solid #f3f4f6",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Accent bar */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: "4px",
          backgroundColor: colors.accent,
          borderRadius: "4px 0 0 4px",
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
              marginBottom: trend ? "8px" : 0,
            }}
          >
            {value}
          </p>
          {trend && (
            <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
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
                vs last month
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

// Quick Action Button
function QuickActionButton({
  href,
  icon: Icon,
  label,
  onClick,
}: {
  href?: string;
  icon: React.ComponentType<{ style?: React.CSSProperties }>;
  label: string;
  onClick?: () => void;
}) {
  const content = (
    <motion.div
      whileHover={{ x: 4 }}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "14px 16px",
        backgroundColor: "#fdf2f4",
        borderRadius: "12px",
        cursor: "pointer",
        transition: "all 0.2s",
        border: "1px solid transparent",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = "#800020";
        e.currentTarget.style.borderColor = "#800020";
        const texts = e.currentTarget.querySelectorAll("span, svg");
        texts.forEach((el) => ((el as HTMLElement).style.color = "#ffffff"));
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = "#fdf2f4";
        e.currentTarget.style.borderColor = "transparent";
        const icon = e.currentTarget.querySelector("svg");
        const label = e.currentTarget.querySelectorAll("span")[0];
        const chevron = e.currentTarget.querySelectorAll("svg")[1];
        if (icon) (icon as unknown as HTMLElement).style.color = "#800020";
        if (label) (label as HTMLElement).style.color = "#374151";
        if (chevron) (chevron as unknown as HTMLElement).style.color = "#9ca3af";
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <Icon style={{ width: "20px", height: "20px", color: "#800020" }} />
        <span style={{ fontSize: "14px", fontWeight: 500, color: "#374151" }}>
          {label}
        </span>
      </div>
      <ChevronRight
        style={{ width: "18px", height: "18px", color: "#9ca3af" }}
      />
    </motion.div>
  );

  if (href) {
    return (
      <Link href={href} style={{ textDecoration: "none" }}>
        {content}
      </Link>
    );
  }
  return <div onClick={onClick}>{content}</div>;
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [performance, setPerformance] = useState<PerformanceData | null>(null);
  const [attendance, setAttendance] = useState<AttendanceData | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

  const isAdmin = session?.user?.role === "ADMIN";

  useEffect(() => {
    async function fetchData() {
      try {
        const [statsRes, perfRes, attRes, alertsRes] = await Promise.all([
          fetch("/api/dashboard/stats"),
          fetch("/api/performance"),
          fetch("/api/attendance"),
          fetch("/api/alerts?limit=10"),
        ]);

        if (statsRes.ok) setStats(await statsRes.json());
        if (perfRes.ok) setPerformance(await perfRes.json());
        if (attRes.ok) setAttendance(await attRes.json());
        if (alertsRes.ok) {
          const data = await alertsRes.json();
          setAlerts(data.alerts);
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#ffffff",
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

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f9fafb" }}>
      <Header
        title="Dashboard"
        subtitle={`Welcome back, ${session?.user?.name || "User"}! Here's your overview.`}
      />

      <div
        style={{ padding: "24px 32px", maxWidth: "1600px", margin: "0 auto" }}
      >
        {/* Hero Banner */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{
            borderRadius: "20px",
            background:
              "linear-gradient(135deg, #800020 0%, #a91d4a 50%, #c73e67 100%)",
            padding: "32px",
            marginBottom: "32px",
            boxShadow: "0 20px 25px -5px rgba(128, 0, 32, 0.25)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Background decoration */}
          <div
            style={{
              position: "absolute",
              right: "-50px",
              top: "-50px",
              width: "200px",
              height: "200px",
              borderRadius: "50%",
              background: "rgba(255,255,255,0.1)",
            }}
          />
          <div
            style={{
              position: "absolute",
              right: "100px",
              bottom: "-30px",
              width: "100px",
              height: "100px",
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
              <h2
                style={{
                  fontSize: "28px",
                  fontWeight: 700,
                  color: "#ffffff",
                  marginBottom: "8px",
                }}
              >
                Student Performance Analytics
              </h2>
              <p
                style={{
                  fontSize: "16px",
                  color: "rgba(255,255,255,0.8)",
                  maxWidth: "400px",
                }}
              >
                Track and analyze academic progress in real-time with
                comprehensive insights
              </p>
            </div>
            <DashboardScene />
          </div>
        </motion.div>

        {/* Primary Stats Row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "20px",
            marginBottom: "24px",
          }}
        >
          <StatCard
            title="Total Students"
            value={stats?.totalStudents || 0}
            icon={Users}
            color="maroon"
            trend={{ value: 12, isPositive: true }}
            delay={0}
          />
          <StatCard
            title="Average Marks"
            value={`${stats?.averageMarks || 0}%`}
            icon={TrendingUp}
            color="green"
            trend={{ value: 5, isPositive: true }}
            delay={0.1}
          />
          <StatCard
            title="Attendance Rate"
            value={`${stats?.averageAttendance || 0}%`}
            icon={Calendar}
            color="amber"
            trend={{ value: 2, isPositive: false }}
            delay={0.2}
          />
          <StatCard
            title="Active Alerts"
            value={stats?.alertsCount || 0}
            icon={AlertTriangle}
            color="red"
            delay={0.3}
          />
        </div>

        {/* Secondary Stats Row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "20px",
            marginBottom: "32px",
          }}
        >
          <StatCard
            title="Classes"
            value={stats?.totalClasses || 0}
            icon={BookOpen}
            color="purple"
            delay={0.4}
          />
          <StatCard
            title="Subjects"
            value={stats?.totalSubjects || 0}
            icon={GraduationCap}
            color="maroon"
            delay={0.5}
          />
          <StatCard
            title="Teachers"
            value={stats?.totalTeachers || 0}
            icon={Users}
            color="green"
            delay={0.6}
          />
          <StatCard
            title="Pending Tasks"
            value={stats?.pendingAssignments || 0}
            icon={FileText}
            color="amber"
            delay={0.7}
          />
        </div>

        {/* Charts Row 1 */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "24px",
            marginBottom: "24px",
          }}
        >
          {performance?.performanceTrends && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <PerformanceChart
                data={performance.performanceTrends}
                title="Performance by Exam Type"
              />
            </motion.div>
          )}
          {attendance?.chartData && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <AttendanceChart
                data={attendance.chartData}
                title="Attendance (Last 14 Days)"
              />
            </motion.div>
          )}
        </div>

        {/* Charts Row 2 */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: "24px",
            marginBottom: "24px",
          }}
        >
          {performance?.gradeDistribution && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <GradeDistribution
                data={performance.gradeDistribution}
                title="Grade Distribution"
              />
            </motion.div>
          )}
          {attendance?.summary && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <AttendanceDonut
                present={attendance.summary.present}
                absent={attendance.summary.absent}
                late={attendance.summary.late}
                excused={attendance.summary.excused}
              />
            </motion.div>
          )}
          {performance?.topStudents && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              <TopStudents
                students={performance.topStudents.slice(0, 5)}
                title="Top 5 Performers"
              />
            </motion.div>
          )}
        </div>

        {/* Alerts & Quick Actions */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "2fr 1fr",
            gap: "24px",
            marginBottom: "24px",
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <AlertsPanel alerts={alerts} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              border: "1px solid #f3f4f6",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                padding: "20px 24px",
                borderBottom: "1px solid #f3f4f6",
              }}
            >
              <h3
                style={{ fontSize: "18px", fontWeight: 600, color: "#111827" }}
              >
                Quick Actions
              </h3>
            </div>
            <div
              style={{
                padding: "16px",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              {isAdmin && (
                <>
                  <QuickActionButton
                    href="/dashboard/students/add"
                    icon={UserPlus}
                    label="Add New Student"
                  />
                  <QuickActionButton
                    href="/dashboard/staff"
                    icon={UserCog}
                    label="Manage Staff"
                  />
                </>
              )}
              <QuickActionButton href="/dashboard/reports" icon={Download} label="Download Report" />
              <QuickActionButton href="/dashboard/attendance/take" icon={FileText} label="Generate Attendance" />
              <QuickActionButton
                href="/dashboard/students"
                icon={Users}
                label={isAdmin ? "View All Students" : "View My Students"}
              />
              <QuickActionButton
                href="/dashboard/alerts"
                icon={AlertTriangle}
                label="Review Alerts"
              />
            </div>
          </motion.div>
        </div>

        {/* Low Attendance Warning */}
        {attendance?.lowAttendanceStudents &&
          attendance.lowAttendanceStudents.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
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
                  borderBottom: "1px solid #fecaca",
                  backgroundColor: "#fef2f2",
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "10px",
                    backgroundColor: "#fee2e2",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <AlertTriangle
                    style={{ width: "20px", height: "20px", color: "#dc2626" }}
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
                    Students with Low Attendance
                  </h3>
                  <p style={{ fontSize: "13px", color: "#b91c1c" }}>
                    {attendance.lowAttendanceStudents.length} students below 75%
                    attendance threshold
                  </p>
                </div>
              </div>
              <div style={{ padding: "20px" }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: "16px",
                  }}
                >
                  {attendance.lowAttendanceStudents
                    .slice(0, 6)
                    .map((student, index) => (
                      <motion.div
                        key={student.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 1 + index * 0.1 }}
                        style={{
                          padding: "16px",
                          borderRadius: "12px",
                          backgroundColor: "#fdf2f4",
                          border: "1px solid rgba(128,0,32,0.1)",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-start",
                            marginBottom: "8px",
                          }}
                        >
                          <div>
                            <p
                              style={{
                                fontWeight: 600,
                                color: "#111827",
                                fontSize: "15px",
                              }}
                            >
                              {student.name}
                            </p>
                            <p style={{ fontSize: "13px", color: "#6b7280" }}>
                              {student.rollNumber}
                            </p>
                          </div>
                          <span
                            style={{
                              fontSize: "14px",
                              fontWeight: 700,
                              color: "#800020",
                              backgroundColor: "rgba(128,0,32,0.1)",
                              padding: "4px 10px",
                              borderRadius: "20px",
                            }}
                          >
                            {student.percentage.toFixed(1)}%
                          </span>
                        </div>
                        <p style={{ fontSize: "13px", color: "#4b5563" }}>
                          {student.class}
                        </p>
                      </motion.div>
                    ))}
                </div>
              </div>
            </motion.div>
          )}
      </div>
    </div>
  );
}
