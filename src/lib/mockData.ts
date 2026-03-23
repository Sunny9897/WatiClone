export type MessageStatus = "sent" | "delivered" | "read";

export interface Message {
  id: string;
  text: string;
  timestamp: string;
  isOutgoing: boolean;
  status: MessageStatus;
}

export interface Chat {
  id: string;
  phoneNumber: string;
  name: string;
  avatar: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
}

const names = [
  "Arjun Mehta", "Priya Sharma", "Rahul Singh", "Sneha Patel",
  "Vikram Rao", "Ananya Gupta", "Karan Joshi", "Meera Nair",
  "Dev Kapoor", "Isha Verma", "Rohan Das", "Tanya Iyer",
];

const lastMessages = [
  "Sure, I'll send it by tonight 👍",
  "Are we still meeting tomorrow?",
  "Haha that's hilarious 😂",
  "Can you check the document I shared?",
  "Thanks for the update!",
  "Let me know when you're free",
  "I'll call you later",
  "Did you see the news?",
  "Happy birthday! 🎂",
  "Meeting moved to 3 PM",
  "Got it, thanks!",
  "See you at the office",
];

const sampleMessages: string[] = [
  "Hey, how are you?",
  "I'm doing great, thanks for asking!",
  "Did you finish the project?",
  "Yes, I submitted it yesterday",
  "That's awesome! How did it go?",
  "Pretty well, the client was happy",
  "We should celebrate 🎉",
  "Definitely! Let's plan something",
  "How about dinner this weekend?",
  "Sounds perfect!",
  "I'll book a table",
  "Great, let me know the details",
  "Will do! Any preference?",
  "Somewhere with good Italian food",
  "I know just the place",
  "Looking forward to it!",
  "Me too 😊",
  "By the way, did you see the email?",
  "Which one?",
  "The one about the new policy",
  "Oh yes, I read it this morning",
  "What do you think?",
  "It seems reasonable",
  "Agreed, should make things smoother",
  "Let's discuss more at dinner",
  "Sure thing!",
  "Talk soon!",
  "Bye! 👋",
  "Take care!",
  "You too!",
];

function randomTime(daysAgo: number, hoursAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(d.getHours() - hoursAgo);
  return d.toISOString();
}

function formatChatTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - d.getTime()) / 86400000);
  if (diffDays === 0) {
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return d.toLocaleDateString([], { weekday: "short" });
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
}

export function getMockChats(): Chat[] {
  return names.map((name, i) => {
    const phone = `+91 ${9800000000 + i * 1111}`;
    const time = randomTime(i % 4, i * 2);
    return {
      id: `chat_${i}`,
      phoneNumber: phone,
      name,
      avatar: name.split(" ").map((n) => n[0]).join(""),
      lastMessage: lastMessages[i % lastMessages.length],
      lastMessageTime: formatChatTime(time),
      unreadCount: i % 5 === 0 ? Math.floor(Math.random() * 5) + 1 : 0,
    };
  });
}

export function getMockMessages(chatId: string, page: number, pageSize = 10): { messages: Message[]; hasMore: boolean } {
  const totalMessages = 35;
  const start = page * pageSize;
  const end = Math.min(start + pageSize, totalMessages);

  if (start >= totalMessages) return { messages: [], hasMore: false };

  const statuses: MessageStatus[] = ["read", "delivered", "sent"];
  const messages: Message[] = [];

  for (let i = start; i < end; i++) {
    const msgIndex = (totalMessages - 1 - i);
    const isOutgoing = msgIndex % 3 !== 0;
    const minutesAgo = i * 15;
    const d = new Date();
    d.setMinutes(d.getMinutes() - minutesAgo);

    messages.push({
      id: `${chatId}_msg_${i}`,
      text: sampleMessages[msgIndex % sampleMessages.length],
      timestamp: d.toISOString(),
      isOutgoing,
      status: isOutgoing ? statuses[Math.min(i, 2)] : "read",
    });
  }

  return { messages, hasMore: end < totalMessages };
}

export function formatMessageTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
