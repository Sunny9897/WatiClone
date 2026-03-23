import { Message, formatMessageTime } from "@/lib/mockData";
import { Check, CheckCheck } from "lucide-react";

interface Props {
  message: Message;
}

export default function MessageBubble({ message }: Props) {
  const { text, timestamp, isOutgoing, status } = message;

  return (
    <div className={`flex ${isOutgoing ? "justify-end" : "justify-start"} mb-1 px-[7%] animate-fade-in`}>
      <div
        className={`relative max-w-[65%] min-w-[80px] rounded-lg px-3 pt-1.5 pb-4 shadow-sm ${
          isOutgoing ? "bg-wa-outgoing rounded-tr-none" : "bg-wa-incoming rounded-tl-none"
        }`}
      >
        {/* Tail */}
        <div
          className={`absolute top-0 w-2 h-3 ${
            isOutgoing
              ? "-right-2 border-l-[8px] border-l-wa-outgoing border-t-[6px] border-t-wa-outgoing border-r-[8px] border-r-transparent border-b-transparent"
              : "-left-2 border-r-[8px] border-r-wa-incoming border-t-[6px] border-t-wa-incoming border-l-[8px] border-l-transparent border-b-transparent"
          }`}
          style={{ width: 0, height: 0, borderStyle: "solid",
            borderWidth: isOutgoing ? "0 0 8px 8px" : "0 8px 8px 0",
            borderColor: isOutgoing
              ? `transparent transparent transparent hsl(var(--wa-outgoing))`
              : `transparent hsl(var(--wa-incoming)) transparent transparent`,
          }}
        />

        <p className="text-[13.5px] leading-[19px] text-foreground break-words whitespace-pre-wrap">{text}</p>

        {/* Time + status */}
        <span className="absolute bottom-1 right-2 flex items-center gap-0.5">
          <span className="text-[10.5px] text-wa-time">{formatMessageTime(timestamp)}</span>
          {isOutgoing && (
            <span className="ml-0.5">
              {status === "sent" && <Check className="w-3.5 h-3.5 text-wa-time" />}
              {status === "delivered" && <CheckCheck className="w-3.5 h-3.5 text-wa-time" />}
              {status === "read" && <CheckCheck className="w-3.5 h-3.5 text-wa-blue-tick" />}
            </span>
          )}
        </span>
      </div>
    </div>
  );
}
