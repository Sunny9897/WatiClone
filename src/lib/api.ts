const BASE_URL = "https://localhost:7108";

export async function getChats() {
  try {
    const response = await fetch(`${BASE_URL}/whatsapp/GetChats`, {
      method: "GET",
      credentials: "include", // ✅ VERY IMPORTANT (send cookie)
    });

    if (!response.ok) {
      throw new Error("Failed to fetch chats");
    }

    const data = await response.json();

    // ✅ map API response to frontend format (important)
return data.data.map((item: any) => ({
  id: item.customerPhone,
  phoneNumber: item.customerPhone,
  name: item.customerName || "Customer",

  avatar: item.customerName
    ? item.customerName.charAt(0).toUpperCase()
    : "C",

  lastMessage: item.message || "",

  // ✅ FIXED TIME
  lastMessageTime: formatTime(item.time),

  unreadCount: 0,
}));
  } catch (error) {
    console.error("GetChats Error:", error);
    return [];
  }
}
function formatTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();

  const isToday =
    date.toDateString() === now.toDateString();

  const yesterday = new Date();
  yesterday.setDate(now.getDate() - 1);

  const isYesterday =
    date.toDateString() === yesterday.toDateString();

  if (isToday) {
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  if (isYesterday) {
    return "Yesterday";
  }

  return date.toLocaleDateString([], {
    day: "numeric",
    month: "short",
  });
}

export async function getMessagesApi(phone: string, page: number) {
  const pageSize = 10;
  const skip = page * pageSize;

  const response = await fetch(
    `${BASE_URL}/WhatsApp/GetMessages?phone=${phone}&skip=${skip}`,
    {
      credentials: "include",
    }
  );

  const res = await response.json();

  // 🔥 FIX: ensure array
  const data = res.data || res;

  return {
    messages: data,
    hasMore: data.length === pageSize,
  };
}