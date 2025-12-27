import { PrismaClient, AttendanceStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function seedAttendance() {
  console.log('Seeding attendance data...');

  // Get all students
  const students = await prisma.student.findMany({
    select: { id: true },
  });

  if (students.length === 0) {
    console.log('No students found. Please seed students first.');
    return;
  }

  console.log(`Found ${students.length} students`);

  // Generate attendance for the last 30 days
  const today = new Date();
  const attendanceRecords = [];

  for (let dayOffset = 0; dayOffset < 30; dayOffset++) {
    const date = new Date(today);
    date.setDate(date.getDate() - dayOffset);
    date.setHours(0, 0, 0, 0);

    // Skip weekends
    const dayOfWeek = date.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) continue;

    for (const student of students) {
      // Random attendance status with realistic distribution
      // 85% present, 5% late, 3% excused, 7% absent
      const rand = Math.random() * 100;
      let status: AttendanceStatus;

      if (rand < 85) {
        status = AttendanceStatus.PRESENT;
      } else if (rand < 90) {
        status = AttendanceStatus.LATE;
      } else if (rand < 93) {
        status = AttendanceStatus.EXCUSED;
      } else {
        status = AttendanceStatus.ABSENT;
      }

      attendanceRecords.push({
        studentId: student.id,
        date: date,
        status: status,
        remarks: status === AttendanceStatus.EXCUSED ? 'Medical leave' :
                 status === AttendanceStatus.LATE ? 'Late by 10 mins' : null,
      });
    }
  }

  console.log(`Creating ${attendanceRecords.length} attendance records...`);

  // Delete existing attendance records first
  await prisma.attendance.deleteMany({});

  // Insert in batches to avoid timeout
  const batchSize = 1000;
  for (let i = 0; i < attendanceRecords.length; i += batchSize) {
    const batch = attendanceRecords.slice(i, i + batchSize);
    await prisma.attendance.createMany({
      data: batch,
      skipDuplicates: true,
    });
    console.log(`Inserted ${Math.min(i + batchSize, attendanceRecords.length)} / ${attendanceRecords.length} records`);
  }

  console.log('Attendance seeding completed!');

  // Print summary
  const summary = await prisma.attendance.groupBy({
    by: ['status'],
    _count: true,
  });

  console.log('\nAttendance Summary:');
  summary.forEach((s) => {
    console.log(`  ${s.status}: ${s._count}`);
  });
}

seedAttendance()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
