DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'Rating_value_check'
  ) THEN
    ALTER TABLE "Rating"
    ADD CONSTRAINT "Rating_value_check"
    CHECK ("value" BETWEEN 1 AND 5);
  END IF;
END $$;

