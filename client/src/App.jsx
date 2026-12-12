import { useState, useRef, useEffect } from "react";

const API_URL = "http://localhost:5000/api/chat";

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  // Naya message aane par neeche tak scroll karo
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const newMessages = [...messages, { role: "user", content: text }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Request failed");

      setMessages([...newMessages, { role: "assistant", content: data.text }]);
    } catch (err) {
      console.error(err);
      setMessages([
        ...newMessages,
        { role: "assistant", content: "Sorry, something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") sendMessage();
  };

  return (
    <div className="h-screen bg-slate-100">
      <div className="mx-auto flex h-full max-w-2xl flex-col bg-white shadow-lg">
        {/* Header */}
        <div className="border-b border-slate-200 p-4 text-xl font-semibold">
          AI Chatbot
        </div>

        {/* Messages */}
        <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
          {messages.length === 0 && (
            <div className="m-auto text-slate-400">
              Kuch poochein, chat shuru karein...
            </div>
          )}

          {messages.map((m, i) => (
            <div
              key={i}
              className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-2 leading-relaxed ${
                m.role === "user"
                  ? "self-end bg-blue-600 text-white"
                  : "self-start bg-slate-100 text-slate-900"
              }`}
            >
              {m.content}
            </div>
          ))}

          {loading && (
            <div className="self-start rounded-2xl bg-slate-100 px-4 py-2 text-slate-500">
              Typing...
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input bar */}
        <div className="flex gap-2 border-t border-slate-200 p-3">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Apna message likhein..."
            className="flex-1 rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
          />
          <button
            onClick={sendMessage}
            disabled={loading}
            className="rounded-xl bg-blue-600 px-5 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;