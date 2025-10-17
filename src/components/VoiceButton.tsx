import { Mic, MicOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface VoiceButtonProps {
  isListening: boolean;
  onToggle: () => void;
  className?: string;
}

export const VoiceButton = ({ isListening, onToggle, className }: VoiceButtonProps) => {
  return (
    <Button
      variant="voice"
      size="iconLg"
      onClick={onToggle}
      className={cn(
        "rounded-full transition-all duration-300",
        isListening && "animate-pulse-glow",
        className
      )}
      aria-label={isListening ? "Stop listening" : "Start listening"}
    >
      {isListening ? (
        <MicOff className="h-10 w-10" />
      ) : (
        <Mic className="h-10 w-10" />
      )}
    </Button>
  );
};
