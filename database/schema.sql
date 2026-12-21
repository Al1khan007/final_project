-- schema.sql — two tables (Member 2)

DROP TABLE IF EXISTS requests;
DROP TABLE IF EXISTS resources;

CREATE TABLE resources (
  id SERIAL PRIMARY KEY,
  title VARCHAR(120) NOT NULL,
  type VARCHAR(30) NOT NULL
    CHECK (type IN ('E-book', 'Video course', 'Guide', 'Database', 'Podcast', 'Template')),
  author VARCHAR(100) NOT NULL,
  description VARCHAR(300) NOT NULL
);

CREATE TABLE requests (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  student_id CHAR(9) NOT NULL CHECK (student_id ~ '^[0-9]{9}$'),
  email VARCHAR(120) NOT NULL,
  request_type VARCHAR(20) NOT NULL
    CHECK (request_type IN ('certificate', 'transcript', 'retake', 'leave', 'meeting')),
  preferred_date DATE NOT NULL,
  message TEXT NOT NULL CHECK (LENGTH(message) BETWEEN 20 AND 300),
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
