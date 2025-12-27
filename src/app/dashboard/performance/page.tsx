"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  TrendingUp,
  Award,
  BarChart3,
  Download,
  Users,
  Target,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  Trophy,
  Medal,
  Star,
  BookOpen,
  Filter,
} from "lucide-react";
import { Header } from "@/components/dashboard/Header";
import { PerformanceChart } from "@/components/charts/PerformanceChart";
import { GradeDistribution } from "@/components/charts/GradeDistribution";
import { SubjectComparison } from "@/components/charts/SubjectComparison";
import { generatePerformanceReportExcel } from "@/lib/reports";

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

interface ClassOption {
  id: string;
  name: string;
  section: string;
}

// Stat Card Component
function StatCard({
  title,
  value,
  icon: Icon,
  color,
  trend,
  delay = 0,
}: {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ style?: React.CSSProperties }>;
  color: "maroon" | "green" | "purple" | "amber" | "blue";
  trend?: { value: number; isPositive: boolean };
  delay?: number;
}) {
  const colorMap = {
    maroon: { bg: "#fdf2f4", icon: "#800020", accent: "#800020" },
    green: { bg: "#ecfdf5", icon: "#059669", accent: "#059669" },
    purple: { bg: "#faf5ff", icon: "#9333ea", accent: "#9333ea" },
    amber: { bg: "#fffbeb", icon: "#d97706", accent: "#d97706" },
    blue: { bg: "#eff6ff", icon: "#2563eb", accent: "#2563eb" },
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
                vs last term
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

// Top Performer Card
function TopPerformerCard({
  student,
  rank,
  delay,
}: {
  student: { id: string; name: string; class: string; averageMarks: number };
  rank: number;
  delay: number;
}) {
  const getRankIcon = () => {
    if (rank === 1)
      return (
        <Trophy style={{ width: "20px", height: "20px", color: "#f59e0b" }} />
      );
    if (rank === 2)
      return (
        <Medal style={{ width: "20px", height: "20px", color: "#9ca3af" }} />
      );
    if (rank === 3)
      return (
        <Medal style={{ width: "20px", height: "20px", color: "#b45309" }} />
      );
    return <Star style={{ width: "16px", height: "16px", color: "#800020" }} />;
  };

  const getRankBg = () => {
    if (rank === 1) return "linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)";
    if (rank === 2) return "linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)";
    if (rank === 3) return "linear-gradient(135deg, #fed7aa 0%, #fdba74 100%)";
    return "#fdf2f4";
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay }}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "16px",
        padding: "16px",
        borderRadius: "12px",
        backgroundColor: rank <= 3 ? "transparent" : "#ffffff",
        background: rank <= 3 ? getRankBg() : "#ffffff",
        border: rank <= 3 ? "none" : "1px solid #f3f4f6",
        marginBottom: "12px",
      }}
    >
      <div
        style={{
          width: "40px",
          height: "40px",
          borderRadius: "10px",
          backgroundColor: rank <= 3 ? "rgba(255,255,255,0.8)" : "#fdf2f4",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: 700,
          fontSize: rank <= 3 ? "16px" : "14px",
          color: "#800020",
        }}
      >
        {rank <= 3 ? getRankIcon() : `#${rank}`}
      </div>
      <div style={{ flex: 1 }}>
        <p
          style={{
            fontSize: "15px",
            fontWeight: 600,
            color: "#111827",
            marginBottom: "2px",
          }}
        >
          {student.name}
        </p>
        <p style={{ fontSize: "13px", color: "#6b7280" }}>{student.class}</p>
      </div>
      <div style={{ textAlign: "right" }}>
        <p style={{ fontSize: "18px", fontWeight: 700, color: "#800020" }}>
          {student.averageMarks.toFixed(1)}%
        </p>
      </div>
    </motion.div>
  );
}

// Grade Badge
function GradeBadge({ grade, count }: { grade: string; count: number }) {
  const getGradeColor = () => {
    if (grade === "A+" || grade === "A")
      return { bg: "#ecfdf5", color: "#059669" };
    if (grade === "B+" || grade === "B")
      return { bg: "#eff6ff", color: "#2563eb" };
    if (grade === "C+" || grade === "C")
      return { bg: "#fffbeb", color: "#d97706" };
    if (grade === "D") return { bg: "#fff7ed", color: "#ea580c" };
    return { bg: "#fef2f2", color: "#dc2626" };
  };

  const colors = getGradeColor();

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "16px 20px",
        borderRadius: "12px",
        backgroundColor: colors.bg,
        minWidth: "70px",
      }}
    >
      <span style={{ fontSize: "24px", fontWeight: 700, color: colors.color }}>
        {grade}
      </span>
      <span style={{ fontSize: "13px", color: "#6b7280", marginTop: "4px" }}>
        {count} students
      </span>
    </div>
  );
}

