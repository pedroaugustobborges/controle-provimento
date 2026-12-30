import { CheckCheck, MessageSquare, User, Clock } from 'lucide-react';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';

// ── Design tokens — mirrors StatusProcessoBadge green palette ─────────────────
const BG     = '#F0FDF4';
const TEXT   = '#166534';
const BORDER = '#86EFAC';
const SHADOW = 'rgba(134, 239, 172, 0.5)';

interface WhatsappEntry {
  enviado_em: string;
  enviado_por: string;
}

interface WhatsappHoverBadgeProps {
  historico: WhatsappEntry[];
  /** 'sm' for Kanban cards (tighter), 'md' for list/diária rows */
  size?: 'sm' | 'md';
}

function fmtDate(iso: string) {
  const dt = new Date(iso);
  return {
    date: dt.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' }),
    time: dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
  };
}

export function WhatsappHoverBadge({ historico, size = 'md' }: WhatsappHoverBadgeProps) {
  if (!historico || historico.length === 0) return null;

  // Most recent send first for the badge label
  const sorted = [...historico].sort(
    (a, b) => new Date(b.enviado_em).getTime() - new Date(a.enviado_em).getTime(),
  );
  const last = sorted[0];
  const { date: lastDate } = fmtDate(last.enviado_em);

  const isSmall = size === 'sm';
  const textSize  = isSmall ? 'text-[9px]'  : 'text-[10px]';
  const iconSize  = isSmall ? 'h-2.5 w-2.5' : 'h-3 w-3';
  const padClass  = isSmall ? 'px-1.5 py-0.5' : 'px-2 py-0.5';

  return (
    <HoverCard openDelay={120} closeDelay={80}>
      <HoverCardTrigger asChild>
        <span
          style={{ display: 'inline-block', cursor: 'default' }}
          className="shrink-0"
        >
          {/* ── Badge at rest ─────────────────────────────────────────────── */}
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              borderRadius: 9999,
              border: `1px solid ${BORDER}`,
              backgroundColor: BG,
              color: TEXT,
              fontWeight: 700,
              whiteSpace: 'nowrap',
              cursor: 'default',
              transition: 'box-shadow 200ms ease',
            }}
            className={`${textSize} ${padClass}`}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLSpanElement).style.boxShadow = `0 2px 10px ${SHADOW}`;
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLSpanElement).style.boxShadow = 'none';
            }}
          >
            <CheckCheck className={`${iconSize} shrink-0`} aria-hidden="true" />
            WhatsApp {lastDate}
            {historico.length > 1 && (
              <span
                style={{
                  backgroundColor: TEXT,
                  color: BG,
                  borderRadius: 9999,
                  fontSize: isSmall ? 8 : 9,
                  fontWeight: 800,
                  padding: '0 4px',
                  lineHeight: '14px',
                  display: 'inline-block',
                }}
              >
                ×{historico.length}
              </span>
            )}
          </span>
        </span>
      </HoverCardTrigger>

      {/* ── HoverCard ─────────────────────────────────────────────────────── */}
      <HoverCardContent
        side="right"
        align="start"
        sideOffset={8}
        className="w-64 p-0 overflow-hidden rounded-xl border-0"
        style={{ boxShadow: `0 8px 30px rgba(0,0,0,0.12), 0 0 0 1px ${BORDER}` }}
      >
        {/* Coloured header */}
        <div
          style={{ background: BG, borderBottom: `1px solid ${BORDER}` }}
          className="px-3 py-2.5 flex items-center gap-2"
        >
          <MessageSquare size={13} style={{ color: TEXT }} aria-hidden="true" />
          <span style={{ color: TEXT }} className="text-[12px] font-bold tracking-wide">
            Histórico WhatsApp
          </span>
          <span
            style={{
              marginLeft: 'auto',
              backgroundColor: TEXT,
              color: BG,
              borderRadius: 9999,
              fontSize: 9,
              fontWeight: 800,
              padding: '1px 6px',
            }}
          >
            {historico.length} envio{historico.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Send entries — newest first */}
        <div className="bg-white divide-y divide-slate-100">
          {sorted.map((entry, i) => {
            const { date, time } = fmtDate(entry.enviado_em);
            const isFirst = i === 0;
            return (
              <div key={entry.enviado_em + i} className="px-3 py-2.5 space-y-1">
                {/* Row label */}
                <p className="text-[9px] uppercase tracking-widest text-slate-400 font-semibold flex items-center gap-1">
                  {isFirst ? (
                    <span style={{ color: TEXT }} className="font-black">Último envio</span>
                  ) : (
                    <span>Envio {historico.length - i}</span>
                  )}
                </p>
                {/* Date + time */}
                <div className="flex items-center gap-1.5">
                  <Clock size={10} className="text-slate-400 shrink-0" aria-hidden="true" />
                  <p className="text-[12px] font-semibold text-slate-700">
                    {date}{' '}
                    <span className="text-slate-400 font-normal">às</span>{' '}
                    {time}
                  </p>
                </div>
                {/* Sender */}
                <div className="flex items-center gap-1.5">
                  <User size={10} className="text-slate-400 shrink-0" aria-hidden="true" />
                  <p className="text-[11px] text-slate-500 font-medium">{entry.enviado_por}</p>
                </div>
              </div>
            );
          })}
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}
