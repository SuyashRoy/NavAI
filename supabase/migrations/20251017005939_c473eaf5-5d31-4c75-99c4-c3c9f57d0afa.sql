-- Create user preferences table
CREATE TABLE public.user_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  voice_speed real DEFAULT 1.0 CHECK (voice_speed >= 0.5 AND voice_speed <= 2.0),
  preferred_voice text DEFAULT 'alloy',
  audio_alerts_enabled boolean DEFAULT true,
  haptic_feedback_enabled boolean DEFAULT true,
  high_contrast_mode boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create conversation history table
CREATE TABLE public.conversation_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role text NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content text NOT NULL,
  audio_duration real,
  location_lat real,
  location_lng real,
  created_at timestamptz DEFAULT now()
);

-- Create navigation sessions table
CREATE TABLE public.navigation_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  origin_lat real NOT NULL,
  origin_lng real NOT NULL,
  destination_lat real,
  destination_lng real,
  destination_address text,
  status text DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
  started_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

-- Enable RLS
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.navigation_sessions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_preferences
CREATE POLICY "Users can view their own preferences"
  ON public.user_preferences FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own preferences"
  ON public.user_preferences FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own preferences"
  ON public.user_preferences FOR UPDATE
  USING (auth.uid() = user_id);

-- RLS Policies for conversation_history
CREATE POLICY "Users can view their own conversation history"
  ON public.conversation_history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own conversation history"
  ON public.conversation_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for navigation_sessions
CREATE POLICY "Users can view their own navigation sessions"
  ON public.navigation_sessions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own navigation sessions"
  ON public.navigation_sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own navigation sessions"
  ON public.navigation_sessions FOR UPDATE
  USING (auth.uid() = user_id);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for user_preferences
CREATE TRIGGER update_user_preferences_updated_at
  BEFORE UPDATE ON public.user_preferences
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX idx_conversation_history_user_id_created_at 
  ON public.conversation_history(user_id, created_at DESC);

CREATE INDEX idx_navigation_sessions_user_id_status 
  ON public.navigation_sessions(user_id, status);