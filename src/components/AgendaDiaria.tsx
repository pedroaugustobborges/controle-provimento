import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Clock, Lock, User, Video, Edit, Calendar, Users, MapPin,
  Stethoscope, MessageSquare, Trash2, CheckCircle2, XCircle,
  UserMinus, ShieldOff, ChevronRight, Building2, FileText,
  Hash, ClipboardList, UserCheck, Link, ArrowRight,
} from 'lucide-react';
import { WhatsappHoverBadge } from '@/components/WhatsappHoverBadge';
import { Convocacao, BloqueioHorario } from '@/types/vaga';
import { formatDate } from '@/lib/vagaUtils';
import { useVagasStore } from '@/store/vagasStore';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

// ── Status config for the left border strip ───────────────────────────────────
const STATUS_STRIP: Record<string, string> = {
  pendente:       'bg-amber-400',
  aceite:         'bg-emerald-400',
  recusa_plantao: 'bg-red-400',
  recusa_unidade: 'bg-red-400',
  recusa_horario: 'bg-orange-400',
  desistiu:       'bg-slate-300',
  faltou:         'bg-slate-300',
};
const getStrip = (s: string) => STATUS_STRIP[s] ?? 'bg-slate-200';

// ── Devolutiva config ─────────────────────────────────────────────────────────
const DEVOLUTIVA_CFG: Record<string, { label: string; icon: React.ElementType; cls: string }> = {
  aceitou:         { label: 'Aceitou',         icon: CheckCircle2, cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  recusou:         { label: 'Recusou',         icon: XCircle,      cls: 'bg-rose-50 text-rose-700 border-rose-200' },
  faltou:          { label: 'Faltou',          icon: UserMinus,    cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  desistiu:        { label: 'Desistiu',        icon: UserMinus,    cls: 'bg-orange-50 text-orange-700 border-orange-200' },
  desclassificado: { label: 'Desclassificado', icon: ShieldOff,    cls: 'bg-slate-100 text-slate-600 border-slate-200' },
};

const MOTIVO_DESISTENCIA_LABELS: Record<string, string> = {
  desistencia_horario: 'Horário',
  desistencia_unidade: 'Unidade',
  desistencia_cargo:   'Cargo',
  outros:              'Outro',
};

const STATUS_LABELS: Record<string, string> = {
  pendente:       'Pendente',
  aceite:         'Aceite',
  recusa_plantao: 'Recusa Plantão',
  recusa_unidade: 'Recusa Unidade',
  recusa_horario: 'Recusa Horário',
  desistiu:       'Desistiu',
  faltou:         'Faltou',
};

const STATUS_BADGE: Record<string, string> = {
  pendente:       'bg-amber-50 text-amber-700 border-amber-200',
  aceite:         'bg-emerald-50 text-emerald-700 border-emerald-200',
  recusa_plantao: 'bg-red-50 text-red-700 border-red-200',
  recusa_unidade: 'bg-red-50 text-red-700 border-red-200',
  recusa_horario: 'bg-orange-50 text-orange-700 border-orange-200',
  desistiu:       'bg-slate-100 text-slate-600 border-slate-200',
  faltou:         'bg-slate-100 text-slate-600 border-slate-200',
};

// ── Candidate initials avatar ─────────────────────────────────────────────────
function Initials({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const parts = name.trim().split(' ');
  const letters = (parts[0]?.[0] ?? '') + (parts[parts.length - 1]?.[0] ?? '');
  const sizeClass = size === 'lg' ? 'h-12 w-12 text-base' : size === 'md' ? 'h-9 w-9 text-sm' : 'h-7 w-7 text-xs';
  return (
    <div className={cn('rounded-full bg-primary/10 flex items-center justify-center font-black text-primary shrink-0 uppercase', sizeClass)}>
      {letters}
    </div>
  );
}

// ── Detail field (used inside the Sheet) ─────────────────────────────────────
function DetailField({ label, value, icon }: { label: string; value?: string | number | null; icon?: React.ReactNode }) {
  if (!value && value !== 0) return null;
  return (
    <div className="space-y-0.5 min-w-0">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
        {icon}{label}
      </p>
      <p className="text-sm font-semibold text-slate-700 break-words">{value}</p>
    </div>
  );
}

// ── Section block ─────────────────────────────────────────────────────────────
function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
        {icon}{title}
      </h3>
      {children}
    </div>
  );
}

interface AgendaDiariaProps {
  convocacoes: Convocacao[];
  bloqueios: BloqueioHorario[];
  selectedDate: string;
  onEditConvocacao: (conv: Convocacao) => void;
  onDevolutiva: (conv: Convocacao) => void;
}

export function AgendaDiaria({ convocacoes, bloqueios, selectedDate, onEditConvocacao, onDevolutiva }: AgendaDiariaProps) {
  const { removeBloqueio } = useVagasStore();
  const [detalhes, setDetalhes] = useState<Convocacao | null>(null);

  const dayBloqueios = bloqueios.filter(b => b.data === selectedDate);
  const isDayBlocked = dayBloqueios.some(b => b.dia_inteiro);
  const totalAgendados = convocacoes.length;
  const totalBloqueados = isDayBlocked ? dayBloqueios.length : dayBloqueios.filter(b => b.horario).length;

  if (isDayBlocked) {
    const bloqueio = dayBloqueios.find(b => b.dia_inteiro)!;
    return (
      <div className="space-y-4">
        <DayHeader date={selectedDate} total={totalAgendados} blocked={totalBloqueados} />
        <div className="bg-muted border-2 border-dashed border-border rounded-xl p-8 text-center space-y-3">
          <Lock className="h-10 w-10 mx-auto text-muted-foreground" />
          <h3 className="text-lg font-bold text-muted-foreground">Dia Inteiro Bloqueado</h3>
          <p className="text-sm text-muted-foreground font-medium">Motivo: {bloqueio.motivo}</p>
          {bloqueio.link_teams && (
            <div className="flex justify-center mt-2">
              <Button variant="outline" size="sm" className="gap-2 bg-primary/5 border-primary/20 text-primary font-bold" asChild>
                <a href={bloqueio.link_teams} target="_blank" rel="noopener noreferrer">
                  <Video className="h-4 w-4" /> Entrar na Reunião do Teams
                </a>
              </Button>
            </div>
          )}
          <p className="text-xs text-muted-foreground pt-2">Bloqueado por {bloqueio.criado_por}</p>
          <Button variant="outline" size="sm" onClick={() => { removeBloqueio(bloqueio.id); toast.success('Bloqueio removido.'); }}>
            Remover Bloqueio
          </Button>
          {convocacoes.length > 0 && (
            <div className="mt-4 p-3 bg-destructive/10 rounded-lg text-sm text-destructive font-medium">
              ⚠ {convocacoes.length} convocação(ões) agendada(s) neste dia bloqueado.
            </div>
          )}
        </div>
      </div>
    );
  }

  const timeRangeBloqueios = dayBloqueios.filter(b => !b.dia_inteiro && b.horario);

  const byHorario: Record<string, Convocacao[]> = {};
  const sortedConvs = [...convocacoes].sort((a, b) => {
    const ha = a.horario || 'ZZ:ZZ';
    const hb = b.horario || 'ZZ:ZZ';
    return ha.localeCompare(hb);
  });
  sortedConvs.forEach(c => {
    const key = c.horario || '';
    if (!byHorario[key]) byHorario[key] = [];
    byHorario[key].push(c);
  });
  const horariosOrdenados = Object.keys(byHorario).sort((a, b) => {
    if (a === '') return 1;
    if (b === '') return -1;
    return a.localeCompare(b);
  });

  return (
    <>
      <div className="space-y-4">
        <DayHeader date={selectedDate} total={totalAgendados} blocked={totalBloqueados} />

        {/* ── Time-range blocked slots ── */}
        {timeRangeBloqueios.length > 0 && (
          <div className="space-y-2">
            {timeRangeBloqueios.map(b => (
              <div key={b.id} className="flex items-center gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-xl">
                <div className="h-8 w-8 rounded-lg bg-red-100 flex items-center justify-center shrink-0">
                  <Lock className="h-4 w-4 text-red-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-black text-red-700 font-mono">
                      {b.horario}{b.horario_fim ? ` – ${b.horario_fim}` : ''}
                    </span>
                    <span className="text-[10px] font-bold text-red-500 uppercase tracking-wide">Bloqueado</span>
                    {b.unidades && b.unidades.length > 0 && (
                      <span className="text-[10px] text-red-400">
                        · {b.unidades.length === 1 ? b.unidades[0] : `${b.unidades.length} unidades`}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-red-600 mt-0.5">{b.motivo}</p>
                </div>
                <span className="text-[10px] text-red-400 shrink-0">por {b.criado_por}</span>
              </div>
            ))}
          </div>
        )}

        {convocacoes.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-10 text-center text-muted-foreground text-sm italic">
            Nenhuma convocação agendada para este dia.
          </div>
        ) : (
          <div className="space-y-3">
            {horariosOrdenados.map((horario) => {
              const convsNoHorario = byHorario[horario];
              return (
                <div key={horario || '__sem_horario'} className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
                  {/* Time slot header */}
                  <div className="px-5 py-2.5 bg-muted/40 border-b border-border flex items-center justify-between">
                    <span className="text-sm font-bold text-foreground flex items-center gap-2">
                      <Clock className="h-4 w-4 text-primary" />
                      {horario ? `Horário: ${horario}` : 'Sem horário definido'}
                    </span>
                    <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">
                      {convsNoHorario.length} agendamento{convsNoHorario.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="divide-y divide-border">
                    {convsNoHorario.map(conv => (
                      <ConvocacaoRow
                        key={conv.id}
                        conv={conv}
                        onEdit={onEditConvocacao}
                        onDevolutiva={onDevolutiva}
                        onDetalhes={() => setDetalhes(conv)}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Details Sheet ───────────────────────────────────────────────────── */}
      <DetalhesSheet
        conv={detalhes}
        open={!!detalhes}
        onClose={() => setDetalhes(null)}
        onEdit={(c) => { setDetalhes(null); onEditConvocacao(c); }}
        onDevolutiva={(c) => { setDetalhes(null); onDevolutiva(c); }}
      />
    </>
  );
}

// ── Day Header ────────────────────────────────────────────────────────────────
function DayHeader({ date, total, blocked }: { date: string; total: number; blocked: number }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
        <Calendar className="h-5 w-5 text-primary" />
        Agenda do Dia — {formatDate(date)}
      </h2>
      <div className="flex gap-2">
        <Badge variant="outline" className="gap-1.5 text-xs font-semibold border-border">
          <Users className="h-3 w-3" /> {total} agendamento{total !== 1 ? 's' : ''}
        </Badge>
        {blocked > 0 && (
          <Badge variant="destructive" className="gap-1.5 text-xs font-semibold">
            <Lock className="h-3 w-3" /> {blocked} bloqueado{blocked !== 1 ? 's' : ''}
          </Badge>
        )}
      </div>
    </div>
  );
}

// ── Convocação Row ────────────────────────────────────────────────────────────
function ConvocacaoRow({
  conv, onEdit, onDevolutiva, onDetalhes,
}: {
  conv: Convocacao;
  onEdit: (c: Convocacao) => void;
  onDevolutiva: (c: Convocacao) => void;
  onDetalhes: () => void;
}) {
  const dv = conv.devolutiva ? DEVOLUTIVA_CFG[conv.devolutiva] : null;
  const motivo = (conv as any).motivo_recusa as string | undefined;
  const motivoLabel = motivo ? MOTIVO_DESISTENCIA_LABELS[motivo] : null;

  return (
    <div
      className="group relative flex overflow-hidden hover:bg-slate-50/80 transition-colors cursor-pointer"
      onClick={onDetalhes}
    >
      {/* Left status strip */}
      <div className={cn('w-1 shrink-0 transition-all group-hover:w-1.5', getStrip(conv.status))} />

      {/* Main content */}
      <div className="flex flex-1 items-center gap-3 px-4 py-3 min-w-0">
        {/* Avatar */}
        <Initials name={conv.nome_candidato} size="sm" />

        {/* Name + meta */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-slate-800 leading-snug truncate">
            {conv.nome_candidato}
          </p>
          <div className="flex items-center gap-2.5 mt-0.5 flex-wrap">
            <span className="text-[11px] text-slate-500 flex items-center gap-1 shrink-0">
              <Stethoscope className="h-3 w-3" />
              {conv.cargo}
            </span>
            <span className="text-slate-200 select-none">·</span>
            <span className="text-[11px] text-slate-500 flex items-center gap-1 shrink-0">
              <MapPin className="h-3 w-3" />
              {conv.unidade}
            </span>
            {conv.classificacao && (
              <>
                <span className="text-slate-200 select-none">·</span>
                <span className="text-[11px] text-slate-400">{conv.classificacao}º colocado</span>
              </>
            )}
          </div>
        </div>

        {/* Badges cluster */}
        <div className="flex items-center gap-1.5 flex-wrap justify-end shrink-0">
          {conv.tipo_atendimento === 'online' && (
            <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
              <Video className="h-2.5 w-2.5" /> Online
            </span>
          )}
          {dv && (
            <span className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold', dv.cls)}>
              <dv.icon className="h-2.5 w-2.5" />
              {dv.label}{motivoLabel ? ` · ${motivoLabel}` : ''}
            </span>
          )}
          {conv.whatsapp_historico && conv.whatsapp_historico.length > 0 && (
            <span onClick={e => e.stopPropagation()}>
              <WhatsappHoverBadge historico={conv.whatsapp_historico} size="md" />
            </span>
          )}
          {conv.observacoes && conv.observacoes.trim() !== '' && (
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 gap-1 text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100"
                  onClick={e => e.stopPropagation()}
                >
                  <MessageSquare className="h-3 w-3" />
                  Obs.
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80" align="end">
                <div className="space-y-1.5">
                  <p className="text-[10px] font-black uppercase tracking-wider text-amber-700">Observação da Unidade</p>
                  <p className="text-sm text-foreground whitespace-pre-wrap break-words leading-relaxed">{conv.observacoes}</p>
                </div>
              </PopoverContent>
            </Popover>
          )}
        </div>

        {/* Action buttons — only visible on hover */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2.5 text-[10px] font-bold text-primary hover:bg-primary/5"
            onClick={e => { e.stopPropagation(); onDevolutiva(conv); }}
          >
            {dv ? 'Alterar' : 'Devolutiva'}
            <ArrowRight className="h-3 w-3 ml-1" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-slate-400 hover:text-primary hover:bg-primary/5"
            title="Editar"
            onClick={e => { e.stopPropagation(); onEdit(conv); }}
          >
            <Edit className="h-3.5 w-3.5" />
          </Button>
        </div>

        {/* Expand chevron */}
        <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
      </div>
    </div>
  );
}

// ── Details Sheet ─────────────────────────────────────────────────────────────
function DetalhesSheet({
  conv, open, onClose, onEdit, onDevolutiva,
}: {
  conv: Convocacao | null;
  open: boolean;
  onClose: () => void;
  onEdit: (c: Convocacao) => void;
  onDevolutiva: (c: Convocacao) => void;
}) {
  if (!conv) return null;

  const dv = conv.devolutiva ? DEVOLUTIVA_CFG[conv.devolutiva] : null;
  const motivo = (conv as any).motivo_recusa as string | undefined;
  const motivoLabel = motivo ? MOTIVO_DESISTENCIA_LABELS[motivo] : null;
  const stripCls = getStrip(conv.status);
  const statusLabel = STATUS_LABELS[conv.status] ?? conv.status;
  const statusBadgeCls = STATUS_BADGE[conv.status] ?? 'bg-slate-100 text-slate-600 border-slate-200';

  return (
    <Sheet open={open} onOpenChange={v => { if (!v) onClose(); }}>
      <SheetContent
        side="right"
        className="w-full sm:w-[480px] p-0 flex flex-col gap-0"
      >
        {/* ── Colored header ── */}
        <div className="relative">
          {/* Status strip at the very top */}
          <div className={cn('h-1 w-full', stripCls)} />

          <SheetHeader className="px-6 pt-5 pb-4 border-b border-slate-100">
            <div className="flex items-start gap-4">
              <Initials name={conv.nome_candidato} size="lg" />
              <div className="flex-1 min-w-0 space-y-1.5">
                <SheetTitle className="text-base font-black text-slate-900 leading-tight">
                  {conv.nome_candidato}
                </SheetTitle>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className={cn(
                    'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
                    statusBadgeCls,
                  )}>
                    {statusLabel}
                  </span>
                  {dv && (
                    <span className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold', dv.cls)}>
                      <dv.icon className="h-2.5 w-2.5" />
                      {dv.label}{motivoLabel ? ` · ${motivoLabel}` : ''}
                    </span>
                  )}
                  {conv.tipo_atendimento === 'online' && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                      <Video className="h-2.5 w-2.5" /> Online
                    </span>
                  )}
                </div>
              </div>
            </div>
          </SheetHeader>
        </div>

        {/* ── Scrollable body ── */}
        <ScrollArea className="flex-1">
          <div className="px-6 py-5 space-y-6">

            {/* Agendamento */}
            <Section title="Agendamento" icon={<Clock className="h-3.5 w-3.5" />}>
              <div className="grid grid-cols-2 gap-4">
                <DetailField
                  label="Data"
                  value={formatDate(conv.data_convocacao)}
                  icon={<Calendar className="h-3 w-3" />}
                />
                <DetailField
                  label="Horário"
                  value={conv.horario || '—'}
                  icon={<Clock className="h-3 w-3" />}
                />
                <DetailField
                  label="Tipo de Atendimento"
                  value={conv.tipo_atendimento === 'online' ? 'Online' : 'Presencial'}
                />
                <DetailField
                  label="Template"
                  value={conv.tipo_convocacao}
                />
                {conv.edoc && (
                  <DetailField
                    label="Nº EDOC"
                    value={conv.edoc}
                    icon={<Hash className="h-3 w-3" />}
                  />
                )}
                {conv.unidade_alternativa && (
                  <DetailField
                    label="Unidade Alternativa"
                    value={conv.unidade_alternativa}
                    icon={<Building2 className="h-3 w-3" />}
                  />
                )}
              </div>
            </Section>

            <Separator />

            {/* Candidato */}
            <Section title="Candidato" icon={<User className="h-3.5 w-3.5" />}>
              <div className="grid grid-cols-2 gap-4">
                {conv.classificacao && (
                  <DetailField
                    label="Classificação"
                    value={`${conv.classificacao}º colocado`}
                    icon={<Hash className="h-3 w-3" />}
                  />
                )}
                <DetailField
                  label="Edital"
                  value={conv.edital_relacionado}
                  icon={<FileText className="h-3 w-3" />}
                />
              </div>
            </Section>

            <Separator />

            {/* Vaga */}
            <Section title="Vaga" icon={<Stethoscope className="h-3.5 w-3.5" />}>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <DetailField
                    label="Cargo"
                    value={conv.cargo}
                    icon={<Stethoscope className="h-3 w-3" />}
                  />
                </div>
                <DetailField
                  label="Unidade"
                  value={conv.unidade}
                  icon={<Building2 className="h-3 w-3" />}
                />
                <DetailField
                  label="Seção"
                  value={conv.secao}
                />
                <DetailField
                  label="Requisição"
                  value={conv.requisicao}
                  icon={<ClipboardList className="h-3 w-3" />}
                />
                <DetailField
                  label="Responsável"
                  value={conv.responsavel}
                  icon={<UserCheck className="h-3 w-3" />}
                />
                <DetailField label="Carga Horária" value={conv.carga_horaria} />
                <DetailField label="Horário de Trabalho" value={conv.horario_trabalho} />
              </div>
            </Section>

            {/* Devolutiva */}
            {dv && (
              <>
                <Separator />
                <Section title="Devolutiva do Candidato" icon={<UserCheck className="h-3.5 w-3.5" />}>
                  <div className={cn('flex items-start gap-3 rounded-xl border p-3.5', dv.cls)}>
                    <dv.icon className="h-4 w-4 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-bold">{dv.label}{motivoLabel ? ` — ${motivoLabel}` : ''}</p>
                      {conv.observacao_devolutiva && (
                        <p className="text-xs mt-1 opacity-80 leading-relaxed">{conv.observacao_devolutiva}</p>
                      )}
                    </div>
                  </div>
                </Section>
              </>
            )}

            {/* Observações */}
            {conv.observacoes && conv.observacoes.trim() !== '' && (
              <>
                <Separator />
                <Section title="Observações" icon={<MessageSquare className="h-3.5 w-3.5" />}>
                  <p className="text-sm text-slate-600 bg-amber-50 border border-amber-100 rounded-xl p-3.5 leading-relaxed whitespace-pre-wrap">
                    {conv.observacoes}
                  </p>
                </Section>
              </>
            )}

            {/* WhatsApp history */}
            {conv.whatsapp_historico && conv.whatsapp_historico.length > 0 && (
              <>
                <Separator />
                <Section title="Histórico WhatsApp" icon={<MessageSquare className="h-3.5 w-3.5" />}>
                  <div className="space-y-2">
                    {[...conv.whatsapp_historico]
                      .sort((a, b) => new Date(b.enviado_em).getTime() - new Date(a.enviado_em).getTime())
                      .map((entry, i) => {
                        const dt = new Date(entry.enviado_em);
                        const isFirst = i === 0;
                        return (
                          <div
                            key={entry.enviado_em + i}
                            className={cn(
                              'flex items-start gap-3 rounded-xl border px-3.5 py-3',
                              isFirst
                                ? 'bg-green-50 border-green-200'
                                : 'bg-slate-50 border-slate-200',
                            )}
                          >
                            <div className={cn(
                              'h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5',
                              isFirst ? 'bg-green-500 text-white' : 'bg-slate-200 text-slate-600',
                            )}>
                              {conv.whatsapp_historico!.length - i}
                            </div>
                            <div className="min-w-0">
                              <p className={cn('text-xs font-bold', isFirst ? 'text-green-700' : 'text-slate-600')}>
                                {isFirst ? 'Último envio' : `Envio ${conv.whatsapp_historico!.length - i}`}
                              </p>
                              <p className="text-[11px] text-slate-500 mt-0.5">
                                {dt.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' })}
                                {' às '}
                                {dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                {' · '}
                                {entry.enviado_por}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </Section>
              </>
            )}

            {/* Teams link */}
            {conv.link_teams && (
              <>
                <Separator />
                <a
                  href={conv.link_teams}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-primary font-semibold hover:underline"
                >
                  <Link className="h-4 w-4" />
                  Entrar na Reunião do Teams
                </a>
              </>
            )}

            {/* Bottom padding */}
            <div className="h-2" />
          </div>
        </ScrollArea>

        {/* ── Footer actions ── */}
        <div className="border-t border-slate-100 px-6 py-4 flex items-center gap-2 bg-white shrink-0">
          <Button
            variant="outline"
            className="flex-1 gap-2 font-bold border-slate-200"
            onClick={() => onEdit(conv)}
          >
            <Edit className="h-4 w-4" />
            Editar Agendamento
          </Button>
          <Button
            className="flex-1 gap-2 font-bold"
            onClick={() => onDevolutiva(conv)}
          >
            {dv ? 'Alterar Devolutiva' : 'Registrar Devolutiva'}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
