import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { User, Bot } from "lucide-react";
import { cn } from "@/lib/utils";

interface Message {
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: Date;
}

interface ConversationDisplayProps {
  messages: Message[];
}

export const ConversationDisplay = ({ messages }: ConversationDisplayProps) => {
  return (
    <Card className="h-[500px] w-full bg-card border-2 shadow-elegant">
      <div className="p-4 border-b bg-gradient-primary/10">
        <h3 className="text-xl font-bold text-center">AI Assistant</h3>
      </div>
      <ScrollArea className="h-[calc(100%-60px)] p-6">
        <div className="space-y-6">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-muted-foreground text-2xl font-medium">
              Press the microphone to start
            </div>
          ) : (
            messages.map((message, index) => (
              <div
                key={index}
                className={cn(
                  "flex gap-4 animate-slide-up",
                  message.role === "user" ? "flex-row-reverse" : "flex-row"
                )}
              >
                <div
                  className={cn(
                    "flex h-12 w-12 shrink-0 items-center justify-center rounded-full shadow-lg",
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-secondary-foreground"
                  )}
                >
                  {message.role === "user" ? (
                    <User className="h-6 w-6" />
                  ) : (
                    <Bot className="h-6 w-6" />
                  )}
                </div>
                <div
                  className={cn(
                    "flex-1 rounded-2xl p-6 shadow-md smooth-transition text-xl leading-relaxed",
                    message.role === "user"
                      ? "bg-primary text-primary-foreground font-medium"
                      : "bg-muted text-foreground font-normal"
                  )}
                >
                  {message.content}
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </Card>
  );
};
