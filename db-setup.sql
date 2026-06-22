-- Run this in Supabase SQL editor

CREATE TABLE IF NOT EXISTS login_attempts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  attempted_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS folders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pdfs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  folder_id UUID REFERENCES folders(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  file_path TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Allow public read for shared PDFs
ALTER TABLE pdfs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view shared PDFs" ON pdfs FOR SELECT USING (true);
CREATE POLICY "Users can insert own PDFs" ON pdfs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own PDFs" ON pdfs FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own PDFs" ON pdfs FOR DELETE USING (auth.uid() = user_id);

ALTER TABLE folders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own folders" ON folders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own folders" ON folders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own folders" ON folders FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own folders" ON folders FOR DELETE USING (auth.uid() = user_id);

ALTER TABLE login_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role only" ON login_attempts FOR ALL USING (true);

-- Create storage bucket for PDFs
INSERT INTO storage.buckets (id, name, public) VALUES ('pdfs', 'pdfs', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read PDFs" ON storage.objects FOR SELECT USING (bucket_id = 'pdfs');
CREATE POLICY "Users upload PDFs" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'pdfs' AND auth.role() = 'authenticated'
);
CREATE POLICY "Users delete own PDFs" ON storage.objects FOR DELETE USING (
  bucket_id = 'pdfs' AND auth.role() = 'authenticated'
);