"use client";
import BottomChatBar from "@/components/BottomChatBar";
import { generateOpenAIText } from "@/lib/ai/chat.server";
import React, { useState } from "react";

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
}

const HomePage = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      content: "Hello I am Ooak, can I know you're query?",
      isUser: false,
      timestamp: new Date(),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const addMessage = (content: string, isUser: boolean) => {
    const newMessage: Message = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      content,
      isUser,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, newMessage]);
    return newMessage;
  };

  const updateMessage = (id: string, content: string) => {
    setMessages((prev) =>
      prev.map((msg) => (msg.id === id ? { ...msg, content } : msg))
    );
  };

  const handleSendMessage = async (message: string) => {
    addMessage(message, true);
    setIsLoading(true);

    try {
      console.log("Starting AI response generation...");
      const response = await generateOpenAIText(message);

      if (response) {
        addMessage(response, false);
      } else {
        addMessage("Sorry, I couldn't generate a response. Please try again.", false);
      }
    } catch (error) {
      console.error("Error generating AI response:", error);
      addMessage(
        "Sorry, I encountered an error while processing your request. Please try again.",
        false
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen text-gray-200">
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
