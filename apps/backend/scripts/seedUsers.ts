import { prisma } from "../src/lib/prisma"
import bcrypt from "bcrypt";

async function main() {
  const users = [];

  for (let i = 1; i <=500; i++) {
    users.push({
      username: `user${i}`,
      password: await bcrypt.hash("password123", 10),
    });
  }

  await prisma.user.createMany({
    data: users,
    skipDuplicates: true,
  });

  console.log("✅ 500 users seeded");
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect());