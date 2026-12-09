import { BarChart3, Loader2, Send, ShieldCheck, Sparkles, X } from "lucide-react";
import { FormEvent, useEffect, useRef, useState } from "react";
import { askAssistant } from "../lib/api";

interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
}

const ADMIN_PROMPTS = [
  {
    label: "Analyze Stock & Inventory",
    prompt:
      "Analyze stock and inventory in depth: total units, inventory value, out-of-stock and low-stock products, category concentration, and restock priorities.",
  },
  {
    label: "Orders & Payment Audit",
    prompt:
      "Run a full orders and payment audit: total order value, status breakdown, payment methods, missing payment screenshots, delivery zones, and the top risks.",
  },
  {
    label: "Users & Sellers Summary",
    prompt:
      "Summarize users and sellers: buyers, personal sellers, shop sellers, admins, registered stores, seller approval statuses, and any distribution imbalances.",
  },
  {
    label: "CCTV Install Requests",
    prompt:
      "Analyze CCTV installation and camera support requests: total requests, status breakdown (Pending, Scheduled, In Progress, Resolved), recent customers with their phone and location, and scheduling priorities.",
  },
  {
    label: "Growth & Action Plan",
    prompt:
      "Give a prioritized growth and action plan using the live store metrics: quick wins, risks to fix first, and clear next 30-day recommendations.",
  },
];

export function AdminAssistantWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "model",
      text: "Muraho! Super Admin AI Analyst online. I analyze live MongoDB data — inventory and stock levels, orders, payment methods and screenshot status, users, sellers, stores, rentals, and CCTV installation/support requests. Ask in Kinyarwanda or English, or use a quick-analysis chip below.",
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
        .slice(-7, -1)
        .map((m) => ({ role: m.role, text: m.text }));

      const data = await askAssistant({
        mode: "admin",
        message: trimmed,
        history: historyPayload,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: "model",
          text: data.reply,
        },
      ]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Admin assistant request failed.";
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
          aria-label="Super Admin AI Analyst"
          className="w-[calc(100vw-2.5rem)] sm:w-[26rem] h-[600px] max-h-[85vh] bg-white border border-indigo-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          <div className="px-4 py-3.5 bg-slate-950 text-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-300">
                <ShieldCheck className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <h2 className="font-display text-sm font-bold leading-tight">
                  Super Admin AI Analyst
                </h2>
                <p className="text-[11px] text-indigo-200/80">
                  Admin-exclusive · Live MongoDB metrics
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close admin assistant"
              className="p-1.5 text-slate-300 hover:text-white rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[88%] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-indigo-600 text-white"
                      : "bg-white border border-slate-200 text-slate-800"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="px-3.5 py-2.5 rounded-xl bg-white border border-indigo-200 text-indigo-700 text-xs inline-flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Analyzing live store data...</span>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700">
                {errorMsg}
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          <div className="px-3 pt-2.5 pb-2 bg-white border-t border-slate-200">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 mb-1.5 inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Quick analysis
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {ADMIN_PROMPTS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => void sendMessage(item.prompt)}
                  disabled={isLoading}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-left text-[11px] font-medium text-slate-700 hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <BarChart3 className="w-3 h-3 shrink-0" />
                  <span className="leading-tight">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about stock, orders, payments, users, CCTV..."
              aria-label="Ask Super Admin AI analyst"
              className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className="p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center gap-2.5 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-lg transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
        >
          <ShieldCheck className="w-4 h-4" />
          <span className="whitespace-nowrap">Admin AI Analyst</span>
        </button>
      )}
    </div>
  );
}
