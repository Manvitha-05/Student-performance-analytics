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
  "Aarav",
  "Vivaan",
  "Aditya",
  "Vihaan",
  "Arjun",
  "Sai",
  "Reyansh",
  "Ayaan",
  "Krishna",
  "Ishaan",
  "Ananya",
  "Diya",
  "Myra",
  "Sara",
  "Aadhya",
  "Kiara",
  "Anika",
  "Pari",
  "Navya",
  "Avni",
  "Rahul",
  "Priya",
  "Amit",
  "Sneha",
  "Raj",
  "Pooja",
  "Vikram",
  "Neha",
  "Suresh",
  "Kavya",
  "Karthik",
  "Lakshmi",
  "Venkat",
  "Divya",
  "Harish",
  "Swathi",
  "Pranav",
  "Meghana",
  "Rohit",
  "Anjali",
  "Siddharth",
  "Nandini",
  "Varun",
  "Shreya",
  "Akash",
  "Tanvi",
  "Nikhil",
  "Roshni",
  "Deepak",
  "Pallavi",
];

const lastNames = [
  "Sharma",
  "Verma",
  "Gupta",
  "Singh",
  "Kumar",
  "Patel",
  "Reddy",
  "Nair",
  "Iyer",
  "Menon",
  "Joshi",
  "Rao",
  "Desai",
  "Shah",
  "Mehta",
  "Chopra",
  "Malhotra",
  "Kapoor",
  "Bhat",
  "Kulkarni",
  "Agarwal",
  "Bansal",
  "Choudhary",
  "Das",
  "Ghosh",
  "Hegde",
  "Jain",
  "Khanna",
  "Mishra",
  "Naidu",
];

// B.Tech Branches
const branches = [
  { name: "Computer Science & Engineering", code: "CSE" },
  { name: "Electronics & Communication", code: "ECE" },
  { name: "Mechanical Engineering", code: "ME" },
  { name: "Civil Engineering", code: "CE" },
  { name: "Electrical & Electronics", code: "EEE" },
  { name: "Information Technology", code: "IT" },
];

// Subjects by Branch and Semester
const subjectsByBranch: Record<
  string,
  Array<{ name: string; code: string; credits: number; semester: number }>
