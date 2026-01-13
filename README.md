# Freetimestuff

A modern project and task management application built with Next.js, Prisma, and Tailwind CSS. This application allows users to create projects, manage task lists, and track tasks with multiple assignees, priorities, and status updates.

## 🚀 Features

- **Project Management**: Create and organize projects easily.
- **Task Lists**: Group tasks within projects using customizable lists.
- **Advanced Task Tracking**:
  - Assign tasks to multiple users.
  - Set task priorities (Low, Medium, High).
  - Track task status (Pending, In Progress, Completed).
  - Add due dates and descriptions.
- **Task History & Comments**: Keep track of all changes and collaborate with team members through comments.
- **User Authentication & Roles**: Secure login with JWT and role-based access control.
- **Responsive Dashboard**: A sleek, user-friendly interface for managing your work efficiently.

## 🛠️ Tech Stack

- **Framework**: [Next.js 15+](https://nextjs.org/) (App Router)
- **Database**: [Prisma ORM](https://www.prisma.io/) with MySQL
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
- **UI Components**: [Radix UI](https://www.radix-ui.com/) & [Lucide React](https://lucide.dev/)
- **Authentication**: JWT & bcryptjs
- **Icons**: Lucide React

## 🏁 Getting Started

### Prerequisites

- Node.js (Latest LTS recommended)
- MySQL database instance

### Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd freetimestuff
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   Create a `.env` file in the root directory and add your database connection string:
   ```env
   DATABASE_URL="mysql://user:password@localhost:3306/freetimestuff"
   JWT_SECRET="your_jwt_secret"
   ```

4. **Initialize the database**:
   ```bash
   npm run db:push
   npm run db:seed
   ```

5. **Run the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📜 Available Scripts

- `npm run dev`: Starts the Next.js development server.
- `npm run build`: Builds the application for production.
- `npm run start`: Starts the production server.
- `npm run lint`: Runs ESLint for code quality checks.
- `npm run db:push`: Pushes Prisma schema changes to the database.
- `npm run db:seed`: Seeds the database with initial data.
- `npm run db:studio`: Opens Prisma Studio to view and edit data.

## 📂 Project Structure

- `/app`: Next.js App Router (Routes, Layouts, API endpoints).
- `/components`: Reusable UI components.
- `/lib`: Utility functions and shared library code (e.g., Prisma client).
- `/prisma`: Database schema and seeding scripts.
- `/public`: Static assets.
- `/hooks`: Custom React hooks.

## 🤝 Contributing

Feel free to open issues or submit pull requests to improve the project!
