import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface NavigationInfo {
  instruction: string;
  distance: string;
  hazards: string[];
}

export const useNavigation = () => {
  const [isNavigating, setIsNavigating] = useState(false);
  const [navigationInfo, setNavigationInfo] = useState<NavigationInfo | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const { toast } = useToast();

  const startNavigation = async (
    origin: { lat: number; lng: number },
    destination: { lat?: number; lng?: number; address?: string }
  ) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase.functions.invoke('navigation', {
        body: {
          action: 'start',
          origin,
          destination,
          userId: user.id
        }
      });

      if (error) throw error;

      setSessionId(data.sessionId);
      setNavigationInfo(data.directions);
      setIsNavigating(true);

      toast({
        title: 'Navigation Started',
        description: data.message,
      });
    } catch (error) {
      console.error('Navigation start error:', error);
      toast({
        title: 'Navigation Error',
        description: error instanceof Error ? error.message : 'Failed to start navigation',
        variant: 'destructive',
      });
    }
  };

  const updateNavigation = async (currentLocation: { lat: number; lng: number }) => {
    if (!sessionId) return;

    try {
      const { data, error } = await supabase.functions.invoke('navigation', {
        body: {
          action: 'update',
          sessionId,
          currentLocation
        }
      });

      if (error) throw error;

      setNavigationInfo(data.directions);
    } catch (error) {
      console.error('Navigation update error:', error);
    }
  };

  const stopNavigation = async () => {
    if (!sessionId) return;

    try {
      await supabase.functions.invoke('navigation', {
        body: {
          action: 'complete',
          sessionId
        }
      });

      setIsNavigating(false);
      setNavigationInfo(null);
      setSessionId(null);

      toast({
        title: 'Navigation Complete',
        description: 'You have arrived at your destination',
      });
    } catch (error) {
      console.error('Navigation stop error:', error);
    }
  };

  return {
    isNavigating,
    navigationInfo,
    startNavigation,
    updateNavigation,
    stopNavigation,
  };
};