> = {
  CSE: [
    // Semester 1-2 (Common)
    {
      name: "Engineering Mathematics I",
      code: "MA101",
      credits: 4,
      semester: 1,
    },
    { name: "Engineering Physics", code: "PH101", credits: 4, semester: 1 },
    { name: "Programming in C", code: "CS101", credits: 4, semester: 1 },
    {
      name: "Engineering Mathematics II",
      code: "MA102",
      credits: 4,
      semester: 2,
    },
    { name: "Engineering Chemistry", code: "CH101", credits: 4, semester: 2 },
    { name: "Data Structures", code: "CS201", credits: 4, semester: 2 },
    // Semester 3-4
    {
      name: "Object Oriented Programming",
      code: "CS301",
      credits: 4,
      semester: 3,
    },
    {
      name: "Database Management Systems",
      code: "CS302",
      credits: 4,
      semester: 3,
    },
    { name: "Computer Organization", code: "CS303", credits: 4, semester: 3 },
    { name: "Operating Systems", code: "CS401", credits: 4, semester: 4 },
    {
      name: "Design & Analysis of Algorithms",
      code: "CS402",
      credits: 4,
      semester: 4,
    },
    { name: "Computer Networks", code: "CS403", credits: 4, semester: 4 },
    // Semester 5-6
    { name: "Software Engineering", code: "CS501", credits: 4, semester: 5 },
    { name: "Machine Learning", code: "CS502", credits: 4, semester: 5 },
    { name: "Web Technologies", code: "CS503", credits: 4, semester: 5 },
    { name: "Artificial Intelligence", code: "CS601", credits: 4, semester: 6 },
    { name: "Cloud Computing", code: "CS602", credits: 4, semester: 6 },
    { name: "Cyber Security", code: "CS603", credits: 4, semester: 6 },
    // Semester 7-8
    { name: "Deep Learning", code: "CS701", credits: 4, semester: 7 },
    { name: "Big Data Analytics", code: "CS702", credits: 4, semester: 7 },
    { name: "DevOps", code: "CS703", credits: 3, semester: 7 },
    { name: "Project Work", code: "CS801", credits: 10, semester: 8 },
  ],
  ECE: [
    {
      name: "Engineering Mathematics I",
      code: "MA101",
      credits: 4,
      semester: 1,
    },
    { name: "Engineering Physics", code: "PH101", credits: 4, semester: 1 },
    { name: "Basic Electronics", code: "EC101", credits: 4, semester: 1 },
    {
      name: "Engineering Mathematics II",
      code: "MA102",
      credits: 4,
      semester: 2,
    },
    { name: "Circuit Theory", code: "EC201", credits: 4, semester: 2 },
    { name: "Digital Electronics", code: "EC202", credits: 4, semester: 2 },
    { name: "Signals & Systems", code: "EC301", credits: 4, semester: 3 },
    { name: "Electronic Devices", code: "EC302", credits: 4, semester: 3 },
    { name: "Analog Circuits", code: "EC303", credits: 4, semester: 3 },
    { name: "Communication Systems", code: "EC401", credits: 4, semester: 4 },
    { name: "Microprocessors", code: "EC402", credits: 4, semester: 4 },
    { name: "Control Systems", code: "EC403", credits: 4, semester: 4 },
    { name: "VLSI Design", code: "EC501", credits: 4, semester: 5 },
    { name: "Embedded Systems", code: "EC502", credits: 4, semester: 5 },
    {
      name: "Digital Signal Processing",
      code: "EC503",
      credits: 4,
      semester: 5,
    },
    { name: "Wireless Communication", code: "EC601", credits: 4, semester: 6 },
    {
      name: "Antenna & Wave Propagation",
      code: "EC602",
      credits: 4,
      semester: 6,
    },
    { name: "IoT Systems", code: "EC603", credits: 4, semester: 6 },
  ],
  ME: [
    {
      name: "Engineering Mathematics I",
      code: "MA101",
      credits: 4,
      semester: 1,
    },
    { name: "Engineering Physics", code: "PH101", credits: 4, semester: 1 },
    { name: "Engineering Mechanics", code: "ME101", credits: 4, semester: 1 },
    {
      name: "Engineering Mathematics II",
      code: "MA102",
      credits: 4,
      semester: 2,
    },
    { name: "Thermodynamics", code: "ME201", credits: 4, semester: 2 },
    { name: "Material Science", code: "ME202", credits: 4, semester: 2 },
    { name: "Strength of Materials", code: "ME301", credits: 4, semester: 3 },
    { name: "Fluid Mechanics", code: "ME302", credits: 4, semester: 3 },
    { name: "Manufacturing Processes", code: "ME303", credits: 4, semester: 3 },
    { name: "Heat Transfer", code: "ME401", credits: 4, semester: 4 },
    { name: "Machine Design", code: "ME402", credits: 4, semester: 4 },
    { name: "Theory of Machines", code: "ME403", credits: 4, semester: 4 },
    { name: "CAD/CAM", code: "ME501", credits: 4, semester: 5 },
    { name: "Automobile Engineering", code: "ME502", credits: 4, semester: 5 },
    { name: "Industrial Engineering", code: "ME503", credits: 4, semester: 5 },
    { name: "Robotics", code: "ME601", credits: 4, semester: 6 },
    { name: "Finite Element Analysis", code: "ME602", credits: 4, semester: 6 },
    { name: "Power Plant Engineering", code: "ME603", credits: 4, semester: 6 },
  ],
  IT: [
    {
      name: "Engineering Mathematics I",
      code: "MA101",
      credits: 4,
      semester: 1,
    },
    { name: "Engineering Physics", code: "PH101", credits: 4, semester: 1 },
    { name: "Programming in C", code: "IT101", credits: 4, semester: 1 },
    {
      name: "Engineering Mathematics II",
      code: "MA102",
      credits: 4,
      semester: 2,
    },
    { name: "Data Structures", code: "IT201", credits: 4, semester: 2 },
    { name: "Digital Logic Design", code: "IT202", credits: 4, semester: 2 },
    {
      name: "Object Oriented Programming",
      code: "IT301",
      credits: 4,
      semester: 3,
    },
    { name: "Database Systems", code: "IT302", credits: 4, semester: 3 },
    { name: "Computer Networks", code: "IT303", credits: 4, semester: 3 },
    { name: "Operating Systems", code: "IT401", credits: 4, semester: 4 },
    { name: "Software Engineering", code: "IT402", credits: 4, semester: 4 },
    { name: "Web Development", code: "IT403", credits: 4, semester: 4 },
    { name: "Mobile App Development", code: "IT501", credits: 4, semester: 5 },
    { name: "Information Security", code: "IT502", credits: 4, semester: 5 },
    { name: "Data Mining", code: "IT503", credits: 4, semester: 5 },
    { name: "Cloud Infrastructure", code: "IT601", credits: 4, semester: 6 },
    { name: "Blockchain Technology", code: "IT602", credits: 4, semester: 6 },
    { name: "Full Stack Development", code: "IT603", credits: 4, semester: 6 },
  ],
};

