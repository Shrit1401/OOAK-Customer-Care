"use server";

import prisma from "./prisma";

export async function saveChatLog(
  phone: string,
  message: string,
  type: "user" | "bot"
) {
  try {
    await prisma.chat_logs_bot.create({
      data: {
        phone,
        message,
        type,
      },
    });
  } catch (error) {
    console.error("Error saving chat log:", error);
    throw error;
  }
}

export async function getChatLogs(phone: string) {
  try {
    const logs = await prisma.chat_logs_bot.findMany({
      where: {
        phone,
      },
      orderBy: {
        timestamp: "asc",
      },
    });
    return logs;
  } catch (error) {
    console.error("Error fetching chat logs:", error);
    throw error;
  }
}

