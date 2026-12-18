-- Add distribuicao_aprovacao column to vagas table.
-- This stores per-slot approval data for multi-vaga positions filled in by
-- "Gestor de Unidade" users in the APROVAÇÃO DA UNIDADE section.
-- (Distinct from distribuicao_vagas which holds fluxo/tratativa data.)

ALTER TABLE public.vagas
  ADD COLUMN IF NOT EXISTS distribuicao_aprovacao JSONB;

COMMENT ON COLUMN public.vagas.distribuicao_aprovacao IS
  'Dados de aprovação por slot de vaga (horário, turno, plantão, faixa salarial, tipo de provimento) para vagas com quantidade > 1.';
