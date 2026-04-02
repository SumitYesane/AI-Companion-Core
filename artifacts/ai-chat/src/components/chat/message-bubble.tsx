import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { TerminalSquare, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { CodeBlock } from "./code-block";

export function MessageBubble({ message }: { message: { role: string; content: string } }) {
  const isUser = message.role === "user";

  return (
    <div className={cn("flex gap-4 w-full animate-in fade-in slide-in-from-bottom-2 duration-300", isUser ? "justify-end" : "justify-start")}>
      {!isUser && (
        <div className="w-8 h-8 rounded-lg bg-[#0f0f13] border border-white/10 flex items-center justify-center flex-shrink-0 mt-1 shadow-sm">
          <TerminalSquare className="w-4 h-4 text-indigo-400" />
        </div>
      )}
      
      <div className={cn(
        "max-w-[85%] rounded-2xl px-6 py-4 shadow-sm",
        isUser 
          ? "bg-gradient-to-br from-violet-600 to-indigo-700 text-white rounded-tr-sm" 
          : "bg-[#131318] border border-white/5 text-foreground rounded-tl-sm prose-invert prose-sm md:prose-base max-w-full overflow-hidden"
      )}>
        {isUser ? (
          <div className="whitespace-pre-wrap leading-relaxed text-[15px]">{message.content}</div>
        ) : (
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              code({ node, inline, className, children, ...props }: any) {
                const match = /language-(\w+)/.exec(className || "");
                return !inline && match ? (
                  <div className="not-prose w-full">
                    <CodeBlock language={match[1]} value={String(children).replace(/\n$/, "")} />
                  </div>
                ) : (
                  <code className="bg-black/40 rounded px-1.5 py-0.5 font-mono text-[0.85em] text-indigo-200 border border-white/5" {...props}>
                    {children}
                  </code>
                );
              },
              p: ({children}) => <p className="mb-4 last:mb-0 leading-[1.7] text-[15px] text-gray-200">{children}</p>,
              ul: ({children}) => <ul className="list-disc pl-4 mb-4 last:mb-0 space-y-2 text-[15px] text-gray-200">{children}</ul>,
              ol: ({children}) => <ol className="list-decimal pl-4 mb-4 last:mb-0 space-y-2 text-[15px] text-gray-200">{children}</ol>,
              li: ({children}) => <li className="leading-[1.7]">{children}</li>,
              h1: ({children}) => <h1 className="text-2xl font-bold mb-4 mt-6 text-white">{children}</h1>,
              h2: ({children}) => <h2 className="text-xl font-semibold mb-3 mt-5 text-white">{children}</h2>,
              h3: ({children}) => <h3 className="text-lg font-medium mb-2 mt-4 text-white">{children}</h3>,
              a: ({children, href}) => <a href={href} className="text-indigo-400 hover:text-indigo-300 underline underline-offset-2">{children}</a>,
              strong: ({children}) => <strong className="font-semibold text-white">{children}</strong>,
            }}
          >
            {message.content}
          </ReactMarkdown>
        )}
      </div>

      {isUser && (
        <div className="w-8 h-8 rounded-lg bg-[#16161d] border border-white/10 flex items-center justify-center flex-shrink-0 mt-1 shadow-sm">
          <User className="w-4 h-4 text-muted-foreground" />
        </div>
      )}
    </div>
  );
}
