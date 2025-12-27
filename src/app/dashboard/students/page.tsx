"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useSession } from "next-auth/react";
import Link from "next/link";
import {
  Search,
  Download,
  UserPlus,
  Users,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  TrendingUp,
  TrendingDown,
  Minus,
  GraduationCap,
  Filter,
  X,
  BookOpen,
} from "lucide-react";
import { Header } from "@/components/dashboard/Header";
import { generateExcel } from "@/lib/reports";

interface Student {
  id: string;
  rollNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  class: {
    id: string;
    name: string;
    section: string;
  };
  averageMarks: number;
  attendancePercentage: number;
  pendingAssignments: number;
  trend: "up" | "down" | "stable";
}

interface ClassOption {
  id: string;
  name: string;
  section: string;
}

interface SubjectOption {
  id: string;
  name: string;
  code: string;
}

// Grade calculation helper
function getGrade(marks: number): { grade: string; color: string; bg: string } {
  if (marks >= 90) return { grade: "A+", color: "#059669", bg: "#ecfdf5" };
  if (marks >= 80) return { grade: "A", color: "#059669", bg: "#ecfdf5" };
  if (marks >= 70) return { grade: "B+", color: "#0284c7", bg: "#f0f9ff" };
  if (marks >= 60) return { grade: "B", color: "#0284c7", bg: "#f0f9ff" };
  if (marks >= 50) return { grade: "C", color: "#d97706", bg: "#fffbeb" };
  if (marks >= 40) return { grade: "D", color: "#ea580c", bg: "#fff7ed" };
  return { grade: "F", color: "#dc2626", bg: "#fef2f2" };
}

