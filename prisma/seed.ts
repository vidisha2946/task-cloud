import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Create roles
  const managerRole = await prisma.role.upsert({
    where: { roleName: "Manager" },
    update: {},
    create: { roleName: "Manager" },
  });

  const employeeRole = await prisma.role.upsert({
    where: { roleName: "Employee" },
    update: {},
    create: { roleName: "Employee" },
  });

  // Create test manager
  const managerPassword = await hash("password123", 12);
  const manager = await prisma.user.upsert({
    where: { email: "manager@test.com" },
    update: {},
    create: {
      userName: "TestManager",
      email: "manager@test.com",
      passwordHash: managerPassword,
    },
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: manager.id, roleId: managerRole.id } },
    update: {},
    create: { userId: manager.id, roleId: managerRole.id },
  });

  // Create test employee
  const employeePassword = await hash("password123", 12);
  const employee = await prisma.user.upsert({
    where: { email: "employee@test.com" },
    update: {},
    create: {
      userName: "TestEmployee",
      email: "employee@test.com",
      passwordHash: employeePassword,
    },
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: employee.id, roleId: employeeRole.id } },
    update: {},
    create: { userId: employee.id, roleId: employeeRole.id },
  });

  console.log("✅ Seeded test users:");
  console.log("   Manager: manager@test.com / password123");
  console.log("   Employee: employee@test.com / password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
