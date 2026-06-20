import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const SALT_ROUNDS = 12;

async function main() {
  console.log("🌱 Seeding database...");

  const testUsers = [
    {
      email: "alice@example.com",
      fullName: "Alice Smith",
      password: "password123",
    },
    {
      email: "bob@example.com",
      fullName: "Bob Jones",
      password: "password123",
    },
    {
      email: "charlie@example.com",
      fullName: "Charlie Brown",
      password: "password123",
    },
  ];

  for (const user of testUsers) {
    const existingUser = await prisma.user.findUnique({
      where: { email: user.email },
    });

    if (existingUser) {
      console.log(`👤 User with email ${user.email} already exists.`);
      continue;
    }

    const hashedPassword = await bcrypt.hash(user.password, SALT_ROUNDS);

    const created = await prisma.user.create({
      data: {
        email: user.email,
        fullName: user.fullName,
        password: hashedPassword,
      },
    });

    console.log(`✅ Created User: ${created.fullName} (${created.email}) - ID: ${created.id}`);
  }

  console.log("🏁 Seeding complete!");
}

main()
  .catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
