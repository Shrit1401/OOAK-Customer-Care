"use server";

import axios from 'axios';
import { systemPrompts } from "./prompt";
import { getChatLogs } from "@/lib/db/save-chat-log";

const OLLAMA_URL = "http://localhost:11434";
const OLLAMA_MODEL = "gpt-oss:20b";

export const summarizeChatLog = async (messages: Array<{ role: string; content: string }>) => {
  const messagesText = messages.map(m => `${m.role}: ${m.content}`).join("\n");
  
  const response = await axios.post(`${OLLAMA_URL}/api/chat`, {
    model: OLLAMA_MODEL,
    temperature: 0.5,
    messages: [
      {
        role: "system",
        content: "You are a helpful assistant that summarizes conversation history. Provide a concise summary that captures the key points, context, and important details from the conversation.",
      },
      {
        role: "user",
        content: `Please summarize the following conversation history:\n\n${messagesText}`,
      }
    ],
    stream: false,
  });

  return response.data?.message?.content ??
           response.data?.response ??
           response.data?.choices?.[0]?.message?.content ??
           response.data?.text ??
           "No summary available";
};

export const generateOpenAIText = async (query: string, phone?: string) => {
  const messages: Array<{ role: string; content: string }> = [
    {
      role: "system",
      content: systemPrompts,
    },
    {
      role: "system",
      content: "https://www.ooak.photography/ this is our website and this is our https://www.instagram.com/ooak.photography",
    },
  ];

  if (phone) {
    const chatLogs = await getChatLogs(phone);
    
    if (chatLogs.length > 0) {
      const chatHistory = chatLogs.map(log => ({
        role: log.type === "user" ? "user" : "assistant",
        content: log.message,
      }));

      if (chatHistory.length > 10) {
        const first10Messages = chatHistory.slice(0, 10);
        const remainingMessages = chatHistory.slice(10);
        
        const summary = await summarizeChatLog(remainingMessages);
        
        messages.push({
          role: "system",
          content: `Previous conversation summary: ${summary}`,
        });
        
        first10Messages.forEach(msg => {
          messages.push(msg);
        });
      } else {
        chatHistory.forEach(msg => {
          messages.push(msg);
        });
      }
    }
  }

  messages.push({
    role: "user",
    content: query,
  });

  const response = await axios.post(`${OLLAMA_URL}/api/chat`, {
    model: OLLAMA_MODEL,
    temperature: 0.7,
    messages,
    stream: false,
  });

  return response.data?.message?.content ??
           response.data?.response ??
           response.data?.choices?.[0]?.message?.content ??
           response.data?.text;
};