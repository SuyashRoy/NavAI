import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { action, origin, destination, userId } = await req.json();
    
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log(`Navigation action: ${action}`);

    if (action === 'start') {
      // Create navigation session
      const { data: session, error } = await supabase
        .from('navigation_sessions')
        .insert({
          user_id: userId,
          origin_lat: origin.lat,
          origin_lng: origin.lng,
          destination_lat: destination?.lat,
          destination_lng: destination?.lng,
          destination_address: destination?.address,
          status: 'active'
        })
        .select()
        .single();

      if (error) throw error;

      // Generate landmark-based directions
      const directions = {
        instruction: "Start walking straight ahead. I'll guide you step by step.",
        distance: "50 feet",
        hazards: []
      };

      return new Response(
        JSON.stringify({ 
          sessionId: session.id,
          directions,
          message: 'Navigation started'
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (action === 'update') {
      // In a real implementation, this would integrate with a maps API
      // and use the scene understanding to detect real-time hazards
      
      const mockDirections = {
        instruction: "Continue straight. There's a crosswalk 30 feet ahead.",
        distance: "30 feet",
        hazards: ["Crosswalk ahead", "Wait for pedestrian signal"]
      };

      return new Response(
        JSON.stringify({ 
          directions: mockDirections,
          message: 'Navigation updated'
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (action === 'complete') {
      const { sessionId } = await req.json();
      
      await supabase
        .from('navigation_sessions')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString()
        })
        .eq('id', sessionId);

      return new Response(
        JSON.stringify({ message: 'Navigation completed' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    throw new Error('Invalid action');

  } catch (error) {
    console.error('Error in navigation:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});