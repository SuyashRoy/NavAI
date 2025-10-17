import { useState, useEffect } from "react";
import { VoiceButton } from "@/components/VoiceButton";
import { ConversationDisplay } from "@/components/ConversationDisplay";
import { CameraView } from "@/components/CameraView";
import { NavigationPanel } from "@/components/NavigationPanel";
import { useVoiceInput } from "@/hooks/useVoiceInput";
import { useSceneUnderstanding } from "@/hooks/useSceneUnderstanding";
import { useConversationalAI } from "@/hooks/useConversationalAI";
import { useNavigation } from "@/hooks/useNavigation";
import { useTextToSpeech } from "@/hooks/useTextToSpeech";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Eye, Navigation, Shield, Mic, LogOut, Volume2, Camera, MapPin, AlertCircle } from "lucide-react";
import { supabase, isDemoMode } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const Index = () => {
  const [cameraActive, setCameraActive] = useState(false);
  const [navigationActive, setNavigationActive] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
  const [sceneAnalysis, setSceneAnalysis] = useState<string>('');
  const { toast } = useToast();
  
  const { isListening, transcript, isProcessing, startListening, stopListening, clearTranscript } = useVoiceInput();
  const { isAnalyzing, analyzeScene } = useSceneUnderstanding();
  const { messages, sendMessage, isProcessing: isAIProcessing } = useConversationalAI();
  const { navigationInfo, startNavigation } = useNavigation();
  const { speak, isSpeaking, isEnabled: ttsEnabled, toggleEnabled: toggleTTS } = useTextToSpeech();

  // Send transcript to AI when available
  useEffect(() => {
    if (transcript) {
      handleUserMessage(transcript);
      clearTranscript();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transcript]);

  // Speak AI responses when they arrive
  useEffect(() => {
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.role === 'assistant' && ttsEnabled) {
        speak(lastMessage.content);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages]);

  const handleUserMessage = async (message: string) => {
    await sendMessage(message, { sceneAnalysis });
  };

  const handleFrameCapture = async (imageDataUrl: string) => {
    const analysis = await analyzeScene(imageDataUrl);
    if (analysis) {
      setSceneAnalysis(analysis);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast({
      title: 'Signed Out',
      description: 'You have been signed out successfully.',
    });
  };

  const handleVoiceToggle = async () => {
    if (isListening) {
      stopListening();
    } else {
      await startListening();
    }
  };

  const startDemo = () => {
    setShowDemo(true);
    setCameraActive(true);
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Demo Mode Banner */}
      {isDemoMode && (
        <div className="fixed top-0 left-0 right-0 z-50 p-4">
          <Alert className="bg-amber-50 border-amber-300 dark:bg-amber-900/20 dark:border-amber-700">
            <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            <AlertTitle className="text-amber-900 dark:text-amber-100">Demo Mode</AlertTitle>
            <AlertDescription className="text-amber-800 dark:text-amber-200">
              Running without Supabase credentials. AI features are disabled. Add your credentials in .env to enable full functionality.
            </AlertDescription>
          </Alert>
        </div>
      )}

      {/* Sign Out Button */}
      <div className="absolute top-4 right-4 z-50" style={{ marginTop: isDemoMode ? '80px' : '0' }}>
        <Button onClick={handleSignOut} variant="outline" size="lg">
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </Button>
      </div>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-4 py-20 overflow-hidden" style={{ paddingTop: isDemoMode ? '120px' : '80px' }}>
        <div className="absolute inset-0 bg-gradient-hero opacity-10" />
        
        <div className="container max-w-6xl relative z-10">
          <div className="text-center space-y-8 animate-slide-up">
            <h1 className="text-display text-gradient mb-6">
              Your AI Mobility Companion
            </h1>
            
            <p className="text-2xl md:text-3xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Navigate the world with confidence using real-time AI guidance through sight, sound, and conversation.
            </p>

            <div className="flex flex-wrap gap-6 justify-center pt-8">
              <Button
                variant="hero"
                size="xl"
                onClick={startDemo}
                className="text-xl"
              >
                Start Experience
              </Button>
            </div>

            {/* Feature Highlights */}
            <div className="grid md:grid-cols-3 gap-8 pt-16 max-w-4xl mx-auto">
              <div className="flex flex-col items-center gap-4 p-6 rounded-xl bg-card/50 backdrop-blur-sm border-2 border-primary/20 smooth-transition hover:border-primary/50 hover:shadow-glow">
                <div className="h-16 w-16 rounded-full bg-gradient-primary flex items-center justify-center">
                  <Eye className="h-8 w-8 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-bold">Real-Time Vision</h3>
                <p className="text-center text-muted-foreground">
                  AI-powered scene understanding that describes your surroundings in detail
                </p>
              </div>

              <div className="flex flex-col items-center gap-4 p-6 rounded-xl bg-card/50 backdrop-blur-sm border-2 border-secondary/20 smooth-transition hover:border-secondary/50 hover:shadow-glow">
                <div className="h-16 w-16 rounded-full bg-gradient-secondary flex items-center justify-center">
                  <Mic className="h-8 w-8 text-secondary-foreground" />
                </div>
                <h3 className="text-xl font-bold">Voice First</h3>
                <p className="text-center text-muted-foreground">
                  Natural conversations with your AI guide - just speak naturally
                </p>
              </div>

              <div className="flex flex-col items-center gap-4 p-6 rounded-xl bg-card/50 backdrop-blur-sm border-2 border-accent/20 smooth-transition hover:border-accent/50 hover:shadow-glow">
                <div className="h-16 w-16 rounded-full bg-accent flex items-center justify-center">
                  <Navigation className="h-8 w-8 text-accent-foreground" />
                </div>
                <h3 className="text-xl font-bold">Smart Navigation</h3>
                <p className="text-center text-muted-foreground">
                  Turn-by-turn guidance with real-time hazard detection and avoidance
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Demo Interface */}
      {showDemo && (
        <section className="py-20 px-4 bg-muted/30">
          <div className="container max-w-6xl space-y-8">
            <div className="text-center space-y-4 mb-12">
              <h2 className="text-heading text-gradient">Interactive Demo</h2>
              <p className="text-xl text-muted-foreground">
                Experience how your AI companion helps you navigate
              </p>
            </div>

            {/* Controls Panel */}
            <div className="bg-card border-2 rounded-2xl p-6 shadow-elegant">
              <h3 className="text-xl font-bold mb-6 text-center">Feature Controls</h3>
              <div className="grid md:grid-cols-4 gap-6">
                <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-muted/50 smooth-transition hover:bg-muted">
                  <div className="flex items-center gap-3">
                    <Camera className="h-6 w-6 text-primary" />
                    <span className="font-semibold text-lg">Camera</span>
                  </div>
                  <Switch checked={cameraActive} onCheckedChange={setCameraActive} />
                  <span className="text-sm text-muted-foreground">
                    {cameraActive ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-muted/50 smooth-transition hover:bg-muted">
                  <div className="flex items-center gap-3">
                    <Mic className="h-6 w-6 text-secondary" />
                    <span className="font-semibold text-lg">Voice</span>
                  </div>
                  <Switch checked={isListening} onCheckedChange={handleVoiceToggle} />
                  <span className="text-sm text-muted-foreground">
                    {isListening ? 'Listening' : 'Off'}
                  </span>
                </div>

                <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-muted/50 smooth-transition hover:bg-muted">
                  <div className="flex items-center gap-3">
                    <Volume2 className="h-6 w-6 text-accent" />
                    <span className="font-semibold text-lg">Speech</span>
                  </div>
                  <Switch checked={ttsEnabled} onCheckedChange={toggleTTS} />
                  <span className="text-sm text-muted-foreground">
                    {ttsEnabled ? 'Enabled' : 'Disabled'}
                  </span>
                </div>

                <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-muted/50 smooth-transition hover:bg-muted">
                  <div className="flex items-center gap-3">
                    <MapPin className="h-6 w-6 text-primary" />
                    <span className="font-semibold text-lg">Navigation</span>
                  </div>
                  <Switch checked={navigationActive} onCheckedChange={setNavigationActive} />
                  <span className="text-sm text-muted-foreground">
                    {navigationActive ? 'Active' : 'Off'}
                  </span>
                </div>
              </div>
            </div>

            {/* Camera View */}
            {cameraActive && (
              <CameraView 
                isActive={cameraActive} 
                onToggle={() => setCameraActive(!cameraActive)}
                onFrameCapture={handleFrameCapture}
                analysisOverlay={sceneAnalysis}
              />
            )}

            {/* Navigation Info */}
            {navigationActive && navigationInfo && (
              <NavigationPanel navigationInfo={navigationInfo} />
            )}

            {/* Conversation Display */}
            <ConversationDisplay messages={messages} />

            {/* Voice Control */}
            <div className="flex justify-center pt-8">
              <VoiceButton 
                isListening={isListening || isAnalyzing || isProcessing || isAIProcessing || isSpeaking} 
                onToggle={handleVoiceToggle} 
              />
            </div>

            <div className="text-center text-sm text-muted-foreground pt-4">
              {isListening ? (
                <p className="text-2xl font-bold text-primary animate-pulse-glow">
                  🎤 Listening... Speak now
                </p>
              ) : isProcessing ? (
                <p className="text-2xl font-bold text-accent animate-pulse-glow">
                  ⚙️ Processing speech...
                </p>
              ) : isAIProcessing ? (
                <p className="text-2xl font-bold text-secondary animate-pulse-glow">
                  🤖 AI thinking...
                </p>
              ) : isSpeaking ? (
                <p className="text-2xl font-bold text-primary animate-pulse-glow">
                  🔊 Speaking...
                </p>
              ) : isAnalyzing ? (
                <p className="text-2xl font-bold text-secondary animate-pulse-glow">
                  👁️ Analyzing scene...
                </p>
              ) : (
                <p className="text-2xl font-medium">
                  Tap the microphone to ask questions
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Privacy & Accessibility Footer */}
      <section className="py-16 px-4 bg-card border-t-2">
        <div className="container max-w-4xl">
          <div className="flex flex-col items-center gap-6 text-center">
            <Shield className="h-12 w-12 text-primary" />
            <h3 className="text-title">Privacy First, Always</h3>
            <p className="text-lg text-muted-foreground max-w-2xl">
              Your data stays on your device. We process everything locally whenever possible,
              and you're always in control of what information is shared.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;