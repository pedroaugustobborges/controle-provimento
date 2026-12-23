import React, { useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { getActiveFestivity, getBirthdayFestivity, FestivityConfig } from "@/hooks/useFestivity";
import { playFestivitySound } from "@/lib/festivitySounds";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

// Corner positions for the 4 ambient decor emojis in the header
const DECOR_POSITIONS: React.CSSProperties[] = [
  { top: "10%", left: "10%" },
  { top: "10%", right: "10%" },
  { bottom: "10%", left: "10%" },
  { bottom: "10%", right: "10%" },
];

// Splits message text to highlight the user's first name in the festivity colour
function renderMessage(
  text: string,
  name: string,
  color: string,
): React.ReactNode {
  const idx = text.indexOf(name);
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <strong style={{ color, fontWeight: 700 }}>{name}</strong>
      {text.slice(idx + name.length)}
    </>
  );
}

interface Props {
  userName: string;
  isDark: boolean;
  isCompact: boolean;
  aniversario?: string | null;
}

/**
 * Renders a small emoji badge overlaid on the bottom-right corner of the avatar.
 * Birthday takes priority over all other festivities and is only shown on the
 * exact day of the user's anniversary. Parent container must have `position: relative`.
 */
export function FestivityBadge({ userName, isDark, isCompact, aniversario }: Props) {
  const [festivity] = useState<FestivityConfig | null>(() =>
    getBirthdayFestivity(aniversario) ?? getActiveFestivity(),
  );
  const [open, setOpen] = useState(false);

  if (!festivity) return null;

  const {
    emoji,
    name,
    primaryColor,
    gradientColors,
    animClass,
    message,
    subtitle,
    decorEmojis,
    date,
    daysLeft,
  } = festivity;

  // Corner badge dimensions
  const badgeSize = isCompact ? 22 : 26;
  const emojiFsize = isCompact ? 14 : 17;

  // Countdown copy
  const isToday = daysLeft === 0;
  const isTomorrow = daysLeft === 1;
  const dateLabel = format(date, "d 'de' MMMM", { locale: ptBR });

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {/* ── Corner badge ─────────────────────────────────────────────────── */}
        <button
          title={`${name} — clique para ver`}
          aria-label={`Lembrete: ${name}`}
          style={{
            position: "absolute",
            bottom: -7,
            right: -7,
            zIndex: 10,
            width: badgeSize,
            height: badgeSize,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "transparent",
            border: "none",
            boxShadow: "none",
            outline: "none",
            cursor: "pointer",
            padding: 0,
            transition: "transform 0.18s",
          }}
          onClick={() => {
            if (!open) playFestivitySound(festivity.key);
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.transform =
              "scale(1.3)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)";
          }}
        >
          <span
            className={animClass}
            style={{
              fontSize: emojiFsize,
              lineHeight: 1,
              display: "inline-block",
              position: "relative",
              zIndex: 1,
            }}
          >
            {emoji}
          </span>
        </button>
      </PopoverTrigger>

      {/* ── Popover card ────────────────────────────────────────────────────── */}
      <PopoverContent
        align="end"
        sideOffset={14}
        className="p-0 overflow-hidden shadow-2xl"
        style={{
          width: 310,
          borderRadius: 20,
          background: isDark ? "rgba(9,12,26,0.98)" : "#ffffff",
          border: isDark
            ? "1px solid rgba(255,255,255,0.09)"
            : "1px solid rgba(0,0,0,0.07)",
          backdropFilter: isDark ? "blur(28px)" : undefined,
          WebkitBackdropFilter: isDark ? "blur(28px)" : undefined,
          boxShadow: isDark
            ? `0 24px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.05), 0 0 40px ${primaryColor}18`
            : `0 20px 50px rgba(0,0,0,0.14), 0 0 0 1px rgba(0,0,0,0.04)`,
        }}
      >
        {/* ════════════════════════════════════════════════════════════════════
            HEADER — gradient stage with emoji showcase
        ════════════════════════════════════════════════════════════════════ */}
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            height: 170,
            background: gradientColors,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 7,
          }}
        >
          {/* ── Light-sweep glint (sweeps left→right every 5 s) ── */}
          <div
            className="festiv-header-shine"
            style={{
              position: "absolute",
              top: "-50%",
              width: "45%",
              height: "200%",
              background:
                "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.11) 50%, transparent 100%)",
              transform: "rotate(18deg)",
              pointerEvents: "none",
              zIndex: 2,
            }}
          />

          {/* ── Bottom vignette for depth ── */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              zIndex: 1,
              background:
                "linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.38) 100%)",
            }}
          />

          {/* ── 4 ambient corner emojis ── */}
          {decorEmojis.slice(0, 4).map((dec, i) => (
            <span
              key={i}
              className="festiv-float"
              style={{
                position: "absolute",
                fontSize: 17,
                opacity: 0.45,
                animationDelay: `${i * 0.5}s`,
                pointerEvents: "none",
                zIndex: 1,
                ...DECOR_POSITIONS[i],
              }}
            >
              {dec}
            </span>
          ))}

          {/* ── Main emoji ── */}
          <span
            className={animClass}
            style={{
              fontSize: 58,
              display: "inline-block",
              position: "relative",
              zIndex: 3,
              filter: "drop-shadow(0 4px 16px rgba(0,0,0,0.35))",
            }}
          >
            {emoji}
          </span>

          {/* ── Thin accent rule ── */}
          <div
            style={{
              width: 32,
              height: 1.5,
              borderRadius: 2,
              background: "rgba(255,255,255,0.45)",
              position: "relative",
              zIndex: 3,
            }}
          />

          {/* ── Festivity name + subtitle ── */}
          <div style={{ textAlign: "center", position: "relative", zIndex: 3 }}>
            <div
              style={{
                fontSize: 13,
                fontWeight: 800,
                color: "#fff",
                letterSpacing: "0.07em",
                textTransform: "uppercase",
                textShadow: "0 1px 12px rgba(0,0,0,0.4)",
                lineHeight: 1.3,
              }}
            >
              {name}
            </div>
            <div
              style={{
                fontSize: 9.5,
                fontWeight: 500,
                color: "rgba(255,255,255,0.62)",
                letterSpacing: "0.04em",
                marginTop: 2,
              }}
            >
              {subtitle}
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════════════
            BODY — personalised message
        ════════════════════════════════════════════════════════════════════ */}
        <div style={{ padding: "16px 20px 14px" }}>
          {/* "Para você" centred divider */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginBottom: 12,
            }}
          >
            <div
              style={{
                flex: 1,
                height: 1,
                background: `${primaryColor}28`,
                borderRadius: 1,
              }}
            />
            <span
              style={{
                fontSize: 9,
                fontWeight: 700,
                color: primaryColor,
                letterSpacing: "0.09em",
                textTransform: "uppercase",
                whiteSpace: "nowrap",
              }}
            >
              ✦ Para você ✦
            </span>
            <div
              style={{
                flex: 1,
                height: 1,
                background: `${primaryColor}28`,
                borderRadius: 1,
              }}
            />
          </div>

          {/* Message — user name in festivity colour */}
          <p
            style={{
              fontSize: 13,
              lineHeight: 1.75,
              margin: 0,
              color: isDark ? "rgba(255,255,255,0.78)" : "#374151",
            }}
          >
            {renderMessage(message(userName), userName, primaryColor)}
          </p>
        </div>

        {/* ════════════════════════════════════════════════════════════════════
            FOOTER — countdown
        ════════════════════════════════════════════════════════════════════ */}
        <div
          style={{
            margin: "0 20px 18px",
            borderRadius: 14,
            overflow: "hidden",
            border: `1px solid ${primaryColor}28`,
            background: isDark ? `${primaryColor}10` : `${primaryColor}08`,
          }}
        >
          {isToday ? (
            /* Today — celebration banner */
            <div
              style={{
                padding: "12px 16px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <span style={{ fontSize: 18 }}>🎉</span>
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: primaryColor,
                }}
              >
                Hoje é o grande dia!
              </span>
              <span style={{ fontSize: 18 }}>🎉</span>
            </div>
          ) : (
            /* Countdown — big number + date */
            <div
              style={{
                padding: "10px 16px",
                display: "flex",
                alignItems: "center",
                gap: 14,
              }}
            >
              {/* Day counter */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  flexShrink: 0,
                  background: `${primaryColor}20`,
                  borderRadius: 10,
                  padding: "6px 12px",
                  border: `1px solid ${primaryColor}35`,
                }}
              >
                <span
                  style={{
                    fontSize: isTomorrow ? 20 : 26,
                    fontWeight: 800,
                    color: primaryColor,
                    lineHeight: 1,
                    letterSpacing: "-0.02em",
                  }}
                >
                  {isTomorrow ? "🌅" : daysLeft}
                </span>
                {!isTomorrow && (
                  <span
                    style={{
                      fontSize: 9,
                      fontWeight: 700,
                      color: isDark ? "rgba(255,255,255,0.40)" : "#94a3b8",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      marginTop: 1,
                    }}
                  >
                    dias
                  </span>
                )}
              </div>

              {/* Label + date */}
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    color: isDark ? "rgba(255,255,255,0.35)" : "#94a3b8",
                    marginBottom: 2,
                  }}
                >
                  {isTomorrow ? "Amanhã é" : "Está chegando"}
                </div>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: isDark ? "rgba(255,255,255,0.80)" : "#1e293b",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {name}
                </div>
                <div
                  style={{
                    fontSize: 10,
                    color: isDark ? "rgba(255,255,255,0.32)" : "#94a3b8",
                    marginTop: 1,
                  }}
                >
                  {dateLabel}
                </div>
              </div>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
