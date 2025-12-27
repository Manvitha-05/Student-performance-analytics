"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowLeft,
  Mail,
  Phone,
  Calendar,
  MapPin,
  User,
  Users,
  BookOpen,
  TrendingUp,
  TrendingDown,
  Minus,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Edit,
  Trash2,
  FileText,
  GraduationCap,
} from "lucide-react";
import { Header } from "@/components/dashboard/Header";
import { useSession } from "next-auth/react";

interface Student {
  id: string;
  rollNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  address?: string;
  guardianName?: string;
  guardianPhone?: string;
  class: {
    id: string;
    name: string;
    section: string;
  };
  marks: Array<{
    id: string;
    marksObtained: number;
    remarks?: string;
    exam: {
      id: string;
      name: string;
      maxMarks: number;
      date: string;
    };
    subject: {
      id: string;
      name: string;
      code: string;
    };
  }>;
  attendance: Array<{
    id: string;
    date: string;
    status: "PRESENT" | "ABSENT" | "LATE";
  }>;
  assignments: Array<{
    id: string;
    status: "PENDING" | "SUBMITTED" | "GRADED";
    submittedAt?: string;
    grade?: number;
    assignment: {
      id: string;
      title: string;
      dueDate: string;
      subject: {
        name: string;
      };
    };
  }>;
  alerts: Array<{
    id: string;
    type: string;
    title: string;
    message: string;
    createdAt: string;
  }>;
}

function getGrade(percentage: number): { grade: string; color: string; bg: string } {
  if (percentage >= 90) return { grade: "A+", color: "#059669", bg: "#ecfdf5" };
  if (percentage >= 80) return { grade: "A", color: "#059669", bg: "#ecfdf5" };
  if (percentage >= 70) return { grade: "B+", color: "#0284c7", bg: "#f0f9ff" };
  if (percentage >= 60) return { grade: "B", color: "#0284c7", bg: "#f0f9ff" };
  if (percentage >= 50) return { grade: "C", color: "#d97706", bg: "#fffbeb" };
  if (percentage >= 40) return { grade: "D", color: "#ea580c", bg: "#fff7ed" };
  return { grade: "F", color: "#dc2626", bg: "#fef2f2" };
}

