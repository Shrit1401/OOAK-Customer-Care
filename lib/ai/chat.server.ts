"use server";

import axios from 'axios';
import { systemPrompts } from "./prompt";

const OLLAMA_URL = "http://localhost:11434";
const OLLAMA_MODEL = "gpt-oss:20b";

export const generateOpenAIText = async (query: string) => {
  const response = await axios.post(`${OLLAMA_URL}/api/chat`, {
    model: OLLAMA_MODEL,
    temperature: 0.7,
    messages: [
      {
        role: "system",
        content: systemPrompts,
      },
      {
        role: "system",
        content: "https://www.ooak.photography/ this is our website and this is our https://www.instagram.com/ooak.photography",
      },
      {
        role: "user",
        content: query,
      }
    ],
    stream: false,
  });

  return response.data?.message?.content ??
           response.data?.response ??
           response.data?.choices?.[0]?.message?.content ??
           response.data?.text;
};
