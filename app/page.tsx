"use client";
import BottomChatBar from "@/components/BottomChatBar";
import { generateOpenAIText } from "@/lib/ai/chat.server";
import { saveChatLog, getChatLogs } from "@/lib/db/save-chat-log";
import React, { useState, useEffect } from "react";

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
}

const HomePage = () => {
  const [phone, setPhone] = useState<string>("");

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      content: "Hello I am Ooak, can I know you're query?",
      isUser: false,
      timestamp: new Date(),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const loadChatHistory = async () => {
      if (phone && phone.length === 10) {
        try {
          const chatLogs = await getChatLogs(phone);
          if (chatLogs.length > 0) {
            const historyMessages: Message[] = chatLogs.map((log, index) => ({
              id: `history-${log.id}`,
              content: log.message,
              isUser: log.type === "user",
              timestamp: log.timestamp || new Date(),
            }));
            setMessages([
              {
                id: "1",
                content: "Hello I am Ooak, can I know you're query?",
                isUser: false,
                timestamp: new Date(),
              },
              ...historyMessages,
            ]);
          }
        } catch (error) {
          console.error("Error loading chat history:", error);
        }
      } else {
        setMessages([
          {
            id: "1",
            content: "Hello I am Ooak, can I know you're query?",
            isUser: false,
            timestamp: new Date(),
          },
        ]);
      }
    };
    loadChatHistory();
  }, [phone]);

  const addMessage = async (content: string, isUser: boolean) => {
    const newMessage: Message = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      content,
      isUser,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, newMessage]);
    
    if (phone && phone.length === 10) {
      try {
        await saveChatLog(phone, content, isUser ? "user" : "bot");
      } catch (error) {
        console.error("Error saving message to database:", error);
      }
    }
    
    return newMessage;
  };


  const handleSendMessage = async (message: string) => {
    if (!phone || phone.length !== 10) {
      await addMessage(
        "Please enter a valid 10-digit phone number before sending a message.",
        false
      );
      return;
    }
    await addMessage(message, true);
    setIsLoading(true);

    try {
      console.log("Starting AI response generation...");
      const response = await generateOpenAIText(message, phone);

      if (response) {
        await addMessage(response, false);
      } else {
        await addMessage("Sorry, I couldn't generate a response. Please try again.", false);
      }
    } catch (error) {
      console.error("Error generating AI response:", error);
      await addMessage(
        "Sorry, I encountered an error while processing your request. Please try again.",
        false
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen text-gray-200">
      <div className="fixed bg-[#222222] p-4 bottom-0 right-0 mb-3 mr-3 rounded-xl z-50">
        <label htmlFor="phone-input" className="block text-gray-200 mb-2">
          Enter your phone number:
        </label>
        <input
          id="phone-input"
          type="tel"
          placeholder="e.g. 123-456-7890"
          className="rounded-lg px-3 py-2 bg-[#373737] text-white placeholder-gray-400 outline-none w-full min-h-[44px] text-base touch-manipulation"
          autoComplete="tel"
          inputMode="numeric"
          maxLength={10}
          value={phone}
          onChange={(e) => {
            const value = e.target.value.replace(/\D/g, "");
            setPhone(value.slice(0, 10));
          }}
        />
      </div>
      <div className="max-w-4xl mx-auto pt-4 pb-32 mb-16">
        <div className="space-y-6">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${
                message.isUser ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                  message.isUser ? "bg-[#373737] text-white" : "text-gray-200"
                }`}
              >
                <div className="whitespace-pre-wrap">{message.content}</div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="max-w-[85%] rounded-2xl px-4 py-3 text-gray-200">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <BottomChatBar onSendMessage={handleSendMessage} />
    </div>
  );
};

export default HomePage;
