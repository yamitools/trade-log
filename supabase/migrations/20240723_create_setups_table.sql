-- Create setups table
CREATE TABLE IF NOT EXISTS setups (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE setups ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own setups"
  ON setups FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own setups"
  ON setups FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own setups"
  ON setups FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own setups"
  ON setups FOR DELETE
  USING (auth.uid() = user_id);
