"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  FileText,
  Download,
  FileSpreadsheet,
  Users,
  Calendar,
  BarChart3,
  Filter,
  Clock,
  CheckCircle,
  Loader2,
  FileDown,
  Info,
  ChevronRight,
  Sparkles,
  File,
} from "lucide-react";
import { Header } from "@/components/dashboard/Header";
import { generateClassPDF, generateExcel } from "@/lib/reports";

interface ClassOption {
  id: string;
  name: string;
  section: string;
  studentCount: number;
}

// Report Card Component
function ReportCard({
  title,
  description,
  icon: Icon,
  gradient,
  format,
  onGenerate,
  isGenerating,
  disabled,
  delay,
}: {
  title: string;
  description: string;
  icon: React.ComponentType<{ style?: React.CSSProperties }>;
  gradient: string;
  format: "Excel" | "PDF";
  onGenerate: () => void;
  isGenerating: boolean;
  disabled?: boolean;
  delay: number;
}) {
  const formatConfig = {
    Excel: { icon: FileSpreadsheet, color: "#059669", bg: "#ecfdf5" },
    PDF: { icon: FileText, color: "#dc2626", bg: "#fef2f2" },
  };

  const config = formatConfig[format];
  const FormatIcon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      style={{
        backgroundColor: "#ffffff",
        borderRadius: "20px",
        overflow: "hidden",
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
        border: "1px solid #f3f4f6",
        transition: "all 0.3s ease",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.7 : 1,
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.transform = "translateY(-4px)";
          e.currentTarget.style.boxShadow = "0 12px 24px rgba(128,0,32,0.15)";
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
      }}
    >
      {/* Gradient Header */}
      <div
        style={{
          background: gradient,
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
            width: "100px",
            height: "100px",
            borderRadius: "50%",
            background: "rgba(255,255,255,0.1)",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: "40px",
            bottom: "-30px",
            width: "60px",
            height: "60px",
            borderRadius: "50%",
            background: "rgba(255,255,255,0.05)",
          }}
        />
        <div style={{ position: "relative", zIndex: 1 }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "14px",
              backgroundColor: "rgba(255,255,255,0.2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "16px",
            }}
          >
            <Icon style={{ width: "28px", height: "28px", color: "#ffffff" }} />
          </div>
          <h3
            style={{
              fontSize: "20px",
              fontWeight: 700,
              color: "#ffffff",
              marginBottom: "4px",
            }}
          >
            {title}
          </h3>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "4px 12px",
              borderRadius: "20px",
              backgroundColor: "rgba(255,255,255,0.2)",
              marginTop: "8px",
            }}
          >
            <FormatIcon
              style={{ width: "14px", height: "14px", color: "#ffffff" }}
            />
            <span
              style={{ fontSize: "12px", fontWeight: 600, color: "#ffffff" }}
            >
              {format} Format
            </span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: "24px" }}>
        <p
          style={{
            fontSize: "14px",
            color: "#6b7280",
            lineHeight: 1.6,
            marginBottom: "20px",
            minHeight: "42px",
          }}
        >
          {description}
        </p>

        <button
          onClick={onGenerate}
          disabled={disabled || isGenerating}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "10px",
            padding: "14px 24px",
            fontSize: "15px",
            fontWeight: 600,
            color: disabled ? "#9ca3af" : "#ffffff",
            background: disabled
              ? "#e5e7eb"
              : "linear-gradient(135deg, #800020 0%, #a91d4a 100%)",
            border: "none",
            borderRadius: "12px",
            cursor: disabled ? "not-allowed" : "pointer",
            transition: "all 0.2s",
            boxShadow: disabled ? "none" : "0 4px 12px rgba(128,0,32,0.3)",
          }}
          onMouseEnter={(e) => {
            if (!disabled && !isGenerating) {
              e.currentTarget.style.transform = "scale(1.02)";
              e.currentTarget.style.boxShadow = "0 6px 16px rgba(128,0,32,0.4)";
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "scale(1)";
            e.currentTarget.style.boxShadow = disabled
              ? "none"
              : "0 4px 12px rgba(128,0,32,0.3)";
          }}
        >
          {isGenerating ? (
            <>
              <Loader2
                style={{
                  width: "20px",
                  height: "20px",
                  animation: "spin 1s linear infinite",
                }}
              />
              Generating...
            </>
          ) : (
            <>
              <FileDown style={{ width: "20px", height: "20px" }} />
              Generate Report
            </>
          )}
        </button>

        {disabled && (
          <p
            style={{
              fontSize: "12px",
              color: "#9ca3af",
              textAlign: "center",
              marginTop: "10px",
            }}
          >
            Select a class to enable this report
          </p>
        )}
      </div>
    </motion.div>
  );
}