// Student Card Component
function StudentCard({ student, index }: { student: Student; index: number }) {
  const { grade, color, bg } = getGrade(student.averageMarks);
  const attendanceColor =
    student.attendancePercentage >= 75
      ? "#059669"
      : student.attendancePercentage >= 60
        ? "#d97706"
        : "#dc2626";

  return (
    <Link
      href={`/dashboard/students/${student.id}`}
      style={{ textDecoration: "none" }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: index * 0.05 }}
        style={{
          backgroundColor: "#ffffff",
          borderRadius: "16px",
          padding: "24px",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          border: "1px solid #f3f4f6",
          cursor: "pointer",
          transition: "all 0.2s ease",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "translateY(-4px)";
          e.currentTarget.style.boxShadow = "0 12px 24px rgba(128,0,32,0.15)";
          e.currentTarget.style.borderColor = "rgba(128,0,32,0.2)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "translateY(0)";
          e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
          e.currentTarget.style.borderColor = "#f3f4f6";
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            marginBottom: "20px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "52px",
                height: "52px",
                borderRadius: "14px",
                background: "linear-gradient(135deg, #800020 0%, #a91d4a 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ffffff",
                fontWeight: 700,
                fontSize: "18px",
                boxShadow: "0 4px 12px rgba(128,0,32,0.3)",
              }}
            >
              {student.firstName[0]}
              {student.lastName[0]}
            </div>
            <div>
              <h3
                style={{
                  fontSize: "16px",
                  fontWeight: 600,
                  color: "#111827",
                  marginBottom: "2px",
                }}
              >
                {student.firstName} {student.lastName}
              </h3>
              <p style={{ fontSize: "13px", color: "#6b7280" }}>
                {student.rollNumber}
              </p>
            </div>
          </div>
          <span
            style={{
              fontSize: "12px",
              fontWeight: 600,
              color: "#800020",
              backgroundColor: "#fdf2f4",
              padding: "6px 12px",
              borderRadius: "20px",
            }}
          >
            {student.class.name} {student.class.section}
          </span>
        </div>

        {/* Stats Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "12px",
            marginBottom: "16px",
          }}
        >
          <div
            style={{
              padding: "14px",
              borderRadius: "12px",
              backgroundColor: bg,
              border: `1px solid ${color}20`,
            }}
          >
            <p
              style={{
                fontSize: "11px",
                fontWeight: 500,
                color: "#6b7280",
                marginBottom: "6px",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}
            >
              Performance
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "24px", fontWeight: 700, color }}>
                {grade}
              </span>
              <span style={{ fontSize: "13px", color: "#6b7280" }}>
                ({student.averageMarks.toFixed(1)}%)
              </span>
              {student.trend === "up" && (
                <TrendingUp
                  style={{ width: "16px", height: "16px", color: "#059669" }}
                />
              )}
              {student.trend === "down" && (
                <TrendingDown
                  style={{ width: "16px", height: "16px", color: "#dc2626" }}
                />
              )}
              {student.trend === "stable" && (
                <Minus
                  style={{ width: "16px", height: "16px", color: "#6b7280" }}
                />
              )}
            </div>
          </div>
          <div
            style={{
              padding: "14px",
              borderRadius: "12px",
              backgroundColor:
                student.attendancePercentage >= 75
                  ? "#ecfdf5"
                  : student.attendancePercentage >= 60
                    ? "#fffbeb"
                    : "#fef2f2",
              border: `1px solid ${attendanceColor}20`,
            }}
          >
            <p
              style={{
                fontSize: "11px",
                fontWeight: 500,
                color: "#6b7280",
                marginBottom: "6px",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}
            >
              Attendance
            </p>
            <span
              style={{
                fontSize: "24px",
                fontWeight: 700,
                color: attendanceColor,
              }}
            >
              {student.attendancePercentage.toFixed(0)}%
            </span>
          </div>
        </div>

        {/* Contact Info */}
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <Mail style={{ width: "14px", height: "14px", color: "#9ca3af" }} />
            <span
              style={{
                fontSize: "13px",
                color: "#6b7280",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {student.email}
            </span>
          </div>
          {student.phone && (
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <Phone
                style={{ width: "14px", height: "14px", color: "#9ca3af" }}
              />
              <span style={{ fontSize: "13px", color: "#6b7280" }}>
                {student.phone}
              </span>
            </div>
          )}
        </div>

        {/* Pending Assignments Badge */}
        {student.pendingAssignments > 0 && (
          <div
            style={{
              marginTop: "16px",
              paddingTop: "16px",
              borderTop: "1px solid #f3f4f6",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <span style={{ fontSize: "12px", color: "#6b7280" }}>
              Pending Assignments
            </span>
            <span
              style={{
                fontSize: "12px",
                fontWeight: 600,
                color: "#dc2626",
                backgroundColor: "#fef2f2",
                padding: "4px 10px",
                borderRadius: "12px",
              }}
            >
              {student.pendingAssignments}
            </span>
          </div>
        )}
      </motion.div>
    </Link>
  );
}

// Skeleton Card
function SkeletonCard() {
  return (
    <div
      style={{
        backgroundColor: "#ffffff",
        borderRadius: "16px",
        padding: "24px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
        border: "1px solid #f3f4f6",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "14px",
          marginBottom: "20px",
        }}
      >
        <div
          style={{
            width: "52px",
            height: "52px",
            borderRadius: "14px",
            backgroundColor: "#e5e7eb",
            animation: "pulse 2s infinite",
          }}
        />
        <div style={{ flex: 1 }}>
          <div
            style={{
              width: "70%",
              height: "16px",
              backgroundColor: "#e5e7eb",
              borderRadius: "4px",
              marginBottom: "8px",
              animation: "pulse 2s infinite",
            }}
          />
          <div
            style={{
              width: "40%",
              height: "12px",
              backgroundColor: "#e5e7eb",
              borderRadius: "4px",
              animation: "pulse 2s infinite",
            }}
          />
        </div>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "12px",
          marginBottom: "16px",
        }}
      >
        <div
          style={{
            height: "80px",
            backgroundColor: "#f3f4f6",
            borderRadius: "12px",
            animation: "pulse 2s infinite",
          }}
        />
        <div
          style={{
            height: "80px",
            backgroundColor: "#f3f4f6",
            borderRadius: "12px",
            animation: "pulse 2s infinite",
          }}
        />
      </div>
      <div
        style={{
          width: "100%",
          height: "14px",
          backgroundColor: "#e5e7eb",
          borderRadius: "4px",
          animation: "pulse 2s infinite",
        }}
      />
    </div>
  );
}

export default function StudentsPage() {
  const { data: session } = useSession();
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalStudents, setTotalStudents] = useState(0);

  const isAdmin = session?.user?.role === "ADMIN";
  const userSubjects: SubjectOption[] = session?.user?.subjects || [];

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

  useEffect(() => {
    async function fetchStudents() {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: "12",
        });
        if (search) params.append("search", search);
        if (selectedClass) params.append("classId", selectedClass);
        if (selectedSubject) params.append("subjectId", selectedSubject);

        const res = await fetch(`/api/students?${params}`);
        if (res.ok) {
          const data = await res.json();
          setStudents(data.students);
          setTotalPages(data.pagination.totalPages);
          setTotalStudents(data.pagination.total);
        }
      } catch (error) {
        console.error("Error fetching students:", error);
      } finally {
        setLoading(false);
      }
    }

    const debounce = setTimeout(fetchStudents, 300);
    return () => clearTimeout(debounce);
  }, [search, selectedClass, selectedSubject, page]);

  const handleExport = () => {
    const exportData = students.map((s) => ({
      "Roll Number": s.rollNumber,
      "First Name": s.firstName,
      "Last Name": s.lastName,
      Email: s.email,
      Phone: s.phone || "-",
      Class: `${s.class.name} ${s.class.section}`,
      "Average Marks": `${s.averageMarks.toFixed(1)}%`,
      Attendance: `${s.attendancePercentage.toFixed(1)}%`,
      "Pending Assignments": s.pendingAssignments,
    }));
    generateExcel(exportData, "students_list");
  };

  const clearFilters = () => {
    setSearch("");
    setSelectedClass("");
    setSelectedSubject("");
    setPage(1);
  };

  const hasActiveFilters = search || selectedClass || selectedSubject;

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f9fafb" }}>
      <Header
        title={isAdmin ? "All Students" : "My Students"}
        subtitle={isAdmin ? "Manage and track student performance" : `Students in your assigned subjects`}
      />

      <div
        style={{ padding: "24px 32px", maxWidth: "1600px", margin: "0 auto" }}
      >
        {/* Staff Subject Info Banner */}
        {!isAdmin && userSubjects.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              background: "linear-gradient(135deg, #800020 0%, #a91d4a 100%)",
              borderRadius: "16px",
              padding: "20px 24px",
              marginBottom: "24px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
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
              <div>
                <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.8)", marginBottom: "4px" }}>
                  Your Assigned Subjects
                </p>
                <p style={{ fontSize: "16px", fontWeight: 600, color: "#ffffff" }}>
                  {userSubjects.map((s) => s.name).join(", ")}
                </p>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span
                style={{
                  padding: "8px 16px",
                  borderRadius: "20px",
                  backgroundColor: "rgba(255,255,255,0.2)",
                  fontSize: "14px",
                  fontWeight: 600,
                  color: "#ffffff",
                }}
              >
                {userSubjects.length} Subject{userSubjects.length !== 1 ? "s" : ""}
              </span>
            </div>
          </motion.div>
        )}

        {/* Stats Summary */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "16px",
            marginBottom: "24px",
          }}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              padding: "20px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              border: "1px solid #f3f4f6",
              display: "flex",
              alignItems: "center",
              gap: "16px",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                backgroundColor: "#fdf2f4",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Users
                style={{ width: "24px", height: "24px", color: "#800020" }}
              />
            </div>
            <div>
              <p
                style={{
                  fontSize: "13px",
                  color: "#6b7280",
                  marginBottom: "2px",
                }}
              >
                Total Students
              </p>
              <p
                style={{ fontSize: "24px", fontWeight: 700, color: "#111827" }}
              >
                {totalStudents}
              </p>
            </div>
          </div>
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              padding: "20px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              border: "1px solid #f3f4f6",
              display: "flex",
              alignItems: "center",
              gap: "16px",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                backgroundColor: "#ecfdf5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <TrendingUp
                style={{ width: "24px", height: "24px", color: "#059669" }}
              />
            </div>
            <div>
              <p
                style={{
                  fontSize: "13px",
                  color: "#6b7280",
                  marginBottom: "2px",
                }}
              >
                Above 75%
              </p>
              <p
                style={{ fontSize: "24px", fontWeight: 700, color: "#111827" }}
              >
                {students.filter((s) => s.averageMarks >= 75).length}
              </p>
            </div>
          </div>
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              padding: "20px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              border: "1px solid #f3f4f6",
              display: "flex",
              alignItems: "center",
              gap: "16px",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                backgroundColor: "#fffbeb",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <GraduationCap
                style={{ width: "24px", height: "24px", color: "#d97706" }}
              />
            </div>
            <div>
              <p
                style={{
                  fontSize: "13px",
                  color: "#6b7280",
                  marginBottom: "2px",
                }}
              >
                Classes
              </p>
              <p
                style={{ fontSize: "24px", fontWeight: 700, color: "#111827" }}
              >
                {classes.length}
              </p>
            </div>
          </div>
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              padding: "20px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              border: "1px solid #f3f4f6",
              display: "flex",
              alignItems: "center",
              gap: "16px",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                backgroundColor: "#fef2f2",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Filter
                style={{ width: "24px", height: "24px", color: "#dc2626" }}
              />
            </div>
            <div>
              <p
                style={{
                  fontSize: "13px",
                  color: "#6b7280",
                  marginBottom: "2px",
                }}
              >
                Current View
              </p>
              <p
                style={{ fontSize: "24px", fontWeight: 700, color: "#111827" }}
              >
                {students.length}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Filters Section */}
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
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
              flexWrap: "wrap",
            }}
          >
            {/* Search Input */}
            <div style={{ flex: 1, minWidth: "280px", position: "relative" }}>
              <Search
                style={{
                  position: "absolute",
                  left: "14px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: "18px",
                  height: "18px",
                  color: "#9ca3af",
                }}
              />
              <input
                type="text"
                placeholder="Search by name, roll number, or email..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                style={{
                  width: "100%",
                  padding: "12px 14px 12px 44px",
                  fontSize: "14px",
                  border: "1px solid #e5e7eb",
                  borderRadius: "10px",
                  outline: "none",
                  backgroundColor: "#f9fafb",
                  transition: "all 0.2s",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#800020";
                  e.target.style.backgroundColor = "#ffffff";
                  e.target.style.boxShadow = "0 0 0 3px rgba(128,0,32,0.1)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#e5e7eb";
                  e.target.style.backgroundColor = "#f9fafb";
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>

            {/* Class Filter */}
            <select
              value={selectedClass}
              onChange={(e) => {
                setSelectedClass(e.target.value);
                setPage(1);
              }}
              style={{
                padding: "12px 16px",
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

            {/* Subject Filter - Only for Staff */}
            {!isAdmin && userSubjects.length > 0 && (
              <select
                value={selectedSubject}
                onChange={(e) => {
                  setSelectedSubject(e.target.value);
                  setPage(1);
                }}
                style={{
                  padding: "12px 16px",
                  fontSize: "14px",
                  border: "1px solid #e5e7eb",
                  borderRadius: "10px",
                  outline: "none",
                  backgroundColor: "#f9fafb",
                  cursor: "pointer",
                  minWidth: "180px",
                }}
              >
                <option value="">All My Subjects</option>
                {userSubjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
            )}

            {/* Clear Filters */}
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "12px 16px",
                  fontSize: "14px",
                  fontWeight: 500,
                  color: "#6b7280",
                  backgroundColor: "#f3f4f6",
                  border: "none",
                  borderRadius: "10px",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#e5e7eb";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "#f3f4f6";
                }}
              >
                <X style={{ width: "16px", height: "16px" }} />
                Clear
              </button>
            )}

            <div style={{ flex: 1 }} />

            {/* Action Buttons */}
            {isAdmin && (
              <Link
                href="/dashboard/students/add"
                style={{ textDecoration: "none" }}
              >
                <button
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "12px 20px",
                    fontSize: "14px",
                    fontWeight: 600,
                    color: "#ffffff",
                    backgroundColor: "#800020",
                    border: "none",
                    borderRadius: "10px",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    boxShadow: "0 4px 12px rgba(128,0,32,0.3)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#a91d4a";
                    e.currentTarget.style.transform = "translateY(-1px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#800020";
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  <UserPlus style={{ width: "18px", height: "18px" }} />
                  Add Student
                </button>
              </Link>
            )}

            <button
              onClick={handleExport}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "12px 20px",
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
              Export
            </button>
          </div>
        </motion.div>

        {/* Students Grid */}
        {loading ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "20px",
            }}
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : students.length === 0 ? (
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
                backgroundColor: "#f3f4f6",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 20px",
              }}
            >
              <Users
                style={{ width: "40px", height: "40px", color: "#9ca3af" }}
              />
            </div>
            <h3
              style={{
                fontSize: "20px",
                fontWeight: 600,
                color: "#111827",
                marginBottom: "8px",
              }}
            >
              No students found
            </h3>
            <p
              style={{
                fontSize: "15px",
                color: "#6b7280",
                marginBottom: "24px",
              }}
            >
              Try adjusting your search or filter criteria
            </p>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                style={{
                  padding: "12px 24px",
                  fontSize: "14px",
                  fontWeight: 600,
                  color: "#ffffff",
                  backgroundColor: "#800020",
                  border: "none",
                  borderRadius: "10px",
                  cursor: "pointer",
                }}
              >
                Clear Filters
              </button>
            )}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "20px",
            }}
          >
            {students.map((student, index) => (
              <StudentCard key={student.id} student={student} index={index} />
            ))}
          </motion.div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              marginTop: "32px",
            }}
          >
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "10px 16px",
                fontSize: "14px",
                fontWeight: 500,
                color: page === 1 ? "#9ca3af" : "#374151",
                backgroundColor: "#ffffff",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
                cursor: page === 1 ? "not-allowed" : "pointer",
                opacity: page === 1 ? 0.6 : 1,
              }}
            >
              <ChevronLeft style={{ width: "18px", height: "18px" }} />
              Previous
            </button>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                margin: "0 8px",
              }}
            >
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (page <= 3) {
                  pageNum = i + 1;
                } else if (page >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = page - 2 + i;
                }
                return (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    style={{
                      width: "40px",
                      height: "40px",
                      fontSize: "14px",
                      fontWeight: page === pageNum ? 600 : 500,
                      color: page === pageNum ? "#ffffff" : "#374151",
                      backgroundColor: page === pageNum ? "#800020" : "#ffffff",
                      border: page === pageNum ? "none" : "1px solid #e5e7eb",
                      borderRadius: "8px",
                      cursor: "pointer",
                    }}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "10px 16px",
                fontSize: "14px",
                fontWeight: 500,
                color: page === totalPages ? "#9ca3af" : "#374151",
                backgroundColor: "#ffffff",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
                cursor: page === totalPages ? "not-allowed" : "pointer",
                opacity: page === totalPages ? 0.6 : 1,
              }}
            >
              Next
              <ChevronRight style={{ width: "18px", height: "18px" }} />
            </button>
          </motion.div>
        )}

        {/* Results info */}
        {!loading && students.length > 0 && (
          <p
            style={{
              textAlign: "center",
              fontSize: "13px",
              color: "#6b7280",
              marginTop: "16px",
            }}
          >
            Showing {(page - 1) * 12 + 1} - {Math.min(page * 12, totalStudents)}{" "}
            of {totalStudents} students
          </p>
        )}
      </div>

      {/* CSS for pulse animation */}
      <style jsx global>{`
        @keyframes pulse {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
      `}</style>
    </div>
  );
}