export default function PerformancePage() {
  const [data, setData] = useState<PerformanceData | null>(null);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [selectedClass, setSelectedClass] = useState("");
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
    async function fetchPerformance() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (selectedClass) params.append("classId", selectedClass);

        const res = await fetch(`/api/performance?${params}`);
        if (res.ok) {
          const result = await res.json();
          setData(result);
        }
      } catch (error) {
        console.error("Error fetching performance:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchPerformance();
  }, [selectedClass]);

  // Calculate stats
  const overallAverage = data?.performanceTrends
    ? data.performanceTrends.reduce((sum, t) => sum + t.average, 0) /
      data.performanceTrends.length
    : 0;

  const highestScore = data?.performanceTrends
    ? Math.max(...data.performanceTrends.map((t) => t.highest))
    : 0;

  const lowestScore = data?.performanceTrends
    ? Math.min(...data.performanceTrends.map((t) => t.lowest))
    : 0;

  const totalStudents =
    data?.gradeDistribution?.reduce((sum, g) => sum + g.count, 0) || 0;

  const passingRate = data?.gradeDistribution
    ? (data.gradeDistribution
        .filter((g) => !["F"].includes(g.grade))
        .reduce((sum, g) => sum + g.count, 0) /
        totalStudents) *
      100
    : 0;

  const excellenceRate = data?.gradeDistribution
    ? (data.gradeDistribution
        .filter((g) => ["A+", "A"].includes(g.grade))
        .reduce((sum, g) => sum + g.count, 0) /
        totalStudents) *
      100
    : 0;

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

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f9fafb" }}>
      <Header
        title="Performance Analytics"
        subtitle="Comprehensive academic performance insights and trends"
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
          {/* Background decoration */}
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
                <BarChart3
                  style={{ width: "28px", height: "28px", color: "#ffffff" }}
                />
                <h2
                  style={{
                    fontSize: "28px",
                    fontWeight: 700,
                    color: "#ffffff",
                  }}
                >
                  Academic Performance Overview
                </h2>
              </div>
              <p
                style={{
                  fontSize: "16px",
                  color: "rgba(255,255,255,0.8)",
                  maxWidth: "500px",
                }}
              >
                Track exam results, grade distributions, and student
                achievements across all subjects
              </p>
            </div>

            {/* Quick Stats in Hero */}
            <div style={{ display: "flex", gap: "24px" }}>
              <div style={{ textAlign: "center" }}>
                <p
                  style={{
                    fontSize: "36px",
                    fontWeight: 700,
                    color: "#ffffff",
                  }}
                >
                  {overallAverage.toFixed(1)}%
                </p>
                <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.7)" }}>
                  Class Average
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
                    fontSize: "36px",
                    fontWeight: 700,
                    color: "#ffffff",
                  }}
                >
                  {passingRate.toFixed(0)}%
                </p>
                <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.7)" }}>
                  Pass Rate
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
                minWidth: "180px",
              }}
            >
              <option value="">All Classes</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} {c.section}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => {
              if (data) {
                const selectedClassName = classes.find(c => c.id === selectedClass);
                const classLabel = selectedClassName ? `${selectedClassName.name} ${selectedClassName.section}` : undefined;
                generatePerformanceReportExcel(
                  data.topStudents,
                  data.gradeDistribution,
                  data.performanceTrends,
                  classLabel
                );
              }
            }}
            disabled={!data}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "10px 20px",
              fontSize: "14px",
              fontWeight: 500,
              color: data ? "#374151" : "#9ca3af",
              backgroundColor: "#ffffff",
              border: "1px solid #e5e7eb",
              borderRadius: "10px",
              cursor: data ? "pointer" : "not-allowed",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => {
              if (data) {
                e.currentTarget.style.backgroundColor = "#f9fafb";
                e.currentTarget.style.borderColor = "#d1d5db";
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#ffffff";
              e.currentTarget.style.borderColor = "#e5e7eb";
            }}
          >
            <Download style={{ width: "18px", height: "18px" }} />
            Export Report
          </button>
        </motion.div>

        {/* Stats Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(5, 1fr)",
            gap: "20px",
            marginBottom: "24px",
          }}
        >
          <StatCard
            title="Overall Average"
            value={`${overallAverage.toFixed(1)}%`}
            icon={BarChart3}
            color="maroon"
            trend={{ value: 3.2, isPositive: true }}
            delay={0}
          />
          <StatCard
            title="Highest Score"
            value={`${highestScore.toFixed(1)}%`}
            icon={Award}
            color="green"
            delay={0.1}
          />
          <StatCard
            title="Passing Rate"
            value={`${passingRate.toFixed(1)}%`}
            icon={Target}
            color="purple"
            trend={{ value: 2.1, isPositive: true }}
            delay={0.2}
          />
          <StatCard
            title="Excellence Rate"
            value={`${excellenceRate.toFixed(1)}%`}
            icon={Zap}
            color="amber"
            delay={0.3}
          />
          <StatCard
            title="Total Students"
            value={totalStudents}
            icon={Users}
            color="blue"
            delay={0.4}
          />
        </div>

        {/* Grade Distribution Summary */}
        {data?.gradeDistribution && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "24px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              border: "1px solid #f3f4f6",
              marginBottom: "24px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "20px",
              }}
            >
              <h3
                style={{ fontSize: "18px", fontWeight: 600, color: "#111827" }}
              >
                Grade Distribution Overview
              </h3>
              <span style={{ fontSize: "13px", color: "#6b7280" }}>
                {totalStudents} total students
              </span>
            </div>
            <div
              style={{
                display: "flex",
                gap: "12px",
                justifyContent: "center",
                flexWrap: "wrap",
              }}
            >
              {data.gradeDistribution.map((item) => (
                <GradeBadge
                  key={item.grade}
                  grade={item.grade}
                  count={item.count}
                />
              ))}
            </div>
          </motion.div>
        )}

        {/* Charts Row 1 */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "24px",
            marginBottom: "24px",
          }}
        >
          {data?.performanceTrends && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <PerformanceChart
                data={data.performanceTrends}
                title="Performance by Exam Type"
              />
            </motion.div>
          )}
          {data?.gradeDistribution && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <GradeDistribution
                data={data.gradeDistribution}
                title="Grade Distribution Chart"
              />
            </motion.div>
          )}
        </div>

        {/* Charts Row 2 */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.5fr 1fr",
            gap: "24px",
          }}
        >
          {data?.subjectPerformance && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <SubjectComparison
                data={data.subjectPerformance}
                title="Subject Performance Comparison"
              />
            </motion.div>
          )}

          {/* Top Performers */}
          {data?.topStudents && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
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
                    background:
                      "linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Trophy
                    style={{ width: "20px", height: "20px", color: "#f59e0b" }}
                  />
                </div>
                <div>
                  <h3
                    style={{
                      fontSize: "18px",
                      fontWeight: 600,
                      color: "#111827",
                    }}
                  >
                    Top 10 Performers
                  </h3>
                  <p style={{ fontSize: "13px", color: "#6b7280" }}>
                    Highest achieving students
                  </p>
                </div>
              </div>
              <div
                style={{
                  padding: "16px",
                  maxHeight: "500px",
                  overflowY: "auto",
                }}
              >
                {data.topStudents.slice(0, 10).map((student, index) => (
                  <TopPerformerCard
                    key={student.id}
                    student={student}
                    rank={index + 1}
                    delay={0.6 + index * 0.05}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* Performance Insights */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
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
            Performance Insights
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
                  style={{ width: "20px", height: "20px", color: "#059669" }}
                />
                <span
                  style={{
                    fontSize: "14px",
                    fontWeight: 600,
                    color: "#059669",
                  }}
                >
                  Strength
                </span>
              </div>
              <p style={{ fontSize: "15px", color: "#374151" }}>
                {excellenceRate.toFixed(0)}% of students are achieving A or A+
                grades, showing strong academic performance.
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
                <Target
                  style={{ width: "20px", height: "20px", color: "#d97706" }}
                />
                <span
                  style={{
                    fontSize: "14px",
                    fontWeight: 600,
                    color: "#d97706",
                  }}
                >
                  Focus Area
                </span>
              </div>
              <p style={{ fontSize: "15px", color: "#374151" }}>
                The gap between highest ({highestScore.toFixed(0)}%) and lowest
                ({lowestScore.toFixed(0)}%) scores suggests targeted support
                needed.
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
                <BookOpen
                  style={{ width: "20px", height: "20px", color: "#800020" }}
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
                With {passingRate.toFixed(0)}% pass rate, focus on remedial
                classes for the remaining {(100 - passingRate).toFixed(0)}%.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
