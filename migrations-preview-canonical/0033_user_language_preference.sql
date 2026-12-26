-- Per-account language preference. French is the platform default;
-- users may independently select English, Arabic or Kabyle without changing their organization.
ALTER TABLE users
  ADD COLUMN preferred_language TEXT NOT NULL DEFAULT 'fr'
  CHECK (preferred_language IN ('fr', 'en', 'ar', 'kab'));
