import { useState, useEffect } from "react";
import { Chat } from "@/lib/mockData"; // keep type (or create new interface)
import { getChats } from "@/lib/api"; // 👉 your API function
import ChatList from "@/components/ChatList";
import ChatWindow from "@/components/ChatWindow";
import { MessageSquare } from "lucide-react";

export default function Home() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [loading, setLoading] = useState(true);

  // ✅ Fetch chats from API
  useEffect(() => {
    const loadChats = async () => {
      try {
        const data = await getChats();
        setChats(data);
      } catch (error) {
        console.error("Failed to load chats:", error);
      } finally {
        setLoading(false);
      }
    };

    loadChats();
  }, []);

  return (
    <div className="h-screen flex flex-col bg-wa-panel-bg">
      {/* Top green bar */}
      <div className="h-32 bg-primary w-full flex-shrink-0 hidden md:block" />

      <div className="md:-mt-24 flex-1 flex md:px-4 md:pb-4 overflow-hidden">
        <div className="w-full md:max-w-[1400px] mx-auto flex shadow-xl md:rounded-sm overflow-hidden h-full md:h-auto md:max-h-[calc(100vh-5rem)]">

          {/* Sidebar */}
          <div
            className={`${
              selectedChat ? "hidden md:flex" : "flex"
            } w-full md:w-[420px] md:min-w-[320px] flex-shrink-0 border-r border-border/50`}
          >
            <div className="w-full">
              {loading ? (
                <div className="p-4 text-sm text-muted-foreground">
                  Loading chats...
                </div>
              ) : (
                <ChatList
                  chats={chats}
                  selectedChatId={selectedChat?.id ?? null}
                  onSelectChat={setSelectedChat}
                />
              )}
            </div>
          </div>

          {/* Main chat area */}
          <div className={`${selectedChat ? "flex" : "hidden md:flex"} flex-1 flex-col min-w-0`}>
            {selectedChat ? (
              <ChatWindow chat={selectedChat} onBack={() => setSelectedChat(null)} />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center bg-wa-panel-bg">
                <div className="text-center animate-fade-in">
                  <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
                    <MessageSquare className="w-10 h-10 text-muted-foreground" />
                  </div>
                  <h2 className="text-2xl font-light text-foreground mb-2">
                    WhatsApp Web
                  </h2>
                  <p className="text-sm text-muted-foreground max-w-sm">
                    Send and receive messages without keeping your phone online.
                    <br />
                    Select a chat to start messaging.
                  </p>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}