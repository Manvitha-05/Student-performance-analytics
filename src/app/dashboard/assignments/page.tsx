"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react";
import {
  ClipboardList,
  Plus,
  Calendar,
  BookOpen,
  Users,
  CheckCircle,
  Clock,
  AlertCircle,
  Edit2,
  Trash2,
  X,
  Save,
  FileText,
  Award,
} from "lucide-react";
import { Header } from "@/components/dashboard/Header";

interface Subject {
  id: string;
  name: string;
  code: string;
  class: {
    id: string;
    name: string;
    section: string;
  };
}

interface Assignment {
  id: string;
  title: string;
  description: string | null;
  dueDate: string;
  maxMarks: number;
  subject: Subject;
  stats: {
    total: number;
    submitted: number;
    graded: number;
    pending: number;
  };
  createdAt: string;
}

interface Submission {
  id: string;
  status: "PENDING" | "SUBMITTED" | "LATE" | "GRADED";
  marksObtained: number | null;
  remarks: string | null;
  submittedAt: string | null;
  student: {
    id: string;
    rollNumber: string;
    firstName: string;
    lastName: string;
  };
}

export default function AssignmentsPage() {
  const { data: session } = useSession();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState("");

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showGradeModal, setShowGradeModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    dueDate: "",
    maxMarks: "100",
    subjectId: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch assignments
  useEffect(() => {
    fetchAssignments();
    fetchSubjects();
  }, [selectedSubject]);

  async function fetchAssignments() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedSubject) params.append("subjectId", selectedSubject);

      const res = await fetch(`/api/assignments?${params}`);
      if (res.ok) {
        const data = await res.json();
        setAssignments(data.assignments || []);
      }
    } catch (error) {
      console.error("Error fetching assignments:", error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchSubjects() {
    try {
      const res = await fetch("/api/subjects");
      if (res.ok) {
        const data = await res.json();
        setSubjects(data.subjects || []);
      }
    } catch (error) {
      console.error("Error fetching subjects:", error);
    }
  }

  async function fetchSubmissions(assignmentId: string) {
    setLoadingSubmissions(true);
    try {
      const res = await fetch(`/api/assignments/${assignmentId}`);
      if (res.ok) {
        const data = await res.json();
        setSubmissions(data.submissions || []);
      }
    } catch (error) {
      console.error("Error fetching submissions:", error);
    } finally {
      setLoadingSubmissions(false);
    }
  }

  async function handleCreateAssignment(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const res = await fetch("/api/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setSuccess("Assignment created successfully!");
        setShowCreateModal(false);
        setFormData({ title: "", description: "", dueDate: "", maxMarks: "100", subjectId: "" });
        fetchAssignments();
        setTimeout(() => setSuccess(""), 3000);
      } else {
        const data = await res.json();
        setError(data.error || "Failed to create assignment");
      }
    } catch (error) {
      setError("Failed to create assignment");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAssignment(id: string) {
    if (!confirm("Are you sure you want to delete this assignment?")) return;

    try {
      const res = await fetch(`/api/assignments/${id}`, { method: "DELETE" });
      if (res.ok) {
        setSuccess("Assignment deleted successfully!");
        fetchAssignments();
        setTimeout(() => setSuccess(""), 3000);
      }
    } catch (error) {
      setError("Failed to delete assignment");
    }
  }

  async function handleUpdateSubmission(submissionId: string, data: { status?: string; marksObtained?: number; remarks?: string }) {
    try {
      const res = await fetch("/api/assignments/submissions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId, ...data }),
      });

      if (res.ok) {
        // Update local state
        setSubmissions((prev) =>
          prev.map((s) =>
            s.id === submissionId ? { ...s, ...data } as Submission : s
          )
        );
      }
    } catch (error) {
      console.error("Error updating submission:", error);
    }
  }

  function openGradeModal(assignment: Assignment) {
    setSelectedAssignment(assignment);
    setShowGradeModal(true);
    fetchSubmissions(assignment.id);
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "GRADED": return { bg: "#ecfdf5", color: "#059669" };
      case "SUBMITTED": return { bg: "#eff6ff", color: "#2563eb" };
      case "LATE": return { bg: "#fef3c7", color: "#d97706" };
      default: return { bg: "#fef2f2", color: "#dc2626" };
    }
  };

  const isOverdue = (dueDate: string) => new Date(dueDate) < new Date();

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f9fafb" }}>
      <Header
        title="Assignments"
        subtitle="Create and manage assignments for your subjects"
      />

      <div style={{ padding: "24px 32px", maxWidth: "1400px", margin: "0 auto" }}>
        {/* Success/Error Messages */}
        <AnimatePresence>
          {success && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "16px 20px",
                backgroundColor: "#dcfce7",
                border: "1px solid #bbf7d0",
                borderRadius: "12px",
                marginBottom: "20px",
              }}
            >
              <CheckCircle style={{ width: "20px", height: "20px", color: "#16a34a" }} />
              <span style={{ color: "#16a34a", fontSize: "15px", fontWeight: 500 }}>{success}</span>
            </motion.div>
          )}
        </AnimatePresence>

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
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <ClipboardList style={{ width: "28px", height: "28px", color: "#ffffff" }} />
              <div>
                <h2 style={{ fontSize: "28px", fontWeight: 700, color: "#ffffff", margin: 0 }}>
                  Assignment Management
                </h2>
                <p style={{ fontSize: "16px", color: "rgba(255,255,255,0.8)", marginTop: "4px" }}>
                  Create assignments and grade student submissions
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "12px 24px",
                backgroundColor: "#ffffff",
                color: "#800020",
                border: "none",
                borderRadius: "12px",
                fontSize: "15px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <Plus style={{ width: "20px", height: "20px" }} />
              New Assignment
            </button>
          </div>
        </motion.div>

        {/* Filter */}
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
            gap: "16px",
          }}
        >
          <BookOpen style={{ width: "20px", height: "20px", color: "#6b7280" }} />
          <span style={{ fontSize: "14px", fontWeight: 500, color: "#374151" }}>Filter by Subject:</span>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            style={{
              padding: "10px 16px",
              fontSize: "14px",
              border: "2px solid #e5e7eb",
              borderRadius: "10px",
              outline: "none",
              minWidth: "250px",
              cursor: "pointer",
            }}
          >
            <option value="">All Subjects</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.code}) - {s.class.name} {s.class.section}
              </option>
            ))}
          </select>
          <span style={{ fontSize: "14px", color: "#6b7280", marginLeft: "auto" }}>
            {assignments.length} assignment{assignments.length !== 1 ? "s" : ""}
          </span>
        </motion.div>

        {/* Assignments Grid */}
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              style={{
                width: "40px",
                height: "40px",
                border: "4px solid #f3f4f6",
                borderTopColor: "#800020",
                borderRadius: "50%",
              }}
            />
          </div>
        ) : assignments.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "60px",
              textAlign: "center",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            }}
          >
            <ClipboardList style={{ width: "48px", height: "48px", color: "#d1d5db", margin: "0 auto 16px" }} />
            <h3 style={{ fontSize: "18px", fontWeight: 600, color: "#374151", marginBottom: "8px" }}>
              No Assignments Yet
            </h3>
            <p style={{ fontSize: "14px", color: "#6b7280", marginBottom: "20px" }}>
              Create your first assignment to get started
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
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
              <Plus style={{ width: "18px", height: "18px" }} />
              Create Assignment
            </button>
          </motion.div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))", gap: "20px" }}>
            {assignments.map((assignment, index) => (
              <motion.div
                key={assignment.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                style={{
                  backgroundColor: "#ffffff",
                  borderRadius: "16px",
                  overflow: "hidden",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                  border: "1px solid #f3f4f6",
                }}
              >
                {/* Header */}
                <div
                  style={{
                    padding: "20px",
                    borderBottom: "1px solid #f3f4f6",
                    background: isOverdue(assignment.dueDate) ? "#fef2f2" : "#fdf2f4",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ fontSize: "18px", fontWeight: 600, color: "#111827", marginBottom: "4px" }}>
                        {assignment.title}
                      </h3>
                      <p style={{ fontSize: "13px", color: "#6b7280" }}>
                        {assignment.subject.name} • {assignment.subject.class.name} {assignment.subject.class.section}
                      </p>
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        onClick={() => handleDeleteAssignment(assignment.id)}
                        style={{
                          padding: "8px",
                          backgroundColor: "#fef2f2",
                          border: "none",
                          borderRadius: "8px",
                          cursor: "pointer",
                        }}
                      >
                        <Trash2 style={{ width: "16px", height: "16px", color: "#dc2626" }} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div style={{ padding: "20px" }}>
                  {assignment.description && (
                    <p style={{ fontSize: "14px", color: "#6b7280", marginBottom: "16px", lineHeight: 1.5 }}>
                      {assignment.description}
                    </p>
                  )}

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <Calendar style={{ width: "16px", height: "16px", color: isOverdue(assignment.dueDate) ? "#dc2626" : "#6b7280" }} />
                      <span style={{ fontSize: "13px", color: isOverdue(assignment.dueDate) ? "#dc2626" : "#374151" }}>
                        Due: {new Date(assignment.dueDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <Award style={{ width: "16px", height: "16px", color: "#6b7280" }} />
                      <span style={{ fontSize: "13px", color: "#374151" }}>
                        Max: {assignment.maxMarks} marks
                      </span>
                    </div>
                  </div>

                  {/* Stats */}
                  <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
                    <div style={{ flex: 1, padding: "10px", backgroundColor: "#ecfdf5", borderRadius: "8px", textAlign: "center" }}>
                      <p style={{ fontSize: "18px", fontWeight: 700, color: "#059669" }}>{assignment.stats.graded}</p>
                      <p style={{ fontSize: "11px", color: "#059669" }}>Graded</p>
                    </div>
                    <div style={{ flex: 1, padding: "10px", backgroundColor: "#eff6ff", borderRadius: "8px", textAlign: "center" }}>
                      <p style={{ fontSize: "18px", fontWeight: 700, color: "#2563eb" }}>{assignment.stats.submitted}</p>
                      <p style={{ fontSize: "11px", color: "#2563eb" }}>Submitted</p>
                    </div>
                    <div style={{ flex: 1, padding: "10px", backgroundColor: "#fef2f2", borderRadius: "8px", textAlign: "center" }}>
                      <p style={{ fontSize: "18px", fontWeight: 700, color: "#dc2626" }}>{assignment.stats.pending}</p>
                      <p style={{ fontSize: "11px", color: "#dc2626" }}>Pending</p>
                    </div>
                  </div>

                  <button
                    onClick={() => openGradeModal(assignment)}
                    style={{
                      width: "100%",
                      padding: "12px",
                      backgroundColor: "#800020",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "10px",
                      fontSize: "14px",
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                    }}
                  >
                    <FileText style={{ width: "18px", height: "18px" }} />
                    View & Grade Submissions
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Create Assignment Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(0,0,0,0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 50,
              padding: "20px",
            }}
            onClick={() => setShowCreateModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                backgroundColor: "#ffffff",
                borderRadius: "20px",
                width: "100%",
                maxWidth: "500px",
                overflow: "hidden",
              }}
            >
              <div style={{ padding: "24px", borderBottom: "1px solid #f3f4f6", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#111827" }}>Create New Assignment</h2>
                <button onClick={() => setShowCreateModal(false)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                  <X style={{ width: "24px", height: "24px", color: "#6b7280" }} />
                </button>
              </div>

              <form onSubmit={handleCreateAssignment} style={{ padding: "24px" }}>
                {error && (
                  <div style={{ padding: "12px", backgroundColor: "#fef2f2", borderRadius: "8px", marginBottom: "16px" }}>
                    <p style={{ fontSize: "14px", color: "#dc2626" }}>{error}</p>
                  </div>
                )}

                <div style={{ marginBottom: "16px" }}>
                  <label style={{ display: "block", fontSize: "14px", fontWeight: 500, color: "#374151", marginBottom: "6px" }}>
                    Subject *
                  </label>
                  <select
                    required
                    value={formData.subjectId}
                    onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
                    style={{ width: "100%", padding: "12px", fontSize: "14px", border: "2px solid #e5e7eb", borderRadius: "10px", outline: "none" }}
                  >
                    <option value="">Select a subject</option>
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.code}) - {s.class.name} {s.class.section}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ marginBottom: "16px" }}>
                  <label style={{ display: "block", fontSize: "14px", fontWeight: 500, color: "#374151", marginBottom: "6px" }}>
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., Chapter 5 Assignment"
                    style={{ width: "100%", padding: "12px", fontSize: "14px", border: "2px solid #e5e7eb", borderRadius: "10px", outline: "none", boxSizing: "border-box" }}
                  />
                </div>

                <div style={{ marginBottom: "16px" }}>
                  <label style={{ display: "block", fontSize: "14px", fontWeight: 500, color: "#374151", marginBottom: "6px" }}>
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Assignment details..."
                    rows={3}
                    style={{ width: "100%", padding: "12px", fontSize: "14px", border: "2px solid #e5e7eb", borderRadius: "10px", outline: "none", resize: "vertical", boxSizing: "border-box" }}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "24px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "14px", fontWeight: 500, color: "#374151", marginBottom: "6px" }}>
                      Due Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.dueDate}
                      onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                      min={new Date().toISOString().split("T")[0]}
                      style={{ width: "100%", padding: "12px", fontSize: "14px", border: "2px solid #e5e7eb", borderRadius: "10px", outline: "none", boxSizing: "border-box" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "14px", fontWeight: 500, color: "#374151", marginBottom: "6px" }}>
                      Max Marks *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={formData.maxMarks}
                      onChange={(e) => setFormData({ ...formData, maxMarks: e.target.value })}
                      style={{ width: "100%", padding: "12px", fontSize: "14px", border: "2px solid #e5e7eb", borderRadius: "10px", outline: "none", boxSizing: "border-box" }}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    width: "100%",
                    padding: "14px",
                    backgroundColor: saving ? "#d1d5db" : "#800020",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "12px",
                    fontSize: "15px",
                    fontWeight: 600,
                    cursor: saving ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                  }}
                >
                  {saving ? "Creating..." : <><Save style={{ width: "18px", height: "18px" }} /> Create Assignment</>}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grade Submissions Modal */}
      <AnimatePresence>
        {showGradeModal && selectedAssignment && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(0,0,0,0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 50,
              padding: "20px",
            }}
            onClick={() => setShowGradeModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                backgroundColor: "#ffffff",
                borderRadius: "20px",
                width: "100%",
                maxWidth: "900px",
                maxHeight: "80vh",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div style={{ padding: "24px", borderBottom: "1px solid #f3f4f6", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#111827" }}>{selectedAssignment.title}</h2>
                  <p style={{ fontSize: "14px", color: "#6b7280" }}>
                    {selectedAssignment.subject.name} • Max Marks: {selectedAssignment.maxMarks}
                  </p>
                </div>
                <button onClick={() => setShowGradeModal(false)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                  <X style={{ width: "24px", height: "24px", color: "#6b7280" }} />
                </button>
              </div>

              <div style={{ flex: 1, overflowY: "auto", padding: "24px" }}>
                {loadingSubmissions ? (
                  <div style={{ display: "flex", justifyContent: "center", padding: "40px" }}>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      style={{ width: "32px", height: "32px", border: "3px solid #f3f4f6", borderTopColor: "#800020", borderRadius: "50%" }}
                    />
                  </div>
                ) : (
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ backgroundColor: "#f9fafb" }}>
                        <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "12px", fontWeight: 600, color: "#6b7280", textTransform: "uppercase" }}>Roll No</th>
                        <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "12px", fontWeight: 600, color: "#6b7280", textTransform: "uppercase" }}>Student Name</th>
                        <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "12px", fontWeight: 600, color: "#6b7280", textTransform: "uppercase" }}>Status</th>
                        <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "12px", fontWeight: 600, color: "#6b7280", textTransform: "uppercase" }}>Marks</th>
                        <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "12px", fontWeight: 600, color: "#6b7280", textTransform: "uppercase" }}>Remarks</th>
                      </tr>
                    </thead>
                    <tbody>
                      {submissions.map((submission) => {
                        const statusStyle = getStatusColor(submission.status);
                        return (
                          <tr key={submission.id} style={{ borderBottom: "1px solid #f3f4f6" }}>
                            <td style={{ padding: "12px 16px", fontSize: "14px", color: "#374151" }}>
                              {submission.student.rollNumber}
                            </td>
                            <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 500, color: "#111827" }}>
                              {submission.student.firstName} {submission.student.lastName}
                            </td>
                            <td style={{ padding: "12px 16px" }}>
                              <select
                                value={submission.status}
                                onChange={(e) => handleUpdateSubmission(submission.id, { status: e.target.value })}
                                style={{
                                  padding: "6px 12px",
                                  fontSize: "13px",
                                  border: "1px solid #e5e7eb",
                                  borderRadius: "6px",
                                  backgroundColor: statusStyle.bg,
                                  color: statusStyle.color,
                                  fontWeight: 500,
                                  cursor: "pointer",
                                }}
                              >
                                <option value="PENDING">Pending</option>
                                <option value="SUBMITTED">Submitted</option>
                                <option value="LATE">Late</option>
                                <option value="GRADED">Graded</option>
                              </select>
                            </td>
                            <td style={{ padding: "12px 16px" }}>
                              <input
                                type="number"
                                min="0"
                                max={selectedAssignment.maxMarks}
                                value={submission.marksObtained || ""}
                                onChange={(e) => handleUpdateSubmission(submission.id, {
                                  marksObtained: e.target.value ? parseFloat(e.target.value) : undefined,
                                  status: "GRADED"
                                })}
                                placeholder="--"
                                style={{
                                  width: "70px",
                                  padding: "6px 10px",
                                  fontSize: "14px",
                                  border: "1px solid #e5e7eb",
                                  borderRadius: "6px",
                                  textAlign: "center",
                                }}
                              />
                              <span style={{ fontSize: "13px", color: "#6b7280", marginLeft: "4px" }}>
                                / {selectedAssignment.maxMarks}
                              </span>
                            </td>
                            <td style={{ padding: "12px 16px" }}>
                              <input
                                type="text"
                                value={submission.remarks || ""}
                                onChange={(e) => handleUpdateSubmission(submission.id, { remarks: e.target.value })}
                                placeholder="Add remarks..."
                                style={{
                                  width: "100%",
                                  padding: "6px 10px",
                                  fontSize: "13px",
                                  border: "1px solid #e5e7eb",
                                  borderRadius: "6px",
                                }}
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
