import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useSceneUnderstanding = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<string>('');
  const { toast } = useToast();

  const analyzeScene = async (imageDataUrl: string, location?: { lat: number; lng: number }) => {
    setIsAnalyzing(true);
    try {
      const { data, error } = await supabase.functions.invoke('scene-understanding', {
        body: { 
          image: imageDataUrl,
          location 
        }
      });

      if (error) {
        // Check if it's a payment required error
        if (error.message?.includes('Not enough AI credits')) {
          toast({
            title: 'AI Credits Required',
            description: 'Please add credits to your workspace to continue using scene analysis. Go to Settings → Workspace → Usage.',
            variant: 'destructive',
            duration: 8000,
          });
        } else {
          toast({
            title: 'Analysis Error',
            description: error.message || 'Failed to analyze scene',
            variant: 'destructive',
          });
        }
        return null;
      }

      setAnalysis(data.analysis);
      return data.analysis;
    } catch (error) {
      console.error('Scene analysis error:', error);
      toast({
        title: 'Analysis Error',
        description: error instanceof Error ? error.message : 'Failed to analyze scene',
        variant: 'destructive',
      });
      return null;
    } finally {
      setIsAnalyzing(false);
    }
  };

  return {
    isAnalyzing,
    analysis,
    analyzeScene,
  };
};