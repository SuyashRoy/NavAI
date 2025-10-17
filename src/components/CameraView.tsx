import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Camera, CameraOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface CameraViewProps {
  isActive: boolean;
  onToggle: () => void;
  onFrameCapture?: (imageDataUrl: string) => void;
  analysisOverlay?: string;
}

export const CameraView = ({ isActive, onToggle, onFrameCapture, analysisOverlay }: CameraViewProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const { toast } = useToast();

  // Capture frame every 3 seconds when active
  useEffect(() => {
    if (!isActive || !onFrameCapture) return;

    const captureInterval = setInterval(() => {
      captureFrame();
    }, 3000);

    return () => clearInterval(captureInterval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, onFrameCapture]);

  const captureFrame = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.drawImage(video, 0, 0);
    const imageDataUrl = canvas.toDataURL('image/jpeg', 0.8);
    
    if (onFrameCapture) {
      onFrameCapture(imageDataUrl);
    }
  };

  useEffect(() => {
    if (isActive) {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      
      setStream(mediaStream);
    } catch (error) {
      console.error("Error accessing camera:", error);
      toast({
        title: "Camera access denied",
        description: "Please allow camera access to use this feature.",
        variant: "destructive",
      });
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  return (
    <Card className="relative overflow-hidden bg-card border-2">
      <canvas ref={canvasRef} className="hidden" />
      <div className="aspect-video bg-muted flex items-center justify-center relative">
        {isActive ? (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            {analysisOverlay && (
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/95 via-black/85 to-transparent p-6 backdrop-blur-sm">
                <div className="bg-primary/20 border-2 border-primary/40 rounded-xl p-4 shadow-glow">
                  <p className="text-white text-lg font-semibold leading-relaxed">{analysisOverlay}</p>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center gap-4 text-muted-foreground">
            <CameraOff className="h-16 w-16" />
            <p className="text-lg">Camera is off</p>
          </div>
        )}
      </div>
      
      <Button
        variant="secondary"
        size="icon"
        onClick={onToggle}
        className="absolute bottom-4 right-4 rounded-full"
        aria-label={isActive ? "Turn off camera" : "Turn on camera"}
      >
        {isActive ? (
          <CameraOff className="h-5 w-5" />
        ) : (
          <Camera className="h-5 w-5" />
        )}
      </Button>
    </Card>
  );
};
