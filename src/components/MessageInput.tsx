"use client";

import { useState, useRef, useCallback } from "react";
import { PlusCircle, Smile } from "lucide-react";

interface Props {
  onSend: (content: string) => void;
  onTyping: () => void;
}

export function MessageInput({ onSend, onTyping }: Props) {
  const [content, setContent] = useState("");
  const typingTimeout = useRef<NodeJS.Timeout | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const handleTyping = useCallback(() => {
    if (typingTimeout.current) {
      clearTimeout(typingTimeout.current);
    }
    onTyping();
    typingTimeout.current = setTimeout(() => {
      typingTimeout.current = null;
    }, 2000);
  }, [onTyping]);

  const handleSubmit = () => {
    if (!content.trim()) return;
    onSend(content.trim());
    setContent("");
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="px-4 pb-6 pt-0">
      <div
        className="flex items-center gap-2 rounded-lg px-4"
        style={{ backgroundColor: "#383a40" }}
      >
        <button className="shrink-0 text-[#b5bac1] hover:text-[#f2f3f5]">
          <PlusCircle size={24} />
        </button>
        <textarea
          ref={inputRef}
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            handleTyping();
          }}
          onKeyDown={handleKeyDown}
          placeholder="Message #channel"
          rows={1}
          className="max-h-[200px] min-h-[44px] flex-1 resize-none border-0 bg-transparent py-3 text-[#dbdee1] placeholder:text-[#6d6f78] focus:outline-none"
          style={{ lineHeight: "1.375rem" }}
        />
        <button className="shrink-0 text-[#b5bac1] hover:text-[#f2f3f5]">
          <Smile size={24} />
        </button>
      </div>
    </div>
  );
}
