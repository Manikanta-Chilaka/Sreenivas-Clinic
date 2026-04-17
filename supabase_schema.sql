-- Patients Table Definition
CREATE TABLE IF NOT EXISTS public.patients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id TEXT UNIQUE,
    name TEXT NOT NULL,
    aadhar_id TEXT,
    phone TEXT UNIQUE NOT NULL,
    issue TEXT,
    has_consent BOOLEAN DEFAULT FALSE,
    visit_date TIMESTAMPTZ DEFAULT now(),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;

-- Sequence for Readable Patient ID
CREATE SEQUENCE IF NOT EXISTS public.patient_id_seq START WITH 1;

-- Function to generate readable Patient ID (e.g., CLINIC0001)
CREATE OR REPLACE FUNCTION public.generate_clinic_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.patient_id IS NULL THEN
    NEW.patient_id := 'CLINIC' || LPAD(nextval('public.patient_id_seq')::text, 4, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate patient_id on insert
CREATE TRIGGER trg_generate_clinic_id
BEFORE INSERT ON public.patients
FOR EACH ROW
EXECUTE FUNCTION public.generate_clinic_id();

-- Index for phone number search optimization
CREATE INDEX IF NOT EXISTS idx_patients_phone ON public.patients(phone);

-- RLS Policies
-- To simplify for this demo, we assume the admin uses Supabase Auth.
-- Only authenticated users can manage patients.
CREATE POLICY "Enable all access for authenticated users" 
ON public.patients 
FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- Statistics View (Optional but helpful)
CREATE OR REPLACE VIEW public.patient_stats AS
SELECT 
  (SELECT count(*) FROM public.patients) as total_patients,
  (SELECT count(*) FROM public.patients WHERE visit_date >= CURRENT_DATE) as patients_today;
