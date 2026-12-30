-- Stores the full WhatsApp send history for each convocação.
-- Each entry: { "enviado_em": "<ISO timestamp>", "enviado_por": "<user name>" }

ALTER TABLE public.convocacoes
  ADD COLUMN IF NOT EXISTS whatsapp_historico JSONB DEFAULT '[]'::jsonb;
