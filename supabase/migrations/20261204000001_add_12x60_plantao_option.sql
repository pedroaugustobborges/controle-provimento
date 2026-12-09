-- Drop existing plantao check constraint and recreate with 12x60 option
ALTER TABLE vagas DROP CONSTRAINT IF EXISTS vagas_plantao_check;

ALTER TABLE vagas
  ADD CONSTRAINT vagas_plantao_check
  CHECK (plantao IS NULL OR plantao IN ('ímpar', 'par', 'diarista', '12x60'));
