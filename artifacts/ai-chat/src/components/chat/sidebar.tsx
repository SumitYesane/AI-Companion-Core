import { useGetChatHistory } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageSquare, Plus, TerminalSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

interface SidebarProps {
  activeSessionId: string | null;
  onSelectSession: (id: string | null) => void;
  isMobile?: boolean;
}

export function Sidebar({ activeSessionId, onSelectSession, isMobile }: SidebarProps) {
  const { data: history } = useGetChatHistory();

  return (
    <div className={cn("w-[280px] flex-shrink-0 bg-[#0a0a0c] flex flex-col h-full", !isMobile && "border-r border-border/50")}>
      {!isMobile && (
        <div className="p-5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 border border-white/10">
            <TerminalSquare className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <span className="font-semibold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-gray-100 to-gray-400">Nexus AI</span>
        </div>
      )}

      <div className={cn("px-4 pb-4 border-b border-border/50", isMobile ? "pt-6" : "")}>
        <Button 
          onClick={() => onSelectSession(null)}
          className="w-full justify-start gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-md shadow-indigo-900/20 border-0 h-10 transition-all rounded-xl"
        >
          <Plus className="w-4 h-4" />
          <span className="font-medium">New Chat</span>
        </Button>
      </div>

      <ScrollArea className="flex-1 px-3 mt-4">
        <div className="space-y-1 pb-4">
          <div className="px-3 pb-2">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Recent Sessions</span>
          </div>
          {history?.sessions.map((session) => (
            <button
              key={session.id}
              onClick={() => onSelectSession(session.id)}
              className={cn(
                "w-full text-left px-3 py-2.5 rounded-lg flex flex-col gap-1.5 transition-all duration-200 border border-transparent",
                activeSessionId === session.id 
                  ? "bg-indigo-500/10 border-indigo-500/20 text-indigo-100" 
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground hover:border-white/5"
              )}
            >
              <div className="flex items-center gap-2.5">
                <MessageSquare className={cn("w-4 h-4 flex-shrink-0", activeSessionId === session.id ? "text-indigo-400" : "text-muted-foreground/70")} />
                <span className="text-sm font-medium truncate">{session.title}</span>
              </div>
              <span className="text-[11px] text-muted-foreground/70 pl-6.5 font-medium">
                {formatDistanceToNow(new Date(session.updatedAt), { addSuffix: true })}
              </span>
            </button>
          ))}
          {history?.sessions.length === 0 && (
            <div className="px-3 py-4 text-sm text-muted-foreground text-center">
              No previous chats found.
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
