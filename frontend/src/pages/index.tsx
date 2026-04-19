import React, { useState, useRef, useEffect } from "react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  toolResults?: Array<{ toolName: string; result: string }>;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hello! I'm a Strands agent powered by AG-UI. Try asking me to greet someone or tell you the time!",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:3001/api/copilotkit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userMessage: input,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        const errorMessage = errorData.error || `HTTP error: ${response.status}`;
        throw new Error(errorMessage);
      }

      const data = await response.json();

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.message,
        toolResults: data.toolResults,
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      let errorText = error instanceof Error ? error.message : "Unknown error";

      // Provide helpful context for common errors
      if (errorText.includes("credit balance")) {
        errorText +=
          "\n\n💳 Please add credits at: https://console.anthropic.com/account/billing/overview";
      } else if (errorText.includes("invalid_api_key")) {
        errorText +=
          "\n\n🔑 Check your ANTHROPIC_API_KEY in backend/.env";
      } else if (errorText.includes("connection refused") || errorText.includes("fetch")) {
        errorText +=
          "\n\n⚠️ Make sure the backend is running: cd backend && npm run dev";
      }

      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `Error: ${errorText}`,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 shadow-lg">
        <h1 className="text-3xl font-bold">🤖 Strands + AG-UI Demo</h1>
        <p className="text-blue-100 mt-1">Chat with your AI agent</p>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-2xl rounded-lg p-4 ${
                msg.role === "user"
                  ? "bg-blue-600 text-white rounded-br-none"
                  : "bg-white text-gray-900 rounded-bl-none border border-gray-200 shadow"
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.content}</p>

              {/* Tool Results */}
              {msg.toolResults && msg.toolResults.length > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-300">
                  <p className="text-xs font-semibold mb-2 opacity-75">
                    Tool Results:
                  </p>
                  {msg.toolResults.map((tool, idx) => (
                    <div
                      key={idx}
                      className="text-sm bg-gray-50 p-2 rounded mb-2 last:mb-0"
                    >
                      <span className="font-mono font-semibold">
                        {tool.toolName}
                      </span>
                      <p className="text-gray-700">{tool.result}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white text-gray-900 rounded-lg p-4 rounded-bl-none border border-gray-200 shadow">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div
                  className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                  style={{ animationDelay: "0.1s" }}
                ></div>
                <div
                  className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                  style={{ animationDelay: "0.2s" }}
                ></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <div className="border-t border-gray-200 bg-white p-4 shadow-lg">
        <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto">
          <div className="flex space-x-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Try: 'Greet Alice' or 'What time is it?'"
              disabled={isLoading}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:bg-gray-100"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              {isLoading ? "..." : "Send"}
            </button>
          </div>
        </form>

        {/* Instructions */}
        <div className="max-w-4xl mx-auto mt-4 p-3 bg-blue-50 border border-blue-200 rounded text-sm text-blue-800">
          <strong>Try these:</strong> Ask the agent to "greet [name]" or "what time is it?"
        </div>
      </div>
    </div>
  );
}
