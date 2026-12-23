import { useState, useEffect, useMemo } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { usePermissions } from "@/hooks/usePermissions";
import { PageSkeleton } from "@/components/PageSkeleton";
import { cn } from "@/lib/utils";
import {
  ChevronLeft,
  ChevronRight,
  Cake,
  PartyPopper,
  Users,
} from "lucide-react";

// ─── constants ───────────────────────────────────────────────────────────────

const MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

/** Cycling RGB-ish glow palettes — one per card index (mod 6) */
const PALETTES = [
  {
    blob: "bg-pink-400",
    ring: "from-pink-400 via-fuchsia-500 to-purple-600",
    text: "text-pink-600",
    badge: "bg-pink-50 text-pink-600 border-pink-200",
  },
  {
    blob: "bg-cyan-400",
    ring: "from-cyan-400 via-sky-500 to-blue-600",
    text: "text-cyan-600",
    badge: "bg-cyan-50 text-cyan-600 border-cyan-200",
  },
  {
    blob: "bg-violet-400",
    ring: "from-violet-400 via-purple-500 to-indigo-600",
    text: "text-violet-600",
    badge: "bg-violet-50 text-violet-600 border-violet-200",
  },
  {
    blob: "bg-emerald-400",
    ring: "from-emerald-400 via-teal-500 to-cyan-600",
    text: "text-emerald-600",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    blob: "bg-orange-400",
    ring: "from-orange-400 via-amber-500 to-yellow-500",
    text: "text-orange-600",
    badge: "bg-orange-50 text-orange-600 border-orange-200",
  },
  {
    blob: "bg-rose-400",
    ring: "from-rose-400 via-pink-500 to-fuchsia-600",
    text: "text-rose-600",
    badge: "bg-rose-50 text-rose-600 border-rose-200",
  },
];

// ─── helpers ─────────────────────────────────────────────────────────────────

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return (parts[0][0] ?? "?").toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function parseMmDd(value: string): { month: number; day: number } | null {
  const match = value.match(/^(\d{2})-(\d{2})$/);
  if (!match) return null;
  return { month: parseInt(match[1], 10), day: parseInt(match[2], 10) };
}

function formatDay(day: number) {
  return String(day).padStart(2, "0");
}

// ─── types ───────────────────────────────────────────────────────────────────

interface BirthdayUser {
  id: string;
  nome_completo: string;
  avatar_url: string | null;
  aniversario: string; // MM-DD
  day: number;
  month: number;
}

// ─── BirthdayCard ─────────────────────────────────────────────────────────────

function BirthdayCard({
  user,
  index,
  isToday,
  selectedMonth,
}: {
  user: BirthdayUser;
  index: number;
  isToday: boolean;
  selectedMonth: number;
}) {
  const palette = PALETTES[index % PALETTES.length];
  const monthName = MESES[selectedMonth - 1];

  return (
    <div
      className={cn(
        "group relative flex flex-col items-center rounded-2xl p-6 pt-8 pb-7",
        "bg-white border border-slate-200 shadow-sm",
        "transition-all duration-500 ease-out",
        "hover:border-slate-300 hover:-translate-y-1.5 hover:shadow-lg",
        isToday && "border-amber-200 shadow-[0_0_0_2px_rgba(251,191,36,0.2)]",
      )}
    >
      {/* ── ambient RGB blob behind avatar ── */}
      <div
        className={cn(
          "absolute top-5 left-1/2 -translate-x-1/2",
          "h-20 w-20 rounded-full blur-2xl opacity-20",
          "transition-opacity duration-500 group-hover:opacity-35",
          palette.blob,
        )}
      />

      {/* ── "today" badge ── */}
      {isToday && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 shadow-md z-10">
          <PartyPopper className="h-3 w-3 text-white" />
          <span className="text-[10px] font-black text-white tracking-wide uppercase">Hoje!</span>
        </div>
      )}

      {/* ── avatar with RGB ring ── */}
      <div className="relative z-10 mb-4">
        {/* gradient ring */}
        <div
          className={cn(
            "absolute -inset-[3px] rounded-full bg-gradient-to-br opacity-70",
            "transition-all duration-500 group-hover:opacity-100",
            palette.ring,
          )}
        />
        {/* avatar shell */}
        <div className="relative h-20 w-20 rounded-full overflow-hidden ring-2 ring-white">
          {user.avatar_url ? (
            <img
              src={user.avatar_url}
              alt={user.nome_completo}
              className="h-full w-full object-cover"
            />
          ) : (
            <div
              className={cn(
                "h-full w-full flex items-center justify-center",
                "bg-slate-100 text-xl font-black",
                palette.text,
              )}
            >
              {getInitials(user.nome_completo)}
            </div>
          )}
        </div>
      </div>

      {/* ── name ── */}
      <p className="relative z-10 text-sm font-bold text-slate-800 text-center leading-snug line-clamp-2 mb-3 px-1">
        {user.nome_completo}
      </p>

      {/* ── date badge ── */}
      <div
        className={cn(
          "relative z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-full",
          "text-[11px] font-bold border",
          isToday
            ? "bg-amber-50 text-amber-700 border-amber-200"
            : palette.badge,
        )}
      >
        <Cake className="h-3 w-3 shrink-0" />
        {formatDay(user.day)} de {monthName}
      </div>
    </div>
  );
}

