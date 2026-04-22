
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function checkTasks() {
  try {
    const tasks = await prisma.housekeepingTask.findMany({
      include: {
        room: true,
        assignee: true
      }
    });
    console.log("Tasks found:", JSON.stringify(tasks, null, 2));
  } catch (e) {
    console.error("Query failed:", e);
  } finally {
    await prisma.$disconnect();
  }
}

checkTasks();
