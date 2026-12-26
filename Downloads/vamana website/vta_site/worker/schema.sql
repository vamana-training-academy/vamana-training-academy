CREATE TABLE IF NOT EXISTS enquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  program TEXT NOT NULL,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'new'
);
CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON enquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status);


CREATE TABLE IF NOT EXISTS gallery_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL,
  image_key TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_gallery_sort ON gallery_items(sort_order, id);

INSERT INTO gallery_items (id,title,description,image_url,sort_order) VALUES
(1,'Professional Connections','A team moment from a professional industry gathering.','/assets/gallery-01.jpg',1),
(2,'Corporate Fleet','Professional learning and knowledge sharing in a structured setting.','/assets/gallery-02.jpg',2),
(3,'Learning in Action','Candidates taking part in an instructor-led learning session.','/assets/gallery-03.jpg',3),
(4,'Expert Instruction','A trainer guiding candidates through key learning topics.','/assets/gallery-04.jpg',4),
(5,'Our Training Community','A group photograph celebrating shared learning and participation.','/assets/gallery-05.jpg',5),
(6,'Classroom Exchange','Candidates engaging with training materials and discussions.','/assets/gallery-06.jpg',6),
(7,'Focused Learning','A classroom view during a structured training activity.','/assets/gallery-07.jpg',7),
(8,'Knowledge in Practice','Candidates working through their learning materials.','/assets/gallery-08.jpg',8)
ON CONFLICT(id) DO NOTHING;
