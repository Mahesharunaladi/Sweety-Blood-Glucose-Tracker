CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS readings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reading_date DATE NOT NULL,
  slot VARCHAR(32) NOT NULL CHECK (slot IN ('Morning (fasting)', 'After breakfast', 'After lunch', 'After dinner')),
  value_mg_dl INTEGER NOT NULL CHECK (value_mg_dl BETWEEN 40 AND 600),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, reading_date, slot)
);

CREATE INDEX IF NOT EXISTS readings_user_date_idx ON readings(user_id, reading_date);

-- Upgrade the earlier starter schema in place when it used short slot keys and `value`.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='readings' AND column_name='value')
     AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='readings' AND column_name='value_mg_dl') THEN
    ALTER TABLE readings RENAME COLUMN value TO value_mg_dl;
  END IF;
END $$;
ALTER TABLE readings ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE readings DROP CONSTRAINT IF EXISTS readings_slot_check;
UPDATE readings SET slot = CASE slot
  WHEN 'morning' THEN 'Morning (fasting)'
  WHEN 'breakfast' THEN 'After breakfast'
  WHEN 'lunch' THEN 'After lunch'
  WHEN 'dinner' THEN 'After dinner'
  ELSE slot END;
ALTER TABLE readings ADD CONSTRAINT readings_slot_check
  CHECK (slot IN ('Morning (fasting)', 'After breakfast', 'After lunch', 'After dinner'));
