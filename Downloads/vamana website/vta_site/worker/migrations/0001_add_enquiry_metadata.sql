ALTER TABLE enquiries ADD COLUMN enquiry_id TEXT;
ALTER TABLE enquiries ADD COLUMN submitted_at TEXT;
ALTER TABLE enquiries ADD COLUMN age TEXT;
ALTER TABLE enquiries ADD COLUMN submission_channel TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_enquiries_enquiry_id ON enquiries(enquiry_id);
