"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useSession } from "next-auth/react";
import Link from "next/link";
import {
  BookOpen,
  Users,
  TrendingUp,
  Clock,
  ChevronRight,
  GraduationCap,
  BarChart3,
  Calendar,
  Award,
  Target,
  FileText,
  Layers,
} from "lucide-react";
import { Header } from "@/components/dashboard/Header";

interface Subject {
  id: string;
  name: string;
  code: string;
  description?: string;
}

interface SubjectStats {
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  totalStudents: number;
  averageMarks: number;
  highestMarks: number;
  lowestMarks: number;
  passRate: number;
  classesCount: number;
}

// Subject Card Component
function SubjectCard({
  subject,
  stats,
  index,
}: {
  subject: Subject;
  stats?: SubjectStats;
  index: number;
}) {
  const getGradeColor = (avg: number) => {
    if (avg >= 80) return { color: "#059669", bg: "#ecfdf5" };
    if (avg >= 60) return { color: "#2563eb", bg: "#eff6ff" };
    if (avg >= 40) return { color: "#d97706", bg: "#fffbeb" };
    return { color: "#dc2626", bg: "#fef2f2" };
  };

  const gradeColors = stats ? getGradeColor(stats.averageMarks) : { color: "#6b7280", bg: "#f9fafb" };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      style={{
        backgroundColor: "#ffffff",
        borderRadius: "20px",
        overflow: "hidden",
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
        border: "1px solid #f3f4f6",
        transition: "all 0.3s ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-4px)";
        e.currentTarget.style.boxShadow = "0 12px 24px rgba(128,0,32,0.15)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
      }}
    >
      {/* Header */}
      <div
        style={{
          background: "linear-gradient(135deg, #800020 0%, #a91d4a 100%)",
          padding: "24px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: "-20px",
            top: "-20px",
            width: "80px",
            height: "80px",
            borderRadius: "50%",
            background: "rgba(255,255,255,0.1)",
          }}
        />
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                backgroundColor: "rgba(255,255,255,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <BookOpen style={{ width: "24px", height: "24px", color: "#ffffff" }} />
            </div>
            <span
              style={{
                padding: "6px 14px",
                borderRadius: "20px",
                backgroundColor: "rgba(255,255,255,0.2)",
                fontSize: "13px",
                fontWeight: 600,
                color: "#ffffff",
              }}
            >
              {subject.code}
            </span>
          </div>
          <h3 style={{ fontSize: "20px", fontWeight: 700, color: "#ffffff", marginBottom: "4px" }}>
            {subject.name}
          </h3>
          {subject.description && (
            <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.8)", lineHeight: 1.4 }}>
              {subject.description}
            </p>
          )}
        </div>
      </div>

      {/* Stats */}
      <div style={{ padding: "20px" }}>
        {stats ? (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "16px" }}>
              <div
                style={{
                  padding: "14px",
                  borderRadius: "12px",
                  backgroundColor: "#fdf2f4",
                  textAlign: "center",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", marginBottom: "6px" }}>
                  <Users style={{ width: "16px", height: "16px", color: "#800020" }} />
                  <span style={{ fontSize: "12px", color: "#6b7280" }}>Students</span>
                </div>
                <p style={{ fontSize: "24px", fontWeight: 700, color: "#800020" }}>{stats.totalStudents}</p>
              </div>
              <div
                style={{
                  padding: "14px",
                  borderRadius: "12px",
                  backgroundColor: gradeColors.bg,
                  textAlign: "center",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", marginBottom: "6px" }}>
                  <TrendingUp style={{ width: "16px", height: "16px", color: gradeColors.color }} />
                  <span style={{ fontSize: "12px", color: "#6b7280" }}>Average</span>
                </div>
                <p style={{ fontSize: "24px", fontWeight: 700, color: gradeColors.color }}>{stats.averageMarks.toFixed(1)}%</p>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 0", borderTop: "1px solid #f3f4f6" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <Award style={{ width: "14px", height: "14px", color: "#059669" }} />
                <span style={{ fontSize: "13px", color: "#6b7280" }}>Highest: <strong style={{ color: "#059669" }}>{stats.highestMarks.toFixed(1)}%</strong></span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <Target style={{ width: "14px", height: "14px", color: "#dc2626" }} />
                <span style={{ fontSize: "13px", color: "#6b7280" }}>Lowest: <strong style={{ color: "#dc2626" }}>{stats.lowestMarks.toFixed(1)}%</strong></span>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 0", borderTop: "1px solid #f3f4f6" }}>
              <span style={{ fontSize: "13px", color: "#6b7280" }}>Pass Rate</span>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div style={{ width: "100px", height: "8px", backgroundColor: "#e5e7eb", borderRadius: "4px", overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${stats.passRate}%`,
                      height: "100%",
                      backgroundColor: stats.passRate >= 70 ? "#059669" : stats.passRate >= 50 ? "#d97706" : "#dc2626",
                      borderRadius: "4px",
                    }}
                  />
                </div>
                <span style={{ fontSize: "13px", fontWeight: 600, color: "#374151" }}>{stats.passRate.toFixed(1)}%</span>
              </div>
            </div>

            <Link href={`/dashboard/performance?subject=${subject.id}`} style={{ textDecoration: "none" }}>
              <button
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  padding: "12px",
                  marginTop: "12px",
                  fontSize: "14px",
                  fontWeight: 600,
                  color: "#800020",
                  backgroundColor: "#fdf2f4",
                  border: "none",
                  borderRadius: "10px",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#800020";
                  e.currentTarget.style.color = "#ffffff";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "#fdf2f4";
                  e.currentTarget.style.color = "#800020";
                }}
              >
                View Performance
                <ChevronRight style={{ width: "18px", height: "18px" }} />
              </button>
            </Link>
          </>
        ) : (
          <div style={{ textAlign: "center", padding: "20px" }}>
            <p style={{ fontSize: "14px", color: "#6b7280" }}>No statistics available yet</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}

// Stat Card
function StatCard({
  title,
  value,
  icon: Icon,
  color,
  delay,
}: {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ style?: React.CSSProperties }>;
  color: "maroon" | "green" | "blue" | "amber";
  delay: number;
}) {
  const colorMap = {
    maroon: { bg: "#fdf2f4", icon: "#800020", accent: "#800020" },
    green: { bg: "#ecfdf5", icon: "#059669", accent: "#059669" },
    blue: { bg: "#eff6ff", icon: "#2563eb", accent: "#2563eb" },
    amber: { bg: "#fffbeb", icon: "#d97706", accent: "#d97706" },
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
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "4px", backgroundColor: colors.accent }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <p style={{ fontSize: "13px", fontWeight: 500, color: "#6b7280", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
            {title}
          </p>
          <p style={{ fontSize: "32px", fontWeight: 700, color: "#111827", lineHeight: 1 }}>{value}</p>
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
          }}
        >
          <Icon style={{ width: "24px", height: "24px", color: colors.icon }} />
        </div>
      </div>
    </motion.div>
  );
}

export default function SubjectsPage() {
  const { data: session } = useSession();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subjectStats, setSubjectStats] = useState<SubjectStats[]>([]);
  const [loading, setLoading] = useState(true);

  const isAdmin = session?.user?.role === "ADMIN";
  const userSubjects = session?.user?.subjects || [];

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        // For staff, use their assigned subjects from session
        if (!isAdmin && userSubjects.length > 0) {
          setSubjects(userSubjects);
        } else {
          // For admin, fetch all subjects
          const res = await fetch("/api/subjects");
          if (res.ok) {
            const data = await res.json();
            setSubjects(data.subjects || []);
          }
        }

        // Fetch subject statistics
        const statsRes = await fetch("/api/subjects/stats");
        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setSubjectStats(statsData.stats || []);
        }
      } catch (error) {
        console.error("Error fetching subjects:", error);
      } finally {
        setLoading(false);
      }
    }

    if (session) {
      fetchData();
    }
  }, [session, isAdmin, userSubjects]);

  // Calculate overall stats
  const totalStudents = subjectStats.reduce((sum, s) => sum + s.totalStudents, 0);
  const overallAverage = subjectStats.length > 0
    ? subjectStats.reduce((sum, s) => sum + s.averageMarks, 0) / subjectStats.length
    : 0;
  const overallPassRate = subjectStats.length > 0
    ? subjectStats.reduce((sum, s) => sum + s.passRate, 0) / subjectStats.length
    : 0;

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "#f9fafb" }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          style={{ width: "48px", height: "48px", border: "4px solid #f3f4f6", borderTopColor: "#800020", borderRadius: "50%" }}
        />
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f9fafb" }}>
      <Header
        title={isAdmin ? "All Subjects" : "My Subjects"}
        subtitle={isAdmin ? "Manage all subjects in the system" : `You are assigned to ${subjects.length} subject${subjects.length !== 1 ? "s" : ""}`}
      />

      <div style={{ padding: "24px 32px", maxWidth: "1600px", margin: "0 auto" }}>
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            borderRadius: "20px",
            background: "linear-gradient(135deg, #800020 0%, #a91d4a 50%, #c73e67 100%)",
            padding: "32px",
            marginBottom: "24px",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div style={{ position: "absolute", right: "-30px", top: "-30px", width: "150px", height: "150px", borderRadius: "50%", background: "rgba(255,255,255,0.1)" }} />
          <div style={{ position: "absolute", right: "100px", bottom: "-20px", width: "80px", height: "80px", borderRadius: "50%", background: "rgba(255,255,255,0.05)" }} />

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative", zIndex: 1 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
                <GraduationCap style={{ width: "28px", height: "28px", color: "#ffffff" }} />
                <h2 style={{ fontSize: "28px", fontWeight: 700, color: "#ffffff" }}>
                  {isAdmin ? "Subject Management" : "My Teaching Subjects"}
                </h2>
              </div>
              <p style={{ fontSize: "16px", color: "rgba(255,255,255,0.8)", maxWidth: "500px" }}>
                {isAdmin
                  ? "Overview of all subjects and their performance metrics"
                  : "Track performance and manage students in your assigned subjects"}
              </p>
            </div>

            <div style={{ display: "flex", gap: "24px" }}>
              <div style={{ textAlign: "center" }}>
                <p style={{ fontSize: "42px", fontWeight: 700, color: "#ffffff" }}>{subjects.length}</p>
                <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.7)" }}>Subjects</p>
              </div>
              <div style={{ width: "1px", backgroundColor: "rgba(255,255,255,0.2)" }} />
              <div style={{ textAlign: "center" }}>
                <p style={{ fontSize: "42px", fontWeight: 700, color: "#ffffff" }}>{overallAverage.toFixed(1)}%</p>
                <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.7)" }}>Avg Score</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats Row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "20px", marginBottom: "24px" }}>
          <StatCard title="Total Subjects" value={subjects.length} icon={BookOpen} color="maroon" delay={0} />
          <StatCard title="Total Students" value={totalStudents} icon={Users} color="blue" delay={0.1} />
          <StatCard title="Average Score" value={`${overallAverage.toFixed(1)}%`} icon={BarChart3} color="green" delay={0.2} />
          <StatCard title="Pass Rate" value={`${overallPassRate.toFixed(1)}%`} icon={Target} color="amber" delay={0.3} />
        </div>

        {/* Subjects Grid */}
        {subjects.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "60px 40px",
              textAlign: "center",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              border: "1px solid #f3f4f6",
            }}
          >
            <div
              style={{
                width: "80px",
                height: "80px",
                borderRadius: "50%",
                backgroundColor: "#fdf2f4",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 20px",
              }}
            >
              <BookOpen style={{ width: "40px", height: "40px", color: "#800020" }} />
            </div>
            <h3 style={{ fontSize: "20px", fontWeight: 600, color: "#111827", marginBottom: "8px" }}>
              No Subjects Assigned
            </h3>
            <p style={{ fontSize: "15px", color: "#6b7280" }}>
              {isAdmin
                ? "No subjects have been created yet. Add subjects to get started."
                : "You haven't been assigned to any subjects yet. Contact your administrator."}
            </p>
          </motion.div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "24px" }}>
            {subjects.map((subject, index) => {
              const stats = subjectStats.find((s) => s.subjectId === subject.id);
              return <SubjectCard key={subject.id} subject={subject} stats={stats} index={index} />;
            })}
          </div>
        )}

        {/* Quick Actions for Staff */}
        {!isAdmin && subjects.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            style={{
              marginTop: "24px",
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "24px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              border: "1px solid #f3f4f6",
            }}
          >
            <h3 style={{ fontSize: "18px", fontWeight: 600, color: "#111827", marginBottom: "20px" }}>
              Quick Actions
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px" }}>
              <Link href="/dashboard/students" style={{ textDecoration: "none" }}>
                <div
                  style={{
                    padding: "20px",
                    borderRadius: "12px",
                    backgroundColor: "#fdf2f4",
                    border: "1px solid rgba(128,0,32,0.1)",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#800020";
                    const icon = e.currentTarget.querySelector("svg");
                    const text = e.currentTarget.querySelector("span");
                    if (icon) (icon as unknown as HTMLElement).style.color = "#ffffff";
                    if (text) (text as HTMLElement).style.color = "#ffffff";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#fdf2f4";
                    const icon = e.currentTarget.querySelector("svg");
                    const text = e.currentTarget.querySelector("span");
                    if (icon) (icon as unknown as HTMLElement).style.color = "#800020";
                    if (text) (text as HTMLElement).style.color = "#374151";
                  }}
                >
                  <Users style={{ width: "24px", height: "24px", color: "#800020", marginBottom: "12px" }} />
                  <span style={{ fontSize: "15px", fontWeight: 500, color: "#374151", display: "block" }}>
                    View My Students
                  </span>
                </div>
              </Link>
              <Link href="/dashboard/performance" style={{ textDecoration: "none" }}>
                <div
                  style={{
                    padding: "20px",
                    borderRadius: "12px",
                    backgroundColor: "#ecfdf5",
                    border: "1px solid rgba(5,150,105,0.1)",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#059669";
                    const icon = e.currentTarget.querySelector("svg");
                    const text = e.currentTarget.querySelector("span");
                    if (icon) (icon as unknown as HTMLElement).style.color = "#ffffff";
                    if (text) (text as HTMLElement).style.color = "#ffffff";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#ecfdf5";
                    const icon = e.currentTarget.querySelector("svg");
                    const text = e.currentTarget.querySelector("span");
                    if (icon) (icon as unknown as HTMLElement).style.color = "#059669";
                    if (text) (text as HTMLElement).style.color = "#374151";
                  }}
                >
                  <BarChart3 style={{ width: "24px", height: "24px", color: "#059669", marginBottom: "12px" }} />
                  <span style={{ fontSize: "15px", fontWeight: 500, color: "#374151", display: "block" }}>
                    View Performance
                  </span>
                </div>
              </Link>
              <Link href="/dashboard/reports" style={{ textDecoration: "none" }}>
                <div
                  style={{
                    padding: "20px",
                    borderRadius: "12px",
                    backgroundColor: "#eff6ff",
                    border: "1px solid rgba(37,99,235,0.1)",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#2563eb";
                    const icon = e.currentTarget.querySelector("svg");
                    const text = e.currentTarget.querySelector("span");
                    if (icon) (icon as unknown as HTMLElement).style.color = "#ffffff";
                    if (text) (text as HTMLElement).style.color = "#ffffff";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#eff6ff";
                    const icon = e.currentTarget.querySelector("svg");
                    const text = e.currentTarget.querySelector("span");
                    if (icon) (icon as unknown as HTMLElement).style.color = "#2563eb";
                    if (text) (text as HTMLElement).style.color = "#374151";
                  }}
                >
                  <FileText style={{ width: "24px", height: "24px", color: "#2563eb", marginBottom: "12px" }} />
                  <span style={{ fontSize: "15px", fontWeight: 500, color: "#374151", display: "block" }}>
                    Generate Reports
                  </span>
                </div>
              </Link>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
