# Student Performance Analytics Dashboard

A comprehensive web-based application for analyzing and tracking students' academic performance using data-driven insights. Built with Next.js, Three.js, Framer Motion, and PostgreSQL.

## Features

- **Real-time Analytics**: Dynamic charts and instant performance insights
- **Student Management**: Comprehensive profiles with academic history
- **Attendance Tracking**: Monitor patterns and identify at-risk students
- **Automated Reports**: Generate PDF and Excel reports with one click
- **Smart Alerts**: Notifications for low attendance and performance issues
- **3D Visualizations**: Beautiful Three.js animations and interactive elements
- **Responsive Design**: Works seamlessly on desktop and mobile

## Tech Stack

- **Frontend**: Next.js 14, React 19, TypeScript
- **Styling**: Tailwind CSS 4, Framer Motion
- **3D Graphics**: Three.js, React Three Fiber, React Three Drei
- **Charts**: Recharts
- **Database**: PostgreSQL with Prisma ORM
- **Reports**: jsPDF, xlsx

## Prerequisites

- Node.js 18+
- pnpm
- Docker & Docker Compose

## Getting Started

### 1. Clone and Install Dependencies

```bash
cd student-analytics
pnpm install
```

### 2. Start the Database

```bash
# Start PostgreSQL with Docker
docker-compose up -d
```

### 3. Set Up the Database

```bash
# Generate Prisma client and push schema
pnpm db:push

# Seed the database with demo data
pnpm db:seed
```

### 4. Run the Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Quick Setup (All in One)

```bash
pnpm setup
```

This will:
1. Start Docker containers
2. Push the database schema
3. Seed the database with demo data

## Available Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start development server |
| `pnpm build` | Build for production |
| `pnpm start` | Start production server |
| `pnpm db:push` | Push Prisma schema to database |
| `pnpm db:seed` | Seed database with demo data |
| `pnpm db:studio` | Open Prisma Studio |
| `pnpm docker:up` | Start Docker containers |
| `pnpm docker:down` | Stop Docker containers |

## Database Configuration

The default database connection is:

```
DATABASE_URL="postgresql://student_admin:student_pass_2024@localhost:5432/student_analytics?schema=public"
```

You can modify this in the `.env` file. When you provide your own database URL later, update this value.

## Project Structure

```
student-analytics/
├── prisma/
│   ├── schema.prisma    # Database schema
│   └── seed.ts          # Seed data script
├── src/
│   ├── app/             # Next.js app router pages
│   │   ├── api/         # API routes
│   │   └── dashboard/   # Dashboard pages
│   ├── components/      # React components
│   │   ├── charts/      # Chart components
│   │   ├── dashboard/   # Dashboard components
│   │   ├── three/       # Three.js 3D components
│   │   └── ui/          # UI components
│   └── lib/             # Utilities and helpers
├── docker-compose.yml   # Docker configuration
└── package.json
```

## Pages

- `/` - Landing page with 3D hero section
- `/dashboard` - Main dashboard with overview
- `/dashboard/students` - Student list and search
- `/dashboard/performance` - Performance analytics
- `/dashboard/attendance` - Attendance tracking
- `/dashboard/alerts` - Alert management
- `/dashboard/reports` - Report generation

## API Routes

- `GET /api/dashboard/stats` - Dashboard statistics
- `GET /api/students` - List students with filters
- `GET /api/performance` - Performance data
- `GET /api/attendance` - Attendance data
- `GET /api/alerts` - Alerts list
- `GET /api/classes` - Classes list

## Demo Data

The seed script creates:
- 4 Teachers
- 4 Classes (Class 10A, 10B, 11A, 12A)
- 5 Subjects per class
- 60 Students (15 per class)
- Exam marks for each student
- 60 days of attendance records
- Assignments and submissions
- Performance-based alerts

## License

MIT