// ─── EmptyState ───────────────────────────────────────────────────────────────

function EmptyState({ month }: { month: number }) {
  return (
    <div className="flex flex-col items-center justify-center py-28 gap-4">
      <div className="h-16 w-16 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center">
        <Cake className="h-8 w-8 text-slate-400" />
      </div>
      <div className="text-center space-y-1">
        <p className="text-sm font-bold text-slate-500">
          Nenhum aniversário em {MESES[month - 1]}
        </p>
        <p className="text-xs text-slate-400 max-w-xs">
          Adicione datas de aniversário aos usuários na página de Administração.
        </p>
      </div>
    </div>
  );
}

// ─── AniversarioPage ──────────────────────────────────────────────────────────

export default function AniversarioPage() {
  const { hasFullAccess, isProfileLoading } = usePermissions();

  const today = new Date();
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth() + 1); // 1-12
  const [users, setUsers] = useState<BirthdayUser[]>([]);
  const [loading, setLoading] = useState(true);

  // ── fetch all users that have an anniversary set ──
  useEffect(() => {
    async function fetchUsers() {
      setLoading(true);
      const { data, error } = await supabase
        .from("profiles")
        .select("id, nome_completo, avatar_url, aniversario")
        .not("aniversario", "is", null)
        .eq("status", "ativo");

      if (error) {
        console.error("[AniversarioPage] fetch error:", error);
        setLoading(false);
        return;
      }

      const mapped: BirthdayUser[] = (data ?? [])
        .map((row: any) => {
          const parsed = parseMmDd(row.aniversario ?? "");
          if (!parsed) return null;
          return {
            id: row.id,
            nome_completo: row.nome_completo ?? "",
            avatar_url: row.avatar_url ?? null,
            aniversario: row.aniversario,
            day: parsed.day,
            month: parsed.month,
          } as BirthdayUser;
        })
        .filter(Boolean) as BirthdayUser[];

      setUsers(mapped);
      setLoading(false);
    }

    fetchUsers();
  }, []);

  // ── filter by selected month, sort by day ──
  const monthUsers = useMemo(
    () =>
      users
        .filter((u) => u.month === selectedMonth)
        .sort((a, b) => a.day - b.day),
    [users, selectedMonth],
  );

  // ── navigation ──
  const prevMonth = () => setSelectedMonth((m) => (m === 1 ? 12 : m - 1));
  const nextMonth = () => setSelectedMonth((m) => (m === 12 ? 1 : m + 1));

  const isCurrentMonth = selectedMonth === today.getMonth() + 1;

  const isTodayBirthday = (user: BirthdayUser) =>
    isCurrentMonth &&
    user.day === today.getDate() &&
    user.month === today.getMonth() + 1;

  // ── guards ──
  if (isProfileLoading) return <PageSkeleton />;
  if (!hasFullAccess) return <Navigate to="/" replace />;

  return (
    <div className="space-y-8 pb-10">

      {/* ── page header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="h-1.5 w-1.5 rounded-full bg-pink-400 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
              Controle Operacional
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-pink-50 border border-pink-100">
              <Cake className="h-6 w-6 text-pink-500" />
            </div>
            <h1 className="text-4xl font-black tracking-tighter text-slate-900">
              Aniversários
            </h1>
          </div>
          <p className="text-sm text-slate-500 font-medium mt-1">
            Celebre as datas especiais da equipe GDP
          </p>
        </div>

        {/* ── stats chip ── */}
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 self-start sm:self-auto">
          <Users className="h-4 w-4 text-slate-400" />
          <span className="text-sm font-bold text-slate-500">
            {users.length} colaboradores
          </span>
          <span className="text-slate-300">·</span>
          <span className="text-sm font-bold text-slate-500">
            {monthUsers.length} em {MESES[selectedMonth - 1]}
          </span>
        </div>
      </div>

      {/* ── month navigator ── */}
      <div className="flex items-center justify-center gap-6">
        <button
          onClick={prevMonth}
          className="group flex items-center justify-center h-11 w-11 rounded-2xl bg-white border border-slate-200 text-slate-400 hover:bg-slate-50 hover:text-slate-700 hover:border-slate-300 transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm"
          aria-label="Mês anterior"
        >
          <ChevronLeft className="h-5 w-5 transition-transform duration-200 group-hover:-translate-x-0.5" />
        </button>

        <div className="text-center min-w-[200px]">
          <span className="text-3xl font-black tracking-tight text-slate-900">
            {MESES[selectedMonth - 1]}
          </span>
          {isCurrentMonth && (
            <div className="flex items-center justify-center gap-1.5 mt-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500">
                Mês atual
              </span>
            </div>
          )}
        </div>

        <button
          onClick={nextMonth}
          className="group flex items-center justify-center h-11 w-11 rounded-2xl bg-white border border-slate-200 text-slate-400 hover:bg-slate-50 hover:text-slate-700 hover:border-slate-300 transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm"
          aria-label="Próximo mês"
        >
          <ChevronRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5" />
        </button>
      </div>

      {/* ── month dot-strip indicator ── */}
      <div className="flex items-center justify-center gap-2">
        {MESES.map((_, i) => {
          const m = i + 1;
          const count = users.filter((u) => u.month === m).length;
          const isSelected = m === selectedMonth;
          const isCurrent = m === today.getMonth() + 1;
          return (
            <button
              key={m}
              onClick={() => setSelectedMonth(m)}
              className="flex flex-col items-center gap-1 group"
              title={MESES[i]}
            >
              <span
                className={cn(
                  "text-[9px] font-black uppercase transition-colors duration-200",
                  isSelected ? "text-slate-700" : "text-slate-300 group-hover:text-slate-500",
                )}
              >
                {MESES[i].slice(0, 3)}
              </span>
              <div
                className={cn(
                  "h-1.5 rounded-full transition-all duration-200",
                  isSelected
                    ? "w-6 bg-slate-800"
                    : count > 0
                    ? "w-3 bg-slate-300 group-hover:bg-slate-500"
                    : "w-1.5 bg-slate-200 group-hover:bg-slate-300",
                  isCurrent && !isSelected && "bg-emerald-300",
                )}
              />
              {count > 0 && (
                <span
                  className={cn(
                    "text-[8px] font-bold transition-colors duration-200",
                    isSelected ? "text-slate-500" : "text-slate-300 group-hover:text-slate-500",
                  )}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ── content ── */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-52 rounded-2xl bg-slate-100 border border-slate-200 animate-pulse"
              style={{ animationDelay: `${i * 80}ms` }}
            />
          ))}
        </div>
      ) : monthUsers.length === 0 ? (
        <EmptyState month={selectedMonth} />
      ) : (
        <>
          {/* today's birthdays — featured row */}
          {isCurrentMonth && monthUsers.some(isTodayBirthday) && (
            <div>
              <div className="flex items-center gap-2.5 mb-5">
                <PartyPopper className="h-4 w-4 text-amber-500" />
                <span className="text-xs font-black uppercase tracking-widest text-amber-600">
                  Aniversariantes de hoje
                </span>
                <div className="flex-1 h-px bg-gradient-to-r from-amber-200 to-transparent" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
                {monthUsers.filter(isTodayBirthday).map((user, i) => (
                  <BirthdayCard
                    key={user.id}
                    user={user}
                    index={i}
                    isToday
                    selectedMonth={selectedMonth}
                  />
                ))}
              </div>
            </div>
          )}

          {/* rest of the month */}
          {monthUsers.filter((u) => !isTodayBirthday(u)).length > 0 && (
            <>
              {isCurrentMonth && monthUsers.some(isTodayBirthday) && (
                <div className="flex items-center gap-2.5">
                  <Cake className="h-4 w-4 text-slate-400" />
                  <span className="text-xs font-black uppercase tracking-widest text-slate-400">
                    Outros aniversariantes do mês
                  </span>
                  <div className="flex-1 h-px bg-gradient-to-r from-slate-200 to-transparent" />
                </div>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
                {monthUsers
                  .filter((u) => !isTodayBirthday(u))
                  .map((user, i) => (
                    <BirthdayCard
                      key={user.id}
                      user={user}
                      index={i}
                      isToday={false}
                      selectedMonth={selectedMonth}
                    />
                  ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
