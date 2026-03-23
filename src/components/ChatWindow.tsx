import { useState, useEffect, useRef, useCallback } from "react";
import { Chat, Message } from "@/lib/mockData";
import MessageBubble from "./MessageBubble";
import { ArrowLeft, Send, Smile, Paperclip, Mic } from "lucide-react";
import { getMessagesApi } from "@/lib/api";
import { connection } from "@/lib/signalr";

const BASE_URL = "https://localhost:7108";

interface Props {
  chat: Chat;
  onBack: () => void;
}

export default function ChatWindow({ chat, onBack }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const initialLoad = useRef(true);

  // ✅ SORT FIX (IMPORTANT)
function mergeMessages(prev: Message[], incoming: Message[]) {
  const map = new Map<string, Message>();
  const priority = { sent: 1, delivered: 2, read: 3 };

  prev.forEach((msg) => map.set(msg.id, msg));

  incoming.forEach((msg) => {
    // 🔥 replace temp message
    const temp = Array.from(map.values()).find(
      (m) =>
        m.id.startsWith("temp_") &&
        m.text === msg.text &&
        m.isOutgoing
    );

    if (temp) {
      map.delete(temp.id);
      map.set(msg.id, msg);
      return;
    }

    const existing = map.get(msg.id);

    if (!existing) {
      map.set(msg.id, msg);
    } else {
      if (
        priority[msg.status as keyof typeof priority] >=
        priority[existing.status as keyof typeof priority]
      ) {
        map.set(msg.id, msg);
      }
    }
  });

  return Array.from(map.values()).sort(
    (a, b) =>
      new Date(a.timestamp).getTime() -
      new Date(b.timestamp).getTime()
  );
}
useEffect(() => {
  const start = async () => {
    try {
      if (connection.state === "Disconnected") {
        await connection.start();
        console.log("✅ SignalR Connected");
      }

      await connection.invoke("JoinRoom", chat.phoneNumber);
    } catch (err) {
      console.error("SignalR Error:", err);
    }
  };

  start();

  return () => {
    connection.invoke("LeaveRoom", chat.phoneNumber);
  };
}, [chat.phoneNumber]);
useEffect(() => {
  connection.on("ReceiveMessage", (msg: any) => {
    console.log("🔥 Real-time:", msg);

    if (msg.phone !== chat.phoneNumber) return;

    const newMsg: Message = {
      id: msg.messageId,
      text: msg.message,
      timestamp: msg.time,
      isOutgoing: msg.direction === "Outgoing",
      status: (msg.status || "sent").toLowerCase(),
    };

    setMessages((prev) => mergeMessages(prev, [newMsg]));

    setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 50);
  });

  connection.on("StatusUpdated", (data: any) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === data.messageId
          ? { ...m, status: data.status }
          : m
      )
    );
  });

  return () => {
    connection.off("ReceiveMessage");
    connection.off("StatusUpdated");
  };
}, [chat.phoneNumber]);
  // ===================== LOAD INITIAL =====================
  useEffect(() => {
    initialLoad.current = true;

    const load = async () => {
      const res = await getMessagesApi(chat.phoneNumber, 0);
      const msgs = Array.isArray(res.messages) ? res.messages : [];

      const mapped = msgs.map((m: any) => ({
        id: m.messageId,
        text: m.message,
        timestamp: m.time,
        isOutgoing: m.direction === "Outgoing",
        status: (m.status || "sent").toLowerCase(),
      }));

      setMessages(mergeMessages([], mapped)); // ✅ FIXED
      setHasMore(res.hasMore);
      setPage(1);

      setTimeout(async () => {
        bottomRef.current?.scrollIntoView();
        initialLoad.current = false;
        await ensureScrollable();
      }, 100);
    };

    load();
  }, [chat.phoneNumber]);

  useEffect(() => {
    ensureScrollable();
  }, [messages]);

  // ===================== SCROLL LOAD =====================
  const handleScroll = useCallback(() => {
    if (!scrollRef.current || loadingMore || !hasMore || initialLoad.current) return;

    if (scrollRef.current.scrollTop <= 50) {
      setLoadingMore(true);
      const prevHeight = scrollRef.current.scrollHeight;

      (async () => {
        const res = await getMessagesApi(chat.phoneNumber, page);
        const older = Array.isArray(res.messages) ? res.messages : [];

        if (older.length > 0) {
          const mapped = older.map((m: any) => ({
            id: m.messageId,
            text: m.message,
            timestamp: m.time,
            isOutgoing: m.direction === "Outgoing",
            status: (m.status || "sent").toLowerCase(),
          }));

        setMessages((prev) =>
  mergeMessages(prev, mapped)
);

          setPage((p) => p + 1);
          setHasMore(res.hasMore);

          setTimeout(() => {
            if (scrollRef.current) {
              const newHeight = scrollRef.current.scrollHeight;
              scrollRef.current.scrollTop = newHeight - prevHeight;
            }
          }, 0);
        } else {
          setHasMore(false);
        }

        setLoadingMore(false);
      })();
    }
  }, [chat.phoneNumber, page, loadingMore, hasMore]);

  // ===================== SEND MESSAGE =====================
  const sendMessageApi = async (phone: string, text: string) => {
    await fetch(`${BASE_URL}/WhatsApp/SendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ phone, message: text }),
    });
  };

 const handleSend = async () => {
  const text = input.trim();
  if (!text) return;

  const tempId = `temp_${Date.now()}`;

  const tempMsg: Message = {
    id: tempId,
    text,
    timestamp: new Date().toISOString(),
    isOutgoing: true,
    status: "sent",
  };

  setMessages((prev) => [...prev, tempMsg]);
  setInput("");

  bottomRef.current?.scrollIntoView({ behavior: "smooth" });

  try {
    await sendMessageApi(chat.phoneNumber, text);
  } catch (err) {
    console.error("Send failed");
  }
};

  // ===================== AUTO LOAD IF NO SCROLL =====================
  const ensureScrollable = useCallback(async () => {
    if (!scrollRef.current || loadingMore || !hasMore) return;

    if (scrollRef.current.scrollHeight <= scrollRef.current.clientHeight) {
      setLoadingMore(true);

      const res = await getMessagesApi(chat.phoneNumber, page);
      const older = Array.isArray(res.messages) ? res.messages : [];

      if (older.length > 0) {
        const mapped = older.map((m: any) => ({
          id: m.messageId,
          text: m.message,
          timestamp: m.time,
          isOutgoing: m.direction === "Outgoing",
          status: (m.status || "sent").toLowerCase(),
        }));

       setMessages((prev) =>
  mergeMessages(prev, mapped)
);
        setPage((p) => p + 1);
        setHasMore(res.hasMore);
      } else {
        setHasMore(false);
      }

      setLoadingMore(false);
    }
  }, [chat.phoneNumber, page, loadingMore, hasMore]);

  // ===================== DATE LABEL =====================
  function getDateLabel(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();

    const isToday = date.toDateString() === now.toDateString();

    const yesterday = new Date();
    yesterday.setDate(now.getDate() - 1);

    const isYesterday = date.toDateString() === yesterday.toDateString();

    const diffDays = Math.floor(
      (now.getTime() - date.getTime()) / 86400000
    );

    if (isToday) return "Today";
    if (isYesterday) return "Yesterday";
    if (diffDays < 7)
      return date.toLocaleDateString([], { weekday: "long" });

    return date.toLocaleDateString([], {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <div className="flex flex-col h-full">

      {/* ================= HEADER ================= */}
      <div className="flex items-center gap-3 px-4 py-2.5 bg-wa-sidebar-header border-b border-border/50">
        <button onClick={onBack} className="md:hidden p-1 hover:bg-muted rounded-full">
          <ArrowLeft className="w-5 h-5 text-muted-foreground" />
        </button>

        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-sm font-semibold">
          {chat.avatar}
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm truncate">{chat.name}</p>
          <p className="text-xs text-muted-foreground truncate">
            {chat.phoneNumber}
          </p>
        </div>
      </div>

      {/* ================= MESSAGES ================= */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto wa-scrollbar wa-chat-pattern py-3 px-2"
      >
        {!hasMore && !loadingMore && messages.length > 0 && (
          <div className="text-center py-4">
            <span className="text-xs bg-card px-3 py-1 rounded shadow">
              No more messages
            </span>
          </div>
        )}

        {loadingMore && (
          <div className="text-center py-2 text-xs text-muted-foreground">
            Loading...
          </div>
        )}

        {messages.map((msg, index) => {
          const currentDate = getDateLabel(msg.timestamp);
          const prevDate =
            index > 0
              ? getDateLabel(messages[index - 1]?.timestamp)
              : null;

          const showDate = currentDate !== prevDate;

          return (
            <div key={msg.id}>
              {showDate && (
                <div className="flex justify-center my-3">
                  <span className="text-xs bg-card text-muted-foreground px-3 py-1 rounded-lg shadow">
                    {currentDate}
                  </span>
                </div>
              )}
              <MessageBubble message={msg} />
            </div>
          );
        })}

        <div ref={bottomRef} />
      </div>

      {/* ================= INPUT ================= */}
      <div className="flex items-center gap-2 px-3 py-2.5 bg-wa-sidebar-header border-t border-border/50">
        <button className="p-2 text-muted-foreground hover:text-foreground">
          <Smile className="w-5 h-5" />
        </button>

        <button className="p-2 text-muted-foreground hover:text-foreground">
          <Paperclip className="w-5 h-5" />
        </button>

        <textarea
  value={input}
  onChange={(e) => {
    setInput(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
  }}
  onKeyDown={(e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }}
  placeholder="Type a message"
  rows={1}
  className="flex-1 bg-card rounded-lg px-4 py-2 text-sm border outline-none resize-none overflow-y-auto max-h-[120px]"
/>

{input.trim() ? (
  <button
    onClick={handleSend}
    className="p-2.5 bg-primary rounded-full text-white"
  >
    <Send className="w-4 h-4" />
  </button>
) : (
  <button className="p-2.5 bg-primary rounded-full text-white">
    <Mic className="w-4 h-4" />
  </button>
)}
      </div>
    </div>
  );
}