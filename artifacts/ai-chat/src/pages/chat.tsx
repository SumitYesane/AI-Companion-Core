import { useState } from "react";
import { Sidebar } from "@/components/chat/sidebar";
import { ChatArea } from "@/components/chat/chat-area";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, TerminalSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ChatPage() {
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const handleSelectSession = (id: string | null) => {
    setActiveSessionId(id);
    setIsMobileOpen(false);
  };

  return (
    <div className="flex h-[100dvh] w-full bg-background text-foreground overflow-hidden">
      {/* Desktop Sidebar */}
      <div className="hidden md:flex">
        <Sidebar activeSessionId={activeSessionId} onSelectSession={handleSelectSession} />
      </div>

      <div className="flex-1 flex flex-col min-w-0 bg-background relative shadow-[-10px_0_30px_rgba(0,0,0,0.5)] z-10 md:rounded-l-2xl md:border-l md:border-border/50">
        {/* Mobile Header */}
        <div className="md:hidden flex items-center justify-between p-4 border-b border-border/50 bg-background/80 backdrop-blur-xl z-20">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 border border-white/10">
              <TerminalSquare className="w-4 h-4 text-white" strokeWidth={2.5} />
            </div>
            <span className="font-semibold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-gray-100 to-gray-400">Nexus AI</span>
          </div>
          
          <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-[280px] border-r-border/50 bg-[#0a0a0c]">
              <Sidebar activeSessionId={activeSessionId} onSelectSession={handleSelectSession} isMobile />
            </SheetContent>
          </Sheet>
        </div>

        <ChatArea sessionId={activeSessionId} />
      </div>
    </div>
  );
}
