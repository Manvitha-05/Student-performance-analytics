"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useSession } from "next-auth/react";
import {
  BookOpen,
  Users,
  Save,
  Check,
  AlertCircle,
  Search,
  Filter,
  FileText,
  GraduationCap,
  ChevronDown,
  Plus,
  Edit3,
} from "lucide-react";
import { Header } from "@/components/dashboard/Header";

interface Subject {
  id: string;
  name: string;
  code: string;
}

interface Exam {
  id: string;
  name: string;
  type: string;
  date: string;
  maxMarks: number;
  passingMarks: number;
  subject: {
    id: string;
    name: string;
    code: string;
  };
  class: {
    id: string;
    name: string;
    section: string;
  };
  marksCount: number;
}

interface Student {
  id: string;
  rollNumber: string;
  firstName: string;
  lastName: string;
}

interface Mark {
  studentId: string;
  marksObtained: number;
  remarks: string;
}

export default function MarksPage() {
  const { data: session } = useSession();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedExam, setSelectedExam] = useState("");
  const [marks, setMarks] = useState<Record<string, Mark>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [showAddExam, setShowAddExam] = useState(false);
  const [newExam, setNewExam] = useState({
    name: "",
    type: "UNIT_TEST",
    date: "",
    maxMarks: 100,
    passingMarks: 40,
  });

  const isAdmin = session?.user?.role === "ADMIN";
  const userSubjects: Subject[] = session?.user?.subjects || [];

  // Fetch subjects (from session for staff)
  useEffect(() => {
    if (!isAdmin && userSubjects.length > 0) {
      setSubjects(userSubjects);
      if (userSubjects.length === 1) {
        setSelectedSubject(userSubjects[0].id);
      }
    } else if (isAdmin) {
      // Fetch all subjects for admin
      fetch("/api/subjects")
        .then((res) => res.json())
        .then((data) => setSubjects(data.subjects || []))
        .catch(console.error);
    }
  }, [isAdmin, userSubjects]);

  // Fetch exams when subject changes
  useEffect(() => {
    if (selectedSubject) {
      setLoading(true);
      fetch(`/api/exams?subjectId=${selectedSubject}`)
        .then((res) => res.json())
        .then((data) => {
          setExams(data.exams || []);
          setSelectedExam("");
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    } else {
      setExams([]);
    }
  }, [selectedSubject]);

  // Fetch students and marks when exam changes
  useEffect(() => {
    if (selectedExam && selectedSubject) {
      setLoading(true);
      const exam = exams.find((e) => e.id === selectedExam);
      if (!exam) return;

      // Fetch students in the class and existing marks
      Promise.all([
        fetch(`/api/students?classId=${exam.class.id}&limit=100`).then((res) =>
          res.json()
        ),
        fetch(`/api/marks?examId=${selectedExam}`).then((res) => res.json()),
      ])
        .then(([studentsData, marksData]) => {
          setStudents(studentsData.students || []);

          // Build marks map
          const marksMap: Record<string, Mark> = {};
          (marksData.marks || []).forEach((m: any) => {
            marksMap[m.student.id] = {
              studentId: m.student.id,
              marksObtained: m.marksObtained,
              remarks: m.remarks || "",
            };
          });

          // Initialize marks for students without marks
          studentsData.students?.forEach((student: Student) => {
            if (!marksMap[student.id]) {
              marksMap[student.id] = {
                studentId: student.id,
                marksObtained: 0,
                remarks: "",
              };
            }
          });

          setMarks(marksMap);
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [selectedExam, selectedSubject, exams]);

  const handleMarkChange = (studentId: string, field: "marksObtained" | "remarks", value: any) => {
    setMarks((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [field]: field === "marksObtained" ? parseFloat(value) || 0 : value,
      },
    }));
  };

  const handleSaveMarks = async () => {
    if (!selectedExam || !selectedSubject) return;

    setSaving(true);
    setSaveMessage("");

    const marksToSave = Object.values(marks).map((mark) => ({
      studentId: mark.studentId,
      examId: selectedExam,
      subjectId: selectedSubject,
      marksObtained: mark.marksObtained,
      remarks: mark.remarks,
    }));

    try {
      const res = await fetch("/api/marks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ marks: marksToSave }),
      });

      if (res.ok) {
        const data = await res.json();
        setSaveMessage(`Successfully saved ${data.count} marks!`);
        setTimeout(() => setSaveMessage(""), 3000);
      } else {
        const error = await res.json();
        setSaveMessage(`Error: ${error.error}`);
      }
    } catch (error) {
      setSaveMessage("Failed to save marks");
    } finally {
      setSaving(false);
    }
  };

  const handleCreateExam = async () => {
    if (!selectedSubject || !newExam.name || !newExam.date) return;

    try {
      const res = await fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newExam,
          subjectId: selectedSubject,
        }),
      });

      if (res.ok) {
        const exam = await res.json();
        setExams((prev) => [exam, ...prev]);
        setShowAddExam(false);
        setNewExam({
          name: "",
          type: "UNIT_TEST",
          date: "",
          maxMarks: 100,
          passingMarks: 40,
        });
      }
    } catch (error) {
      console.error("Failed to create exam:", error);
    }
  };

  const selectedExamData = exams.find((e) => e.id === selectedExam);

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f9fafb" }}>
      <Header
        title="Manage Marks"
        subtitle="Add and update student exam marks"
      />

      <div style={{ padding: "24px 32px", maxWidth: "1600px", margin: "0 auto" }}>
        {/* Subject & Exam Selection */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            backgroundColor: "#ffffff",
            borderRadius: "16px",
            padding: "24px",
            marginBottom: "24px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            border: "1px solid #f3f4f6",
          }}
        >
          <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", alignItems: "flex-end" }}>
            {/* Subject Selection */}
            <div style={{ flex: 1, minWidth: "250px" }}>
              <label
                style={{
                  display: "block",
                  fontSize: "14px",
                  fontWeight: 500,
                  color: "#374151",
                  marginBottom: "8px",
                }}
              >
                Select Subject
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  fontSize: "14px",
                  border: "2px solid #e5e7eb",
                  borderRadius: "10px",
                  outline: "none",
                  backgroundColor: "#ffffff",
                  cursor: "pointer",
                }}
              >
                <option value="">-- Select Subject --</option>
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name} ({subject.code})
                  </option>
                ))}
              </select>
            </div>

            {/* Exam Selection */}
            <div style={{ flex: 1, minWidth: "250px" }}>
              <label
                style={{
                  display: "block",
                  fontSize: "14px",
                  fontWeight: 500,
                  color: "#374151",
                  marginBottom: "8px",
                }}
              >
                Select Exam
              </label>
              <select
                value={selectedExam}
                onChange={(e) => setSelectedExam(e.target.value)}
                disabled={!selectedSubject}
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  fontSize: "14px",
                  border: "2px solid #e5e7eb",
                  borderRadius: "10px",
                  outline: "none",
                  backgroundColor: !selectedSubject ? "#f3f4f6" : "#ffffff",
                  cursor: selectedSubject ? "pointer" : "not-allowed",
                }}
              >
                <option value="">-- Select Exam --</option>
                {exams.map((exam) => (
                  <option key={exam.id} value={exam.id}>
                    {exam.name} (Max: {exam.maxMarks})
                  </option>
                ))}
              </select>
            </div>

            {/* Add Exam Button */}
            {selectedSubject && (
              <button
                onClick={() => setShowAddExam(!showAddExam)}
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
                }}
              >
                <Plus style={{ width: "18px", height: "18px" }} />
                Add Exam
              </button>
            )}
          </div>

          {/* Add Exam Form */}
          {showAddExam && selectedSubject && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              style={{
                marginTop: "20px",
                padding: "20px",
                backgroundColor: "#fdf2f4",
                borderRadius: "12px",
              }}
            >
              <h4 style={{ fontSize: "16px", fontWeight: 600, color: "#800020", marginBottom: "16px" }}>
                Create New Exam
              </h4>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
                <input
                  type="text"
                  placeholder="Exam Name"
                  value={newExam.name}
                  onChange={(e) => setNewExam({ ...newExam, name: e.target.value })}
                  style={{
                    padding: "10px 14px",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    fontSize: "14px",
                  }}
                />
                <select
                  value={newExam.type}
                  onChange={(e) => setNewExam({ ...newExam, type: e.target.value })}
                  style={{
                    padding: "10px 14px",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    fontSize: "14px",
                  }}
                >
                  <option value="UNIT_TEST">Unit Test</option>
                  <option value="MID_TERM">Mid Term</option>
                  <option value="FINAL">Final</option>
                  <option value="QUIZ">Quiz</option>
                  <option value="PRACTICAL">Practical</option>
                </select>
                <input
                  type="date"
                  value={newExam.date}
                  onChange={(e) => setNewExam({ ...newExam, date: e.target.value })}
                  style={{
                    padding: "10px 14px",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    fontSize: "14px",
                  }}
                />
                <input
                  type="number"
                  placeholder="Max Marks"
                  value={newExam.maxMarks}
                  onChange={(e) => setNewExam({ ...newExam, maxMarks: parseInt(e.target.value) || 0 })}
                  style={{
                    padding: "10px 14px",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    fontSize: "14px",
                  }}
                />
                <input
                  type="number"
                  placeholder="Passing Marks"
                  value={newExam.passingMarks}
                  onChange={(e) => setNewExam({ ...newExam, passingMarks: parseInt(e.target.value) || 0 })}
                  style={{
                    padding: "10px 14px",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    fontSize: "14px",
                  }}
                />
                <button
                  onClick={handleCreateExam}
                  style={{
                    padding: "10px 20px",
                    backgroundColor: "#059669",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "8px",
                    fontSize: "14px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Create Exam
                </button>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Marks Entry Table */}
        {selectedExam && selectedExamData && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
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
                padding: "20px 24px",
                borderBottom: "1px solid #f3f4f6",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div>
                <h3 style={{ fontSize: "18px", fontWeight: 600, color: "#111827", marginBottom: "4px" }}>
                  {selectedExamData.name}
                </h3>
                <p style={{ fontSize: "14px", color: "#6b7280" }}>
                  {selectedExamData.class.name} {selectedExamData.class.section} | Max Marks: {selectedExamData.maxMarks} | Pass: {selectedExamData.passingMarks}
                </p>
              </div>
              <button
                onClick={handleSaveMarks}
                disabled={saving}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "12px 24px",
                  fontSize: "14px",
                  fontWeight: 600,
                  color: "#ffffff",
                  backgroundColor: saving ? "#6b7280" : "#059669",
                  border: "none",
                  borderRadius: "10px",
                  cursor: saving ? "not-allowed" : "pointer",
                  transition: "all 0.2s",
                }}
              >
                {saving ? (
                  <>Saving...</>
                ) : (
                  <>
                    <Save style={{ width: "18px", height: "18px" }} />
                    Save All Marks
                  </>
                )}
              </button>
            </div>

            {/* Save Message */}
            {saveMessage && (
              <div
                style={{
                  padding: "12px 24px",
                  backgroundColor: saveMessage.includes("Error") ? "#fef2f2" : "#ecfdf5",
                  color: saveMessage.includes("Error") ? "#dc2626" : "#059669",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontSize: "14px",
                }}
              >
                {saveMessage.includes("Error") ? (
                  <AlertCircle style={{ width: "18px", height: "18px" }} />
                ) : (
                  <Check style={{ width: "18px", height: "18px" }} />
                )}
                {saveMessage}
              </div>
            )}

            {/* Table */}
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ backgroundColor: "#f9fafb" }}>
                    <th style={{ padding: "14px 24px", textAlign: "left", fontSize: "13px", fontWeight: 600, color: "#6b7280", textTransform: "uppercase" }}>
                      Roll No
                    </th>
                    <th style={{ padding: "14px 24px", textAlign: "left", fontSize: "13px", fontWeight: 600, color: "#6b7280", textTransform: "uppercase" }}>
                      Student Name
                    </th>
                    <th style={{ padding: "14px 24px", textAlign: "center", fontSize: "13px", fontWeight: 600, color: "#6b7280", textTransform: "uppercase" }}>
                      Marks ({selectedExamData.maxMarks})
                    </th>
                    <th style={{ padding: "14px 24px", textAlign: "center", fontSize: "13px", fontWeight: 600, color: "#6b7280", textTransform: "uppercase" }}>
                      Status
                    </th>
                    <th style={{ padding: "14px 24px", textAlign: "left", fontSize: "13px", fontWeight: 600, color: "#6b7280", textTransform: "uppercase" }}>
                      Remarks
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={5} style={{ padding: "40px", textAlign: "center", color: "#6b7280" }}>
                        Loading students...
                      </td>
                    </tr>
                  ) : students.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ padding: "40px", textAlign: "center", color: "#6b7280" }}>
                        No students found for this class
                      </td>
                    </tr>
                  ) : (
                    students.map((student, index) => {
                      const mark = marks[student.id];
                      const isPassing = mark && mark.marksObtained >= selectedExamData.passingMarks;
                      const percentage = mark ? (mark.marksObtained / selectedExamData.maxMarks) * 100 : 0;

                      return (
                        <tr
                          key={student.id}
                          style={{
                            backgroundColor: index % 2 === 0 ? "#ffffff" : "#f9fafb",
                            borderBottom: "1px solid #f3f4f6",
                          }}
                        >
                          <td style={{ padding: "14px 24px", fontSize: "14px", color: "#374151", fontWeight: 500 }}>
                            {student.rollNumber}
                          </td>
                          <td style={{ padding: "14px 24px", fontSize: "14px", color: "#111827" }}>
                            {student.firstName} {student.lastName}
                          </td>
                          <td style={{ padding: "14px 24px", textAlign: "center" }}>
                            <input
                              type="number"
                              min="0"
                              max={selectedExamData.maxMarks}
                              value={mark?.marksObtained || 0}
                              onChange={(e) => handleMarkChange(student.id, "marksObtained", e.target.value)}
                              style={{
                                width: "80px",
                                padding: "8px 12px",
                                textAlign: "center",
                                border: "2px solid #e5e7eb",
                                borderRadius: "8px",
                                fontSize: "14px",
                                fontWeight: 600,
                                color: isPassing ? "#059669" : "#dc2626",
                              }}
                            />
                          </td>
                          <td style={{ padding: "14px 24px", textAlign: "center" }}>
                            <span
                              style={{
                                padding: "4px 12px",
                                borderRadius: "20px",
                                fontSize: "12px",
                                fontWeight: 600,
                                backgroundColor: isPassing ? "#ecfdf5" : "#fef2f2",
                                color: isPassing ? "#059669" : "#dc2626",
                              }}
                            >
                              {isPassing ? "Pass" : "Fail"} ({percentage.toFixed(0)}%)
                            </span>
                          </td>
                          <td style={{ padding: "14px 24px" }}>
                            <input
                              type="text"
                              placeholder="Add remarks..."
                              value={mark?.remarks || ""}
                              onChange={(e) => handleMarkChange(student.id, "remarks", e.target.value)}
                              style={{
                                width: "100%",
                                padding: "8px 12px",
                                border: "1px solid #e5e7eb",
                                borderRadius: "8px",
                                fontSize: "13px",
                              }}
                            />
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Summary */}
            {students.length > 0 && (
              <div
                style={{
                  padding: "16px 24px",
                  backgroundColor: "#f9fafb",
                  borderTop: "1px solid #f3f4f6",
                  display: "flex",
                  gap: "24px",
                }}
              >
                <span style={{ fontSize: "14px", color: "#6b7280" }}>
                  Total Students: <strong style={{ color: "#111827" }}>{students.length}</strong>
                </span>
                <span style={{ fontSize: "14px", color: "#6b7280" }}>
                  Passed:{" "}
                  <strong style={{ color: "#059669" }}>
                    {Object.values(marks).filter((m) => m.marksObtained >= selectedExamData.passingMarks).length}
                  </strong>
                </span>
                <span style={{ fontSize: "14px", color: "#6b7280" }}>
                  Failed:{" "}
                  <strong style={{ color: "#dc2626" }}>
                    {Object.values(marks).filter((m) => m.marksObtained < selectedExamData.passingMarks).length}
                  </strong>
                </span>
              </div>
            )}
          </motion.div>
        )}

        {/* Empty State */}
        {!selectedExam && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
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
              <Edit3 style={{ width: "40px", height: "40px", color: "#800020" }} />
            </div>
            <h3 style={{ fontSize: "20px", fontWeight: 600, color: "#111827", marginBottom: "8px" }}>
              Select Subject & Exam
            </h3>
            <p style={{ fontSize: "15px", color: "#6b7280" }}>
              Choose a subject and exam to start entering marks
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
