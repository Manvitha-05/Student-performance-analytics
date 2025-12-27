import {
  PrismaClient,
  Gender,
  ExamType,
  AttendanceStatus,
  SubmissionStatus,
  AlertType,
  Role,
} from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

// B.Tech Student Names
const firstNames = [
  "Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Sai", "Reyansh", "Ayaan", "Krishna", "Ishaan",
  "Ananya", "Diya", "Myra", "Sara", "Aadhya", "Kiara", "Anika", "Pari", "Navya", "Avni",
  "Rahul", "Priya", "Amit", "Sneha", "Raj", "Pooja", "Vikram", "Neha", "Suresh", "Kavya",
];

const lastNames = [
  "Sharma", "Verma", "Gupta", "Singh", "Kumar", "Patel", "Reddy", "Nair", "Iyer", "Menon",
  "Joshi", "Rao", "Desai", "Shah", "Mehta", "Chopra", "Malhotra", "Kapoor", "Bhat", "Kulkarni",
];

const addresses = ["MG Road, Bangalore", "Jubilee Hills, Hyderabad", "Koramangala, Bangalore", "HITEC City, Hyderabad", "Whitefield, Bangalore"];

// Subjects by Branch
const subjectsByBranch: Record<string, Array<{ name: string; code: string; credits: number }>> = {
  CSE: [
    { name: "Engineering Mathematics", code: "MA101", credits: 4 },
    { name: "Programming in C", code: "CS101", credits: 4 },
    { name: "Data Structures", code: "CS201", credits: 4 },
    { name: "Database Systems", code: "CS302", credits: 4 },
    { name: "Operating Systems", code: "CS401", credits: 4 },
    { name: "Computer Networks", code: "CS403", credits: 4 },
  ],
  ECE: [
    { name: "Engineering Mathematics", code: "MA101", credits: 4 },
    { name: "Basic Electronics", code: "EC101", credits: 4 },
    { name: "Digital Electronics", code: "EC202", credits: 4 },
    { name: "Signals & Systems", code: "EC301", credits: 4 },
    { name: "Communication Systems", code: "EC401", credits: 4 },
    { name: "VLSI Design", code: "EC501", credits: 4 },
  ],
  ME: [
    { name: "Engineering Mathematics", code: "MA101", credits: 4 },
    { name: "Engineering Mechanics", code: "ME101", credits: 4 },
    { name: "Thermodynamics", code: "ME201", credits: 4 },
    { name: "Fluid Mechanics", code: "ME302", credits: 4 },
    { name: "Heat Transfer", code: "ME401", credits: 4 },
    { name: "Machine Design", code: "ME402", credits: 4 },
  ],
  IT: [
    { name: "Engineering Mathematics", code: "MA101", credits: 4 },
    { name: "Programming in C", code: "IT101", credits: 4 },
    { name: "Data Structures", code: "IT201", credits: 4 },
    { name: "Web Development", code: "IT403", credits: 4 },
    { name: "Information Security", code: "IT502", credits: 4 },
    { name: "Cloud Computing", code: "IT601", credits: 4 },
  ],
};

function randomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomNumber(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generatePhone(): string {
  return `+91${randomNumber(7000000000, 9999999999)}`;
}

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

async function main() {
  console.log("🌱 Starting optimized seed...");
  const startTime = Date.now();

  // Clear existing data in correct order
  console.log("🗑️  Clearing existing data...");
  await prisma.$transaction([
    prisma.alert.deleteMany(),
    prisma.assignmentSubmission.deleteMany(),
    prisma.assignment.deleteMany(),
    prisma.attendance.deleteMany(),
    prisma.mark.deleteMany(),
    prisma.exam.deleteMany(),
    prisma.staffSubject.deleteMany(),
    prisma.subject.deleteMany(),
    prisma.student.deleteMany(),
    prisma.class.deleteMany(),
    prisma.teacher.deleteMany(),
    prisma.staff.deleteMany(),
    prisma.user.deleteMany(),
  ]);
  console.log("✓ Cleared in", Date.now() - startTime, "ms");

  // Hash passwords once
  const [adminPassword, staffPassword] = await Promise.all([
    hash("admin123", 10),
    hash("staff123", 10),
  ]);

  // Create Admin
  const admin = await prisma.user.create({
    data: {
      email: "admin@edu.com",
      password: adminPassword,
      name: "Dr. Ramesh Krishnamurthy",
      role: Role.ADMIN,
      isActive: true,
    },
  });
  console.log("✓ Created admin");

  // Create Staff Users with profiles
  const facultyData = [
    { name: "Dr. Rajesh Kumar", dept: "Computer Science", empId: "FAC001", email: "rajesh.kumar@edu.com" },
    { name: "Prof. Lakshmi N", dept: "Computer Science", empId: "FAC002", email: "lakshmi.n@edu.com" },
    { name: "Dr. Venkatesh Iyer", dept: "Electronics", empId: "FAC003", email: "venkatesh.i@edu.com" },
    { name: "Prof. Deepa Sharma", dept: "Information Technology", empId: "FAC004", email: "deepa.s@edu.com" },
  ];

  const staffUsers = await Promise.all(
    facultyData.map((f) =>
      prisma.user.create({
        data: {
          email: f.email,
          password: staffPassword,
          name: f.name,
          role: Role.STAFF,
          isActive: true,
          staffProfile: {
            create: {
              employeeId: f.empId,
              firstName: f.name.split(" ").slice(-2)[0],
              lastName: f.name.split(" ").slice(-1)[0],
              email: f.email,
              phone: generatePhone(),
              department: f.dept,
            },
          },
        },
        include: { staffProfile: true },
      })
    )
  );
  console.log("✓ Created", staffUsers.length, "staff users");

  // Create Teachers
  const teachers = await prisma.teacher.createManyAndReturn({
    data: facultyData.map((f) => ({
      employeeId: f.empId + "_T",
      firstName: f.name.split(" ").slice(-2)[0],
      lastName: f.name.split(" ").slice(-1)[0],
      email: f.email.replace("@edu", ".t@edu"),
      phone: generatePhone(),
      department: f.dept,
    })),
  });
  console.log("✓ Created", teachers.length, "teachers");

  // Create Classes
  const branches = ["CSE", "ECE", "IT", "ME"];
  const classData = branches.flatMap((branch) => [
    { name: `B.Tech ${branch}`, section: "A", year: 2024, branchCode: branch },
    { name: `B.Tech ${branch}`, section: "A", year: 2023, branchCode: branch },
  ]);

  const classes = await prisma.class.createManyAndReturn({
    data: classData.map((c, i) => ({
      name: c.name,
      section: c.section,
      year: c.year,
      teacherId: teachers[i % teachers.length].id,
    })),
  });

  const classBranchMap = new Map(classData.map((c, i) => [classes[i].id, c.branchCode]));
  console.log("✓ Created", classes.length, "classes");

  // Create Subjects
  const subjectDataList: Array<{ name: string; code: string; credits: number; classId: string; teacherId: string; description: string }> = [];

  for (const cls of classes) {
    const branchCode = classBranchMap.get(cls.id) || "CSE";
    const branchSubjects = subjectsByBranch[branchCode] || subjectsByBranch["CSE"];

    for (const sub of branchSubjects) {
      subjectDataList.push({
        name: sub.name,
        code: `${sub.code}-${branchCode}-${cls.section}-${cls.year}`,
        credits: sub.credits,
        classId: cls.id,
        teacherId: teachers[Math.floor(Math.random() * teachers.length)].id,
        description: `${sub.name} for ${cls.name}`,
      });
    }
  }

  const subjects = await prisma.subject.createManyAndReturn({
    data: subjectDataList,
  });
  console.log("✓ Created", subjects.length, "subjects");

  // Create StaffSubject assignments
  const staffSubjectData = subjects.map((sub, i) => ({
    staffId: staffUsers[i % staffUsers.length].staffProfile!.id,
    subjectId: sub.id,
  }));

  await prisma.staffSubject.createMany({ data: staffSubjectData });
  console.log("✓ Created staff-subject assignments");

  // Create Students - 15 per class = 120 total
  const studentDataList: Array<any> = [];

  for (const cls of classes) {
    const branchCode = classBranchMap.get(cls.id) || "CSE";

    for (let i = 0; i < 15; i++) {
      const firstName = randomElement(firstNames);
      const lastName = randomElement(lastNames);
      const rollNumber = `${cls.year}${branchCode}${cls.section}${String(i + 1).padStart(3, "0")}`;

      studentDataList.push({
        rollNumber,
        firstName,
        lastName,
        email: `${rollNumber.toLowerCase()}@college.edu`,
        phone: generatePhone(),
        dateOfBirth: randomDate(new Date(2000, 0, 1), new Date(2004, 11, 31)),
        gender: randomElement([Gender.MALE, Gender.FEMALE]),
        address: randomElement(addresses),
        guardianName: `${randomElement(firstNames)} ${lastName}`,
        guardianPhone: generatePhone(),
        classId: cls.id,
      });
    }
  }

  const students = await prisma.student.createManyAndReturn({
    data: studentDataList,
  });
  console.log("✓ Created", students.length, "students");

  // Create Exams - 3 per subject
  const examDataList: Array<any> = [];
  const examTypes = [
    { name: "Internal Test 1", type: ExamType.UNIT_TEST, maxMarks: 20, passingMarks: 8 },
    { name: "Mid Semester", type: ExamType.MID_TERM, maxMarks: 30, passingMarks: 12 },
    { name: "End Semester", type: ExamType.FINAL, maxMarks: 70, passingMarks: 28 },
  ];

  for (const subject of subjects) {
    for (const examType of examTypes) {
      examDataList.push({
        name: `${examType.name} - ${subject.name}`,
        type: examType.type,
        date: randomDate(new Date(2024, 0, 1), new Date(2024, 11, 31)),
        maxMarks: examType.maxMarks,
        passingMarks: examType.passingMarks,
        subjectId: subject.id,
      });
    }
  }

  const exams = await prisma.exam.createManyAndReturn({
    data: examDataList,
  });
  console.log("✓ Created", exams.length, "exams");

  // Create Marks in batches
  console.log("📝 Creating marks...");
  const marksDataList: Array<any> = [];

  // Create a map of classId -> subjectIds for quick lookup
  const classSubjectsMap = new Map<string, string[]>();
  for (const subject of subjects) {
    const existing = classSubjectsMap.get(subject.classId) || [];
    existing.push(subject.id);
    classSubjectsMap.set(subject.classId, existing);
  }

  // Create a map of subjectId -> examIds
  const subjectExamsMap = new Map<string, string[]>();
  for (const exam of exams) {
    const existing = subjectExamsMap.get(exam.subjectId) || [];
    existing.push(exam.id);
    subjectExamsMap.set(exam.subjectId, existing);
  }

  // Create exam lookup map
  const examMap = new Map(exams.map(e => [e.id, e]));

  for (const student of students) {
    const subjectIds = classSubjectsMap.get(student.classId) || [];
    const basePerformance = randomNumber(45, 90);

    for (const subjectId of subjectIds) {
      const examIds = subjectExamsMap.get(subjectId) || [];

      for (const examId of examIds) {
        const exam = examMap.get(examId)!;
        const variation = randomNumber(-15, 15);
        const percentage = Math.min(100, Math.max(20, basePerformance + variation));
        const marksObtained = Math.round((percentage / 100) * exam.maxMarks);

        marksDataList.push({
          marksObtained,
          remarks: percentage >= 75 ? "Good" : percentage >= 40 ? "Pass" : "Needs Improvement",
          studentId: student.id,
          subjectId,
          examId,
        });
      }
    }
  }

  // Batch insert marks
  const BATCH_SIZE = 500;
  for (let i = 0; i < marksDataList.length; i += BATCH_SIZE) {
    const batch = marksDataList.slice(i, i + BATCH_SIZE);
    await prisma.mark.createMany({ data: batch });
  }
  console.log("✓ Created", marksDataList.length, "marks");

  // Create Attendance - last 30 days only
  console.log("📅 Creating attendance...");
  const attendanceDataList: Array<any> = [];
  const today = new Date();

  for (const student of students) {
    const presentProbability = 0.75 + Math.random() * 0.2; // 75-95%

    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);

      // Skip weekends
      if (date.getDay() === 0 || date.getDay() === 6) continue;

      const rand = Math.random();
      let status: AttendanceStatus;
      if (rand < presentProbability) {
        status = AttendanceStatus.PRESENT;
      } else if (rand < presentProbability + 0.05) {
        status = AttendanceStatus.LATE;
      } else {
        status = AttendanceStatus.ABSENT;
      }

      attendanceDataList.push({
        date,
        status,
        remarks: status === AttendanceStatus.ABSENT ? "Absent" : null,
        studentId: student.id,
      });
    }
  }

  // Batch insert attendance
  for (let i = 0; i < attendanceDataList.length; i += BATCH_SIZE) {
    const batch = attendanceDataList.slice(i, i + BATCH_SIZE);
    await prisma.attendance.createMany({ data: batch });
  }
  console.log("✓ Created", attendanceDataList.length, "attendance records");

  // Create Assignments - 2 per subject
  const assignmentDataList = subjects.map((subject) => ({
    title: `Assignment 1 - ${subject.name}`,
    description: "Complete as per guidelines",
    dueDate: randomDate(new Date(2024, 6, 1), new Date(2024, 11, 31)),
    maxMarks: 25,
    subjectId: subject.id,
  }));

  const assignments = await prisma.assignment.createManyAndReturn({
    data: assignmentDataList,
  });
  console.log("✓ Created", assignments.length, "assignments");

  // Create Assignment Submissions
  console.log("📤 Creating submissions...");
  const submissionDataList: Array<any> = [];

  // Create assignment lookup by subject
  const subjectAssignmentMap = new Map<string, string[]>();
  for (const assignment of assignments) {
    const existing = subjectAssignmentMap.get(assignment.subjectId) || [];
    existing.push(assignment.id);
    subjectAssignmentMap.set(assignment.subjectId, existing);
  }

  for (const student of students) {
    const subjectIds = classSubjectsMap.get(student.classId) || [];

    for (const subjectId of subjectIds) {
      const assignmentIds = subjectAssignmentMap.get(subjectId) || [];

      for (const assignmentId of assignmentIds) {
        const rand = Math.random();
        const status = rand > 0.85 ? SubmissionStatus.PENDING : SubmissionStatus.GRADED;

        submissionDataList.push({
          submittedAt: status === SubmissionStatus.GRADED ? new Date() : null,
          marksObtained: status === SubmissionStatus.GRADED ? randomNumber(15, 25) : null,
          status,
          remarks: status === SubmissionStatus.PENDING ? "Not submitted" : "Evaluated",
          studentId: student.id,
          assignmentId,
        });
      }
    }
  }

  for (let i = 0; i < submissionDataList.length; i += BATCH_SIZE) {
    const batch = submissionDataList.slice(i, i + BATCH_SIZE);
    await prisma.assignmentSubmission.createMany({ data: batch });
  }
  console.log("✓ Created", submissionDataList.length, "submissions");

  // Create Alerts - only for students with issues
  console.log("🔔 Creating alerts...");
  const alertDataList: Array<any> = [];

  // Pick random 20% of students for low attendance alerts
  const lowAttendanceStudents = students.filter(() => Math.random() < 0.2);
  for (const student of lowAttendanceStudents) {
    alertDataList.push({
      type: AlertType.LOW_ATTENDANCE,
      title: "Attendance Warning",
      message: "Attendance below 75%. Improve attendance immediately.",
      studentId: student.id,
    });
  }

  // Pick random 15% for poor performance
  const poorPerformers = students.filter(() => Math.random() < 0.15);
  for (const student of poorPerformers) {
    alertDataList.push({
      type: AlertType.POOR_PERFORMANCE,
      title: "Academic Alert",
      message: "Performance below expectations. Please consult advisor.",
      studentId: student.id,
    });
  }

  // Pick random 10% for missing assignments
  const missingAssignments = students.filter(() => Math.random() < 0.1);
  for (const student of missingAssignments) {
    alertDataList.push({
      type: AlertType.MISSING_ASSIGNMENT,
      title: "Pending Assignments",
      message: "Multiple assignments not submitted.",
      studentId: student.id,
    });
  }

  await prisma.alert.createMany({ data: alertDataList });
  console.log("✓ Created", alertDataList.length, "alerts");

  const totalTime = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log("");
  console.log("✨ Seed completed in", totalTime, "seconds!");
  console.log("");
  console.log("📧 Login Credentials:");
  console.log("   Admin: admin@edu.com / admin123");
  console.log("   Staff: rajesh.kumar@edu.com / staff123");
  console.log("   Staff: lakshmi.n@edu.com / staff123");
  console.log("   Staff: venkatesh.i@edu.com / staff123");
  console.log("   Staff: deepa.s@edu.com / staff123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
