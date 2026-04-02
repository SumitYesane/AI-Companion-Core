import { Check, Copy } from "lucide-react";
import { useState } from "react";

export function CodeBlock({ language, value }: { language: string; value: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-5 rounded-xl overflow-hidden border border-white/10 bg-[#09090b] shadow-md w-full">
      <div className="flex items-center justify-between px-4 py-2 bg-white/5 border-b border-white/5">
        <span className="text-[11px] font-mono font-medium text-muted-foreground uppercase tracking-wider">{language || "text"}</span>
        <button
          onClick={handleCopy}
          className="text-muted-foreground hover:text-white transition-colors flex items-center gap-1.5 text-xs bg-transparent border-0 cursor-pointer h-6 px-2 rounded-md hover:bg-white/10"
          aria-label="Copy code"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <div className="p-4 overflow-x-auto">
        <pre className="text-[13px] leading-[1.6] font-mono text-gray-300 m-0 p-0 bg-transparent border-0">
          <code>{value}</code>
        </pre>
      </div>
    </div>
  );
}
