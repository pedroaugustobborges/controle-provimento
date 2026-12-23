// Festivity reminder hook — computes the active festivity window for the current date.
// Works every year (Easter is calculated algorithmically). Special one-off events
// (Copa 2027, Olimpíadas 2028) are only active in those specific years.

function calculateEaster(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

function midnight(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function daysUntil(today: Date, target: Date): number {
  const a = midnight(today).getTime();
  const b = midnight(target).getTime();
  return Math.max(0, Math.round((b - a) / 86400000));
}

export interface FestivityConfig {
  key: string;
  name: string;
  emoji: string;
  date: Date;
  primaryColor: string;
  glowColor: string;
  gradientColors: string;
  textOnGradient: string;
  animClass: string;
  message: (name: string) => string;
  subtitle: string;
  decorEmojis: string[];
  daysLeft: number;
}

interface FestivityEntry extends Omit<FestivityConfig, "daysLeft"> {
  windowStart: Date;
  windowEnd: Date;
}

export function getActiveFestivity(
  now: Date = new Date(),
): FestivityConfig | null {
  const today = midnight(now);
  const year = today.getFullYear();

  const easter = calculateEaster(year);
  const carnaval = addDays(easter, -47); // Terça-Feira Gorda

  const entries: FestivityEntry[] = [
    // ── Carnaval ──────────────────────────────────────────────────────────────
    {
      key: "carnaval",
      name: "Carnaval",
      emoji: "🎭",
      date: midnight(carnaval),
      windowStart: midnight(addDays(carnaval, -15)),
      windowEnd: midnight(carnaval),
      primaryColor: "#f39c12",
      glowColor: "rgba(243,156,18,0.70)",
      gradientColors:
        "linear-gradient(135deg, #e74c3c 0%, #f39c12 25%, #2ecc71 50%, #3498db 75%, #9b59b6 100%)",
      textOnGradient: "#fff",
      animClass: "festiv-rainbow",
      message: (n) =>
        `Olá, ${n}! O maior espetáculo da Terra está chegando. Que a energia, as cores e a alegria do nosso Carnaval iluminem o seu coração! 🎊`,
      subtitle: "O maior espetáculo da Terra",
      decorEmojis: ["🥁", "🎺", "💃", "🕺", "🌈", "🎊"],
    },
    // ── Páscoa ────────────────────────────────────────────────────────────────
    {
      key: "pascoa",
      name: "Páscoa",
      emoji: "🐣",
      date: midnight(easter),
      windowStart: midnight(addDays(easter, -15)),
      windowEnd: midnight(easter),
      primaryColor: "#fd79a8",
      glowColor: "rgba(253,121,168,0.65)",
      gradientColors:
        "linear-gradient(135deg, #fd79a8 0%, #fdcb6e 40%, #a29bfe 80%, #55efc4 100%)",
      textOnGradient: "#fff",
      animClass: "festiv-bounce",
      message: (n) =>
        `Feliz Páscoa, ${n}! 🌸 Que esta data especial renove sua fé, traga paz ao coração e momentos doces com quem você ama.`,
      subtitle: "Amor, fé e chocolate",
      decorEmojis: ["🐰", "🥚", "🌸", "🍫", "🌺", "✨"],
    },
    // ── Festa Junina (São João — June 24) ─────────────────────────────────────
    {
      key: "festaJunina",
      name: "Festa Junina",
      emoji: "🌽",
      date: new Date(year, 5, 24),
      windowStart: midnight(new Date(year, 5, 9)),
      windowEnd: midnight(new Date(year, 5, 24)),
      primaryColor: "#e17055",
      glowColor: "rgba(225,112,85,0.65)",
      gradientColors:
        "linear-gradient(135deg, #c0392b 0%, #e17055 35%, #fdcb6e 70%, #f1c40f 100%)",
      textOnGradient: "#fff",
      animClass: "festiv-wiggle",
      message: (n) =>
        `É São João, ${n}! 🎪 Hora de acender a fogueira, dançar forró e saborear as delícias típicas dessa festa tão querida do povo brasileiro!`,
      subtitle: "Viva São João!",
      decorEmojis: ["🎆", "🎇", "🕯️", "🤠", "🎵", "🌟"],
    },
    // ── Independência do Brasil (Sep 7) ───────────────────────────────────────
    {
      key: "independencia",
      name: "Independência do Brasil",
      emoji: "🇧🇷",
      date: new Date(year, 8, 7),
      windowStart: midnight(new Date(year, 7, 23)),
      windowEnd: midnight(new Date(year, 8, 7)),
      primaryColor: "#27ae60",
      glowColor: "rgba(39,174,96,0.65)",
      gradientColors:
        "linear-gradient(135deg, #1a5c2b 0%, #27ae60 35%, #f1c40f 65%, #2980b9 100%)",
      textOnGradient: "#fff",
      animClass: "festiv-bounce",
      message: (n) =>
        `Viva o Brasil, ${n}! 🌟 Hoje celebramos a independência de um povo diverso, criativo e cheio de vida. Orgulho de ser brasileiro!`,
      subtitle: "7 de Setembro - Independência ou Morte",
      decorEmojis: ["🌿", "⭐", "🌊", "🏆", "🌟", "💚"],
    },
    // ── Halloween (Oct 31) ────────────────────────────────────────────────────
    {
      key: "halloween",
      name: "Halloween",
      emoji: "🎃",
      date: new Date(year, 9, 31),
      windowStart: midnight(new Date(year, 9, 16)),
      windowEnd: midnight(new Date(year, 9, 31)),
      primaryColor: "#e67e22",
      glowColor: "rgba(230,126,34,0.70)",
      gradientColors:
        "linear-gradient(135deg, #1a0a2e 0%, #6c3483 40%, #e67e22 100%)",
      textOnGradient: "#fff",
      animClass: "festiv-flicker",
      message: (n) =>
        `Trick or treat, ${n}! 👻 A noite mais assustadora do ano está chegando. Prepare sua fantasia e... cuidado com os fantasminhas! 🕷️`,
      subtitle: "Trick or Treat!",
      decorEmojis: ["👻", "🕷️", "🦇", "🕸️", "☠️", "🌙"],
    },
    // ── Dia da Consciência Negra (Nov 20) ─────────────────────────────────────
    {
      key: "conscienciaNegra",
      name: "Consciência Negra",
      emoji: "✊🏿",
      date: new Date(year, 10, 20),
      windowStart: midnight(new Date(year, 10, 5)),
      windowEnd: midnight(new Date(year, 10, 20)),
      primaryColor: "#27ae60",
      glowColor: "rgba(39,174,96,0.55)",
      gradientColors:
        "linear-gradient(135deg, #1a1a1a 0%, #27ae60 40%, #d63031 70%, #fdcb6e 100%)",
      textOnGradient: "#fff",
      animClass: "festiv-shimmer",
      message: (n) =>
        `${n}, o Dia da Consciência Negra nos convida a celebrar, valorizar e honrar a imensa contribuição da cultura negra na construção da identidade brasileira. ✊🏿`,
      subtitle: "20 de Novembro — Dia de Zumbi dos Palmares",
      decorEmojis: ["⭐", "🌍", "📚", "🎵", "🌺", "💚"],
    },
    // ── Natal (Dec 10–25): Christmas wins until Dec 25 ────────────────────────
    {
      key: "natal",
      name: "Natal",
      emoji: "🎄",
      date: new Date(year, 11, 25),
      windowStart: midnight(new Date(year, 11, 10)),
      windowEnd: midnight(new Date(year, 11, 25)),
      primaryColor: "#c0392b",
      glowColor: "rgba(192,57,43,0.65)",
      gradientColors:
        "linear-gradient(135deg, #1a5c2b 0%, #2d8a4e 30%, #c0392b 65%, #e74c3c 100%)",
      textOnGradient: "#fff",
      animClass: "festiv-bounce",
      message: (n) =>
        `Feliz Natal, ${n}! 🎁 Que esta época mágica traga paz, amor e alegria para você e toda sua família. Que o espírito natalino ilumine cada momento!`,
      subtitle: "Paz e Amor a Todos",
      decorEmojis: ["⭐", "🎁", "❄️", "🔔", "🕯️", "☃️"],
    },
    // ── Ano Novo — current year (Dec 26 of prev year → Jan 1 of this year) ───
    {
      key: "anoNovo",
      name: "Ano Novo",
      emoji: "🥂",
      date: new Date(year, 0, 1),
      windowStart: midnight(new Date(year - 1, 11, 26)),
      windowEnd: midnight(new Date(year, 0, 1)),
      primaryColor: "#f1c40f",
      glowColor: "rgba(241,196,15,0.70)",
      gradientColors: `linear-gradient(135deg, #0f0c29 0%, #302b63 40%, #24243e 60%, #f1c40f 85%, #e74c3c 100%)`,
      textOnGradient: "#fff",
      animClass: "festiv-shimmer",
      message: (n) =>
        `Feliz Ano Novo, ${n}! 🎆 Que ${year} seja repleto de conquistas, saúde, alegrias e realizações. Que cada novo dia traga novas oportunidades!`,
      subtitle: `Bem-vindo ao ${year}!`,
      decorEmojis: ["🎆", "🎇", "✨", "🥳", "🍾", "🌟"],
    },
    // ── Ano Novo — next year (Dec 26 of this year → Jan 1 of next year) ──────
    {
      key: "anoNovo",
      name: "Ano Novo",
      emoji: "🥂",
      date: new Date(year + 1, 0, 1),
      windowStart: midnight(new Date(year, 11, 26)),
      windowEnd: midnight(new Date(year + 1, 0, 1)),
      primaryColor: "#f1c40f",
      glowColor: "rgba(241,196,15,0.70)",
      gradientColors: `linear-gradient(135deg, #0f0c29 0%, #302b63 40%, #24243e 60%, #f1c40f 85%, #e74c3c 100%)`,
      textOnGradient: "#fff",
      animClass: "festiv-shimmer",
      message: (n) =>
        `Feliz Ano Novo, ${n}! 🎆 Que ${year + 1} seja repleto de conquistas, saúde, alegrias e realizações. Que cada novo dia traga novas oportunidades!`,
      subtitle: `Bem-vindo ao ${year + 1}!`,
      decorEmojis: ["🎆", "🎇", "✨", "🥳", "🍾", "🌟"],
    },
  ];

  // ── Copa do Mundo Feminina FIFA 2027 ───────────────────────────────────────
  if (year === 2027) {
    const copaDate = new Date(2027, 6, 17); // July 17
    entries.push({
      key: "copa2027",
      name: "Copa do Mundo Feminina",
      emoji: "⚽",
      date: copaDate,
      windowStart: midnight(addDays(copaDate, -15)),
      windowEnd: midnight(copaDate),
      primaryColor: "#27ae60",
      glowColor: "rgba(39,174,96,0.65)",
      gradientColors:
        "linear-gradient(135deg, #1a5c2b 0%, #27ae60 35%, #f1c40f 65%, #e17055 100%)",
      textOnGradient: "#fff",
      animClass: "festiv-bounce",
      message: (n) =>
        `${n}, o Brasil vai sediar a Copa do Mundo Feminina pela primeira vez! 🌟 É hora de vibrar e apoiar as nossas guerreiras. Vai, Brasil! 🇧🇷`,
      subtitle: "Brasil 2027 — FIFA Women's World Cup",
      decorEmojis: ["⚽", "🇧🇷", "🏆", "📣", "💚", "🌟"],
    });
  }

  // ── Jogos Olímpicos Los Angeles 2028 ──────────────────────────────────────
  if (year === 2028) {
    const olimpDate = new Date(2028, 6, 14); // July 14
    entries.push({
      key: "olimpiadas2028",
      name: "Olimpíadas Los Angeles",
      emoji: "🏅",
      date: olimpDate,
      windowStart: midnight(addDays(olimpDate, -15)),
      windowEnd: midnight(olimpDate),
      primaryColor: "#3498db",
      glowColor: "rgba(52,152,219,0.65)",
      gradientColors:
        "linear-gradient(135deg, #2980b9 0%, #e74c3c 25%, #f1c40f 50%, #27ae60 75%, #9b59b6 100%)",
      textOnGradient: "#fff",
      animClass: "festiv-shimmer",
      message: (n) =>
        `${n}, Los Angeles recebe o mundo! 🌍 As Olimpíadas chegam para nos inspirar com histórias de superação, dedicação e excelência humana. Vai, Brasil! 🔥`,
      subtitle: "Los Angeles 2028 — Jogos Olímpicos",
      decorEmojis: ["🔥", "🌍", "🥇", "🏃", "🤸", "🌟"],
    });
  }

  // Find the first active entry
  for (const entry of entries) {
    if (today >= entry.windowStart && today <= entry.windowEnd) {
      const { windowStart, windowEnd, ...config } = entry;
      return { ...config, daysLeft: daysUntil(today, entry.date) };
    }
  }

  return null;
}

/**
 * Returns a birthday FestivityConfig if today exactly matches the user's
 * aniversario (MM-DD format). Only active on the exact day — no window.
 */
export function getBirthdayFestivity(
  aniversario: string | null | undefined,
  now: Date = new Date(),
): FestivityConfig | null {
  if (!aniversario) return null;
  const today = midnight(now);
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  if (aniversario !== `${mm}-${dd}`) return null;

  return {
    key: "aniversario",
    name: "Aniversário",
    emoji: "🎂",
    date: today,
    primaryColor: "#ec4899",
    glowColor: "rgba(236,72,153,0.70)",
    gradientColors:
      "linear-gradient(135deg, #be185d 0%, #ec4899 40%, #f472b6 70%, #fce7f3 100%)",
    textOnGradient: "#fff",
    animClass: "festiv-bounce",
    message: (n) =>
      `Feliz Aniversário, ${n}! 🎂 Que este dia seja tão especial quanto você é para toda a equipe. Que o novo ano de vida traga muitas alegrias, conquistas e realizações!`,
    subtitle: "Parabéns pra você!",
    decorEmojis: ["🎁", "🎈", "🥳", "🎊", "💐", "🎉"],
    daysLeft: 0,
  };
}
