-- Create tour_guides table
CREATE TABLE public.tour_guides (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  bio TEXT,
  image_url TEXT,
  experience_years INTEGER DEFAULT 1,
  languages TEXT[] DEFAULT ARRAY['English'],
  specializations TEXT[] DEFAULT ARRAY[]::TEXT[],
  rating NUMERIC DEFAULT 4.5,
  available BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.tour_guides ENABLE ROW LEVEL SECURITY;

-- Anyone can view tour guides
CREATE POLICY "Anyone can view tour guides"
ON public.tour_guides
FOR SELECT
USING (true);

-- Admins can manage tour guides
CREATE POLICY "Admins can insert tour guides"
ON public.tour_guides
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update tour guides"
ON public.tour_guides
FOR UPDATE
USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete tour guides"
ON public.tour_guides
FOR DELETE
USING (has_role(auth.uid(), 'admin'));

-- Add guide_id to bookings for guide assignment
ALTER TABLE public.bookings ADD COLUMN guide_id UUID REFERENCES public.tour_guides(id);

-- Add payment_status to bookings
ALTER TABLE public.bookings ADD COLUMN payment_status TEXT DEFAULT 'pending';
ALTER TABLE public.bookings ADD COLUMN payment_method TEXT;
ALTER TABLE public.bookings ADD COLUMN special_requests TEXT;

-- Insert sample tour guides
INSERT INTO public.tour_guides (name, email, phone, bio, image_url, experience_years, languages, specializations, rating) VALUES
('James Mwangi', 'james@safariventures.com', '+254 712 345 678', 'Born and raised in the Masai Mara, James has been guiding safaris for over 15 years. His deep knowledge of wildlife behavior and local culture makes every tour unforgettable.', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400', 15, ARRAY['English', 'Swahili', 'German'], ARRAY['Big Five', 'Bird Watching', 'Photography'], 4.9),
('Sarah Ochieng', 'sarah@safariventures.com', '+254 723 456 789', 'A certified wildlife biologist turned guide, Sarah brings scientific insight to every safari. She specializes in conservation education and primate tracking.', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400', 8, ARRAY['English', 'French', 'Swahili'], ARRAY['Gorilla Trekking', 'Conservation', 'Primates'], 5.0),
('David Kimani', 'david@safariventures.com', '+254 734 567 890', 'With a background in photography, David knows exactly where and when to find the best wildlife moments. Perfect for photography-focused safaris.', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400', 12, ARRAY['English', 'Swahili', 'Spanish'], ARRAY['Photography', 'Migration', 'Night Safari'], 4.8),
('Grace Mutua', 'grace@safariventures.com', '+255 678 901 234', 'Originally from the Serengeti region, Grace has an intimate knowledge of Tanzania''s wildlife corridors. She''s passionate about sustainable tourism.', 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400', 10, ARRAY['English', 'Swahili', 'Italian'], ARRAY['Serengeti', 'Walking Safari', 'Cultural Tours'], 4.9);