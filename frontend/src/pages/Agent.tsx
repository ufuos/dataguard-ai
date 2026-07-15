import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import {
  ArrowUp, Paperclip, Pin, Plus, Search, Sparkles, MessageSquare, Brain, X, StopCircle,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils"; 
import { useStore } from '@/state/store.ts';

// Types representing the message structure and potential Agent configuration
interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: Date;
}

interface AttachedFile {
  name: string;
  size: string;
  type: string;
}

export default function Agent() {
  // --- Store State Integration ---
  // Modify these selectors based on your actual zustand/store structure.
  const { 
    messages = [], 
    addMessage, 
    isGenerating = false, 
    setGenerating,
    clearChat 
  } = useStore((state: any) => ({
    messages: state.messages,
    addMessage: state.addMessage,
    isGenerating: state.isGenerating,
    setGenerating: state.setGenerating,
    clearChat: state.clearChat,
  }));

  // --- Local UI State ---
  const [input, setInput] = useState("");
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);
  const [isPinned, setIsPinned] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  // --- Refs for UI Management ---
  const scrollViewportRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // --- Auto-scroll to Bottom ---
  const scrollToBottom = () => {
    if (scrollViewportRef.current) {
      scrollViewportRef.current.scrollTo({
        top: scrollViewportRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isGenerating]);

  // Adjust textarea height dynamically based on content length
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  // --- Handlers ---
  const handleSend = async () => {
    if (!input.trim() && attachedFiles.length === 0) return;
    if (isGenerating) return;

    const userMessageContent = input;
    setInput("");
    
    // Add user message to state
    const userMsgId = crypto.randomUUID();
    addMessage({
      id: userMsgId,
      role: "user",
      content: userMessageContent,
      timestamp: new Date(),
    });

    setGenerating(true);

    try {
      // Mock streaming implementation — replace this with your real API request
      const assistantMsgId = crypto.randomUUID();
      addMessage({
        id: assistantMsgId,
        role: "assistant",
        content: "",
        timestamp: new Date(),
      });

      // Simulate a streamed response chunk-by-chunk
      const responseText = "Memory accessed. Synthesizing insights relative to your Omnimemory workspace environment.";
      let currentText = "";
      for (let i = 0; i < responseText.length; i++) {
        await new Promise((resolve) => setTimeout(resolve, 20));
        currentText += responseText[i];
        
        // Update assistant message content in the store
        // Replace with your actual state-updating action (e.g. updateMessageContent)
        // updateMessageContent(assistantMsgId, currentText);
      }
    } catch (error) {
      console.error("Failed to fetch response:", error);
    } finally {
      setGenerating(false);
      setAttachedFiles([]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files).map(file => ({
      name: file.name,
      size: `${(file.size / 1024).toFixed(1)} KB`,
      type: file.type
    }));
    setAttachedFiles(prev => [...prev, ...files]);
  };

  const removeAttachedFile = (index: number) => {
    setAttachedFiles(prev => prev.filter((_, i) => i !== index));
  };

  // Filter messages based on local search bar content
  const filteredMessages = useMemo(() => {
    if (!searchQuery.trim()) return messages;
    return messages.filter((m: Message) => 
      m.content.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [messages, searchQuery]);

  return (
    <AppShell>
      <div className="flex flex-col h-full max-w-5xl mx-auto px-4 py-2 relative">
        
        {/* Header Area */}
        <header className="flex items-center justify-between py-3 border-b border-border/40 backdrop-blur-md sticky top-0 z-10 bg-background/95">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-xl text-primary">
              <Brain className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h1 className="font-semibold text-base flex items-center gap-2">
                OmniMemory Agent
                <Badge variant="secondary" className="text-[10px] font-mono px-1.5 py-0">v1.0</Badge>
              </h1>
              <p className="text-xs text-muted-foreground">Always learning from your digital footprint</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Search Input Toggle */}
            <AnimatePresence>
              {isSearching && (
                <motion.div 
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 180, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  className="relative"
                >
                  <Input 
                    placeholder="Search history..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-8 pr-7 text-xs"
                    autoFocus
                  />
                  {searchQuery && (
                    <button 
                      onClick={() => setSearchQuery("")} 
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <Button 
              size="icon" 
              variant="ghost" 
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              onClick={() => setIsSearching(!isSearching)}
            >
              <Search className="w-4.5 h-4.5" />
            </Button>

            <Button 
              size="icon" 
              variant="ghost" 
              className={cn(
                "h-8 w-8 text-muted-foreground hover:text-foreground transition-colors", 
                isPinned && "text-primary bg-primary/10 hover:text-primary hover:bg-primary/20"
              )}
              onClick={() => setIsPinned(!isPinned)}
            >
              <Pin className="w-4.5 h-4.5" />
            </Button>
          </div>
        </header>

        {/* Chat Stream Window */}
        <ScrollArea className="flex-1 py-4 pr-3" viewportRef={scrollViewportRef}>
          <div className="space-y-6 min-h-[300px]">
            {filteredMessages.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center py-20 space-y-4">
                <div className="p-4 bg-muted/40 rounded-full">
                  <MessageSquare className="w-8 h-8 text-muted-foreground/60" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-medium text-sm">No memory nodes active</h3>
                  <p className="text-xs text-muted-foreground max-w-xs">
                    Ask a question to search your Omnimemory stack or kickstart a contextual conversation.
                  </p>
                </div>
              </div>
            ) : (
              filteredMessages.map((msg: Message) => (
                <div 
                  key={msg.id} 
                  className={cn(
                    "flex gap-4",
                    msg.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  {msg.role !== "user" && (
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0 border border-primary/20">
                      <Sparkles className="w-4 h-4" />
                    </div>
                  )}

                  <div className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm",
                    msg.role === "user" 
                      ? "bg-primary text-primary-foreground" 
                      : "bg-muted/50 border border-border/40 text-foreground"
                  )}>
                    <ReactMarkdown 
                      remarkPlugins={[remarkGfm]}
                      components={{
                        code({ node, inline, className, children, ...props }: any) {
                          const match = /language-(\w+)/.exec(className || "");
                          return !inline && match ? (
                            <div className="my-3 rounded-lg overflow-hidden border border-border/40 text-xs">
                              <SyntaxHighlighter
                                style={oneDark}
                                language={match[1]}
                                PreTag="div"
                                {...props}
                              >
                                {String(children).replace(/\n$/, "")}
                              </SyntaxHighlighter>
                            </div>
                          ) : (
                            <code className={cn("bg-muted-foreground/20 px-1 py-0.5 rounded text-xs font-mono", className)} {...props}>
                              {children}
                            </code>
                          );
                        }
                      }}
                    >
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>

        {/* Floating Controls & Input bar */}
        <div className="border border-border/60 bg-card/60 backdrop-blur-lg rounded-2xl p-2.5 shadow-md flex flex-col gap-2 relative z-10 my-4">
          
          {/* File Attachment Pill Bar */}
          <AnimatePresence>
            {attachedFiles.length > 0 && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="flex flex-wrap gap-1.5 px-2 pb-2 border-b border-border/40"
              >
                {attachedFiles.map((file, i) => (
                  <Badge 
                    key={i} 
                    variant="secondary" 
                    className="flex items-center gap-1.5 px-2 py-0.5 pr-1 text-xs"
                  >
                    <span className="truncate max-w-[150px]">{file.name}</span>
                    <span className="text-[10px] text-muted-foreground font-mono">({file.size})</span>
                    <button 
                      onClick={() => removeAttachedFile(i)} 
                      className="hover:bg-muted rounded-full p-0.5 text-muted-foreground hover:text-foreground"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Actual Input Row */}
          <div className="flex gap-2 items-end">
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              multiple 
              onChange={handleFileUpload} 
            />

            <Button 
              size="icon" 
              variant="ghost" 
              className="h-9 w-9 rounded-xl text-muted-foreground hover:text-foreground shrink-0"
              onClick={() => fileInputRef.current?.click()}
            >
              <Paperclip className="w-4.5 h-4.5" />
            </Button>

            <Textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask Agent or search memory layers..."
              className="min-h-[38px] max-h-[200px] flex-1 resize-none bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 px-1 py-2 text-sm"
            />

            {isGenerating ? (
              <Button 
                size="icon" 
                variant="destructive"
                className="h-9 w-9 rounded-xl shrink-0"
                onClick={() => setGenerating(false)}
              >
                <StopCircle className="w-4.5 h-4.5" />
              </Button>
            ) : (
              <Button 
                size="icon" 
                className="h-9 w-9 rounded-xl shrink-0 shadow-sm"
                onClick={handleSend}
                disabled={!input.trim() && attachedFiles.length === 0}
              >
                <ArrowUp className="w-4.5 h-4.5" />
              </Button>
            )}
          </div>
        </div>

      </div>
    </AppShell>
  );
}