// Recent Report Item
function RecentReportItem({
  name,
  date,
  type,
}: {
  name: string;
  date: string;
  type: "Excel" | "PDF";
}) {
  const typeConfig = {
    Excel: { icon: FileSpreadsheet, color: "#059669", bg: "#ecfdf5" },
    PDF: { icon: FileText, color: "#dc2626", bg: "#fef2f2" },
  };

  const config = typeConfig[type];
  const Icon = config.icon;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "14px",
        padding: "14px 16px",
        backgroundColor: "#f9fafb",
        borderRadius: "12px",
        marginBottom: "10px",
      }}
    >
      <div
        style={{
          width: "40px",
          height: "40px",
          borderRadius: "10px",
          backgroundColor: config.bg,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon style={{ width: "20px", height: "20px", color: config.color }} />
      </div>
      <div style={{ flex: 1 }}>
        <p style={{ fontSize: "14px", fontWeight: 500, color: "#111827" }}>
          {name}
        </p>
        <p style={{ fontSize: "12px", color: "#9ca3af" }}>{date}</p>
      </div>
      <CheckCircle
        style={{ width: "18px", height: "18px", color: "#059669" }}
      />
    </div>
  );
}

export default function ReportsPage() {
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [generating, setGenerating] = useState<string | null>(null);
  const [recentReports, setRecentReports] = useState<
    Array<{ name: string; date: string; type: "Excel" | "PDF" }>
  >([]);

  useEffect(() => {
    async function fetchClasses() {
      try {
        const res = await fetch("/api/classes");
        if (res.ok) {
          const data = await res.json();
          setClasses(data.classes || []);
        }
      } catch (error) {
        console.error("Error fetching classes:", error);
      }
    }
    fetchClasses();
  }, []);

  const addRecentReport = (name: string, type: "Excel" | "PDF") => {
    const now = new Date();
    const date =
      now.toLocaleDateString() +
      " " +
      now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setRecentReports((prev) => [{ name, date, type }, ...prev.slice(0, 4)]);
  };

  const handleGenerateStudentReport = async () => {
    setGenerating("students");
    try {
      const params = new URLSearchParams();
      if (selectedClass) params.append("classId", selectedClass);

      const res = await fetch(`/api/students?${params}&limit=100`);
      if (res.ok) {
        const data = await res.json();
        const exportData = data.students.map((s: any) => ({
          "Roll Number": s.rollNumber,
          "First Name": s.firstName,
          "Last Name": s.lastName,
          Email: s.email,
          Class: `${s.class.name} ${s.class.section}`,
          "Average Marks": `${s.averageMarks.toFixed(1)}%`,
          Attendance: `${s.attendancePercentage.toFixed(1)}%`,
          "Pending Assignments": s.pendingAssignments,
        }));
        const className = selectedClass
          ? classes.find((c) => c.id === selectedClass)?.name || "All"
          : "All_Classes";
        generateExcel(exportData, `${className}_students_report`);
        addRecentReport(`${className} Students Report`, "Excel");
      }
    } catch (error) {
      console.error("Error generating report:", error);
    } finally {
      setGenerating(null);
    }
  };

  const handleGenerateAttendanceReport = async () => {
    setGenerating("attendance");
    try {
      const params = new URLSearchParams({ days: "30" });
      if (selectedClass) params.append("classId", selectedClass);

      const res = await fetch(`/api/attendance?${params}`);
      if (res.ok) {
        const data = await res.json();
        if (data.lowAttendanceStudents) {
          const exportData = data.lowAttendanceStudents.map((s: any) => ({
            "Roll Number": s.rollNumber,
            "Student Name": s.name,
            Class: s.class,
            "Attendance %": `${s.percentage.toFixed(1)}%`,
            Status: s.percentage < 60 ? "Critical" : "Warning",
          }));
          generateExcel(exportData, "low_attendance_report");
          addRecentReport("Low Attendance Report", "Excel");
        }
      }
    } catch (error) {
      console.error("Error generating report:", error);
    } finally {
      setGenerating(null);
    }
  };

  const handleGeneratePerformanceReport = async () => {
    setGenerating("performance");
    try {
      const params = new URLSearchParams();
      if (selectedClass) params.append("classId", selectedClass);

      const res = await fetch(`/api/performance?${params}`);
      if (res.ok) {
        const data = await res.json();
        if (data.topStudents) {
          const exportData = data.topStudents.map((s: any) => ({
            Rank: s.rank,
            "Student Name": s.name,
            Class: s.class,
            "Average Marks": `${s.averageMarks.toFixed(1)}%`,
          }));
          generateExcel(exportData, "performance_report");
          addRecentReport("Performance Report", "Excel");
        }
      }
    } catch (error) {
      console.error("Error generating report:", error);
    } finally {
      setGenerating(null);
    }
  };

  const handleGenerateClassPDF = async () => {
    if (!selectedClass) return;
    setGenerating("pdf");
    try {
      const res = await fetch(
        `/api/students?classId=${selectedClass}&limit=100`,
      );
      if (res.ok) {
        const data = await res.json();
        const classInfo = classes.find((c) => c.id === selectedClass);
        const className = classInfo
          ? `${classInfo.name} ${classInfo.section}`
          : "Class";
        generateClassPDF(className, data.students);
        addRecentReport(`${className} PDF Report`, "PDF");
      }
    } catch (error) {
      console.error("Error generating PDF:", error);
    } finally {
      setGenerating(null);
    }
  };

  const selectedClassInfo = classes.find((c) => c.id === selectedClass);

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f9fafb" }}>
      <Header
        title="Reports Center"
        subtitle="Generate and download comprehensive reports"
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
                <File
                  style={{ width: "28px", height: "28px", color: "#ffffff" }}
                />
                <h2
                  style={{
                    fontSize: "28px",
                    fontWeight: 700,
                    color: "#ffffff",
                  }}
                >
                  Report Generator
                </h2>
              </div>
              <p
                style={{
                  fontSize: "16px",
                  color: "rgba(255,255,255,0.8)",
                  maxWidth: "500px",
                }}
              >
                Create detailed reports for students, attendance, and
                performance analytics
              </p>
            </div>

            <div style={{ display: "flex", gap: "24px" }}>
              <div style={{ textAlign: "center" }}>
                <p
                  style={{
                    fontSize: "42px",
                    fontWeight: 700,
                    color: "#ffffff",
                  }}
                >
                  4
                </p>
                <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.7)" }}>
                  Report Types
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
                  {classes.length}
                </p>
                <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.7)" }}>
                  Classes
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Class Filter */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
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
              flexWrap: "wrap",
              gap: "20px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <div
                style={{ display: "flex", alignItems: "center", gap: "10px" }}
              >
                <Filter
                  style={{ width: "20px", height: "20px", color: "#6b7280" }}
                />
                <span
                  style={{
                    fontSize: "15px",
                    fontWeight: 600,
                    color: "#374151",
                  }}
                >
                  Filter Reports by Class:
                </span>
              </div>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                style={{
                  padding: "12px 20px",
                  fontSize: "14px",
                  border: "2px solid #e5e7eb",
                  borderRadius: "12px",
                  outline: "none",
                  backgroundColor: "#f9fafb",
                  cursor: "pointer",
                  minWidth: "250px",
                  fontWeight: 500,
                  transition: "all 0.2s",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#800020";
                  e.target.style.boxShadow = "0 0 0 3px rgba(128,0,32,0.1)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#e5e7eb";
                  e.target.style.boxShadow = "none";
                }}
              >
                <option value="">All Classes</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.section} ({c.studentCount} students)
                  </option>
                ))}
              </select>
            </div>

            {selectedClassInfo && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "10px 16px",
                  backgroundColor: "#fdf2f4",
                  borderRadius: "10px",
                }}
              >
                <Users
                  style={{ width: "18px", height: "18px", color: "#800020" }}
                />
                <span
                  style={{
                    fontSize: "14px",
                    fontWeight: 500,
                    color: "#800020",
                  }}
                >
                  {selectedClassInfo.studentCount} students in{" "}
                  {selectedClassInfo.name} {selectedClassInfo.section}
                </span>
              </div>
            )}
          </div>

          <p style={{ fontSize: "13px", color: "#9ca3af", marginTop: "12px" }}>
            Select a specific class to filter reports, or leave as "All Classes"
            for complete data across all students
          </p>
        </motion.div>

        {/* Main Content Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 320px",
            gap: "24px",
          }}
        >
          {/* Report Cards */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "20px",
            }}
          >
            <ReportCard
              title="Student List"
              description="Export complete student list with performance metrics, attendance summary, and contact details"
              icon={Users}
              gradient="linear-gradient(135deg, #800020 0%, #a91d4a 100%)"
              format="Excel"
              onGenerate={handleGenerateStudentReport}
              isGenerating={generating === "students"}
              delay={0.2}
            />
            <ReportCard
              title="Attendance Report"
              description="Students with attendance below 75% threshold requiring immediate intervention and follow-up"
              icon={Calendar}
              gradient="linear-gradient(135deg, #d97706 0%, #f59e0b 100%)"
              format="Excel"
              onGenerate={handleGenerateAttendanceReport}
              isGenerating={generating === "attendance"}
              delay={0.3}
            />
            <ReportCard
              title="Performance Report"
              description="Top performers ranked by average marks across all subjects with detailed statistics"
              icon={BarChart3}
              gradient="linear-gradient(135deg, #059669 0%, #10b981 100%)"
              format="Excel"
              onGenerate={handleGeneratePerformanceReport}
              isGenerating={generating === "performance"}
              delay={0.4}
            />
            <ReportCard
              title="Class PDF Report"
              description="Comprehensive printable class report with all student details, perfect for records"
              icon={FileText}
              gradient="linear-gradient(135deg, #9333ea 0%, #a855f7 100%)"
              format="PDF"
              onGenerate={handleGenerateClassPDF}
              isGenerating={generating === "pdf"}
              disabled={!selectedClass}
              delay={0.5}
            />
          </div>

          {/* Sidebar */}
          <div
            style={{ display: "flex", flexDirection: "column", gap: "20px" }}
          >
            {/* Recent Reports */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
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
                  padding: "18px 20px",
                  borderBottom: "1px solid #f3f4f6",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                <Clock
                  style={{ width: "18px", height: "18px", color: "#800020" }}
                />
                <h3
                  style={{
                    fontSize: "16px",
                    fontWeight: 600,
                    color: "#111827",
                  }}
                >
                  Recent Reports
                </h3>
              </div>
              <div style={{ padding: "16px" }}>
                {recentReports.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "24px 16px" }}>
                    <div
                      style={{
                        width: "48px",
                        height: "48px",
                        borderRadius: "50%",
                        backgroundColor: "#f3f4f6",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        margin: "0 auto 12px",
                      }}
                    >
                      <FileDown
                        style={{
                          width: "24px",
                          height: "24px",
                          color: "#9ca3af",
                        }}
                      />
                    </div>
                    <p style={{ fontSize: "14px", color: "#6b7280" }}>
                      No reports generated yet
                    </p>
                    <p
                      style={{
                        fontSize: "12px",
                        color: "#9ca3af",
                        marginTop: "4px",
                      }}
                    >
                      Generate your first report above
                    </p>
                  </div>
                ) : (
                  recentReports.map((report, index) => (
                    <RecentReportItem
                      key={index}
                      name={report.name}
                      date={report.date}
                      type={report.type}
                    />
                  ))
                )}
              </div>
            </motion.div>

            {/* Info Card */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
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
                  padding: "18px 20px",
                  borderBottom: "1px solid #f3f4f6",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                <Info
                  style={{ width: "18px", height: "18px", color: "#2563eb" }}
                />
                <h3
                  style={{
                    fontSize: "16px",
                    fontWeight: 600,
                    color: "#111827",
                  }}
                >
                  Report Info
                </h3>
              </div>
              <div style={{ padding: "16px" }}>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                  }}
                >
                  {[
                    "Excel reports open in Microsoft Excel, Google Sheets, or LibreOffice",
                    "PDF reports include formatted tables and are print-ready",
                    "All reports include generation timestamp",
                    "Large reports may take a few seconds",
                  ].map((item, index) => (
                    <div
                      key={index}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "10px",
                        fontSize: "13px",
                        color: "#6b7280",
                        lineHeight: 1.5,
                      }}
                    >
                      <ChevronRight
                        style={{
                          width: "16px",
                          height: "16px",
                          color: "#800020",
                          flexShrink: 0,
                          marginTop: "2px",
                        }}
                      />
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Pro Tip */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
              style={{
                background: "linear-gradient(135deg, #fdf2f4 0%, #fce7f3 100%)",
                borderRadius: "16px",
                padding: "20px",
                border: "1px solid rgba(128,0,32,0.1)",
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
                <Sparkles
                  style={{ width: "18px", height: "18px", color: "#800020" }}
                />
                <span
                  style={{
                    fontSize: "14px",
                    fontWeight: 600,
                    color: "#800020",
                  }}
                >
                  Pro Tip
                </span>
              </div>
              <p
                style={{ fontSize: "13px", color: "#6b7280", lineHeight: 1.6 }}
              >
                Select a specific class before generating the PDF report for a
                comprehensive, printable document perfect for parent-teacher
                meetings.
              </p>
            </motion.div>
          </div>
        </div>
      </div>

      {/* CSS for spin animation */}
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
    </div>
  );
}
