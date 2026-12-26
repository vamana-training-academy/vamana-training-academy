CREATE TABLE IF NOT EXISTS enquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  enquiry_id TEXT NOT NULL UNIQUE,
  submitted_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  name TEXT NOT NULL,
  age TEXT,
  phone TEXT NOT NULL,
  email TEXT,
  program TEXT NOT NULL,
  message TEXT,
  submission_channel TEXT NOT NULL CHECK (submission_channel IN ('whatsapp', 'email')),
  status TEXT NOT NULL DEFAULT 'new'
);

CREATE INDEX IF NOT EXISTS idx_enquiries_submitted_at ON enquiries(submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status);