export default function StudentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const isAdmin = session?.user?.role === "ADMIN";
  const studentId = params.id as string;

  useEffect(() => {
    async function fetchStudent() {
      try {
        const res = await fetch(`/api/students/${studentId}`);
        if (!res.ok) {
          if (res.status === 404) {
            setError("Student not found");
          } else {
            setError("Failed to load student");
          }
          return;
        }
        const data = await res.json();
        setStudent(data);
      } catch (err) {
        setError("Failed to load student");
      } finally {
        setLoading(false);
      }
    }

    if (studentId) {
      fetchStudent();
    }
  }, [studentId]);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this student? This action cannot be undone.")) {
      return;
    }

    setDeleting(true);
    try {
      const res = await fetch(`/api/students/${studentId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        router.push("/dashboard/students");
      } else {
        alert("Failed to delete student");
      }
    } catch (err) {
      alert("Failed to delete student");
    } finally {
      setDeleting(false);
    }
  };

  // Calculate statistics
  const calculateStats = () => {
    if (!student) return { avgMarks: 0, attendance: 0, trend: "stable" as const };

    const totalMarks = student.marks.reduce((sum, m) => sum + m.marksObtained, 0);
    const totalPossible = student.marks.reduce((sum, m) => sum + (m.exam.maxMarks || 100), 0);
    const avgMarks = totalPossible > 0 ? (totalMarks / totalPossible) * 100 : 0;

    const presentCount = student.attendance.filter((a) => a.status === "PRESENT").length;
    const lateCount = student.attendance.filter((a) => a.status === "LATE").length;
    const attendance = student.attendance.length > 0
      ? ((presentCount + lateCount) / student.attendance.length) * 100
      : 0;

    return { avgMarks, attendance, trend: "stable" as const };
  };

  const stats = calculateStats();

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", backgroundColor: "#f9fafb" }}>
        <Header title="Loading..." subtitle="Please wait" />
        <div style={{ padding: "32px", maxWidth: "1400px", margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "400px" }}>
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  border: "4px solid #e5e7eb",
                  borderTopColor: "#800020",
                  borderRadius: "50%",
                  animation: "spin 1s linear infinite",
                  margin: "0 auto 16px",
                }}
              />
              <p style={{ color: "#6b7280" }}>Loading student details...</p>
            </div>
          </div>
        </div>
        <style jsx global>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (error || !student) {
    return (
      <div style={{ minHeight: "100vh", backgroundColor: "#f9fafb" }}>
        <Header title="Error" subtitle="Something went wrong" />
        <div style={{ padding: "32px", maxWidth: "1400px", margin: "0 auto" }}>
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "60px",
              textAlign: "center",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            }}
          >
            <AlertTriangle style={{ width: "48px", height: "48px", color: "#dc2626", margin: "0 auto 16px" }} />
            <h2 style={{ fontSize: "20px", fontWeight: 600, color: "#111827", marginBottom: "8px" }}>
              {error || "Student not found"}
            </h2>
            <p style={{ color: "#6b7280", marginBottom: "24px" }}>
              The student you're looking for doesn't exist or you don't have permission to view it.
            </p>
            <Link href="/dashboard/students">
              <button
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "12px 24px",
                  backgroundColor: "#800020",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "10px",
                  fontSize: "14px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                <ArrowLeft style={{ width: "18px", height: "18px" }} />
                Back to Students
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { grade, color, bg } = getGrade(stats.avgMarks);

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f9fafb" }}>
      <Header
        title={`${student.firstName} ${student.lastName}`}
        subtitle={`${student.class.name} ${student.class.section} • ${student.rollNumber}`}
      />

      <div style={{ padding: "24px 32px", maxWidth: "1400px", margin: "0 auto" }}>
        {/* Back Button & Actions */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "24px",
          }}
        >
          <Link href="/dashboard/students" style={{ textDecoration: "none" }}>
            <button
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "10px 16px",
                backgroundColor: "#ffffff",
                color: "#374151",
                border: "1px solid #e5e7eb",
                borderRadius: "10px",
                fontSize: "14px",
                fontWeight: 500,
                cursor: "pointer",
              }}
            >
              <ArrowLeft style={{ width: "18px", height: "18px" }} />
              Back to Students
            </button>
          </Link>

          {isAdmin && (
            <div style={{ display: "flex", gap: "12px" }}>
              <button
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "10px 16px",
                  backgroundColor: "#ffffff",
                  color: "#374151",
                  border: "1px solid #e5e7eb",
                  borderRadius: "10px",
                  fontSize: "14px",
                  fontWeight: 500,
                  cursor: "pointer",
                }}
              >
                <Edit style={{ width: "16px", height: "16px" }} />
                Edit
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "10px 16px",
                  backgroundColor: "#fef2f2",
                  color: "#dc2626",
                  border: "1px solid #fecaca",
                  borderRadius: "10px",
                  fontSize: "14px",
                  fontWeight: 500,
                  cursor: deleting ? "not-allowed" : "pointer",
                  opacity: deleting ? 0.6 : 1,
                }}
              >
                <Trash2 style={{ width: "16px", height: "16px" }} />
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          )}
        </motion.div>

        {/* Main Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "24px" }}>
          {/* Left Column - Profile */}
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {/* Profile Card */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              style={{
                backgroundColor: "#ffffff",
                borderRadius: "16px",
                padding: "24px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                border: "1px solid #f3f4f6",
              }}
            >
              <div style={{ textAlign: "center", marginBottom: "24px" }}>
                <div
                  style={{
                    width: "80px",
                    height: "80px",
                    borderRadius: "20px",
                    background: "linear-gradient(135deg, #800020 0%, #a91d4a 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#ffffff",
                    fontWeight: 700,
                    fontSize: "28px",
                    margin: "0 auto 16px",
                    boxShadow: "0 8px 24px rgba(128,0,32,0.3)",
                  }}
                >
                  {student.firstName[0]}{student.lastName[0]}
                </div>
                <h2 style={{ fontSize: "20px", fontWeight: 600, color: "#111827", marginBottom: "4px" }}>
                  {student.firstName} {student.lastName}
                </h2>
                <p style={{ fontSize: "14px", color: "#6b7280" }}>{student.rollNumber}</p>
                <span
                  style={{
                    display: "inline-block",
                    marginTop: "12px",
                    padding: "6px 16px",
                    backgroundColor: "#fdf2f4",
                    color: "#800020",
                    borderRadius: "20px",
                    fontSize: "13px",
                    fontWeight: 600,
                  }}
                >
                  {student.class.name} {student.class.section}
                </span>
              </div>

              <div style={{ borderTop: "1px solid #f3f4f6", paddingTop: "20px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <Mail style={{ width: "18px", height: "18px", color: "#9ca3af" }} />
                    <span style={{ fontSize: "14px", color: "#374151" }}>{student.email}</span>
                  </div>
                  {student.phone && (
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <Phone style={{ width: "18px", height: "18px", color: "#9ca3af" }} />
                      <span style={{ fontSize: "14px", color: "#374151" }}>{student.phone}</span>
                    </div>
                  )}
                  {student.dateOfBirth && (
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <Calendar style={{ width: "18px", height: "18px", color: "#9ca3af" }} />
                      <span style={{ fontSize: "14px", color: "#374151" }}>
                        {new Date(student.dateOfBirth).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                  {student.gender && (
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <User style={{ width: "18px", height: "18px", color: "#9ca3af" }} />
                      <span style={{ fontSize: "14px", color: "#374151" }}>{student.gender}</span>
                    </div>
                  )}
                  {student.address && (
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
                      <MapPin style={{ width: "18px", height: "18px", color: "#9ca3af", flexShrink: 0, marginTop: "2px" }} />
                      <span style={{ fontSize: "14px", color: "#374151" }}>{student.address}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Guardian Info */}
              {(student.guardianName || student.guardianPhone) && (
                <div style={{ borderTop: "1px solid #f3f4f6", paddingTop: "20px", marginTop: "20px" }}>
                  <h4 style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", marginBottom: "14px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                    Guardian Information
                  </h4>
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    {student.guardianName && (
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <Users style={{ width: "18px", height: "18px", color: "#9ca3af" }} />
                        <span style={{ fontSize: "14px", color: "#374151" }}>{student.guardianName}</span>
                      </div>
                    )}
                    {student.guardianPhone && (
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <Phone style={{ width: "18px", height: "18px", color: "#9ca3af" }} />
                        <span style={{ fontSize: "14px", color: "#374151" }}>{student.guardianPhone}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </motion.div>

            {/* Quick Stats */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              style={{
                backgroundColor: "#ffffff",
                borderRadius: "16px",
                padding: "20px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                border: "1px solid #f3f4f6",
              }}
            >
              <h3 style={{ fontSize: "14px", fontWeight: 600, color: "#111827", marginBottom: "16px" }}>
                Performance Overview
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <div
                  style={{
                    padding: "16px",
                    borderRadius: "12px",
                    backgroundColor: bg,
                    border: `1px solid ${color}20`,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <span style={{ fontSize: "13px", color: "#6b7280" }}>Average Score</span>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ fontSize: "24px", fontWeight: 700, color }}>{grade}</span>
                      <span style={{ fontSize: "14px", color: "#6b7280" }}>({stats.avgMarks.toFixed(1)}%)</span>
                    </div>
                  </div>
                </div>
                <div
                  style={{
                    padding: "16px",
                    borderRadius: "12px",
                    backgroundColor: stats.attendance >= 75 ? "#ecfdf5" : stats.attendance >= 60 ? "#fffbeb" : "#fef2f2",
                    border: `1px solid ${stats.attendance >= 75 ? "#05966920" : stats.attendance >= 60 ? "#d9770620" : "#dc262620"}`,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <span style={{ fontSize: "13px", color: "#6b7280" }}>Attendance</span>
                    <span
                      style={{
                        fontSize: "24px",
                        fontWeight: 700,
                        color: stats.attendance >= 75 ? "#059669" : stats.attendance >= 60 ? "#d97706" : "#dc2626",
                      }}
                    >
                      {stats.attendance.toFixed(0)}%
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column - Details */}
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {/* Recent Marks */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              style={{
                backgroundColor: "#ffffff",
                borderRadius: "16px",
                padding: "24px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                border: "1px solid #f3f4f6",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
                <h3 style={{ fontSize: "16px", fontWeight: 600, color: "#111827", display: "flex", alignItems: "center", gap: "10px" }}>
                  <BookOpen style={{ width: "20px", height: "20px", color: "#800020" }} />
                  Recent Exam Results
                </h3>
                <span style={{ fontSize: "13px", color: "#6b7280" }}>{student.marks.length} exams</span>
              </div>

              {student.marks.length === 0 ? (
                <p style={{ color: "#6b7280", textAlign: "center", padding: "20px" }}>No exam results yet</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {student.marks.slice(0, 5).map((mark) => {
                    const maxMarks = mark.exam.maxMarks || 100;
                    const percentage = maxMarks > 0 ? (mark.marksObtained / maxMarks) * 100 : 0;
                    const { grade: markGrade, color: markColor } = getGrade(percentage);
                    return (
                      <div
                        key={mark.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "14px 16px",
                          backgroundColor: "#f9fafb",
                          borderRadius: "10px",
                        }}
                      >
                        <div>
                          <p style={{ fontSize: "14px", fontWeight: 500, color: "#111827" }}>{mark.subject.name}</p>
                          <p style={{ fontSize: "12px", color: "#6b7280" }}>{mark.exam.name} - {mark.subject.name}</p>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <p style={{ fontSize: "16px", fontWeight: 600, color: markColor }}>
                            {mark.marksObtained}/{maxMarks}
                          </p>
                          <p style={{ fontSize: "12px", color: "#6b7280" }}>{markGrade} ({percentage.toFixed(0)}%)</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>

            {/* Recent Attendance */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              style={{
                backgroundColor: "#ffffff",
                borderRadius: "16px",
                padding: "24px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                border: "1px solid #f3f4f6",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
                <h3 style={{ fontSize: "16px", fontWeight: 600, color: "#111827", display: "flex", alignItems: "center", gap: "10px" }}>
                  <Calendar style={{ width: "20px", height: "20px", color: "#800020" }} />
                  Recent Attendance
                </h3>
                <span style={{ fontSize: "13px", color: "#6b7280" }}>Last 30 days</span>
              </div>

              {student.attendance.length === 0 ? (
                <p style={{ color: "#6b7280", textAlign: "center", padding: "20px" }}>No attendance records</p>
              ) : (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {student.attendance.slice(0, 30).map((record) => (
                    <div
                      key={record.id}
                      title={`${new Date(record.date).toLocaleDateString()} - ${record.status}`}
                      style={{
                        width: "32px",
                        height: "32px",
                        borderRadius: "8px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor:
                          record.status === "PRESENT"
                            ? "#ecfdf5"
                            : record.status === "LATE"
                            ? "#fffbeb"
                            : "#fef2f2",
                        border: `1px solid ${
                          record.status === "PRESENT"
                            ? "#05966920"
                            : record.status === "LATE"
                            ? "#d9770620"
                            : "#dc262620"
                        }`,
                      }}
                    >
                      {record.status === "PRESENT" ? (
                        <CheckCircle style={{ width: "16px", height: "16px", color: "#059669" }} />
                      ) : record.status === "LATE" ? (
                        <Clock style={{ width: "16px", height: "16px", color: "#d97706" }} />
                      ) : (
                        <XCircle style={{ width: "16px", height: "16px", color: "#dc2626" }} />
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div style={{ display: "flex", gap: "16px", marginTop: "16px", paddingTop: "16px", borderTop: "1px solid #f3f4f6" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <div style={{ width: "12px", height: "12px", borderRadius: "4px", backgroundColor: "#ecfdf5", border: "1px solid #05966920" }} />
                  <span style={{ fontSize: "12px", color: "#6b7280" }}>Present</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <div style={{ width: "12px", height: "12px", borderRadius: "4px", backgroundColor: "#fffbeb", border: "1px solid #d9770620" }} />
                  <span style={{ fontSize: "12px", color: "#6b7280" }}>Late</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <div style={{ width: "12px", height: "12px", borderRadius: "4px", backgroundColor: "#fef2f2", border: "1px solid #dc262620" }} />
                  <span style={{ fontSize: "12px", color: "#6b7280" }}>Absent</span>
                </div>
              </div>
            </motion.div>

            {/* Assignments */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              style={{
                backgroundColor: "#ffffff",
                borderRadius: "16px",
                padding: "24px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                border: "1px solid #f3f4f6",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
                <h3 style={{ fontSize: "16px", fontWeight: 600, color: "#111827", display: "flex", alignItems: "center", gap: "10px" }}>
                  <FileText style={{ width: "20px", height: "20px", color: "#800020" }} />
                  Assignments
                </h3>
                <span style={{ fontSize: "13px", color: "#6b7280" }}>{student.assignments.length} total</span>
              </div>

              {student.assignments.length === 0 ? (
                <p style={{ color: "#6b7280", textAlign: "center", padding: "20px" }}>No assignments</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {student.assignments.slice(0, 5).map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "14px 16px",
                        backgroundColor: "#f9fafb",
                        borderRadius: "10px",
                      }}
                    >
                      <div>
                        <p style={{ fontSize: "14px", fontWeight: 500, color: "#111827" }}>{item.assignment.title}</p>
                        <p style={{ fontSize: "12px", color: "#6b7280" }}>{item.assignment.subject.name}</p>
                      </div>
                      <span
                        style={{
                          padding: "4px 12px",
                          borderRadius: "20px",
                          fontSize: "12px",
                          fontWeight: 500,
                          backgroundColor:
                            item.status === "GRADED"
                              ? "#ecfdf5"
                              : item.status === "SUBMITTED"
                              ? "#f0f9ff"
                              : "#fffbeb",
                          color:
                            item.status === "GRADED"
                              ? "#059669"
                              : item.status === "SUBMITTED"
                              ? "#0284c7"
                              : "#d97706",
                        }}
                      >
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
