import { useState, useMemo, useEffect } from "react";
import { Chat } from "@/lib/mockData";
import { Search, LogOut } from "lucide-react";
import { logout } from "@/lib/auth";
import { useNavigate } from "react-router-dom";
import { connection } from "@/lib/signalr";

interface Props {
  chats: Chat[];
  selectedChatId: string | null;
  onSelectChat: (chat: Chat) => void;
}

export default function ChatList({
  chats,
  selectedChatId,
  onSelectChat,
}: Props) {
  const [search, setSearch] = useState("");
  const [chatList, setChatList] = useState<Chat[]>(chats);
  const navigate = useNavigate();

  // ✅ Sync props → state
  useEffect(() => {
    setChatList(chats);
  }, [chats]);

  // ===================== SIGNALR =====================
  useEffect(() => {
    const start = async () => {
      try {
        if (connection.state === "Disconnected") {
          await connection.start();
          console.log("✅ SignalR Connected (ChatList)");
        }
      } catch (err) {
        console.error("SignalR error:", err);
      }
    };

    start();

    // 🔥 Receive new message (incoming + outgoing)
    connection.on("ReceiveMessage", (msg: any) => {
      console.log("📩 ChatList Update:", msg);

      setChatList((prev) => {
        let updatedList = prev.map((c) => {
          if (c.phoneNumber === msg.phone) {
            return {
              ...c,
              lastMessage: msg.message,
              lastMessageTime: new Date(msg.time).toLocaleTimeString(
                [],
                {
                  hour: "2-digit",
                  minute: "2-digit",
                }
              ),
              unreadCount:
                selectedChatId === c.id ? 0 : (c.unreadCount || 0) + 1,
            };
          }
          return c;
        });

        // 🔥 Move updated chat to top
        const updated = updatedList.find(
          (c) => c.phoneNumber === msg.phone
        );
        const rest = updatedList.filter(
          (c) => c.phoneNumber !== msg.phone
        );

        return updated ? [updated, ...rest] : updatedList;
      });
    });

    return () => {
      connection.off("ReceiveMessage");
    };
  }, [selectedChatId]);

  // ===================== FILTER =====================
  const filtered = useMemo(
    () =>
      chatList.filter(
        (c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.phoneNumber.includes(search)
      ),
    [chatList, search]
  );

  // ===================== LOGOUT =====================
  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // ===================== UI =====================
  return (
    <div className="flex flex-col h-full bg-card">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-wa-sidebar-header">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-sm font-medium text-muted-foreground">
            You
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="p-2 rounded-full hover:bg-muted active:scale-95 transition-all text-muted-foreground"
          title="Logout"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>

      {/* Search */}
      <div className="px-2 py-1.5">
        <div className="flex items-center bg-wa-search-bg rounded-lg px-3 py-1.5">
          <Search className="w-4 h-4 text-muted-foreground mr-3 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search or start new chat"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent outline-none text-sm w-full placeholder:text-muted-foreground"
          />
        </div>
      </div>

      {/* Chat list */}
      <div className="flex-1 overflow-y-auto wa-scrollbar">
        {filtered.map((chat) => (
          <button
            key={chat.id}
            onClick={() => onSelectChat(chat)}
            className={`w-full flex items-center gap-3 px-3 py-3 hover:bg-wa-hover transition-colors border-b border-border/50 text-left ${
              selectedChatId === chat.id ? "bg-wa-hover" : ""
            }`}
          >
            {/* Avatar */}
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center text-sm font-semibold text-muted-foreground flex-shrink-0">
              {chat.avatar}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="font-medium text-sm text-foreground truncate">
                  {chat.name}
                </span>

                <span
                  className={`text-xs flex-shrink-0 ml-2 ${
                    chat.unreadCount > 0
                      ? "text-primary font-medium"
                      : "text-wa-time"
                  }`}
                >
                  {chat.lastMessageTime}
                </span>
              </div>

              <div className="flex items-center justify-between mt-0.5">
                <p className="text-xs text-muted-foreground truncate pr-2">
                  {chat.lastMessage}
                </p>

                {chat.unreadCount > 0 && (
                  <span className="bg-primary text-primary-foreground text-[10px] font-medium rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 flex-shrink-0">
                    {chat.unreadCount}
                  </span>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}