// Use CSE subjects for CE and EEE as well with some modifications
subjectsByBranch["CE"] = [
  { name: "Engineering Mathematics I", code: "MA101", credits: 4, semester: 1 },
  { name: "Engineering Physics", code: "PH101", credits: 4, semester: 1 },
  { name: "Engineering Mechanics", code: "CE101", credits: 4, semester: 1 },
  {
    name: "Engineering Mathematics II",
    code: "MA102",
    credits: 4,
    semester: 2,
  },
  { name: "Surveying", code: "CE201", credits: 4, semester: 2 },
  { name: "Building Materials", code: "CE202", credits: 4, semester: 2 },
  { name: "Structural Analysis", code: "CE301", credits: 4, semester: 3 },
  { name: "Geotechnical Engineering", code: "CE302", credits: 4, semester: 3 },
  { name: "Hydraulics", code: "CE303", credits: 4, semester: 3 },
  { name: "Concrete Technology", code: "CE401", credits: 4, semester: 4 },
  {
    name: "Transportation Engineering",
    code: "CE402",
    credits: 4,
    semester: 4,
  },
  { name: "Environmental Engineering", code: "CE403", credits: 4, semester: 4 },
  { name: "Steel Structures", code: "CE501", credits: 4, semester: 5 },
  { name: "Water Resources", code: "CE502", credits: 4, semester: 5 },
  { name: "Construction Management", code: "CE503", credits: 4, semester: 5 },
  { name: "Earthquake Engineering", code: "CE601", credits: 4, semester: 6 },
  { name: "Smart Cities", code: "CE602", credits: 4, semester: 6 },
  { name: "Green Building", code: "CE603", credits: 4, semester: 6 },
];

subjectsByBranch["EEE"] = [
  { name: "Engineering Mathematics I", code: "MA101", credits: 4, semester: 1 },
  { name: "Engineering Physics", code: "PH101", credits: 4, semester: 1 },
  {
    name: "Basic Electrical Engineering",
    code: "EE101",
    credits: 4,
    semester: 1,
  },
  {
    name: "Engineering Mathematics II",
    code: "MA102",
    credits: 4,
    semester: 2,
  },
  { name: "Circuit Theory", code: "EE201", credits: 4, semester: 2 },
  { name: "Electromagnetic Fields", code: "EE202", credits: 4, semester: 2 },
  { name: "Electrical Machines I", code: "EE301", credits: 4, semester: 3 },
  { name: "Power Systems I", code: "EE302", credits: 4, semester: 3 },
  { name: "Control Systems", code: "EE303", credits: 4, semester: 3 },
  { name: "Electrical Machines II", code: "EE401", credits: 4, semester: 4 },
  { name: "Power Electronics", code: "EE402", credits: 4, semester: 4 },
  { name: "Instrumentation", code: "EE403", credits: 4, semester: 4 },
  { name: "High Voltage Engineering", code: "EE501", credits: 4, semester: 5 },
  { name: "Renewable Energy", code: "EE502", credits: 4, semester: 5 },
  { name: "Smart Grid", code: "EE503", credits: 4, semester: 5 },
  { name: "Electric Vehicles", code: "EE601", credits: 4, semester: 6 },
  { name: "Power Quality", code: "EE602", credits: 4, semester: 6 },
  { name: "Energy Management", code: "EE603", credits: 4, semester: 6 },
];

function randomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomNumber(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateEmail(
  firstName: string,
  lastName: string,
  rollNumber: string,
): string {
  return `${rollNumber.toLowerCase()}@college.edu`.replace(/\s/g, "");
}

function generatePhone(): string {
  return `+91${randomNumber(7000000000, 9999999999)}`;
}

function randomDate(start: Date, end: Date): Date {
  return new Date(
    start.getTime() + Math.random() * (end.getTime() - start.getTime()),
  );
}

async function main() {
  console.log("🌱 Starting B.Tech College seed...");

  // Clear existing data
  await prisma.alert.deleteMany();
  await prisma.assignmentSubmission.deleteMany();
  await prisma.assignment.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.mark.deleteMany();
  await prisma.exam.deleteMany();
  await prisma.staffSubject.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.student.deleteMany();
  await prisma.class.deleteMany();
  await prisma.teacher.deleteMany();
  await prisma.staff.deleteMany();
  await prisma.user.deleteMany();

  console.log("🗑️  Cleared existing data");

  // Create Admin User
  const adminPassword = await hash("admin123", 12);
  await prisma.user.create({
    data: {
      email: "admin@edu.com",
      password: adminPassword,
      name: "Dr. Ramesh Krishnamurthy",
      role: Role.ADMIN,
      isActive: true,
    },
  });

  console.log("👑 Created admin user (HOD)");

  // Create Faculty (Staff) Users
  const staffPassword = await hash("staff123", 12);

  const facultyData = [
    {
      name: "Dr. Rajesh Kumar",
      dept: "Computer Science",
      empId: "FAC001",
      email: "rajesh.kumar@edu.com",
    },
    {
      name: "Prof. Lakshmi Narayanan",
      dept: "Computer Science",
      empId: "FAC002",
      email: "lakshmi.n@edu.com",
    },
    {
      name: "Dr. Venkatesh Iyer",
      dept: "Electronics",
      empId: "FAC003",
      email: "venkatesh.i@edu.com",
    },
    {
      name: "Prof. Meenakshi Sundaram",
      dept: "Electronics",
      empId: "FAC004",
      email: "meenakshi.s@edu.com",
    },
    {
      name: "Dr. Karthik Raja",
      dept: "Mechanical",
      empId: "FAC005",
      email: "karthik.r@edu.com",
    },
    {
      name: "Prof. Anitha Kumari",
      dept: "Civil",
      empId: "FAC006",
      email: "anitha.k@edu.com",
    },
    {
      name: "Dr. Prakash Reddy",
      dept: "Electrical",
      empId: "FAC007",
      email: "prakash.r@edu.com",
    },
    {
      name: "Prof. Deepa Sharma",
      dept: "Information Technology",
      empId: "FAC008",
      email: "deepa.s@edu.com",
    },
  ];

  const staffUsers = await Promise.all(
    facultyData.map((faculty) =>
      prisma.user.create({
        data: {
          email: faculty.email,
          password: staffPassword,
          name: faculty.name,
          role: Role.STAFF,
          isActive: true,
          staffProfile: {
            create: {
              employeeId: faculty.empId,
              firstName: faculty.name
                .split(" ")[0]
                .replace("Dr.", "")
                .replace("Prof.", "")
                .trim(),
              lastName: faculty.name.split(" ").slice(-1)[0],
              email: faculty.email,
              phone: generatePhone(),
              department: faculty.dept,
            },
          },
        },
        include: { staffProfile: true },
      }),
    ),
  );

  console.log("👩‍🏫 Created faculty users");

  // Create Teachers (Professors)
  const teachers = await Promise.all(
    facultyData.map((faculty) =>
      prisma.teacher.create({
        data: {
          employeeId: faculty.empId + "_T",
          firstName: faculty.name
            .split(" ")[0]
            .replace("Dr.", "")
            .replace("Prof.", "")
            .trim(),
          lastName: faculty.name.split(" ").slice(-1)[0],
          email: faculty.email.replace("@college", ".teacher@college"),
          phone: generatePhone(),
          department: faculty.dept,
        },
      }),
    ),
  );

  console.log("👨‍🏫 Created teachers");

  // Create Classes (B.Tech Year + Branch + Section)
  // Format: "B.Tech CSE" Section "A", Year 1-4
  const classData: Array<{
    name: string;
    section: string;
    year: number;
    branchCode: string;
  }> = [];

  // Create classes for selected branches (CSE, ECE, IT for variety)
  const selectedBranches = ["CSE", "ECE", "IT", "ME"];

  for (const branchCode of selectedBranches) {
    const branch = branches.find((b) => b.code === branchCode);
    if (!branch) continue;

    // Year 1-4, Section A (and B for CSE)
    for (let year = 1; year <= 4; year++) {
      classData.push({
        name: `B.Tech ${branchCode}`,
        section: "A",
        year: 2024 - year + 1, // Batch year
        branchCode,
      });

      // Add Section B for CSE only
      if (branchCode === "CSE" && year <= 2) {
        classData.push({
          name: `B.Tech ${branchCode}`,
          section: "B",
          year: 2024 - year + 1,
          branchCode,
        });
      }
    }
  }

  const classes = await Promise.all(
    classData.map((cls, index) =>
      prisma.class.create({
        data: {
          name: cls.name,
          section: cls.section,
          year: cls.year,
          teacherId: teachers[index % teachers.length].id,
        },
      }),
    ),
  );

  // Store branch mapping for classes
  const classBranchMap = new Map<string, string>();
  classData.forEach((cls, index) => {
    classBranchMap.set(classes[index].id, cls.branchCode);
  });

  console.log("🏫 Created B.Tech classes");

  // Create Subjects for each class based on branch
  const subjects: any[] = [];
  const subjectStaffMap = new Map<string, string[]>(); // subjectId -> staffIds

  for (let i = 0; i < classes.length; i++) {
    const cls = classes[i];
    const branchCode = classBranchMap.get(cls.id) || "CSE";
    const branchSubjects =
      subjectsByBranch[branchCode] || subjectsByBranch["CSE"];

    // Calculate current semester based on year
    const currentYear = 2024;
    const batchYear = cls.year;
    const yearsCompleted = currentYear - batchYear;
    const currentSemester = Math.min(yearsCompleted * 2 + 1, 8); // Odd semester of current year

    // Get subjects for current and previous semesters
    const relevantSubjects = branchSubjects.filter(
      (s) => s.semester <= currentSemester,
    );

    for (const subjectData of relevantSubjects.slice(0, 6)) {
      // Limit to 6 subjects per class - Generate unique code with branch
      const uniqueCode = `${subjectData.code}-${branchCode}-${cls.section}-${cls.year}`;
      const subject = await prisma.subject.create({
        data: {
          name: subjectData.name,
          code: uniqueCode,
          description: `${subjectData.name} for ${cls.name} ${cls.section} (Batch ${cls.year})`,
          credits: subjectData.credits,
          classId: cls.id,
          teacherId: teachers[Math.floor(Math.random() * teachers.length)].id,
        },
      });
      subjects.push(subject);

      // Assign faculty to subjects based on department
      let staffIndex = 0;
      if (
        subjectData.name.includes("Programming") ||
        subjectData.name.includes("Data") ||
        subjectData.name.includes("Algorithm") ||
        subjectData.name.includes("Machine") ||
        subjectData.name.includes("Software")
      ) {
        staffIndex = randomNumber(0, 1); // CS faculty
      } else if (
        subjectData.name.includes("Circuit") ||
        subjectData.name.includes("Signal") ||
        subjectData.name.includes("Communication") ||
        subjectData.name.includes("VLSI")
      ) {
        staffIndex = randomNumber(2, 3); // ECE faculty
      } else if (
        subjectData.name.includes("Thermo") ||
        subjectData.name.includes("Fluid") ||
        subjectData.name.includes("Machine Design")
      ) {
        staffIndex = 4; // ME faculty
      } else if (
        subjectData.name.includes("Structural") ||
        subjectData.name.includes("Concrete")
      ) {
        staffIndex = 5; // CE faculty
      } else if (
        subjectData.name.includes("Power") ||
        subjectData.name.includes("Electrical")
      ) {
        staffIndex = 6; // EEE faculty
      } else if (
        subjectData.name.includes("Web") ||
        subjectData.name.includes("Mobile") ||
        subjectData.name.includes("Cloud")
      ) {
        staffIndex = 7; // IT faculty
      } else {
        staffIndex = randomNumber(0, 7);
      }

      const staffProfile = staffUsers[staffIndex]?.staffProfile;
      if (staffProfile) {
        await prisma.staffSubject.create({
          data: {
            staffId: staffProfile.id,
            subjectId: subject.id,
          },
        });
      }
    }
  }

  console.log("📚 Created subjects and faculty assignments");

  // Create Students
  const students: any[] = [];
  for (const cls of classes) {
    const branchCode = classBranchMap.get(cls.id) || "CSE";
    const studentsPerClass = branchCode === "CSE" ? 60 : 45; // More students in CSE
    const actualStudents = Math.min(studentsPerClass, 20); // Limit for demo

    for (let i = 0; i < actualStudents; i++) {
      const firstName = randomElement(firstNames);
      const lastName = randomElement(lastNames);
      const rollNumber = `${cls.year}${branchCode}${cls.section}${String(i + 1).padStart(3, "0")}`;

      const student = await prisma.student.create({
        data: {
          rollNumber,
          firstName,
          lastName,
          email: generateEmail(firstName, lastName, rollNumber),
          phone: generatePhone(),
          dateOfBirth: randomDate(new Date(2000, 0, 1), new Date(2005, 11, 31)),
          gender: randomElement([Gender.MALE, Gender.FEMALE]),
          address: `${randomNumber(1, 500)}, ${randomElement(["MG Road", "Jubilee Hills", "Banjara Hills", "Koramangala", "Whitefield", "Electronic City", "HITEC City"])}, ${randomElement(["Bangalore", "Hyderabad", "Chennai", "Pune", "Mumbai"])}`,
          guardianName: `${randomElement(firstNames)} ${lastName}`,
          guardianPhone: generatePhone(),
          classId: cls.id,
        },
      });
      students.push(student);
    }
  }

  console.log("👨‍🎓 Created B.Tech students");

  // Create Exams (University pattern)
  const examTypes = [
    { name: "Internal Assessment 1", type: ExamType.UNIT_TEST, maxMarks: 20 },
    { name: "Internal Assessment 2", type: ExamType.UNIT_TEST, maxMarks: 20 },
    { name: "Mid Semester", type: ExamType.MID_TERM, maxMarks: 30 },
    { name: "End Semester", type: ExamType.FINAL, maxMarks: 70 },
    { name: "Lab Practical", type: ExamType.PRACTICAL, maxMarks: 30 },
  ];

  const exams: any[] = [];
  for (const subject of subjects) {
    for (const examType of examTypes) {
      // Skip practical for non-lab subjects
      if (
        examType.type === ExamType.PRACTICAL &&
        !subject.name.includes("Lab") &&
        !subject.name.includes("Programming") &&
        !subject.name.includes("Practical")
      ) {
        continue;
      }

      const exam = await prisma.exam.create({
        data: {
          name: `${examType.name} - ${subject.name}`,
          type: examType.type,
          date: randomDate(new Date(2024, 0, 1), new Date(2024, 11, 31)),
          maxMarks: examType.maxMarks,
          passingMarks: Math.floor(examType.maxMarks * 0.4), // 40% passing
          subjectId: subject.id,
        },
      });
      exams.push(exam);
    }
  }

  console.log("📝 Created exams");

  // Create Marks
  for (const student of students) {
    const studentClass = classes.find((c) => c.id === student.classId);
    const classSubjects = subjects.filter(
      (s) => s.classId === studentClass?.id,
    );

    for (const subject of classSubjects) {
      const subjectExams = exams.filter((e) => e.subjectId === subject.id);

      // Determine student performance level
      const performanceLevel = Math.random();
      let basePerformance: number;
      if (performanceLevel > 0.75) {
        basePerformance = randomNumber(75, 95); // High performer (O, A+, A)
      } else if (performanceLevel > 0.35) {
        basePerformance = randomNumber(55, 75); // Average performer (B+, B, C)
      } else if (performanceLevel > 0.1) {
        basePerformance = randomNumber(40, 55); // Below average (D, E)
      } else {
        basePerformance = randomNumber(20, 40); // Fail (F)
      }

      for (const exam of subjectExams) {
        const variation = randomNumber(-10, 10);
        const percentage = Math.min(
          100,
          Math.max(0, basePerformance + variation),
        );
        const marksObtained = Math.round((percentage / 100) * exam.maxMarks);

        await prisma.mark.create({
          data: {
            marksObtained,
            remarks:
              percentage >= 90
                ? "Outstanding"
                : percentage >= 75
                  ? "Excellent"
                  : percentage >= 60
                    ? "Good"
                    : percentage >= 40
                      ? "Pass"
                      : "Needs Improvement",
            studentId: student.id,
            subjectId: subject.id,
            examId: exam.id,
          },
        });
      }
    }
  }

  console.log("✅ Created marks");

  // Create Attendance (last 90 days - one semester)
  const today = new Date();
  for (const student of students) {
    const attendanceRate = Math.random();
    let presentProbability: number;
    if (attendanceRate > 0.7) {
      presentProbability = 0.92; // Good attendance (>85%)
    } else if (attendanceRate > 0.3) {
      presentProbability = 0.78; // Average attendance (75-85%)
    } else {
      presentProbability = 0.65; // Low attendance (<75%)
    }

    for (let i = 0; i < 90; i++) {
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
      } else if (rand < presentProbability + 0.08) {
        status = AttendanceStatus.EXCUSED;
      } else {
        status = AttendanceStatus.ABSENT;
      }

      await prisma.attendance.create({
        data: {
          date,
          status,
          remarks:
            status === AttendanceStatus.ABSENT
              ? "Absent"
              : status === AttendanceStatus.EXCUSED
                ? "Medical/OD"
                : null,
          studentId: student.id,
        },
      });
    }
  }

  console.log("📅 Created attendance records");

  // Create Assignments
  const assignmentTypes = [
    "Lab Assignment",
    "Programming Assignment",
    "Mini Project",
    "Case Study",
    "Technical Report",
    "Presentation",
  ];

  const assignments: any[] = [];
  for (const subject of subjects) {
    for (let i = 0; i < 3; i++) {
      const assignment = await prisma.assignment.create({
        data: {
          title: `${randomElement(assignmentTypes)} ${i + 1} - ${subject.name}`,
          description: `Complete the assignment as per the guidelines. Submit before the deadline.`,
          dueDate: randomDate(new Date(2024, 0, 1), new Date(2024, 11, 31)),
          maxMarks: randomNumber(20, 50),
          subjectId: subject.id,
        },
      });
      assignments.push(assignment);
    }
  }

  console.log("📋 Created assignments");

  // Create Assignment Submissions
  for (const student of students) {
    const studentClass = classes.find((c) => c.id === student.classId);
    const classSubjects = subjects.filter(
      (s) => s.classId === studentClass?.id,
    );
    const classAssignments = assignments.filter((a) =>
      classSubjects.some((s) => s.id === a.subjectId),
    );

    for (const assignment of classAssignments) {
      const submissionChance = Math.random();
      let status: SubmissionStatus;
      let marksObtained: number | null = null;
      let submittedAt: Date | null = null;

      if (submissionChance > 0.9) {
        status = SubmissionStatus.PENDING;
      } else if (submissionChance > 0.8) {
        status = SubmissionStatus.LATE;
        submittedAt = new Date(assignment.dueDate);
        submittedAt.setDate(submittedAt.getDate() + randomNumber(1, 5));
        marksObtained = randomNumber(
          Math.floor(assignment.maxMarks * 0.3),
          Math.floor(assignment.maxMarks * 0.6),
        );
      } else {
        status = SubmissionStatus.GRADED;
        submittedAt = randomDate(
          new Date(assignment.dueDate.getTime() - 7 * 24 * 60 * 60 * 1000),
          assignment.dueDate,
        );
        marksObtained = randomNumber(
          Math.floor(assignment.maxMarks * 0.5),
          assignment.maxMarks,
        );
      }

      await prisma.assignmentSubmission.create({
        data: {
          submittedAt,
          marksObtained,
          status,
          remarks:
            status === SubmissionStatus.PENDING
              ? "Not submitted"
              : status === SubmissionStatus.LATE
                ? "Late submission"
                : "Evaluated",
          studentId: student.id,
          assignmentId: assignment.id,
        },
      });
    }
  }

  console.log("📤 Created assignment submissions");

  // Create Alerts
  for (const student of students) {
    const attendanceRecords = await prisma.attendance.findMany({
      where: { studentId: student.id },
    });

    const totalDays = attendanceRecords.length;
    const presentDays = attendanceRecords.filter(
      (a) =>
        a.status === AttendanceStatus.PRESENT ||
        a.status === AttendanceStatus.LATE,
    ).length;
    const attendancePercentage =
      totalDays > 0 ? (presentDays / totalDays) * 100 : 0;

    // Low attendance alert (below 75% - University requirement)
    if (attendancePercentage < 75) {
      await prisma.alert.create({
        data: {
          type: AlertType.LOW_ATTENDANCE,
          title: "Attendance Shortage Warning",
          message: `Current attendance: ${attendancePercentage.toFixed(1)}%. Minimum 75% required for exam eligibility. ${(75 - attendancePercentage).toFixed(1)}% shortage.`,
          studentId: student.id,
        },
      });
    }

    // Check academic performance
    const marks = await prisma.mark.findMany({
      where: { studentId: student.id },
      include: { exam: true },
    });

    const failedExams = marks.filter(
      (m) => m.marksObtained < m.exam.passingMarks,
    );
    if (failedExams.length > 2) {
      await prisma.alert.create({
        data: {
          type: AlertType.POOR_PERFORMANCE,
          title: "Academic Performance Alert",
          message: `Failed ${failedExams.length} subjects. Academic counseling recommended. Risk of backlog.`,
          studentId: student.id,
        },
      });
    }

    // Missing assignments
    const pendingSubmissions = await prisma.assignmentSubmission.count({
      where: { studentId: student.id, status: SubmissionStatus.PENDING },
    });

    if (pendingSubmissions > 2) {
      await prisma.alert.create({
        data: {
          type: AlertType.MISSING_ASSIGNMENT,
          title: "Pending Assignments",
          message: `${pendingSubmissions} assignments not submitted. Internal marks at risk.`,
          studentId: student.id,
        },
      });
    }

    // Top performer recognition
    const averageScore =
      marks.length > 0
        ? marks.reduce(
            (sum, m) => sum + (m.marksObtained / m.exam.maxMarks) * 100,
            0,
          ) / marks.length
        : 0;

    if (averageScore > 85 && attendancePercentage > 85) {
      await prisma.alert.create({
        data: {
          type: AlertType.IMPROVEMENT,
          title: "Academic Excellence",
          message: `Outstanding performance with ${averageScore.toFixed(1)}% average. Eligible for Dean's List / Scholarship.`,
          studentId: student.id,
        },
      });
    }
  }

  console.log("🔔 Created alerts");

  console.log("");
  console.log("✨ B.Tech College Analytics seed completed!");
  console.log("");
  console.log("📧 Login Credentials:");
  console.log("   Admin (HOD): admin@edu.com / admin123");
  console.log("   ");
  console.log("   Staff Users (password: staff123):");
  console.log("   - rajesh.kumar@edu.com (Computer Science)");
  console.log("   - lakshmi.n@edu.com (Computer Science)");
  console.log("   - venkatesh.i@edu.com (Electronics)");
  console.log("   - meenakshi.s@edu.com (Electronics)");
  console.log("   - karthik.r@edu.com (Mechanical)");
  console.log("   - anitha.k@edu.com (Civil)");
  console.log("   - prakash.r@edu.com (Electrical)");
  console.log("   - deepa.s@edu.com (Information Technology)");
  console.log("");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
