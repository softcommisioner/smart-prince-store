import { MessageSquare, Send, X, Loader2 } from "lucide-react";
import { FormEvent, useEffect, useRef, useState } from "react";
import { STORE_INFO } from "../data/catalog";
import { Product } from "../types/store";

interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
}

interface ShoppingAssistantWidgetProps {
  products: Product[];
}

const STARTER_PROMPTS = [
  "Which Nikon or Sony camera do you recommend?",
  "What security cameras are in stock and how much in FRW?",
  "How does Kigali same-day delivery work?",
];

export function ShoppingAssistantWidget({ products }: ShoppingAssistantWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "model",
      text: `Hello! I am the ${STORE_INFO.name} Shopping Assistant (English only). Ask me about phones, laptops, Sony & Nikon cameras, camera parts, security cameras, FRW prices, or local delivery in Kigali and across Rwanda.`,
    },
  ]);

  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, isLoading]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setIsLoading(true);

    try {
      const historyPayload = nextMessages
        .filter((m) => m.id !== "welcome")
        .slice(0, -1)
        .map((m) => ({ role: m.role, text: m.text }));

      const catalogPayload = products.map((p) => ({
        id: p.id,
        name: p.name,
        brand: p.brand,
        category: p.category,
        priceFrw: p.priceFrw,
        stock: p.stock,
        description: p.description,
        specs: p.specs,
      }));

      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
          catalog: catalogPayload,
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };

      if (!res.ok || !data.reply) {
        throw new Error(data.error || "Unable to reach the shopping assistant.");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: "model",
          text: data.reply!,
        },
      ]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Assistant request failed.";
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {isOpen ? (
        <div
          role="dialog"
          aria-label="PRINCE ONLINE STORE English Shopping Assistant"
          className="w-[calc(100vw-2.5rem)] sm:w-96 h-[500px] max-h-[80vh] bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-sm font-bold leading-tight">
                Shopping Assistant
              </h2>
              <p className="text-[11px] text-slate-300">
                English Only Â· FRW Prices &amp; Rwanda Delivery
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close shopping assistant"
              className="p-1.5 text-slate-300 hover:text-white rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-[#FF5500] text-white"
                      : "bg-white border border-slate-200 text-slate-800"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-500 text-xs inline-flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Checking Kigali inventory...</span>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700">
                {errorMsg}
              </div>
            )}

            {messages.length === 1 && !isLoading && (
              <div className="pt-2 space-y-1.5">
                <p className="text-[11px] font-medium text-slate-500">Quick questions:</p>
                {STARTER_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void sendMessage(q)}
                    className="block w-full text-left px-3 py-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-xs text-slate-700 transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask in English about products or FRW..."
              aria-label="Ask shopping assistant in English"
              className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#FF5500]"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className="p-2.5 bg-slate-900 hover:bg-[#FF5500] text-white rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center gap-2.5 px-4 py-3 bg-slate-900 hover:bg-[#FF5500] text-white text-sm font-semibold rounded-xl shadow-lg transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5500]"
        >
          <MessageSquare className="w-4 h-4 text-[#FF5500] group-hover:text-white" />
          <span className="whitespace-nowrap">Ask AI Assistant</span>
        </button>
      )}
    </div>
  );
}

