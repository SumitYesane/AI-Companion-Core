import { useState, useRef, useEffect } from "react";
import { useSendMessage, getGetChatHistoryQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { MessageBubble } from "./message-bubble";
import { MessageInput } from "./message-input";
import { TerminalSquare, Sparkles, Code2, Zap } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export function ChatArea({ sessionId }: { sessionId: string | null }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  
  const sendMessage = useSendMessage();

  useEffect(() => {
    // In a real implementation with local DB, we'd fetch messages here
    setMessages([]);
  }, [sessionId]);

  const handleSend = (text: string) => {
    const newUserMsg: Message = { role: "user", content: text };
    setMessages(prev => [...prev, newUserMsg]);
    
    sendMessage.mutate(
      { data: { message: text, sessionId: sessionId || undefined } },
      {
        onSuccess: (data) => {
          setMessages(prev => [...prev, { role: "assistant", content: data.response }]);
          queryClient.invalidateQueries({ queryKey: getGetChatHistoryQueryKey() });
        },
        onError: () => {
          setMessages(prev => [...prev, { role: "assistant", content: "An error occurred while communicating with the AI. Please try again." }]);
        }
      }
    );
  };

  useEffect(() => {
    if (scrollRef.current) {
      const scrollElement = scrollRef.current;
      scrollElement.scrollTop = scrollElement.scrollHeight;
    }
  }, [messages, sendMessage.isPending]);

  return (
    <div className="flex-1 flex flex-col h-full bg-background relative z-0">
      {messages.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 max-w-2xl mx-auto w-full animate-in fade-in zoom-in duration-500">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-600/10 to-indigo-600/10 border border-indigo-500/20 flex items-center justify-center mb-8 shadow-[0_0_60px_rgba(79,70,229,0.15)] relative">
            <div className="absolute inset-0 bg-indigo-500/20 blur-xl rounded-full"></div>
            <TerminalSquare className="w-10 h-10 text-indigo-400 relative z-10" strokeWidth={1.5} />
          </div>
          <h2 className="text-3xl font-bold mb-3 tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-gray-100 to-gray-400">Nexus AI</h2>
          <p className="text-muted-foreground mb-12 text-center text-[17px] max-w-md leading-relaxed">
            Your private AI assistant, running locally. Fast, secure, and focused.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
            {[
              { icon: Code2, text: "Write a python script to parse a CSV file" },
              { icon: Sparkles, text: "Explain quantum computing in simple terms" },
              { icon: Zap, text: "Optimize this React component for performance" }
            ].map((suggestion, i) => (
              <button
                key={i}
                onClick={() => handleSend(suggestion.text)}
                className="flex flex-col gap-3 p-5 rounded-2xl border border-white/5 bg-white/5 hover:bg-white/10 hover:border-indigo-500/30 transition-all text-left group"
              >
                <div className="w-8 h-8 rounded-lg bg-black/30 flex items-center justify-center border border-white/5 group-hover:border-indigo-500/30 group-hover:bg-indigo-500/10 transition-colors">
                  <suggestion.icon className="w-4 h-4 text-muted-foreground group-hover:text-indigo-400 transition-colors" />
                </div>
                <span className="text-[15px] font-medium text-muted-foreground group-hover:text-foreground transition-colors">{suggestion.text}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-32" ref={scrollRef}>
          <div className="max-w-3xl mx-auto space-y-8 pb-10">
            {messages.map((msg, i) => (
              <MessageBubble key={i} message={msg} />
            ))}
            {sendMessage.isPending && (
              <div className="flex gap-4 items-start w-full justify-start animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div className="w-8 h-8 rounded-lg bg-[#0f0f13] border border-white/10 flex items-center justify-center flex-shrink-0 mt-1 shadow-sm">
                  <TerminalSquare className="w-4 h-4 text-indigo-400" />
                </div>
                <div className="bg-[#131318] border border-white/5 rounded-2xl rounded-tl-sm px-6 py-5 min-h-[56px] flex items-center shadow-sm">
                  <div className="flex space-x-1.5">
                    <div className="w-2 h-2 rounded-full bg-indigo-400/80 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 rounded-full bg-indigo-400/80 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 rounded-full bg-indigo-400/80 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="p-4 bg-background/80 backdrop-blur-xl border-t border-white/5 absolute bottom-0 left-0 right-0 z-10">
        <div className="max-w-3xl mx-auto">
          <MessageInput onSend={handleSend} disabled={sendMessage.isPending} />
        </div>
      </div>
    </div>
  );
}
