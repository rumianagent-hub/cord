"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { getSocket } from "@/lib/socket";
import { MessageInput } from "@/components/MessageInput";
import { format, isToday, isYesterday } from "date-fns";

interface Message {
  id: string;
  channelId?: string;
  content: string;
  createdAt: string;
  user: {
    id: string;
    username: string;
    avatar: string | null;
  };
}

interface Props {
  channelId: string;
}

function formatTimestamp(date: Date): string {
  if (isToday(date)) {
    return `Today at ${format(date, "h:mm a")}`;
  }
  if (isYesterday(date)) {
    return `Yesterday at ${format(date, "h:mm a")}`;
  }
  return format(date, "MM/dd/yyyy h:mm a");
}

function shouldGroupWithPrevious(current: Message, previous: Message | null): boolean {
  if (!previous) return false;
  if (current.user.id !== previous.user.id) return false;
  const timeDiff = new Date(current.createdAt).getTime() - new Date(previous.createdAt).getTime();
  return timeDiff < 5 * 60 * 1000; // 5 minutes
}

export function ChatArea({ channelId }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [typingUsers, setTypingUsers] = useState<Map<string, string>>(new Map());
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  // Fetch messages
  useEffect(() => {
    const fetchMessages = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/messages/${channelId}`);
        if (res.ok) {
          const data = await res.json();
          setMessages(data.messages);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [channelId]);

  // Scroll on new messages
  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Socket.io events
  useEffect(() => {
    const socket = getSocket();

    socket.emit("join-channel", channelId);

    const handleNewMessage = (message: Message) => {
      if (message.channelId === channelId) {
        setMessages((prev) => {
          // Avoid duplicates
          if (prev.some((m) => m.id === message.id)) return prev;
          return [...prev, message];
        });
      }
    };

    const handleTyping = ({ userId, username }: { userId: string; username: string }) => {
      setTypingUsers((prev) => {
        const next = new Map(prev);
        next.set(userId, username);
        return next;
      });

      // Clear after 3 seconds
      setTimeout(() => {
        setTypingUsers((prev) => {
          const next = new Map(prev);
          next.delete(userId);
          return next;
        });
      }, 3000);
    };

    socket.on("new-message", handleNewMessage);
    socket.on("user-typing", handleTyping);

    return () => {
      socket.emit("leave-channel", channelId);
      socket.off("new-message", handleNewMessage);
      socket.off("user-typing", handleTyping);
    };
  }, [channelId]);

  const handleSendMessage = async (content: string) => {
    try {
      const res = await fetch(`/api/messages/${channelId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      if (res.ok) {
        const message = await res.json();

        // Add to local state (optimistic)
        setMessages((prev) => {
          if (prev.some((m) => m.id === message.id)) return prev;
          return [...prev, message];
        });

        // Broadcast via socket
        const socket = getSocket();
        socket.emit("send-message", {
          id: message.id,
          channelId,
          content: message.content,
          username: message.user.username,
          avatar: message.user.avatar,
        });
      }
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  const handleTyping = () => {
    const socket = getSocket();
    socket.emit("typing", channelId);
  };

  const typingText = (() => {
    const users = Array.from(typingUsers.values());
    if (users.length === 0) return null;
    if (users.length === 1) return `${users[0]} is typing...`;
    if (users.length === 2) return `${users[0]} and ${users[1]} are typing...`;
    return `${users[0]} and ${users.length - 1} others are typing...`;
  })();

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="text-[#b5bac1]">Loading messages...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Messages */}
      <div ref={containerRef} className="flex-1 overflow-y-auto px-4 py-4">
        {messages.length === 0 && (
          <div className="flex h-full items-end pb-4">
            <div>
              <h3 className="text-2xl font-bold text-[#f2f3f5]">
                Welcome to the channel!
              </h3>
              <p className="text-[#b5bac1]">
                This is the beginning of the conversation.
              </p>
            </div>
          </div>
        )}

        {messages.map((message, index) => {
          const grouped = shouldGroupWithPrevious(message, messages[index - 1] || null);
          const date = new Date(message.createdAt);

          return (
            <div
              key={message.id}
              className={`group flex gap-4 px-2 py-0.5 hover:bg-[#2e3035] ${
                !grouped ? "mt-4 pt-1" : ""
              }`}
            >
              {!grouped ? (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#5865f2] text-sm font-bold text-white">
                  {message.user.username.charAt(0).toUpperCase()}
                </div>
              ) : (
                <div className="w-10 shrink-0">
                  <span className="hidden text-[10px] text-[#949ba4] group-hover:inline">
                    {format(date, "h:mm a")}
                  </span>
                </div>
              )}
              <div className="min-w-0 flex-1">
                {!grouped && (
                  <div className="flex items-baseline gap-2">
                    <span className="font-medium text-[#f2f3f5] hover:underline cursor-pointer">
                      {message.user.username}
                    </span>
                    <span className="text-xs text-[#949ba4]">
                      {formatTimestamp(date)}
                    </span>
                  </div>
                )}
                <p className="text-[#dbdee1] break-words">{message.content}</p>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Typing indicator */}
      {typingText && (
        <div className="px-4 pb-1">
          <span className="text-xs text-[#b5bac1]">{typingText}</span>
        </div>
      )}

      {/* Message input */}
      <MessageInput onSend={handleSendMessage} onTyping={handleTyping} />
    </div>
  );
}
